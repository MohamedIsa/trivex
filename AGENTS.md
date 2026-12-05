# Working in Trivex

For codebase questions, start with `graphify query "<question>"` before searching or opening source. Use `graphify explain "<symbol>"` for a focused lookup and `graphify path "<A>" "<B>"` to trace a connection. Then open the relevant source to verify behavior. Use direct search when Graphify is unavailable or the graph doesn't surface the needed file or symbol.

The repository ships `graphify-out/graph.json` for queries, `graphify-out/GRAPH_REPORT.md` for broad orientation, and `graphify-out/graph.html` for interactive browsing. Prefer a scoped query over loading an entire graph artifact. Install the CLI with `uv tool install graphifyy` if needed.

After modifying indexed code, run `graphify update .` from the repository root. Extraction runs locally without a model or API key. Include refreshed artifacts when sharing a code change. From a checkout with no graph, run `graphify extract . --code-only` followed by `graphify cluster-only . --no-label`.

## Ticket workflow

1. Read the ticket, relevant implementation records, and [review guide](REVIEW.md). For non-trivial work, share a short plan covering scope, affected components, and verification.
2. Work on one ticket per branch and PR. Start from `main` and use a separate checkout when another task owns the current one.
3. Verify the affected path. Use `flutter analyze` and `flutter test` for Flutter changes, and `npm run type-check` in `worker/` for Worker changes. Exercise changed gameplay or generation end to end when the environment allows.
4. Write a concise record in `docs/implementation/<issue-or-slug>.md` in the same PR. Include scope, what changed and why, exact verification commands and outcomes, and any follow-up. Add a **Later changes** section when subsequent work changes the original result.
5. Open a PR using the template and link the issue and implementation record. For Kilo findings, fix valid issues, reply in each thread with the fix commit or your reasoning, and resolve the thread. Wait for the latest Kilo review, green applicable checks, and human approval before merging feature PRs once Kilo is enabled.

## Entry points

- `lib/main.dart` and `lib/app/router.dart` initialize the Flutter app, Hive, and navigation.
- `lib/screens/loading_screen.dart` and `lib/services/question_service.dart` connect round setup to question generation and offline fallback.
- `lib/providers/game_state_notifier.dart` and `lib/state/game_phase.dart` govern questions, scoring, reveals, and round completion.
- `lib/screens/result_screen.dart` and `lib/repositories/` handle local ratings, achievements, and replay history.
- `worker/src/index.ts` and `worker/src/helper/handleGeneration.ts` receive generation requests and validate responses. The HTTP contract joins Dart and TypeScript, so check both ends in source.
- `.github/workflows/` defines CI and the Android APK release.
