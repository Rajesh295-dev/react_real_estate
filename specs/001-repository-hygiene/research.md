# Research: Repository Hygiene

## Decision 1 - Preserve Git history

**Decision**: Clean the current tracked tree without rewriting history.

**Rationale**: Retains original engineering contributions and verified
security checkpoint ancestry.

**Alternatives considered**: New repository, orphan branch, history rewrite.
These are unnecessary for current-tree presentation.

Historical repository size and sensitive-content exposure are separate
concerns and are not resolved by current-tree cleanup.

## Decision 2 - Remove generated files from tracking

**Decision**: Use index-only removal for approved generated paths.

**Rationale**: Removes repository clutter while preserving local files.

**Evidence**: 10,118 tracked dependency files across three services;
44 files under client/dist; three tracked .DS_Store files.

**Alternatives considered**: Filesystem deletion and git clean.
Rejected because they could destroy local development files.

## Decision 3 - Frontend build output

**Decision**: Treat client/dist as generated output, subject to
successful isolated reproduction.

**Evidence**: client/package.json defines vite build.
client/vite.config.js uses the React plugin and default output settings.
Original public assets remain under client/public.

**Alternatives considered**: Retain compiled output in Git.
Rejected unless deployment or reproduction evidence requires it.

## Decision 4 - Package management

**Decision**: Qualify Yarn Classic 1.22.22 as the common package manager.

**Rationale**: All three services have Yarn lockfiles. The API security
suite previously passed in a Yarn-based isolated environment.

**Alternatives considered**: npm and mixed package management.

**Qualification required**: Manifest consistency, frozen installations,
deployment compatibility and successful build/test results.

No dependency upgrades or lockfile regeneration are authorized merely
to make qualification pass.

## Decision 5 - Runtime

**Decision**: Qualify Node.js 22 using an isolated Linux environment.

**Evidence**: The 39 security regression tests previously passed on
Node.js 22.24.0 with mocked external dependencies.

**Alternatives considered**: Existing host Node.js 26 and older runtimes.

**Qualification required**: Frontend build, native dependency lifecycle,
Prisma generation and socket service compatibility.

## Decision 6 - Interface contracts

**Decision**: No new contracts directory.

**Rationale**: Repository hygiene introduces no new application
interfaces, API endpoints or database relationships.

## Decision 7 - Security boundaries

**Decision**: Preserve SEC-001 and use synthetic configuration.

Production credential rotation, historical sensitive content,
authorization review and dependency vulnerability assessment remain
separate release concerns.

## Research Conclusion

Implementation approaches are selected. Runtime, dependency and build
qualification are explicit implementation gates, not verified results.
