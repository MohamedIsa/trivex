import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:hive/hive.dart';
import 'package:http/http.dart' as http;
import 'package:mockito/annotations.dart';
import 'package:mockito/mockito.dart';

import 'package:trivex/core/app_error.dart';
import 'package:trivex/core/result.dart';
import 'package:trivex/models/fetch_result.dart';
import 'package:trivex/models/question.dart';
import 'package:trivex/repositories/offline_question_cache.dart';
import 'package:trivex/services/question_service.dart';
import 'package:trivex/models/game_config.dart';

import 'question_service_test.mocks.dart';

// ---------------------------------------------------------------------------
// Fixture helpers
// ---------------------------------------------------------------------------

Map<String, dynamic> _buildQuestion(int index) => {
  'id': 'q$index',
  'question': 'What is $index + $index?',
  'options': ['${index * 2}', '${index + 1}', '${index * 3}', '0'],
  'correctIndex': 0,
  'explanation': 'Because $index + $index = ${index * 2}.',
  'timeLimit': 15,
};

String _buildFixture({int count = 10, String language = 'en'}) {
  final questions = List.generate(count, (i) => _buildQuestion(i + 1));
  return jsonEncode({'questions': questions, 'language': language});
}

// ---------------------------------------------------------------------------
// Mock generation annotation
// ---------------------------------------------------------------------------

@GenerateMocks([http.Client])
void main() {
  late MockClient mockClient;
  late QuestionService service;
  const config = GameConfig(topic: 'Math', difficulty: 'easy', count: 10);

  setUp(() {
    mockClient = MockClient();
    service = QuestionService(client: mockClient);
  });

  // ── happy path ────────────────────────────────────────────────────────────

  test('returns Result.ok with 10 questions on HTTP 200', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    final result = await service.fetchQuestions(config);

    expect(result, isA<Ok<FetchResult>>());
    final fetchResult = (result as Ok<FetchResult>).value;
    expect(fetchResult.questions.length, 10);
    expect(fetchResult.language, 'en');
    expect(fetchResult.questions.first.id, '1');
    expect(fetchResult.questions.first.question, 'What is 1 + 1?');
    expect(fetchResult.questions.first.options.length, 4);
    expect(fetchResult.questions.first.correctIndex, 0);
    expect(fetchResult.questions.first.explanation, isNotEmpty);
  });

  test('Question.fromJson parses all fields correctly from fixture', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    final result = await service.fetchQuestions(config);
    final questions = (result as Ok<FetchResult>).value.questions;
    final q = questions[4]; // 5th question

    expect(q.id, '5');
    expect(q.correctIndex, 0);
    expect(q.options, ['10', '6', '15', '0']);
  });

  // ── error path ────────────────────────────────────────────────────────────

  test(
    'network error → Result.err(NetworkError) on non-200 with error body',
    () async {
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenAnswer(
        (_) async => http.Response(
          jsonEncode({'error': 'LLM API unavailable', 'retryable': true}),
          502,
        ),
      );

      final result = await service.fetchQuestions(config);

      expect(result, isA<Err>());
      final error = (result as Err).error;
      expect(error, isA<NetworkError>());
      expect((error as NetworkError).message, 'LLM API unavailable');
    },
  );

  test(
    'network error → Result.err(NetworkError) with generic message when body is not JSON',
    () async {
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenAnswer((_) async => http.Response('Internal Server Error', 500));

      final result = await service.fetchQuestions(config);

      expect(result, isA<Err>());
      final error = (result as Err).error;
      expect(error, isA<NetworkError>());
      expect((error as NetworkError).message, contains('500'));
    },
  );

  test(
    'parse failure → Result.err(ParseError) on malformed JSON response',
    () async {
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenAnswer(
        (_) async => http.Response('{"questions": "not-a-list"}', 200),
      );

      final result = await service.fetchQuestions(config);

      expect(result, isA<Err>());
      final error = (result as Err).error;
      expect(error, isA<ParseError>());
    },
  );

  test('an empty question batch returns a recoverable parse error', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(count: 0), 200));

    final result = await service.fetchQuestions(config);

    expect(result, isA<Err<FetchResult>>());
    expect((result as Err<FetchResult>).error, isA<ParseError>());
  });

  // ── request shape ─────────────────────────────────────────────────────────

  test('sends Content-Type: application/json and correct body', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    await service.fetchQuestions(config);

    final captured = verify(
      mockClient.post(
        any,
        headers: captureAnyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    final headers = captured[0] as Map<String, String>;
    final bodyStr = captured[1] as String;
    final bodyJson = jsonDecode(bodyStr) as Map<String, dynamic>;

    expect(headers['Content-Type'], 'application/json');
    expect(bodyJson['topic'], 'Math');
    expect(bodyJson['difficulty'], 'easy');
    expect(bodyJson.containsKey('language'), isFalse);
  });

  // ── batching ──────────────────────────────────────────────────────────────

  test('count: 10 → two parallel requests of 6 (5 + 1 spare each)', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(count: 6), 200));

    await service.fetchQuestions(config);

    final bodies = verify(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    expect(bodies.length, 2);
    for (final b in bodies) {
      expect((jsonDecode(b as String) as Map<String, dynamic>)['count'], 6);
    }
  });

  test('merges batches, drops duplicates, trims to count, re-numbers ids',
      () async {
    // Batch A: questions 1–6, batch B: questions 4–9 (4–6 are duplicates).
    final batchA = jsonEncode({
      'questions': List.generate(6, (i) => _buildQuestion(i + 1)),
      'language': 'en',
    });
    final batchB = jsonEncode({
      'questions': List.generate(6, (i) => _buildQuestion(i + 4)),
      'language': 'en',
    });
    final responses = [batchA, batchB];
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(responses.removeAt(0), 200));

    final result = await service.fetchQuestions(config);
    final questions = (result as Ok<FetchResult>).value.questions;

    // 9 unique questions available, fewer than the 10 requested.
    expect(questions.length, 9);
    expect(questions.map((q) => q.question).toSet().length, 9);
    expect(questions.map((q) => q.id), List.generate(9, (i) => '${i + 1}'));
  });

  test('one failed batch → Result.err for the whole round', () async {
    final responses = [
      http.Response(_buildFixture(count: 6), 200),
      http.Response(
        jsonEncode({'error': 'LLM API timeout', 'retryable': true}),
        504,
      ),
    ];
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => responses.removeAt(0));

    final result = await service.fetchQuestions(config);

    expect(result, isA<Err<FetchResult>>());
    expect((result as Err).error, isA<NetworkError>());
  });

  test('GameConfig(count: 5) — request body contains "count": 5', () async {
    const config5 = GameConfig(topic: 'Science', difficulty: 'hard', count: 5);

    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(count: 5), 200));

    await service.fetchQuestions(config5);

    final captured = verify(
      mockClient.post(
        any,
        headers: captureAnyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    final bodyStr = captured[1] as String;
    final bodyJson = jsonDecode(bodyStr) as Map<String, dynamic>;

    expect(bodyJson['count'], 5);
  });

  // ── language auto-detection (UX-005) ──────────────────────────────────────

  test('request body does NOT contain language field', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(count: 3), 200));

    await service.fetchQuestions(config);

    final captured = verify(
      mockClient.post(
        any,
        headers: captureAnyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    final bodyStr = captured[1] as String;
    final bodyJson = jsonDecode(bodyStr) as Map<String, dynamic>;

    expect(bodyJson.containsKey('language'), isFalse);
  });

  test('response with language: "ar" → FetchResult.language is "ar"', () async {
    final body = jsonEncode({
      'language': 'ar',
      'questions': [
        {
          ..._buildQuestion(1),
          'question': 'ما عاصمة البحرين؟',
          'options': ['المنامة', 'المحرق', 'الرفاع', 'سترة'],
          'explanation': 'المنامة هي عاصمة البحرين.',
        },
      ],
    });

    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer(
      (_) async => http.Response.bytes(
        utf8.encode(body),
        200,
        headers: {'Content-Type': 'application/json'},
      ),
    );

    const configAr = GameConfig(topic: 'تاريخ', difficulty: 'easy', count: 1);
    final result = await service.fetchQuestions(configAr);

    expect(result, isA<Ok<FetchResult>>());
    final fetchResult = (result as Ok<FetchResult>).value;
    expect(fetchResult.language, 'ar');
    expect(fetchResult.questions.single.question, 'ما عاصمة البحرين؟');
    expect(fetchResult.questions.single.options.first, 'المنامة');
    expect(
      fetchResult.questions.single.explanation,
      'المنامة هي عاصمة البحرين.',
    );
  });

  test('response with language: "en" → FetchResult.language is "en"', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    final result = await service.fetchQuestions(config);

    expect(result, isA<Ok<FetchResult>>());
    expect((result as Ok<FetchResult>).value.language, 'en');
  });

  test('response missing language field → defaults to "en"', () async {
    // Build a response without the language field.
    final questionsOnly = jsonEncode({
      'questions': List.generate(10, (i) => _buildQuestion(i + 1)),
    });

    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(questionsOnly, 200));

    final result = await service.fetchQuestions(config);

    expect(result, isA<Ok<FetchResult>>());
    expect((result as Ok<FetchResult>).value.language, 'en');
  });

  // ── excludeQuestions ──────────────────────────────────────────────────────

  test('fetchQuestions with non-empty excludeQuestions — '
      'request body contains excludeQuestions array', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    await service.fetchQuestions(
      config,
      excludeQuestions: ['What is 1+1?', 'What is 2+2?'],
    );

    final captured = verify(
      mockClient.post(
        any,
        headers: captureAnyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    final bodyStr = captured[1] as String;
    final bodyJson = jsonDecode(bodyStr) as Map<String, dynamic>;

    expect(bodyJson['excludeQuestions'], ['What is 1+1?', 'What is 2+2?']);
  });

  test('fetchQuestions with empty excludeQuestions — '
      'request body omits excludeQuestions key', () async {
    when(
      mockClient.post(
        any,
        headers: anyNamed('headers'),
        body: anyNamed('body'),
      ),
    ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

    await service.fetchQuestions(config, excludeQuestions: []);

    final captured = verify(
      mockClient.post(
        any,
        headers: captureAnyNamed('headers'),
        body: captureAnyNamed('body'),
      ),
    ).captured;

    final bodyStr = captured[1] as String;
    final bodyJson = jsonDecode(bodyStr) as Map<String, dynamic>;

    expect(bodyJson.containsKey('excludeQuestions'), isFalse);
  });

  // ── offline fallback ──────────────────────────────────────────────────────

  group('offline fallback', () {
    late OfflineQuestionCache offlineCache;
    late Directory tempDir;

    setUp(() async {
      tempDir = Directory.systemTemp.createTempSync('hive_svc_test_');
      Hive.init(tempDir.path);
      if (!Hive.isAdapterRegistered(1)) {
        Hive.registerAdapter(QuestionAdapter());
      }
      await Hive.openBox(OfflineQuestionCache.boxName);
      offlineCache = OfflineQuestionCache();
    });

    tearDown(() async {
      await Hive.deleteFromDisk();
    });

    test(
      'invalid Worker URL returns a network error without sending',
      () async {
        final svc = QuestionService(
          client: mockClient,
          offlineCache: offlineCache,
          workerBaseUrl: 'invalid-url',
        );

        final result = await svc.fetchQuestions(config);

        expect(result, isA<Err<FetchResult>>());
        expect((result as Err<FetchResult>).error, isA<NetworkError>());
        verifyZeroInteractions(mockClient);
      },
    );

    test('invalid Worker URL serves a saved round without sending', () async {
      final cachedQuestion = Question.fromJson(_buildQuestion(1));
      await offlineCache.save('Math-easy-en', [cachedQuestion]);
      final svc = QuestionService(
        client: mockClient,
        offlineCache: offlineCache,
        workerBaseUrl: 'invalid-url',
      );

      final result = await svc.fetchQuestions(config);

      expect(result, isA<Ok<FetchResult>>());
      final fetch = (result as Ok<FetchResult>).value;
      expect(fetch.isOffline, isTrue);
      expect(fetch.questions, [cachedQuestion]);
      verifyZeroInteractions(mockClient);
    });

    test('fetch fails + cache exists — '
        'returns shuffled cached questions with isOffline true', () async {
      // Pre-populate the offline cache.
      const cacheKey = 'Math-easy-en';
      final cachedQuestions = List.generate(
        10,
        (i) => Question(
          id: 'q${i + 1}',
          question: 'Cached Q${i + 1}',
          options: ['A', 'B', 'C', 'D'],
          correctIndex: 0,
          explanation: 'Explanation',
          timeLimit: 15,
        ),
      );
      await offlineCache.save(cacheKey, cachedQuestions);

      // Force a network error.
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenThrow(Exception('No internet'));

      final svc = QuestionService(
        client: mockClient,
        offlineCache: offlineCache,
      );
      final result = await svc.fetchQuestions(config);

      expect(result, isA<Ok<FetchResult>>());
      final fetchResult = (result as Ok<FetchResult>).value;
      expect(fetchResult.questions.length, 10);
      expect(fetchResult.isOffline, isTrue);
      expect(fetchResult.language, 'en');

      // Questions should be the same set (possibly reordered).
      final ids = fetchResult.questions.map((q) => q.id).toSet();
      final cachedIds = cachedQuestions.map((q) => q.id).toSet();
      expect(ids, cachedIds);
    });

    test('fetch fails + no cache — '
        'returns Result.err as before', () async {
      // No pre-populated cache — just a fresh empty box.
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenThrow(Exception('No internet'));

      final svc = QuestionService(
        client: mockClient,
        offlineCache: offlineCache,
      );
      final result = await svc.fetchQuestions(config);

      expect(result, isA<Err>());
      final error = (result as Err).error;
      expect(error, isA<NetworkError>());
    });

    test(
      'an invalid batch falls back without overwriting the saved round',
      () async {
        const cacheKey = 'Math-easy-en';
        final original = [Question.fromJson(_buildQuestion(42))];
        await offlineCache.save(cacheKey, original);
        final responses = [
          http.Response(_buildFixture(count: 6), 200),
          http.Response(
            jsonEncode({
              'questions': [
                _buildQuestion(7),
                {..._buildQuestion(8), 'correctIndex': 4},
              ],
            }),
            200,
          ),
        ];
        when(
          mockClient.post(
            any,
            headers: anyNamed('headers'),
            body: anyNamed('body'),
          ),
        ).thenAnswer((_) async => responses.removeAt(0));

        final svc = QuestionService(
          client: mockClient,
          offlineCache: offlineCache,
        );
        final result = await svc.fetchQuestions(config);

        expect(result, isA<Ok<FetchResult>>());
        final fetchResult = (result as Ok<FetchResult>).value;
        expect(fetchResult.isOffline, isTrue);
        expect(fetchResult.questions, original);
        expect(offlineCache.get(cacheKey), original);
      },
    );

    test('successful fetch — '
        'saves questions to offline cache', () async {
      when(
        mockClient.post(
          any,
          headers: anyNamed('headers'),
          body: anyNamed('body'),
        ),
      ).thenAnswer((_) async => http.Response(_buildFixture(), 200));

      final svc = QuestionService(
        client: mockClient,
        offlineCache: offlineCache,
      );
      final result = await svc.fetchQuestions(config);

      expect(result, isA<Ok<FetchResult>>());

      const cacheKey = 'Math-easy-en';
      final cached = offlineCache.get(cacheKey);
      expect(cached, isNotNull);
      expect(cached!.length, 10);
      expect(cached.first.id, '1');
    });
  });
}
