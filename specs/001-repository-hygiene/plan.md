# Implementation Plan: Repository Hygiene and Reproducibility

**Branch**: `modernization/spec-driven` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Baseline**: `1512f9376eaf71e490bb912972d6001465bcc336`

## Summary

Remove generated dependencies, reproducible frontend output and
machine-specific metadata from version control while preserving
application source, local files, security corrections and Git history.

Qualify dependency lockfiles and runtime compatibility in an isolated
environment before removing redundant package-manager files.

## Technical Context

**Language/Version**: JavaScript ES modules; Node.js 22 qualification target.

**Primary Dependencies**: React 18, Vite 5, Express 4, Prisma 5,
Socket.IO 4 and Yarn Classic 1.22.22 qualification target.

**Storage**: Existing MongoDB and Prisma schema; no database changes.

**Testing**: Repository inventory checks, source integrity comparisons,
clean installations, frontend production build and 39 security tests.

**Target Platform**: macOS development and isolated Linux verification.

**Project Type**: Full-stack web application with three services.

**Performance Goals**: At least 98% reduction in tracked-file inventory.
No application runtime performance claims are introduced.

**Constraints**: Preserve local files, application behavior, public assets,
security checkpoints and meaningful history. No production access,
framework migration, dependency upgrade, push or deployment.

**Scale/Scope**: Baseline of 10,322 tracked files, including 10,118
dependency files, 44 frontend build files and three .DS_Store files.

## Constitution Check

| Principle | Design compliance |
|---|---|
| I. Specification-first | Approved specification and planned tasks |
| II. Security and privacy | Synthetic configuration; no production credentials |
| III. Incremental modernization | Existing architecture preserved |
| IV. Architecture and code quality | No unnecessary abstraction or rewrite |
| V. Data integrity and API contracts | Existing schema and interfaces unchanged |
| VI. Evidence-based verification | Baseline checks, regression tests and recorded results |
| VII. Reproducibility | Qualified runtime, lockfiles and clean installations |
| VIII. Human-controlled development | Explicit implementation and publication boundaries |

Pre-design assessment: PASS for planning.

Post-design assessment: PASS for planning.
Implementation and release compliance remain subject to evidence.

## Project Structure

### Documentation

    specs/001-repository-hygiene/
        spec.md
        plan.md
        research.md
        data-model.md
        quickstart.md
        tasks.md
        checklists/requirements.md

### Source Code

    client/
        src/
        public/
        package.json
        yarn.lock
        vite.config.js
        vercel.json
    api/
        controllers/
        routes/
        middleware/
        prisma/
        tests/
        app.js
        package.json
        yarn.lock
        vercel.json
    socket/
        app.js
        package.json
        yarn.lock
    docs/security/
    .specify/
    .agents/
    .gitignore

**Structure Decision**: Preserve the existing three-service layout.
The displayed lockfiles represent the proposed qualified end state.

## Implementation Strategy

### Phase A - Baseline and acceptance checks

Capture tracked inventory, source integrity and local generated-file
state. Establish failing hygiene checks before implementation.

### Phase B - Repository hygiene

Update ignore rules and remove approved generated paths from the Git
index without deleting working-tree files.

### Phase C - Dependency qualification

Verify all three Yarn lockfiles against their manifests. Perform isolated
frozen installations using Node.js 22 and Yarn 1.22.22.

Remove npm lockfiles only after qualification and deployment
compatibility review. Stop if dependency resolution is inconsistent.

### Phase D - Verification

Build the frontend from retained source. Verify backend dependency
initialization and execute all 39 security regression tests.

Check socket dependencies and startup using synthetic configuration
where supported. Record any unavailable runtime prerequisites.

### Phase E - Integrity review

Verify source and public assets, local dependency preservation,
ignore rules, security ancestry and exact staged-file categories.

Record failures and outstanding release blockers.

### Phase F - Local checkpoint

Commit only the reviewed and approved cleanup changes.
Do not push, merge into main or deploy.

## Complexity Tracking

No constitution violations or additional architectural complexity
are proposed.
