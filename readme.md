# ReactEstate

**From traditional full-stack development to spec-driven, AI-assisted software modernization**

ReactEstate is a full-stack real estate platform I originally developed several years ago. It enables property seekers to discover and filter listings, explore interactive maps, save properties, and communicate with listing owners in real time. Listing owners can create and manage properties through a personal dashboard.

I deliberately revisited my original codebase as an applied engineering experiment: **can modern AI development tools help evolve an existing, deployed application without breaking its functionality or compromising its security and reliability?**

Instead of starting from scratch, I retained the existing React, Express, MongoDB and Socket.IO architecture and applied GitHub Spec Kit, structured design documentation, AI-assisted implementation, automated regression testing, and human-controlled acceptance decisions.

**[Live application](https://www.reactestate.site) · [21-second messaging demo](docs/demos/ReactEstate-two-account-messaging.mp4) · [Engineering case study](docs/engineering-case-study.md) · [Technical specifications](specs/002-application-reliability/spec.md)**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-404040?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real_Time-010101?logo=socketdotio&logoColor=white)

## Why ReactEstate?

The real estate domain is not the primary subject of the experiment. I selected this particular application because it already combined several interdependent engineering concerns that make modernization more meaningful than generating a new application:

- **Frontend and integrations:** responsive UI, search and filtering, asynchronous state, maps, and media uploads.
- **Backend and persistence:** REST contracts, authorization, ownership, database relationships, concurrent writes, and transactional integrity.
- **Real-time systems:** authenticated socket sessions, message delivery, notification state, and connection recovery.
- **Delivery:** separate service configuration and an existing public deployment.

These concerns are transferable to digital marketplaces and data-driven enterprise applications. More importantly, the original repository provides a genuine historical baseline: existing behavior, architectural decisions and technical debt that changes must account for.

| Original application | Modernization initiative |
| --- | --- |
| Developed using traditional full-stack practices | Specification-driven, AI-assisted incremental changes |
| Established product workflows and service boundaries | Existing behavior and boundaries treated as constraints |
| Legacy dependencies and accumulated technical debt | Targeted remediation with compatibility and regression checks |
| Existing implementation as the baseline | Isolated candidates, source-integrity checks, and documented acceptance evidence |

The experiment focuses on **safe legacy application modernization (case study 02)** and **controlled AI-assisted software development (case study 03)**. Real-time messaging (case study 01) is presented through a product walkthrough and the technical architecture.

## Engineering validation and measured outcomes

| Qualification | Observed result | Scope |
| --- | ---: | --- |
| Backend unit tests | **70/70** | Qualified isolated backend runtime |
| Database integration | **5/5 suites** | Synthetic MongoDB workflows, concurrency, rollback, and message integrity |
| Browser regression | **21/21** | Synthetic API/socket fixtures at 375, 768, and 1440 px |
| Actual Socket.IO server | **19/19** | Synthetic credentials, authenticated polling/WebSocket, delivery authorization and expiry |
| Listing creation | **5/5** | Normal editor input, synthetic submission, and detail navigation |
| Dependency audit findings | **366 → 1** | Reported occurrences across dependency audits; 99.73% reduction |
| Staged-source secret scan | **Zero findings** | Reviewed staged changes, not historical commits |
| Frontend quality | **Lint and build passed** | Node.js 22-qualified candidate |

These results describe separate qualification activities with potentially overlapping coverage. They are not a single aggregate test count or a claim of comprehensive production certification. The browser regression was completed before the final targeted listing-editor correction, which received separate acceptance.

Detailed evidence: [runtime reproducibility and verification](specs/002-application-reliability/verification/runtime-reproducibility.md) · [security remediation record](docs/security/SEC-001.md).

## Application showcase

![ReactEstate desktop homepage with video hero and property search](docs/screenshots/tour/home.webp)

| Property discovery — filtered listings and interactive map | User dashboard — saved properties, listings and conversations |
| --- | --- |
| ![Property search results with map markers](docs/screenshots/tour/browse.webp) | ![Account dashboard overview](docs/screenshots/tour/dashboard.webp) |

### Real-time messaging walkthrough — Case study 01

[![Two independent ReactEstate sessions showing the same conversation](docs/screenshots/tour/two-account-messaging.gif)](docs/demos/ReactEstate-two-account-messaging.mp4)

<!-- **[Watch the two-account messaging demo (21 seconds, MP4)](docs/demos/ReactEstate-two-account-messaging.mp4)** -->

The walkthrough shows a prospective tenant sending a message, the property owner receiving an unread bell notification and opening the conversation, the owner's reply triggering a notification for the tenant, and both sessions displaying the final message.

The video uses the ReactEstate frontend and actual Socket.IO service, with simulated REST responses and synthetic accounts and property listings. It demonstrates the interaction and live event relay, not production API or database acceptance. No account is needed to watch the video.

### Explore the application

<details>
<summary><strong>Property discovery and responsive experience</strong></summary>

**Property categories — apartments, houses, condos and land**

![Property category cards on the homepage](docs/screenshots/tour/categories.webp)

| Property detail — photos, contact, pricing, amenities and map | Responsive mobile homepage |
| --- | --- |
| ![Full property detail page](docs/screenshots/tour/property.webp) | <img src="docs/screenshots/tour/mobile.webp" alt="Mobile homepage with responsive property search" width="330"> |

</details>

<details>
<summary><strong>Dashboard, saved properties and listing management</strong></summary>

| Saved properties | My listings — edit and delete actions |
| --- | --- |
| ![Saved property collection](docs/screenshots/tour/saved.webp) | ![Property management dashboard](docs/screenshots/tour/listings.webp) |

| Create a property listing | Edit a property listing |
| --- | --- |
| ![New listing form with property information and rich-text editor](docs/screenshots/tour/create.webp) | ![Edit listing form with existing property details and photos](docs/screenshots/tour/edit.webp) |

</details>

<details>
<summary><strong>Account access and profile management</strong></summary>

| Sign in | Register |
| --- | --- |
| ![Sign-in form](docs/screenshots/tour/signin.webp) | ![Account creation form](docs/screenshots/tour/register.webp) |

**Account settings**

![Profile account settings](docs/screenshots/tour/account.webp)

</details>

<details>
<summary><strong>Notification center and conversation interface</strong></summary>

| Unread notification bell and message preview | Conversation and live message history |
| --- | --- |
| ![Unread message notification dropdown](docs/screenshots/tour/notifications.webp) | ![Messaging interface with conversations and message history](docs/screenshots/tour/messages.webp) |

</details>

*The screenshots show the application UI in a controlled browser demonstration with sample data. They do not constitute verification of the current production deployment.*

## Product capabilities

| Capability | What it enables |
| --- | --- |
| Property discovery | Search, filter, and browse listings with interactive location maps |
| Property management | Create, edit, and delete owned listings with formatted descriptions, images, and property details |
| Saved properties | Save and remove listings with persistent, user-specific state |
| Account management | Registration, authentication, protected routes, account settings, and a personal dashboard |
| Real-time messaging | Conversation-based communication, unread bell notifications, message previews, direct conversation access, read-state handling, and connection recovery |
| Responsive interface | Desktop and mobile layouts, labeled controls, keyboard navigation, and empty states |

## Architecture

The architecture separates the frontend, persistent application operations, and real-time communication. Authorization and durable message operations are handled by the API; the socket service authenticates connections and relays authorized messages.

```mermaid
flowchart LR
    U["Browser"] --> FE["React + Vite"]
    FE <-->|"REST / HTTPS"| API["Express API"]
    API --> AUTH["Authentication and authorization"]
    API --> DATA["Application services / Prisma"]
    DATA --> DB[("MongoDB")]
    API -.->|"Signed connection and delivery tickets"| FE
    FE <-->|"Socket.IO"| RT["Realtime service"]
    RT --> ROOMS["Authenticated user rooms"]
    FE -->|"Image uploads"| MEDIA["Cloudinary"]
```

This is the logical service architecture, not a diagram of the independently verified production hosting topology.

### Real-time message flow

```mermaid
sequenceDiagram
    participant S as Sender
    participant A as REST API
    participant D as MongoDB
    participant R as Socket service
    participant T as Recipient
    S->>A: Submit message
    A->>A: Authenticate and check conversation membership
    A->>D: Persist message and related conversation changes
    D-->>A: Confirm mutation
    A-->>S: Message and signed delivery ticket
    S->>R: Authorized delivery request
    R->>R: Verify sender, purpose, expiry and replay state
    R-->>T: Relay to authorized recipient
```

Connection tickets are short-lived and renewed by the frontend. Signed delivery credentials bind the sender, recipients, and message content. Reconnect and logout behavior are included in browser regression qualification. The implementation does not claim distributed exactly-once delivery or immediate revocation of every outstanding socket ticket.

## Engineering case studies

### 02 — Safe legacy application modernization

**Problem.** An established application had accumulated dependency and reliability issues, while its existing user workflows and service architecture still had value.

**Approach.** Preserve the architecture rather than introduce an unnecessary rewrite. Remove obsolete dependencies and unsafe diagnostics, strengthen authorization and transactional operations, and correct frontend lifecycle and navigation issues through incremental changes.

**Verification.** Use qualified backend and MongoDB integration tests to evaluate data consistency, ownership and failure handling; exercise browser workflows across desktop, tablet and mobile widths; validate the actual Socket.IO server separately from synthetic browser fixtures.

**Outcome and trade-offs.** Reported dependency audit occurrences decreased from 366 to 1. The isolated qualification results are documented above. Preserving the stack reduced migration scope but retained some legacy constraints, including the remaining low-severity advisory. Production acceptance and historical credential remediation are separate concerns rather than implied by local test success.

### 03 — Controlled AI-assisted software development

**Problem.** AI-generated code can satisfy a narrow prompt while violating existing behavior, architectural constraints or security requirements. Compilation alone is not sufficient evidence of correctness.

**Approach.** Define requirements and acceptance criteria with Spec Kit, use design standards to constrain interface changes, and evaluate AI-assisted changes in isolated candidates. Source-integrity checks and human review connect the evaluated source to the acceptance decision.

**Verification.** Combine static checks, database integration, browser regressions and actual socket-server qualification. When a candidate requires correction, validate the affected behavior again. For example, the targeted final listing-editor correction received its own five-scenario acceptance after the broader browser regression.

**Outcome and trade-offs.** The workflow provides recorded evidence of how changes were evaluated and accepted. Isolation, testing and review require additional engineering effort; their purpose is to reduce uncertainty, not to maximize the volume of generated code. This is an applied case study in engineering with AI, not a claim that ReactEstate contains an AI-powered product feature or that AI accelerated development by a measured amount.

**Technical reading**

- [Engineering case study](docs/engineering-case-study.md)
- [Application reliability specification](specs/002-application-reliability/spec.md)
- [Runtime reproducibility and verification](specs/002-application-reliability/verification/runtime-reproducibility.md)
- [Security remediation record](docs/security/SEC-001.md)
- [Frontend design system](DESIGN.md)

## Engineering modernization

| Area | Engineering work | Why it matters |
| --- | --- | --- |
| Data integrity | Transactional account and message operations, ownership checks, saved-property uniqueness, and concurrency verification | Protects durable application state during repeated requests and failures |
| Application reliability | Explicit mutation handling, navigation corrections, image fallbacks, notification lifecycle cleanup, and conversation-state protection | Reduces silent failures and inconsistent UI state |
| Real-time communication | Authenticated socket sessions, purpose-specific credentials, sender and recipient validation, duplicate suppression, renewal and cleanup | Makes the messaging boundary more predictable |
| Security and dependencies | Removed obsolete integrations and unsafe diagnostics, pruned unused packages, applied targeted dependency upgrades, and sanitized rich-text descriptions | Reduces avoidable exposure while maintaining compatibility |
| Maintainability | Separate service responsibilities, documented environment contracts, reusable frontend components, and verification evidence | Makes the project easier to understand, modify, and review |
| User experience | Responsive layouts, list/map behavior, keyboard controls, empty states, and accessible form elements | Preserves useful behavior across viewport sizes and interaction methods |

## AI-assisted engineering workflow

The modernization used [GitHub Spec Kit](https://github.com/github/spec-kit) to structure requirements and acceptance criteria, with [DESIGN.md](DESIGN.md) defining frontend design constraints. AI coding agents, including Codex, supported implementation and debugging; GitHub Copilot contributed to codebase review. The workflow separates implementation from acceptance.

| Practice | Engineering purpose |
| --- | --- |
| GitHub Spec Kit | Translate reliability requirements into specifications, plans, tasks, and acceptance criteria |
| DESIGN.md | Define frontend design standards and preserve interface consistency |
| AI coding assistance | Support implementation, debugging, refactoring, and verification preparation |
| Isolated candidate qualification | Evaluate changes in qualified runtimes before accepting them |
| Source-integrity checks | Verify the source under review matches the candidate being evaluated |
| Automated verification | Exercise functionality, security boundaries, data integrity, and regression scenarios |
| Human acceptance | Review evidence and decide whether a candidate is suitable for publication |

```mermaid
flowchart TD
    A["Existing application baseline"] --> B["Discover risks and specify requirements"]
    B --> C["Define design constraints and acceptance criteria"]
    C --> D["AI-assisted incremental implementation"]
    D --> E["Isolated candidate qualification"]
    E --> F{"Acceptance criteria met?"}
    F -->|No| G["Investigate and correct"]
    G --> D
    F -->|Yes| H["Human review and acceptance"]
    H --> I["Commit and document evidence"]
```

AI assistance does not establish correctness by itself. Acceptance depends on the implementation satisfying requirements and on the available verification evidence.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, React Router, SCSS, React Context, Zustand |
| Backend | Node.js 22, Express, REST APIs, Axios client |
| Persistence | MongoDB, Prisma ORM |
| Authentication | JWT, HTTP cookies, bcrypt |
| Realtime | Socket.IO, WebSocket and polling transports |
| Maps and media | Leaflet, React Leaflet, Cloudinary |
| Rich text | Quill, DOMPurify |
| Verification | Node.js test runner, Docker, Chrome browser automation, ESLint, Gitleaks |
| Deployment | Vercel configuration; independent real-time service |

## Repository structure

```text
react_real_estate/
├── client/             React application, components, contexts and routes
├── api/                REST controllers, routes, middleware and Prisma
│   └── tests/          Backend regression and integration tests
├── socket/             Authenticated real-time communication service
├── docs/               Engineering, security, design and application walkthroughs
├── specs/              Requirements, acceptance criteria and verification evidence
├── DESIGN.md           Frontend design standards
└── readme.md           Project introduction and development guide
```

Each service owns its package manifest and Yarn lockfile.

## Getting started

### Prerequisites

- Git
- Node.js 22 (qualification runtime: 22.24.0)
- Yarn Classic 1.22
- A transaction-capable development MongoDB deployment compatible with Prisma
- Cloudinary configuration for image-upload functionality

### Installation

```bash
git clone https://github.com/Rajesh295-dev/react_real_estate.git
cd react_real_estate

yarn --cwd api install --frozen-lockfile
yarn --cwd client install --frozen-lockfile
yarn --cwd socket install --frozen-lockfile
```

### Environment configuration

From the repository root, copy the templates without overwriting existing local settings:

```bash
cp -n api/.env.example api/.env
cp -n client/.env.example client/.env
cp -n socket/.env.example socket/.env
```

| Service | Variable | Purpose |
| --- | --- | --- |
| API | `DATABASE_URL` | Development MongoDB connection |
| API | `JWT_SECRET_KEY` | Application session signing secret |
| API | `SOCKET_SIGNING_SECRET` | Dedicated socket-ticket signing secret |
| API | `CLIENT_URL` | Allowed frontend origin |
| API | `PORT`, `HOST` | Local server address |
| Client | `VITE_REACT_APP_BASE_URL` | REST API base URL |
| Client | `VITE_SOCKET_URL` | Socket.IO endpoint |
| Socket | `SOCKET_SIGNING_SECRET` | Matching socket-ticket verification secret |
| Socket | `CORS_ORIGIN` | Allowed frontend origin |

Set the same dedicated socket-ticket secret in the API and socket services; keep it distinct from the JWT session secret. Use development-only credentials and never commit actual environment files.

Generate the Prisma client:

```bash
(cd api && yarn prisma generate)
```

### Run the application

Start each service from a separate terminal at the repository root:

```bash
yarn --cwd api start
yarn --cwd socket start
yarn --cwd client dev
```

| Service | Default local address |
| --- | --- |
| Frontend | http://localhost:5173 |
| REST API | http://localhost:8800/api |
| API health | http://localhost:8800/api/health |
| Socket.IO | http://localhost:4000 |

Use the configured addresses if they differ from these defaults. Database-backed features require a correctly configured development database.

## Verification and release status

```bash
yarn --cwd api test
yarn --cwd client lint
yarn --cwd client build
```

These commands run the backend test suite and frontend checks. The full qualification also includes isolated database, browser, and socket-server activities; see the [runtime verification documentation](specs/002-application-reliability/verification/runtime-reproducibility.md) for their scope and reproducibility.

The modernization is committed to the repository. The following limitations remain documented:

- One low-severity dependency advisory remains.
- The staged-source secret scan does not establish that historical credentials have been remediated.
- Acceptance of the current production deployment remains unconfirmed.
- Dedicated adversarial editor testing is incomplete.
- Continuous live notification-count synchronization is not established.

See the [engineering case study](docs/engineering-case-study.md) and [security record](docs/security/SEC-001.md) for details.

## Author

**Rajesh Gautam** — Full-Stack Software Engineer

[GitHub](https://github.com/Rajesh295-dev) · [LinkedIn](https://www.linkedin.com/in/rajesh-gautam-dev/)

ReactEstate is an independently developed application and modernization case study, not a commercial-scale marketplace or a controlled benchmark of AI productivity.
