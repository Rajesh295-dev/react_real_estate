# Component guidelines

| Existing area | Rollout requirement |
|---|---|
| Navbar / home / SearchBar | Semantic navigation, labeled search, keyboard access |
| Card / List / Filter / Toggle | Image fallback, truthful facts, explicit save state, accessible filters |
| Map / Pin | List alternative, usable marker controls, no fabricated coordinates |
| SinglePage / Slider | Accessible gallery, price and facts, missing-data states |
| Login / Register / ProfileUpdate | Labels, validation, pending state, no credential exposure |
| Profile / Chat | Account-scoped state, accessible messages and recovery |
| NewPost / UploadWidget | Clear validation, upload status, no new external services |

Reuse existing components first. Import shared tokens with @use and a namespace. Preserve existing handlers and test behavior before and after visual changes. Do not implement unapproved features to match reference screenshots.
