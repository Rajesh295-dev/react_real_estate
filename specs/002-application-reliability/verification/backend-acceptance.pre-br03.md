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
- Latest offline regression command: successful exit.
- Latest explicit TAP count: not included in retained excerpt.
- Prisma schema validation: PASS.
- Prisma client generation: PASS.
- Synthetic index initialization: PASS.
- Whitespace validation: PASS.

Expected consolidated total: 143 checks.
Expected distinct total: 129 checks after removing 14 repeated
integration checks.

The latest explicit regression count must be retained before
claiming the complete 143/143 result as independently evidenced.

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
