---
description: "Repository hygiene implementation tasks"
---

# Tasks: Repository Hygiene and Reproducibility

**Input**: Design documents from specs/001-repository-hygiene/

**Prerequisites**: Approved spec.md, plan.md, research.md,
data-model.md and quickstart.md.

**Baseline**: 1512f9376eaf71e490bb912972d6001465bcc336

**Tests**: Mandatory inventory, integrity, installation, build and
security regression verification.

**Organization**: Tasks are grouped by approved user story.

## Format: [ID] [P?] [Story] Description

- Sequential task IDs identify execution order.
- Story labels map tasks to approved requirements.
- Parallel execution is permitted only for independent operations.
- Record results in specs/001-repository-hygiene/verification.md.
- Mark tasks complete only when supporting evidence exists.

## Path Conventions

All application paths are relative to the repository root.
Temporary evidence containing local file metadata must remain
outside the tracked repository.

## Phase 1: Setup

**Purpose**: Establish the protected implementation baseline.

- [x] T001 Verify branch, integration commit, security ancestry and approved planning documents in specs/001-repository-hygiene/.
- [x] T002 Capture tracked inventory and classify api/node_modules/, client/node_modules/, socket/node_modules/, client/dist/ and the three tracked .DS_Store files.
- [x] T003 Record local generated-file existence, content hashes and symlink targets in private temporary evidence outside the repository.

## Phase 2: Foundational

**Purpose**: Establish acceptance checks and safe verification boundaries.

- [x] T004 Create specs/001-repository-hygiene/verification.md with environment, baseline, acceptance checks and result fields.
- [ ] T005 Execute pre-cleanup inventory and ignore-rule checks against .gitignore and the three service directories; record expected failures before changes.
- [ ] T006 Prepare isolated verification inputs from approved tracked source in api/, client/ and socket/, excluding local credentials and installed dependencies.

**Checkpoint**: Baseline and verification boundaries established.

## Phase 3: User Story 1 - Inspect a Professional Source Repository (P1)

**Goal**: Remove generated clutter from version control.

**Independent Test**: Zero tracked dependencies, frontend build output
and .DS_Store files; original source and assets preserved.

- [x] T007 [US1] Add generated-file exclusions to .gitignore without excluding legitimate source or configuration examples.
- [x] T008 [US1] Untrack api/node_modules/, client/node_modules/ and socket/node_modules/ using index-only removal; preserve local files.
- [x] T009 [US1] Untrack .DS_Store, client/.DS_Store and client/src/.DS_Store without deleting local copies.
- [x] T010 [US1] Reproduce client/dist/ in the isolated environment using the qualified client lockfile and client/package.json; verify public assets before index-only removal of client/dist/.
- [x] T011 [US1] Verify generated-file inventory and record reduction against the baseline in specs/001-repository-hygiene/verification.md.

**Checkpoint**: Clean source inventory with local files preserved.

## Phase 4: User Story 2 - Reproduce the Development Environment (P1)

**Goal**: Qualify one reproducible dependency configuration per service.

**Independent Test**: Clean installations, frontend build and all
39 existing security regression tests succeed.

- [x] T012 [US2] Compare manifests and lockfiles in api/, client/ and socket/; inspect lifecycle scripts and deployment compatibility without exposing credentials.
- [x] T013 [US2] Qualify Node.js 22 and Yarn Classic 1.22.22 using isolated frozen installations for api/yarn.lock, client/yarn.lock and socket/yarn.lock.
- [x] T014 [US2] Verify client/package.json production build from retained source; reuse exact matching T010 evidence where valid.
- [x] T015 [US2] Verify native dependency initialization and Prisma generation in api/ without connecting to production databases.
- [x] T016 [US2] Execute all 39 regression tests in api/tests/ and record actual results; verify socket/app.js startup with synthetic configuration.
- [x] T017 [US2] Remove api/package-lock.json, client/package-lock.json and socket/package-lock.json only after successful qualification and deployment compatibility review.
- [x] T018 [US2] Document verified runtime, package manager and installation commands in readme.md and specs/001-repository-hygiene/quickstart.md.

**Checkpoint**: One qualified lockfile per service and reproducible
build/test evidence.

## Phase 5: User Story 3 - Preserve Existing Engineering Work (P1)

**Goal**: Prove that cleanup has not damaged the original project.

**Independent Test**: Source, assets, local generated files and
security checkpoint ancestry match the approved baseline.

- [ ] T019 [US3] Compare candidate application source in api/, client/src/, client/public/ and socket/ against the integration baseline; reject unauthorized changes.
- [x] T020 [US3] Compare local generated-file existence, content hashes and symlink targets against T003 evidence; record results in specs/001-repository-hygiene/verification.md.
- [x] T021 [US3] Verify security checkpoint ancestry, api/tests/ and .specify/memory/constitution.md remain intact.

**Checkpoint**: Original engineering work preserved.

## Phase 6: User Story 4 - Maintain a Clean Repository (P2)

**Goal**: Prevent generated clutter and local credentials from returning.

**Independent Test**: Representative generated and sensitive paths
are ignored while legitimate source paths remain eligible.

- [ ] T022 [US4] Consolidate redundant ignore rules across .gitignore, api/.gitignore, client/.gitignore and socket/.gitignore while preserving existing protections.
- [ ] T023 [US4] Verify ignore behavior for dependency directories, build output, caches, logs, environment files and .DS_Store paths using git check-ignore.
- [ ] T024 [US4] Verify source files, public assets and safe configuration examples remain eligible for tracking; record results in specs/001-repository-hygiene/verification.md.

**Checkpoint**: Sustainable repository exclusion rules.

## Phase 7: Polish and Cross-Cutting Concerns

- [ ] T025 Review the complete candidate diff against spec.md and plan.md; validate exact staged categories and whitespace.
- [x] T026 Complete specs/001-repository-hygiene/verification.md with requirement traceability, test results and unresolved public-release blockers.
- [ ] T027 Obtain project-owner approval of the reviewed candidate and commit the approved cleanup locally.
- [ ] T028 Verify final commit ancestry, clean tracked working tree and repository inventory; retain evidence in specs/001-repository-hygiene/verification.md.

## Dependencies and Execution Order

- Phase 1 precedes Phase 2.
- Phase 2 blocks all application cleanup operations.
- T007 precedes T008 and T009.
- T010 requires client qualification from T012 and T013.
- T012 and T013 may therefore execute before T010.
- T014 may reuse T010 build evidence if source, runtime and lockfile
  digests match exactly.
- T017 requires successful T012 through T016.
- Phase 5 verifies the completed cleanup candidate.
- Phase 6 completes ignore-rule maintenance.
- Final review requires all mandatory implementation gates to pass.
- T027 requires explicit project-owner approval.

## Parallel Opportunities

Independent client, API and socket installation checks may run
concurrently in separate isolated environments.

Git index mutations must execute sequentially.

## Parallel Example: User Story 1

Dependency inventory checks for api/node_modules/, client/node_modules/
and socket/node_modules/ may run independently.

Index removal operations must remain serialized.

## Implementation Strategy

### MVP First

Complete setup, foundational checks and User Story 1, including the
client qualification prerequisite for build-output removal.

Validate repository cleanliness and local-file preservation before
continuing.

### Incremental Delivery

1. Establish baseline and acceptance checks.
2. Remove dependency clutter and machine-specific metadata.
3. Qualify dependency installations and reproduce frontend output.
4. Remove reproducible output and qualified redundant lockfiles.
5. Verify source integrity and sustainable ignore rules.
6. Complete final review and approved local checkpoint.

### Parallel Team Strategy

This is a single-operator workflow. Parallel verification is optional
and must not compromise isolation or evidence integrity.

## Notes

- No task authorizes production database access.
- No dependency upgrades or lockfile regeneration without approval.
- No filesystem deletion of installed local dependencies.
- No history rewriting, remote publication or deployment.
- Failed, skipped or blocked mandatory checks prevent completion.
- Public release remains subject to unresolved security obligations.
