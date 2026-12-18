# Research and decisions

Approved C001–C006 are recorded in spec.md. Explicit operations chosen over toggle for retry safety; existing route retained for compatibility. Composite uniqueness chosen over individual unique constraints; non-unique postId index supports reverse lookup. Existing router/context preferred over new state libraries. Replica set required for realistic Prisma MongoDB behavior. Existing test tooling preferred over new dependencies.

Open qualification: exact MongoDB version/image and topology, browser executable and harness, socket test commands, runtime image version and source freshness, actual synthetic index transition, cache middleware behavior, property deletion race. Resolve through local read-only inventory before implementation; no external or production credentials. No research claim implies these checks have passed.

## BR04 — Backend reconciliation

Owner approved optional revisions, transaction fencing in place of explicit duplicate-key reconciliation, and dependency-protected account deletion. Synthetic replica-set qualification and 150/150 aggregate checks passed. Independent runtime reconstruction, socket and browser qualification remain open.
