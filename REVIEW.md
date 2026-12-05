# Trivex code review guide

Review the PR against its stated scope and the live behavior it changes. Report actionable findings on the relevant diff lines. State the failure and its concrete fix. Skip formatting already enforced by tooling.

## Blocking findings

- A regression in scoring, timers, round completion, or saved ELO and achievements.
- Game state that can advance twice, score an answer twice, or accept a stale result after the player leaves or restarts a round.
- A Flutter/Worker API mismatch that breaks an existing client. Check the response contract, error handling, and English and Arabic paths when touched.
- A change that can ship an unusable APK, expose credentials, or put raw user topic text in analytics or routine diagnostic logs.

## Warnings

- Missing verification for a changed behavior, especially timeout, retry, cancellation, and duplicate-question cases.
- Missing implementation record or a record that omits an unverified path.
- Unnecessary work on the main UI path or extra Workers AI requests that could slow a round or exhaust the free allowance.

Review authored source and configuration. Skip generated Dart code, Graphify output, and routine lockfile churn unless it is relevant to a finding. Re-review the latest revision after fixes. End the summary with **Kilo sign-off: APPROVED** if no blocking findings remain or **Kilo sign-off: CHANGES REQUESTED** if any remain. Human approval is the merge gate.
