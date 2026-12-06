import 'package:flutter/foundation.dart';

/// Compile-time environment configuration via `--dart-define`.
///
/// Defaults fall back to production values so no flag is needed for a
/// release build.  Override with:
///
/// ```sh
/// flutter run --dart-define=WORKER_URL=http://10.0.2.2:8787
/// ```
class Env {
  Env._();

  /// Base URL for the Cloudflare Worker (question generation API).
  ///
  /// Override at compile time with `--dart-define=WORKER_URL=<url>`.
  /// Falls back to the production Worker URL when unset.
  static const String workerBaseUrl = String.fromEnvironment(
    'WORKER_URL',
    defaultValue: 'https://trivex-worker.trivex.workers.dev',
  );

  /// The configured generation endpoint, or null when the URL is invalid.
  static Uri? get workerGenerateUri =>
      resolveWorkerGenerateUri(workerBaseUrl, allowHttp: kDebugMode);

  static Uri? resolveWorkerGenerateUri(
    String baseUrl, {
    required bool allowHttp,
  }) {
    final uri = Uri.tryParse(baseUrl);
    if (uri == null ||
        uri.host.isEmpty ||
        uri.userInfo.isNotEmpty ||
        uri.hasQuery ||
        uri.hasFragment ||
        (uri.scheme != 'https' && !(allowHttp && uri.scheme == 'http'))) {
      return null;
    }

    final basePath = uri.path.replaceFirst(RegExp(r'/+$'), '');
    return uri.replace(path: '$basePath/generate');
  }
}
