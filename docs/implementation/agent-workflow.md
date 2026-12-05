# Agent workflow and Kilo review

## Scope

Set up the repository process for future Trivex tickets, starting with progressive question loading.

## What changed

- `AGENTS.md` defines the ticket, branch, verification, and written handoff process.
- `REVIEW.md` gives Kilo rules for Flutter gameplay, the Worker contract, and release safety.
- The GitHub PR template asks for the implementation record, verification evidence, and review focus.
- Git now tracks `docs/implementation/` so future checkouts receive the records.

## Verification

- `git diff --cached --check` checked the staged patch for whitespace errors.
- `git check-ignore` confirmed legacy ticket and review paths remain ignored and implementation records can be staged.
- Flutter and Worker suites were outside this documentation-only change.

## Follow-up

Enable automated reviews for Trivex in Kilo and turn on **Use REVIEW.md**. Kilo reads the guide from the PR base branch, so merge this setup to `main` before relying on it for feature PRs. Verify the integration when the first feature PR is marked ready.
