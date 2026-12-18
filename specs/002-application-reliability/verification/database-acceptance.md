# Feature 002 — Database Qualification Evidence

Date: 2026-12-18
Branch: 002-application-reliability
Baseline: 4bbdc96055cc2ccb2824e3b4cb7dd21d2edcd42c

## Qualified Environment

- Node.js: 22.24.0
- Yarn: 1.22.22
- Prisma CLI and Client: 5.13.0
- MongoDB: 7.0.50
- Architecture: Linux ARM64
- Replica set: rs0
- Network: reactestate-002-isolated
- Runtime image:
  sha256:b51161531c454ffbe3eb89d6944dac931a8ba073072347cbe514077d7f86d758

## Stage 1 — Schema and Index Integrity

Status: PASS

- Original uniqueness defect reproduced.
- Individual unique indexes removed.
- Composite unique index preserved.
- Non-unique postId index created.
- Existing associations preserved.
- Multiple users and properties supported.
- Duplicate associations rejected.
- User-specific association removal verified.
- Repository schema correction applied.
- Git whitespace validation passed.

Database:
reactestate_002_stage1_1797628371_5889

Harness:
verification/db-stage1.sh

SHA-256:
93ad75ffbea6a1f67ec6927b1f72be604988add23dd919ce01b14efe06a78f64

## Stage 2A — Save-First Ordering

Status: PASS

- Save transaction committed.
- Stale deletion encountered write conflict.
- Fresh deletion removed property and associations.
- No orphaned saved properties remained.

Database:
reactestate_002_stage2a_6b25a2a9db8f6958701f2305

## Stage 2B — Delete-First Ordering

Status: PASS

- Delete transaction committed first.
- Stale save encountered write conflict.
- Fresh transaction detected missing property.
- No orphaned associations remained.
- Aborted revision and insertion reverted.

Database:
reactestate_002_stage2b_6b25a2cd95c16032231c6e5c

## Stage 2C — Prisma Transactions

Status: PASS

- Interactive transaction commit verified.
- Committed record persisted.
- Callback error propagated.
- Aborted insertion and update reverted.
- Competing write conflict classified as P2034.
- Winning transaction preserved.
- Fresh transaction retry committed.

Databases:
reactestate_002_stage2c_retry_1797628672_1
reactestate_002_conflict_1797628704_1

## Stage 2D — Logical Recovery

Status: PASS

- Valid many-to-many fixtures created.
- Logical snapshot captured.
- Legacy userId unique index rejected.
- Legacy postId unique index rejected.
- Original associations preserved.
- Snapshot records restored exactly.
- Restored composite uniqueness enforced.

Source:
reactestate_002_stage2d_6b25a340340a89ce93b7b66c

Recovery:
reactestate_002_recovery_6b25a340340a89ce93b7b66c

## Known Test Harness Corrections

- CommonJS runner changed from .js to .cjs.
- Legacy mongosh assert.eq replaced.
- Unsupported transactional ping replaced with
  actual Prisma model writes.

Successful replacement experiments supersede
the failed probes. Failed databases are retained.

## Limitations

- Synthetic experiments only.
- No production database inspected or modified.
- Logical recovery is not full disaster recovery.
- Application controllers remain unverified.
- Automatic bounded retries remain unimplemented.
- Permanent property revision field not approved.
- Authorization and dependent-record cleanup pending.
- Prisma commit/rollback probe was executed inline;
  standalone harness retention remains outstanding.
- Runtime image reproducibility remains outstanding.

## Disposition

Database qualification: PASS
Application integration: PENDING
Production migration: HOLD
Public release: HOLD
Commit authorization: NOT GRANTED
