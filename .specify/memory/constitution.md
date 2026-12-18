# ReactEstate Constitution

## Core Principles

### I. Specification-First Development (NON-NEGOTIABLE)

- Every planned feature, behavioral change, or significant refactoring MUST
  originate from a documented specification.
- Specifications MUST define scope, requirements, acceptance criteria,
  constraints, and relevant edge cases.
- Implementation MUST follow an approved technical plan and actionable
  task breakdown.
- Requirements, implementation, and verification evidence MUST remain traceable.
- Emergency security containment MAY precede the standard specification
  workflow when necessary to prevent active exposure. The incident and
  remediation MUST subsequently be documented.

**Rationale:** Development must be driven by explicit requirements rather
than uncontrolled implementation or assumptions.

### II. Security and Privacy (NON-NEGOTIABLE)

- Secrets, credentials, access tokens, private keys, and sensitive environment
  values MUST NOT be committed, exposed through endpoints, or included in logs.
- Protected resources MUST enforce server-side authentication and authorization.
- Resource ownership MUST be verified before protected data is accessed or modified.
- Untrusted inputs MUST be validated at application boundaries.
- API responses MUST exclude password hashes and other sensitive internal fields.
- Security vulnerabilities MUST be prioritized according to severity and exposure.
- Public releases MUST NOT contain unresolved known critical or high-severity
  security vulnerabilities.
- Development and testing MUST use synthetic or explicitly authorized data.

**Rationale:** Security and privacy are fundamental requirements, not optional
enhancements.

### III. Incremental Modernization and Compatibility

- Existing application behavior MUST be investigated and documented before
  significant changes.
- Working functionality MUST be preserved unless an approved specification
  explicitly changes or removes it.
- Modernization MUST proceed through bounded, independently reviewable changes.
- Framework replacements, architectural rewrites, and new infrastructure MUST
  have documented justification.
- Breaking changes MUST include compatibility analysis, migration requirements,
  and recovery considerations.
- Unverified existing functionality MUST NOT be represented as operational.

**Rationale:** Modernization must improve the existing system without
introducing unnecessary complexity or regressions.

### IV. Architecture and Code Quality

- Frontend, backend, persistence, and real-time communication responsibilities
  MUST have clear boundaries.
- Business logic MUST remain separable from transport and presentation concerns.
- Components and modules MUST have clearly defined responsibilities.
- Shared functionality MUST be reused where it reduces meaningful duplication.
- Error handling MUST be consistent and MUST NOT expose sensitive
  implementation details.
- New dependencies and abstractions MUST have a documented engineering purpose.
- Code MUST remain understandable, maintainable, and independently reviewable.

**Rationale:** Architectural quality is measured by maintainability and
correctness rather than technology count.

### V. Data Integrity and API Contracts

- Database schemas MUST enforce intended relationships, uniqueness constraints,
  and integrity requirements.
- API contracts MUST define request formats, response formats, authorization
  requirements, and error behavior.
- Schema and API changes MUST include compatibility and migration analysis.
- Operations affecting multiple dependent records MUST preserve consistency
  under failure and concurrency.
- Real-time communication MUST enforce appropriate authentication, authorization,
  and message validation.
- Destructive database operations MUST require explicit approval and an
  appropriate recovery strategy.

**Rationale:** Reliable application behavior depends on consistent data and
predictable service contracts.

### VI. Test-First and Evidence-Based Verification (NON-NEGOTIABLE)

- Acceptance criteria and relevant test cases MUST be defined before
  implementing behavioral changes.
- Bug fixes MUST include regression tests where technically feasible.
- New behavior MUST follow the red-green-refactor cycle where practical.
- Unit tests MUST cover meaningful business logic.
- Integration tests MUST cover affected API contracts, persistence behavior,
  authorization boundaries, and service interactions.
- Critical user journeys MUST receive end-to-end verification.
- Test, build, and validation results MUST be recorded accurately.
- Skipped, blocked, or unexecuted tests MUST NOT be reported as passing.
- Exceptions to test-first implementation MUST be documented and approved.

**Rationale:** Correctness must be demonstrated through reproducible evidence
rather than assumed from implementation.

### VII. Reproducibility and Operational Reliability

- Dependency versions and supported runtime requirements MUST be documented.
- Dependency installation MUST use a documented, reproducible
  package-management strategy.
- Generated dependencies, build outputs, local caches, and machine-specific
  files MUST NOT be tracked unless explicitly justified.
- Environment configuration MUST be separated from application source code.
- Build, test, and startup procedures MUST be documented and reproducible.
- Operational failures MUST produce actionable diagnostics without exposing
  sensitive information.
- Deployment procedures MUST include configuration requirements, health
  verification, and recovery considerations.

**Rationale:** The application must be reproducible beyond the original
developer's workstation.

### VIII. Human-Controlled AI Development (NON-NEGOTIABLE)

- AI-generated specifications, plans, code, and documentation MUST remain
  subject to human review.
- AI agents MUST operate within explicitly authorized task and repository
  boundaries.
- Agents MUST NOT access unrelated private files, credentials, or personal
  information.
- Agents MUST NOT perform destructive operations, publish changes, merge
  branches, deploy applications, incur costs, or transfer private project
  data externally without explicit approval.
- AI-generated implementation claims MUST be supported by inspectable evidence.
- AI features introduced into ReactEstate MUST have defined privacy boundaries,
  failure handling, and evaluation criteria.
- AI capabilities MUST NOT compromise the correctness or availability of
  essential real estate functionality.

**Rationale:** AI assistance must improve engineering productivity while
preserving human authority, privacy, and accountability.

## Technical and Operational Constraints

- The existing React, Node.js, Express, Prisma, MongoDB, and Socket.IO
  architecture is the initial modernization baseline, subject to repository
  verification.
- Technology changes MUST be justified through approved specifications and
  technical plans.
- Development MUST prioritize local execution and avoid unnecessary paid
  infrastructure or API dependencies.
- External services MUST have documented purposes, configuration requirements,
  and privacy implications.
- Development MUST NOT depend on production credentials or private production
  datasets.
- User-facing functionality MUST consider accessibility, responsive design,
  and appropriate error feedback.
- Performance requirements MUST be measurable and supported by verification
  evidence.
- Portfolio documentation MUST accurately represent implemented and verified
  capabilities.

## Development Workflow and Quality Gates

All planned development MUST follow the following lifecycle:

1. Investigate the existing system and establish relevant baseline evidence.
2. Define the specification and measurable acceptance criteria.
3. Resolve material ambiguities and identify security implications.
4. Prepare the technical implementation plan.
5. Decompose the plan into bounded implementation tasks.
6. Analyze consistency between requirements, plans, and tasks.
7. Obtain approval before implementation.
8. Implement changes within the approved scope.
9. Execute relevant tests, builds, and security checks.
10. Review implementation evidence and document unresolved limitations.
11. Obtain approval before merging, publishing, or deploying.

Each implementation review MUST verify:

- Compliance with the constitution.
- Alignment with approved requirements and tasks.
- Preservation of unrelated functionality.
- Security and privacy requirements.
- Relevant test and build results.
- Dependency and configuration changes.
- Documentation accuracy.
- Remaining risks and limitations.

A failed or unexecuted mandatory quality gate MUST block release unless an
explicit, documented exception is approved. Non-negotiable security and
privacy requirements MUST NOT be waived through routine exceptions.

## Governance

This constitution governs ReactEstate specifications, technical plans,
implementation tasks, code reviews, and release decisions.

The constitution takes precedence over conflicting project-level development
guidance. Conflicts MUST be resolved before affected implementation proceeds.

Amendments MUST include a documented rationale, impact assessment, version
update, and explicit approval from the project owner.

Constitution versions MUST follow semantic versioning:

- MAJOR: Backward-incompatible governance changes or removal of fundamental
  principles.
- MINOR: Addition of principles or material expansion of governance requirements.
- PATCH: Clarifications and non-semantic corrections.

Every specification and implementation review MUST assess constitutional
compliance.

Exceptions MUST identify the affected requirement, justification, scope,
risk, mitigation, and approval. Exceptions MUST NOT silently redefine
non-negotiable principles.

Historical verification evidence MUST be preserved and MUST NOT be altered
to misrepresent project readiness.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
