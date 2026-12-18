# Feature 002 — Technical plan

Status: bounded backend implementation approved and implemented; acceptance reconciliation in progress; frontend approval pending. Baseline: 4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c. Constitution v1.0.0. Scope and C001–C006 approved.

## Architecture and boundaries
Preserve React 18, React Router, Express, Prisma 5, MongoDB and Socket.IO. Existing 18-file frontend candidate is pre-existing evidence, not approved implementation. Keep backup and review exact diff. No dependency upgrades, production access, publication or unrelated refactoring.

## Work sequence
1. Inventory current source, test harness, lockfiles, runtime and isolated images. Record candidate diff and compare against backup; inspect exact security tests before editing. FR-015–017.
2. Correct SavedPost model and generate Prisma client in isolated environment. Rehearse old-to-new indexes with synthetic data; verify uniqueness and recovery. FR-001,013–014.
3. Add authenticated explicit PUT/DELETE operations, preserve legacy POST toggle, validate IDs and existence, scope all writes to verified caller. Use transactional User/Post revision fencing, composite uniqueness and scoped deleteMany. Retry only P2034 conflicts, at most three attempts. Do not automatically replay unexpected P2002 or ambiguous outcomes. Inspect deletion behavior and race with property removal; do not claim referential integrity from MongoDB alone. FR-002–004.
4. Batch saved-state lookup for search; annotate detail and profile consistently, prevent shared caching. Avoid N+1 lookups. FR-004.
5. Integrate explicit desired-state calls into cards and detail, guard pending operations synchronously, revalidate loaders and reject stale session results. Profile saved list refreshes; failed reads show unknown state, not false success. FR-005–006.
6. Review context separation, persisted JSON parsing, protected navigation, loader errors, chat selection/session fencing, deduplication, socket cleanup and renewal. Correct mobile toggle, local image fallback, nullable detail/owner data and affected accessibility. Defer new messaging workflow. FR-006–012.
7. Qualify exact candidate with synthetic DB, existing security/socket checks, browser matrix, lint/build and secret scanning. Record all failures and blockers. FR-014–017.

## Expected source scope
api/prisma/schema.prisma; api/controllers/user.controller.js and post.controller.js; user routes; existing API tests and bounded integration tests. Client existing candidate files plus singlePage, profilePage, list and narrowly necessary shared helpers/tests. Exact file inventory and test locations to be established in tasks. Socket source changes are not assumed; any needed change requires review of SEC-003 invariants. No lockfile changes without approval.

## Constitution gates
Scope, clarification and bounded backend implementation approved. Final consistency reconciliation and separate frontend approval remain required. No production database operations. Historical evidence remains immutable. Public release HOLD for outstanding security containment. Commit/merge/push/deploy each require approval.

## Risks and holds
Mongo image/version, browser executable, test harness and exact runtime availability unverified. Legacy toggle is not retry-safe; new frontend must not use it. Opposing concurrent writes do not guarantee last user intent across devices. Property deletion race requires explicit verification. Stop on unexpected indexes, duplicates, orphans, security regression, or scope expansion.

## BR04 — Backend reconciliation

Approved transaction fencing supersedes explicit duplicate-key reconciliation. Account deletion removes saved associations transactionally only when no owned properties or chat memberships exist; otherwise HTTP 409 preserves dependencies. No new destructive cascades. Property and chat creation acquire User fences. Property deletion removes saved associations and PostDetail transactionally.

Aggregate acceptance: 150/150 checks; counts may overlap. Message atomicity, malformed property IDs, runtime reconstruction and full-stack acceptance remain open.

## BC02 - Current implementation disposition

This section supersedes earlier pending backend
qualification statements.

Approved backend scope includes authentication response
protection, User/Post revision fencing, saved-property
operations, dependency-protected account deletion,
transactional property deletion, participant-fenced chat
creation, atomic message persistence and malformed
property identifier handling.

BR07 runtime reconstruction and backend acceptance passed.
No dependency upgrades or production migration performed.

Frontend, socket, browser and full-stack security
qualification remain pending.
