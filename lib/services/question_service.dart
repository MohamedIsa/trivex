import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import '../constants/api_constants.dart';
import '../core/app_error.dart';
import '../core/env.dart';
import '../core/result.dart';
import '../models/fetch_result.dart';
import '../models/game_config.dart';
import '../models/question.dart';
import '../repositories/offline_question_cache.dart';

/// Fetches trivia questions from the Cloudflare Worker.
///
/// Depends on (Question / GameConfig models) and
/// (validation + error shape on the Worker side).
///
/// When an optional [OfflineQuestionCache] is provided, the service will:
/// - save fetched questions to the cache when all network batches are usable;
/// - attempt an offline fallback from cache when the network request fails.
class QuestionService {
  /// Allows injecting a custom [http.Client] in tests; defaults to a
  /// freshly created client for production use.
  final http.Client _client;

  /// Optional offline cache — when non-null, enables save-on-success and
  /// fallback-on-failure behaviour.
  final OfflineQuestionCache? _offlineCache;

  final Uri? _workerGenerateUri;

  QuestionService({
    http.Client? client,
    OfflineQuestionCache? offlineCache,
    String workerBaseUrl = Env.workerBaseUrl,
  }) : _client = client ?? http.Client(),
       _offlineCache = offlineCache,
       _workerGenerateUri = Env.resolveWorkerGenerateUri(workerBaseUrl);

  /// Fetches [GameConfig.count] questions from the Worker and returns a
  /// [Result] wrapping a [FetchResult] (questions + auto-detected language)
  /// on success, or an [AppError] on failure.
  ///
  /// Rounds larger than [kQuestionBatchSize] are split into parallel
  /// `POST /generate` requests — LLM latency scales with output length, so
  /// two batches of 5 return roughly twice as fast as one batch of 10.
  /// Each batch over-asks by one question so duplicates across batches can
  /// be dropped without leaving the round short.
  ///
  /// When [excludeQuestions] is non-empty the list is included in every
  /// request body so the Worker instructs the LLM to avoid repeating them.
  Future<Result<FetchResult>> fetchQuestions(
    GameConfig config, {
    List<String> excludeQuestions = const [],
  }) async {
    // Pre-compute cache key for offline save/fallback.
    final detectedLanguage = RegExp(r'[\u0600-\u06FF]').hasMatch(config.topic)
        ? 'ar'
        : 'en';
    final cacheKey = OfflineQuestionCache.cacheKey(
      topic: config.topic,
      difficulty: config.difficulty,
      language: detectedLanguage,
    );

    final uri = _workerGenerateUri;
    if (uri == null) {
      return _offlineFallback(
        cacheKey,
        detectedLanguage,
        const Result.err(
          AppError.network(message: 'The trivia server URL is invalid.'),
        ),
      );
    }

    final batchCount = (config.count / kQuestionBatchSize).ceil();
    final perBatch = batchCount == 1
        ? config.count
        : (config.count / batchCount).ceil() + 1;

    final results = await Future.wait(
      List.generate(
        batchCount,
        (_) => _fetchBatch(uri, config, perBatch, excludeQuestions),
      ),
    );

    // Any failed batch fails the round (the loading screen offers a retry).
    for (final result in results) {
      if (result case Err(:final error)) {
        return _offlineFallback(cacheKey, detectedLanguage, Result.err(error));
      }
    }

    final batches = results.map((r) => (r as Ok<FetchResult>).value).toList();
    final seen = <String>{};
    final questions = batches
        .expand((b) => b.questions)
        .where((q) => seen.add(q.question.trim().toLowerCase()))
        .take(config.count)
        .toList();
    // The LLM numbers every batch from "1", so re-number to keep ids unique.
    final numbered = [
      for (var i = 0; i < questions.length; i++)
        questions[i].copyWith(id: '${i + 1}'),
    ];

    // Save to offline cache (best-effort).
    await _saveToOfflineCache(cacheKey, numbered);

    return Result.ok(
      FetchResult(questions: numbered, language: batches.first.language),
    );
  }

  /// Sends a single `POST /generate` for [count] questions.
  Future<Result<FetchResult>> _fetchBatch(
    Uri uri,
    GameConfig config,
    int count,
    List<String> excludeQuestions,
  ) async {
    final bodyMap = <String, dynamic>{
      'topic': config.topic,
      'difficulty': config.difficulty,
      'count': count,
    };
    if (excludeQuestions.isNotEmpty) {
      bodyMap['excludeQuestions'] = excludeQuestions;
    }
    final body = jsonEncode(bodyMap);

    late http.Response response;
    try {
      response = await _client
          .post(uri, headers: {'Content-Type': 'application/json'}, body: body)
          .timeout(kFetchTimeout);
    } on TimeoutException {
      return const Result.err(AppError.timeout());
    } on Exception catch (e) {
      return Result.err(AppError.network(message: e.toString()));
    }

    if (response.statusCode == 200) {
      try {
        final data =
            jsonDecode(utf8.decode(response.bodyBytes)) as Map<String, dynamic>;
        final questions = (data['questions'] as List<dynamic>)
            .map((q) => Question.fromJson(q as Map<String, dynamic>))
            .toList();
        if (questions.isEmpty) {
          throw const FormatException('Question batch is empty');
        }
        final language = (data['language'] as String?) ?? 'en';
        return Result.ok(FetchResult(questions: questions, language: language));
      } catch (_) {
        return const Result.err(
          AppError.parse(message: 'Could not load valid questions. Try again.'),
        );
      }
    }

    // Non-200: parse the Worker's error shape { error, retryable }
    String errorMessage;
    try {
      final errorData = jsonDecode(response.body) as Map<String, dynamic>;
      errorMessage =
          errorData['error'] as String? ??
          'Request failed with status ${response.statusCode}';
    } catch (_) {
      errorMessage = 'Request failed with status ${response.statusCode}';
    }
    return Result.err(AppError.network(message: errorMessage));
  }

  // ── Private helpers ─────────────────────────────────────────────────────

  /// Attempts to serve cached questions when the network request failed.
  ///
  /// Returns shuffled cached questions wrapped in [Result.ok] with
  /// `isOffline: true`, or the original [fallback] error when no cache is
  /// available.
  Result<FetchResult> _offlineFallback(
    String key,
    String language,
    Result<FetchResult> fallback,
  ) {
    if (_offlineCache == null) return fallback;
    final cached = _offlineCache.get(key);
    if (cached == null) return fallback;

    // Shuffle a defensive copy — never mutate the cached list.
    final shuffled = List<Question>.from(cached)..shuffle();
    return Result.ok(
      FetchResult(questions: shuffled, language: language, isOffline: true),
    );
  }

  /// Best-effort save.  Failures are silently ignored so the main fetch
  /// flow is never disrupted.
  Future<void> _saveToOfflineCache(String key, List<Question> questions) async {
    try {
      await _offlineCache?.save(key, questions);
    } catch (_) {
      // Non-critical — cache save failure is acceptable.
    }
  }
}
