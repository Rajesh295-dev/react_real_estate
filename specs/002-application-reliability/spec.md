# Feature Specification: Application Reliability and Property Data Integrity

**Feature Branch**: `002-application-reliability`
**Created**: 2026-12-18
**Status**: Backend implementation approved and implemented; acceptance reconciliation in progress; frontend approval pending
**Baseline**: `4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c`
**Governance**: ReactEstate Constitution v1.0.0; SEC-001–003

## Purpose and baseline

Restore reliable property saving, authentication navigation, property discovery and messaging while preserving the existing React, Express, Prisma, MongoDB and Socket.IO architecture. The existing candidate (15 modified tracked files and three untracked frontend files) predates this specification. Preserve and review it rather than represent it as approved implementation. Its lint and build passed; functional qualification is pending. Historical security evidence records 53 backend tests and 13 socket checks; these are not current candidate results.

## User Scenarios & Testing

### US1 — Save and manage properties (P1)
As an authenticated user, I can save multiple properties, remove individual saved properties and see consistent saved status across search, details and profile.

**Independent test**: Use two synthetic users and two properties in an isolated database.

**Acceptance scenarios**:
1. Given user A and properties X and Y, saving both creates two distinct records.
2. Given A saved X, user B can also save X without affecting A.
3. Repeated or concurrent requests to save the same pair cannot create duplicate records.
4. Removing A's saved X preserves A's saved Y and B's saved X.
5. Search, details and profile agree with confirmed server state after mutation and refresh.
6. Invalid identifiers, missing properties and unauthenticated mutations are rejected without unintended writes.
7. A failed or ambiguous mutation does not display an unconfirmed success; the user can recover by checking authoritative state.

### US2 — Authenticate and navigate reliably (P1)
As a visitor or returning user, I can access public pages, sign in and reach protected pages only with appropriate authentication.

**Independent test**: Exercise public navigation, protected navigation, valid/invalid login and logout with synthetic accounts.

**Acceptance scenarios**:
1. Unauthenticated protected navigation redirects to login; protected API data remains inaccessible.
2. Successful login establishes the existing authenticated session and appropriate navigation.
3. Invalid login and throttling provide safe, accessible feedback without disclosing account existence; duplicate submissions are prevented.
4. Logout clears client session state after confirmed server logout; errors do not falsely report success.
5. Malformed persisted client state does not crash startup or establish authorization.

### US3 — Exchange messages reliably (P1)
As an authenticated conversation participant, I can send and receive messages without duplicates or cross-conversation contamination.

**Independent test**: Use two synthetic participants, multiple conversations and controlled delayed responses.

**Acceptance scenarios**:
1. A delayed response from a previously selected conversation cannot replace the active conversation or reset its draft.
2. Duplicate delivery events do not duplicate visible messages.
3. A send in progress cannot be accidentally submitted twice; ambiguous failure is reported without unsafe automatic retries.
4. Closing, switching or reopening conversations preserves correct message association and read-state handling.
5. Socket reconnect, ticket renewal and logout preserve existing authentication and cleanup controls; unauthorized messages are rejected.

### US4 — Discover properties reliably (P2)
As a visitor, I can search, switch between list and map on mobile and view properties even when images or requests fail.

**Independent test**: Exercise search and detail routes with synthetic success, empty and error responses at desktop and mobile widths.

**Acceptance scenarios**:
1. Search parameters are preserved and loading, empty and error states are distinguishable.
2. Mobile list/map controls accurately indicate and select the displayed view.
3. Missing or broken images produce a stable local fallback without unnecessary third-party requests.
4. Missing optional owner or property-detail data does not crash the page.
5. Affected controls are keyboard accessible, labeled and communicate pending/error states.

### US5 — Maintain and verify the application (P2)
As a maintainer, I can reproduce lint, build and regression checks and trace the reviewed changes to approved requirements.

**Independent test**: Qualify the exact candidate using the documented runtime and isolated synthetic fixtures.

**Acceptance scenarios**:
1. Existing security and socket controls remain intact and their complete applicable regression suites pass.
2. Frontend lint passes with zero warnings and production build succeeds; existing build warnings are separately recorded.
3. Context/provider separation preserves existing session and socket behavior.
4. Verification identifies exact source, runtime, commands, results and limitations; unrelated changes are excluded.

## Edge cases

- Duplicate, concurrent and out-of-order save requests; lost responses; session changes during requests; deleted or missing properties.
- Existing database indexes that differ from the schema, duplicate or orphaned historical records, and failed index transitions.
- Rapid chat switching including reopening the same conversation; messages arriving during initial fetch; disconnected sockets; expired tickets; logout during pending operations.
- Empty search results, malformed URL parameters, failed loaders, missing images, optional related records, viewport changes and keyboard navigation.

## Functional Requirements

- **FR-001**: Saved properties MUST support many users per property and many properties per user, with at most one record per user-property pair.
- **FR-002**: Saved-property writes MUST authenticate the caller, derive identity from the verified session, validate identifiers and handle missing properties without unintended writes.
- **FR-003**: Concurrent and repeated mutations MUST preserve uniqueness and provide documented deterministic semantics; ambiguous outcomes MUST be recoverable through authoritative reads.
- **FR-004**: Search, detail, profile and mutation responses MUST provide consistent saved-state semantics without exposing other users' private saved records. Anonymous reads MUST not disclose personalized state.
- **FR-005**: Affected frontend save controls MUST prevent accidental duplicate submission and reconcile state after successful, failed or ambiguous requests, including profile list refresh.
- **FR-006**: Protected navigation, login and logout MUST preserve existing server authorization, safe feedback and session handling; invalid persisted state MUST be handled safely.
- **FR-007**: Chat operations MUST associate asynchronous results and events with the correct conversation and session, deduplicate visible messages and handle failures safely.
- **FR-008**: Existing socket ticket authentication, renewal, signed delivery, recipient validation and replay controls MUST not be weakened.
- **FR-009**: Property loaders MUST preserve valid query parameters and present appropriate loading, empty and error states.
- **FR-010**: Mobile map/list controls MUST reflect the selected view; missing images and optional related data MUST have safe fallback behavior.
- **FR-011**: Affected interactive controls MUST support keyboard operation, accessible names and understandable status feedback.
- **FR-012**: The reviewed frontend MUST pass lint and production build without introducing unrelated framework or dependency changes.
- **FR-013**: The data model MUST remove individual uniqueness restrictions on saved-property foreign keys, preserve pair uniqueness and support property-based lookup. The technical plan MUST specify index transition and recovery checks.
- **FR-014**: Database verification MUST use isolated synthetic data and demonstrate actual database behavior, not solely mocked responses. No production database operation is authorized.
- **FR-015**: All existing applicable security and socket regression checks MUST be retained and pass; new tests MUST cover affected behaviors.
- **FR-016**: Verification MUST record exact candidate identity, runtime, isolation, results and outstanding limitations without altering historical evidence.
- **FR-017**: Implementation MUST preserve unrelated behavior and the pre-existing candidate until reviewed; scope changes and consequential operations require owner approval.

## Key Entities

- **User**: Authenticated account owning zero or more saved-property associations.
- **Property**: Existing property record that may be saved by multiple users.
- **SavedPost**: Association between exactly one user and one property, uniquely identified by that pair.
- **Saved state**: Authoritative per-user relationship status, represented consistently across affected interfaces.
- **Conversation / Message**: Existing participant-scoped records with authenticated delivery and read state.
- **Verification evidence**: Candidate-specific record of test inputs, execution environment and outcomes.

## Success Criteria

- **SC-001**: All four multi-user/multi-property create, duplicate prevention and removal scenarios in US1 pass against an isolated MongoDB instance.
- **SC-002**: Invalid, unauthenticated, missing-property and concurrency cases pass with zero unintended saved records and zero duplicate pairs.
- **SC-003**: Search, detail and profile saved-state checks agree after save, unsave, refresh and ambiguous-response recovery.
- **SC-004**: All defined authentication and messaging acceptance scenarios pass, including delayed responses and duplicate events.
- **SC-005**: Mobile list/map selection and loading/error/image fallback scenarios pass at representative mobile and desktop widths; affected controls pass keyboard and accessible-name checks.
- **SC-006**: Frontend lint reports zero errors and warnings; production build exits successfully.
- **SC-007**: Complete current backend security suite and applicable socket checks pass with no unexplained skipped or failed mandatory tests; historical minimum evidence is 53 backend and 13 socket checks.
- **SC-008**: Zero unauthorized production access, database changes, unrelated source changes or publication operations; all mandatory gates have traceable evidence before release approval.

## Clarifications — approved 2026-12-18

- C001: PUT and DELETE `/users/saved/:postId` set explicit desired state; retain POST `/users/save` as legacy toggle. Successful explicit writes return `postId` and `isSaved`. Conflicting operations follow database execution order, not response arrival order.
- C002: Public reads return boolean `isSaved`, false for anonymous or invalid optional authentication; protected writes require valid authentication. Personalized responses must not enter shared caches.
- C003: Use existing React Context and React Router revalidation; reject stale results after account changes and reconcile affected views.
- C004: Remove individual unique indexes, retain pair uniqueness and add non-unique postId index. Rehearse using isolated synthetic MongoDB replica set; hold on duplicates or orphans. Production migration is not authorized.
- C005: Reuse existing tooling; qualify Node 22.24.0/Yarn 1.22.22, backend/socket suites, lint/build and browser checks at 375, 768 and 1440px. New dependencies require approval.
- C006: Defer new messaging workflows; disable or remove misleading inert controls while preserving existing chat.

## Assumptions, dependencies and exclusions

- Existing architecture, public route compatibility and SEC-001–003 security controls are retained. Node.js 22.24.0 and Yarn Classic 1.22.22 are the historical qualified baseline; current qualification must be recorded.
- Existing Docker images are available, but container source freshness, isolation and database test infrastructure must be qualified. Use synthetic credentials, no host mounts and no external network access during application verification; database tests require a controlled isolated local network or equivalent.
- Actual production indexes and data integrity are unknown. Schema edits and isolated index rehearsals are distinct from production migration. No production index changes, database access, credential access or deployment are authorized.
- Dependency upgrades, framework migration, major redesign, new external integrations, AI features, Sass modernization and broad performance work are excluded.
- Historical credential containment and rotation remain a separate operational security obligation and public-release blocker.
- No commit, merge, push or deployment without explicit approval. Scope approval does not constitute implementation approval; clarification, plan, tasks and consistency analysis must precede implementation authorization.

## BR04 — Backend reconciliation

User and Post retain optional integer revision fields defaulting to zero; missing/null historical revisions are supported. Saved-property mutations acquire both fences in one transaction. Account deletion removes saved associations transactionally only when no owned properties or chat memberships exist; otherwise HTTP 409 preserves dependencies. No new destructive cascades. Property and chat creation acquire User fences. Property deletion removes saved associations and PostDetail transactionally.

No production migration, frontend implementation or Git publication is authorized by this reconciliation.

## BC02 - Backend checkpoint status

Backend acceptance passed for the tested scope.
BR01-BR07 are qualified. The final BR07 candidate
contains 41 verified backend files.

The approved requirements remain unchanged.
Frontend implementation and combined acceptance
remain pending. See verification/backend-checkpoint-review.md.
