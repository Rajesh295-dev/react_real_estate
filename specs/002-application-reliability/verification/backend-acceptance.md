# Backend Acceptance and Qualification

Date: 2026-12-18
Feature: 002 - Application Reliability
Branch: 002-application-reliability
Baseline: 4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c

## 1. Implementation scope

- Correct SavedPost composite uniqueness and indexing.
- Explicit idempotent save and unsave endpoints.
- Preserve legacy saved-property toggle compatibility.
- Account-specific saved-state responses.
- Private response caching.
- Optional User and Post revision fields.
- Bounded transaction conflict retries.
- Transactional saved-association cleanup.
- Dependency-protected account deletion.
- Property creation and chat participant transaction fencing.
- Internal revision and password response protection.

## 2. Account deletion policy

Owner-approved Option A:

- Accounts without dependencies may be deleted.
- Existing saved associations are removed transactionally.
- Owned properties block deletion with HTTP 409.
- Existing chat membership blocks deletion with HTTP 409.
- Rejected deletion preserves dependent records and revisions.
- Property creation and chat creation acquire User fences.
- No destructive cascade policy is introduced.

Ownership transfer, account anonymization, and conversation
retention redesign are outside this implementation scope.

## 3. Acceptance evidence

### Historical qualification

- Original security regression: 53/53.
- Transaction regression: 17/17.
- Combined regression before lifecycle correction: 70/70.
- Initial final HTTP integration: 40/40.
- Historical concurrency qualification: 25/25.

The historical 25-check harness exposed ownerless properties
and retained deleted-account chat membership.

Those behaviors are superseded by the approved HTTP 409 policy.
Historical test files remain unchanged.

### Latest candidate qualification

- Account lifecycle acceptance: 50/50.
- Property concurrency qualification: 23/23.
- Latest offline regression: 70/70 PASS.
- Failed, skipped, cancelled and todo tests: zero.
- Service-level rollback and recovery: 7/7 PASS.
- Prisma schema validation: PASS.
- Prisma client generation: PASS.
- Synthetic index initialization: PASS.
- Whitespace validation: PASS.

Consolidated acceptance: 150/150 aggregate checks passed.

Suite counts may overlap. No distinct-check total is asserted.
This evidence does not establish production readiness.

### Synthetic databases

Lifecycle acceptance:
reactestate_002_api_1797630229_65074

Concurrency qualification:
reactestate_002_api_1797630263_69187

Historical failed harness compilation:
reactestate_002_api_1797630186_61519

The failed harness compilation was caused by a duplicate
JavaScript variable declaration, corrected without weakening
acceptance assertions.

## 4. Runtime qualification

Qualified immutable local Docker image:

sha256:482ca1c8af4e90dc7570247973ce4270726fe52f0b4eb26736d4734e194e550a

Runtime characteristics:

- Linux ARM64.
- Node.js 22.24.0.
- Yarn 1.22.22.
- Prisma CLI and Client 5.13.0.
- MongoDB 7.0.50 replica set.
- bcrypt 5.1.1 native module.

Database network: reactestate-002-isolated.
Database container: reactestate-002-mongo.
Replica set: rs0.

Regression execution uses network isolation.
Database integration uses an internal Docker network.
All database fixtures are synthetic.

### Runtime preparation history

The original runtime required Prisma engine preparation.

Prepared engine image:

sha256:b51161531c454ffbe3eb89d6944dac931a8ba073072347cbe514077d7f86d758

The bcrypt native module was subsequently rebuilt offline
using the existing Node headers and compiler toolchain.

Preparation environment:

- npm_config_nodedir=/usr/local
- npm_config_build_from_source=true
- npm_config_offline=true
- npm_config_python=/usr/bin/python3

Preparation command, from the bcrypt package directory:

node ../@mapbox/node-pre-gyp/bin/node-pre-gyp rebuild --build-from-source

The resulting local runtime was qualified using bcrypt
hash/compare checks and Prisma client generation.

This documents the preparation history. It does not establish
a reproducible clean-room Docker image build.

## 5. Conflict handling

The shared transaction utility retries P2034 conflicts with
a maximum of three attempts.

P2002, P2028, P2025 and ambiguous commit outcomes are not
automatically retried.

Same-pair concurrent saves passed integration qualification
using transaction fences and composite uniqueness.

Owner decision: APPROVED on 2026-12-18.

Transaction fencing, composite uniqueness and bounded P2034
retries replace the original explicit duplicate-key
reconciliation requirement for reviewed application write paths.

Unexpected P2002 failures remain errors.
Ambiguous transaction outcomes must not be automatically replayed.

This approval does not waive concurrency, security,
data integrity or production release gates.

## 6. Limitations and release gates

- Concurrency coverage is sampled, not exhaustive.
- Some integration tests invoke controllers directly.
- Existing orphan records are not remediated.
- Production database migration remains unqualified.
- Runtime clean-room reconstruction remains unverified.
- Frontend and browser integration remain pending.
- Final source review and full-stack security gates remain pending.
- Historical credential remediation remains a separate release gate.

## 7. Disposition

Backend implementation: COMPLETE for the tested scope.
Account lifecycle acceptance: PASS.
Property concurrency acceptance: PASS.
Runtime preparation documentation: RECORDED.
Final backend reconciliation: CONDITIONAL.

Commit authorization: NOT GRANTED.
Push authorization: NOT GRANTED.
Production deployment: HOLD.
Public release: HOLD.


## 8. Final regression and service rollback evidence

### BR01 - Final offline regression

Status: PASS.

- Tests: 70.
- Passed: 70.
- Failed, skipped, cancelled and todo: zero.
- Existing backend source manifest: verified.
- Runtime: Node.js 22.24.0 and Yarn 1.22.22.
- Network: none.

Evidence: backend-regression-final.tap

SHA-256:
9e8190911c7413f835ae62e46057d6bd270edb616aba2202c2cfea7e746f41e7

### BR02 - Service-level rollback and recovery

Status: PASS (7/7).

Synthetic database:
reactestate_002_api_1797630992_91165

Harness:
api/tests/integration/service-rollback-acceptance.mjs

Evidence:
service-rollback-acceptance.log

SHA-256:
af4f678b8efcc493ea357da31b45fad67f18e6ae9b350e81eee4786787a654aa

Verified:

- Synthetic fixture initialization.
- Invalid property revision rejection.
- User revision rollback.
- Property revision preservation.
- Absence of partial saved associations.
- Recovery through a valid service operation.
- Consistent recovered database state.

This test invokes the application service directly.
HTTP error handling is not independently qualified by this test.

### Remaining reconciliation

- Formal specification, plan and task alignment.
- Final backend source review.
- Message persistence and metadata atomicity review.
- Malformed property ID response qualification.
- Runtime reconstruction and full-stack acceptance.

Commit, push, deployment and public release remain unauthorized.

## BC02 - Current backend acceptance

BR07 supersedes earlier conditional runtime status.

Regression: 70/70.
Account lifecycle: 50/50.
Property concurrency: 23/23.
Service rollback: 7/7.
Message atomicity: PASS.
Property identifier acceptance: PASS.

Aggregate numbered checks: 150/150, with overlapping coverage.
Backend source integrity: 41/41.

See backend-checkpoint-review.md and retained br07 evidence.
Final checkpoint review and commit approval remain pending.
Production and public release remain on HOLD.
