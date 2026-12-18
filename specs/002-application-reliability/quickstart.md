# Qualification quickstart (plan only)

Before implementation: verify branch, HEAD, status, diff check, candidate backup, exact runtime and Docker image inventory. Inspect existing test scripts and security documentation. Do not print env files or credentials.

After implementation approval: copy exact candidate into fresh non-root isolated containers without host mounts; use synthetic configuration. Use internal Docker network for API/socket/database/browser communication, no external egress during verification. Qualify dependency acquisition separately if needed. Verify replica set readiness and database target before any schema operation. Do not reuse stale stopped containers blindly.

Run existing backend test command (`yarn test` in api), discovered socket checks, client `yarn lint` and `yarn build`, isolated DB integration and browser checks at 375/768/1440px. Record exact commands, versions, source digest, exit status and test counts. Test login/logout, search, detail, save/unsave, profile, map/list, image fallback, chat switching, duplicate events, reconnect and renewal. Historical counts 53 backend and 13 socket are evidence floors, not new results. Stop on mandatory failure or unavailable infrastructure; no production release.
