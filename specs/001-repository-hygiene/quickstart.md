# Quickstart: Repository Hygiene Validation

## Prerequisites

- Git
- Approved repository hygiene specification and implementation tasks
- Isolated Node.js 22 qualification environment
- Yarn Classic 1.22.22 qualification target
- Synthetic configuration only

Do not install over the existing development workspace.

## Scenario 1 - Repository inventory

Run from the repository root:

    git ls-files | wc -l
    git ls-files | grep -E '(^|/)node_modules/'
    git ls-files client/dist/
    git ls-files | grep -E '(^|/)\.DS_Store$'

Expected after cleanup: no matches in the final three checks and
at least 98% reduction from the original tracked-file baseline,
excluding newly added engineering documentation.

## Scenario 2 - Clean dependency installation

In an isolated copy of the candidate source, execute separately in
client, api and socket:

    node --version
    yarn --version
    yarn install --frozen-lockfile --non-interactive

Review dependency lifecycle scripts before execution.
Do not provide production environment variables or credentials.

Expected: successful installations with unchanged retained lockfiles.
Any failure blocks dependency qualification.

## Scenario 3 - Frontend build

From the isolated client directory:

    yarn build

Expected: successful production build with generated dist output.
Confirm retained public assets are included.

## Scenario 4 - Backend regression tests

From the isolated api directory:

    yarn test

Expected: all 39 security regression tests pass with no failed,
skipped or cancelled tests.

Verify native dependency initialization and Prisma generation
separately; mocked regression tests do not establish database
connectivity or successful database-backed workflows.

## Scenario 5 - Repository integrity

Compare the candidate index against the integration baseline.

    git diff --cached --name-status
    git diff --cached --check
    git merge-base --is-ancestor hotfix/sec-001 HEAD

Verify approved deletion categories, unchanged application source,
public assets and preserved local generated-file state.

## Scenario 6 - Ignore rules

Use git check-ignore to verify generated files, local environment
configuration and machine-specific metadata are excluded.

Verify legitimate source files and safe configuration examples
remain eligible for tracking.

## Completion

Record exact environment, commands and outcomes.
Do not mark failed, skipped or blocked mandatory checks as passed.

No production deployment or remote publication is part of validation.

## Qualified Local Startup

Use Node.js 22.24.0 and Yarn Classic 1.22.22.

Follow the root readme.md for installation and configuration.

Start each service in a separate terminal:

- API: cd api && yarn start
- Socket: cd socket && yarn start
- Client: cd client && yarn dev

Complete default dependency lifecycle installation and
database-backed workflows remain unverified.
