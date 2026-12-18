# Feature 002 — Implementation tasks

Status: bounded backend implementation approved; frontend approval pending. Baseline `4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c`. C001–C006 approved. All tasks initially unchecked. P0 gates block dependent work. Preserve the 18-file pre-existing candidate and historical evidence. Paths below are expected scope; confirm exact inventory before editing. New helper/test filenames are proposed, not existing files.

## A — Read-only qualification (P0)
- [ ] T001 Record branch, HEAD, tracked/untracked inventory, candidate hashes and compare external backup (FR-016–017).
- [ ] T002 Inspect API routes/controllers/schema, auth/cache middleware, existing test mocks and deletion paths; record exact affected paths (FR-002–004,015).
- [ ] T003 Inventory Node/Yarn, Docker image IDs, MongoDB replica-set capability, browser executable, socket harness and lockfiles; no credentials or env dumps (FR-014–016).
- [x] T004 Resolve property deletion race design, legacy toggle compatibility and cache policy; hold if requirements conflict or scope expands (FR-002–004).
- [ ] T005 Review tasks/spec/plan/contracts against constitution, record findings, obtain explicit implementation approval before B–I execution (FR-017).

## B — Data integrity (US1; after A)
- [x] T006 Prepare isolated synthetic replica set, non-root application containers, internal network and no host mounts; verify target and record versions (FR-014).
- [ ] T007 Seed old-schema fixtures; inspect collection indexes, duplicate pairs and orphans; stop on unexpected findings; snapshot synthetic data (FR-013–014).
- [x] T008 Edit api/prisma/schema.prisma: remove individual unique constraints, retain pair uniqueness, add non-unique postId index; generate Prisma client (FR-001,013).
- [ ] T009 Rehearse index transition only on verified synthetic target; inspect resulting indexes and counts, preserve pair uniqueness; rehearse snapshot recovery separately (FR-013–014).
- [x] T010 Prove two users/two properties, duplicate prevention and scoped removal using real MongoDB; record results (SC-001).

## C — API (US1; after B)
- [x] T011 Add tests for explicit PUT/DELETE, auth, invalid IDs, missing posts, repeated/concurrent same-state requests, opposing operations and deletion races; retain legacy tests (FR-002–004,015).
- [x] T012 Implement verified-caller explicit operations in api/controllers/user.controller.js and api/routes/user.route.js (confirm path); transactional User/Post fencing, composite uniqueness, bounded P2034 retries and scoped deleteMany; preserve legacy POST response and document non-idempotence (FR-002–003).
- [x] T013 Implement deletion-race policy approved in T004; test orphan prevention or approved bounded semantics; do not silently assume MongoDB foreign keys (FR-002–003).
- [x] T014 Annotate search via batched caller lookup and detail in api/controllers/post.controller.js; anonymous/invalid optional auth false; no cross-user leakage (FR-004).
- [x] T015 Annotate profile own/saved posts and enforce private/no-store cache policy on personalized reads; verify existing response shapes and security middleware (FR-004).
- [x] T016 Run real DB/API cases including legacy compatibility, failure recovery and concurrent operations; record zero unintended writes (SC-002–003).

## D — Saved-state UI (US1; after C)
- [ ] T017 Add bounded shared save-state logic if needed; use explicit operations, synchronous pending guard, session/operation fencing and authoritative recovery; no new state dependency (FR-005).
- [ ] T018 Reconcile client/src/component/card/card.jsx and client/src/routes/listPage/listPage.jsx; preserve isSaved and item identity; remove stale state and unsafe retries (FR-004–005).
- [ ] T019 Update client/src/routes/singlePage/singlePage.jsx: unauthenticated early return, pending guard, confirmed state and error recovery (FR-005–006).
- [ ] T020 Update client/src/routes/profilePage/profilePage.jsx and list consumer as needed; revalidate relevant loaders after mutation; discard stale account responses (FR-005).
- [ ] T021 Verify search/detail/profile consistency after save, unsave, refresh, failure and account switch (SC-003).

## E — Auth/session (US2; after A, coordinate D)
- [ ] T022 Review AuthContext.jsx, AuthContextProvider.jsx, main.jsx and layout/layout.jsx; safely parse persisted state, preserve provider order and server auth (FR-006).
- [ ] T023 Review loginPage/login.jsx and profile logout; safe error feedback, synchronous duplicate guard and confirmed logout (FR-006,011).
- [ ] T024 Verify public/protected navigation, malformed storage, valid/invalid login, throttling, logout and protected API denial (SC-004).

## F — Chat/socket (US3; after A, coordinate E)
- [ ] T025 Review chat/chat.jsx: selection and session fencing, same-chat reopen, delayed fetch/send, message deduplication and fetch/event overlap (FR-007).
- [ ] T026 Review SocketContext.jsx, SocketContextProvider.jsx and main.jsx: cleanup, reconnect, renewal and session changes; preserve signed ticket and replay controls; socket server edits require scope review (FR-008).
- [ ] T027 Verify two synthetic participants, multiple conversations, delayed results, duplicate events, read-state behavior, disconnect/reconnect, renewal and logout; unauthorized delivery denied (SC-004,007).

## G — Discovery/accessibility (US4; after A, coordinate D)
- [ ] T028 Review client/src/library/loaders.js and route consumers: preserve query parameters, loading/error/empty states and encoded IDs (FR-009).
- [ ] T029 Correct listPage/listPage.jsx and toggle/Toggle.jsx selected view; verify map resize behavior (FR-010).
- [ ] T030 Correct pin/pin.jsx, card/card.jsx and detail image handling with local fallback; handle nullable owner/details; avoid new external placeholders (FR-010).
- [ ] T031 Review affected controls for keyboard, names and status feedback; disable/remove misleading inert messaging controls without adding workflow; review remaining candidate files for unintended changes (FR-011–012,017).
- [ ] T032 Verify mobile 375/768 and desktop 1440 widths, empty/error/image cases and keyboard controls (SC-005).

## H — Exact candidate qualification (after B–G)
- [ ] T033 Record exact candidate digest, file inventory, dependency/runtime versions and isolated environment; verify no unauthorized source/lockfile changes (FR-016–017).
- [ ] T034 Run complete existing backend security suite and new tests; historical floor 53, record actual counts and all skips (SC-007).
- [ ] T035 Run complete applicable socket checks; historical floor 13, record actual counts and all skips (SC-007).
- [ ] T036 Run client yarn lint and yarn build; zero lint warnings/errors; record build warnings separately (SC-006).
- [ ] T037 Run real database and browser acceptance matrix US1–US4 against exact candidate; record failures, unavailable tooling and evidence (SC-001–005).
- [ ] T038 Run applicable secret scanning and diff/whitespace review; do not expose secret values (SC-008).

## I — Review and disposition (after H)
- [ ] T039 Produce verification.md with exact commands, identities, results, requirements traceability and blockers; preserve historical evidence (FR-016).
- [ ] T040 Review security invariants, index recovery, API compatibility, candidate scope and all mandatory gates; hold on failure or missing evidence (FR-015–017).
- [ ] T041 Obtain explicit owner approval for local commit; no merge/push/deploy or production index operations. Public release remains HOLD pending historical security remediation (SC-008).

## Dependencies and execution rules
A precedes implementation. B precedes C; C precedes D. E/F/G may be designed independently but shared files must be integrated serially and reviewed. H runs against the combined exact candidate, not independent passing fragments. I follows H. No task is complete without evidence. If infrastructure is missing, stop and seek approval for acquisition; no production substitutes. No automatic deletion of duplicate/orphan records. No new dependencies or production migration in this feature.

## BR04 — Backend reconciliation

Backend task evidence is retained under verification/. T001–T003, T005, T007 and T009 remain open for final reconciliation. T034 remains open for combined candidate regression despite current 70/70 backend regression. BR05 message atomicity, BR06 malformed property IDs and BR07 runtime reconstruction remain open. Frontend, socket, browser, security and final owner approval tasks remain open. No task completion authorizes a commit or release.

## BC02 - Backend evidence reconciliation

BR01-BR07: PASS for tested scope.

T001: backend inventory and frontend backup verified.
T002: affected backend paths inspected; final review
limitations remain recorded.
T003: backend runtime and database qualified; remaining
socket and browser qualification stays open.
T005: backend approval recorded; combined consistency
and frontend approval remain outstanding.
T007/T009: synthetic index transition and logical
recovery evidence retained; production recovery unqualified.
T034: backend regression 70/70 passed; repeat against
the combined final candidate during full-stack qualification.

Existing unchecked combined-scope tasks remain open.
No commit or release authorization is implied.
