import 'package:flutter_test/flutter_test.dart';

import 'package:trivex/core/env.dart';

void main() {
  group('Env', () {
    test(
      'workerBaseUrl returns production URL when WORKER_URL is not defined',
      () {
        // String.fromEnvironment returns the defaultValue when the key is
        // not provided via --dart-define. In the test runner no defines are
        // passed, so the production fallback must be returned.
        expect(Env.workerBaseUrl, 'https://trivex-worker.trivex.workers.dev');
      },
    );
    test('production configuration uses the HTTPS generation endpoint', () {
      expect(
        Env.resolveWorkerGenerateUri(Env.workerBaseUrl),
        Uri.parse('https://trivex-worker.trivex.workers.dev/generate'),
      );
    });

    test('HTTPS overrides may include a base path and trailing slash', () {
      final uri = Env.resolveWorkerGenerateUri(
        'https://worker.example.com/api/',
        allowHttp: false,
      );

      expect(uri, Uri.parse('https://worker.example.com/api/generate'));
    });

    test('HTTP overrides require debug mode', () {
      const override = 'http://10.0.2.2:8787';

      expect(Env.resolveWorkerGenerateUri(override, allowHttp: false), isNull);
      expect(
        Env.resolveWorkerGenerateUri(override, allowHttp: true),
        Uri.parse('$override/generate'),
      );
    });

    test('rejects malformed or unsupported Worker URLs in debug too', () {
      for (final baseUrl in [
        '',
        '/worker',
        'https:///worker',
        'http://[broken',
        'ftp://worker.example.com',
        'https://user:password@worker.example.com',
        'https://worker.example.com?query=value',
        'https://worker.example.com#fragment',
      ]) {
        expect(
          Env.resolveWorkerGenerateUri(baseUrl, allowHttp: true),
          isNull,
          reason: baseUrl,
        );
      }
    });
  });
}
