# Working in Trivex

For codebase questions, start with `graphify query "<question>"` before searching or opening source. Use `graphify explain "<symbol>"` for a focused lookup and `graphify path "<A>" "<B>"` to trace a connection. Then open the relevant source to verify behavior. Use direct search when Graphify is unavailable or the graph doesn't surface the needed file or symbol.

The repository ships `graphify-out/graph.json` for queries, `graphify-out/GRAPH_REPORT.md` for broad orientation, and `graphify-out/graph.html` for interactive browsing. Prefer a scoped query over loading an entire graph artifact. Install the CLI with `uv tool install graphifyy` if needed.

After modifying indexed code, run `graphify update .` from the repository root. Extraction runs locally without a model or API key. Include refreshed artifacts when sharing a code change. From a checkout with no graph, run `graphify extract . --code-only` followed by `graphify cluster-only . --no-label`.

## Entry points

- `lib/main.dart` and `lib/app/router.dart` initialize the Flutter app, Hive, and navigation.
- `lib/screens/loading_screen.dart` and `lib/services/question_service.dart` connect round setup to question generation and offline fallback.
- `lib/providers/game_state_notifier.dart` and `lib/state/game_phase.dart` govern questions, scoring, reveals, and round completion.
- `lib/screens/result_screen.dart` and `lib/repositories/` handle local ratings, achievements, and replay history.
- `worker/src/index.ts` and `worker/src/helper/handleGeneration.ts` receive generation requests and validate responses. The HTTP contract joins Dart and TypeScript, so check both ends in source.
- `.github/workflows/` defines CI and the Android APK release.
