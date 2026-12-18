# Saved-property contract

All paths relative to existing API base. PUT /users/saved/:postId sets true; DELETE sets false. Both require verified session, valid ObjectId and existing property. Proposed HTTP 200 body `{ "postId": "...", "isSaved": true }` (false for DELETE). Repeated same-state requests succeed without duplicate records. HTTP 400 invalid identifier, 401 invalid session, 404 missing property, 500 unexpected failure with safe generic body; preserve existing middleware throttling and security conventions. Status details subject to plan review.

POST /users/save remains legacy toggle with existing response compatibility; document non-idempotence and do not automatically retry. New frontend uses explicit operations only. Opposing operations follow database execution order; response is confirmed operation state, not guarantee of subsequent global state. On ambiguity re-read authoritative state. Guard stale account/operation responses.

GET /posts and /posts/:id return boolean isSaved per caller, false for anonymous/invalid optional auth. GET /users/profilePosts annotates own and saved posts; saved list contains only caller associations. Prevent shared caching of personalized responses. Never expose another user's saved relationships. Batch search lookup. Preserve existing response shapes apart from additive fields.

## BR04 — Backend reconciliation

Explicit PUT/DELETE use transactional User/Post fencing and composite uniqueness. Only P2034 is retried, at most three attempts. Unexpected P2002 and ambiguous outcomes are not automatically replayed. Legacy toggle remains non-idempotent. Failed or ambiguous frontend mutations require authoritative reread. Account deletion returns HTTP 409 for owned properties or chat memberships.
