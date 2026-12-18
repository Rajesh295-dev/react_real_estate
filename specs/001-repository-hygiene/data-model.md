# Repository Artifact Model

This feature does not modify the application database or Prisma schema.

## Application Service

Represents client, api or socket.

Each service owns a package manifest, dependency lockfiles and source
files. Each must retain exactly one qualified dependency lockfile.

## Source Artifact

Original application code, public assets, configuration, tests and
engineering documentation.

Source artifacts remain tracked unless removal is separately justified
and approved.

## Generated Artifact

Installed dependencies, reproducible build output, caches and
machine-specific metadata.

Lifecycle: tracked baseline -> classified -> approved for untracking
-> excluded from Git -> independently verified.

Untracking must not delete or overwrite existing local files.

## Dependency Lockfile

A dependency-resolution record associated with one application service.

Lifecycle: candidate -> qualified -> retained, or redundant -> approved
for removal.

A failed qualification blocks removal of the alternative lockfile.

## Verification Evidence

Records the check performed, baseline, environment, result and relevant
limitations.

Results are recorded as passed, failed, skipped or blocked.
Skipped and blocked checks cannot be represented as passed.

## Relationships

- Each service owns its source artifacts and dependency configuration.
- Generated artifacts derive from source and dependency configuration.
- Verification evidence establishes whether cleanup requirements hold.
- Existing security and constitution checkpoints remain ancestors of
  the final cleanup checkpoint.
