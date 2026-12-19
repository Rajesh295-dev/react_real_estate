# ReactEstate

**Full-stack real estate platform · Real-time communication · Legacy application modernization**

ReactEstate is an end-to-end property discovery and management application with a React frontend, an Express REST API, MongoDB persistence, and an independent Socket.IO messaging service.

Originally built as a full-stack application, ReactEstate was subsequently modernized as a practical engineering exercise in maintaining a multi-service system: improving reliability, tightening authorization boundaries, upgrading legacy dependencies, and preserving user-facing functionality through evidence-based regression testing.

**[Live demo](https://www.reactestate.site)** · [Engineering case study](docs/engineering-case-study.md) · [Technical specifications](specs/002-application-reliability/spec.md)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-404040?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real_Time-010101?logo=socketdotio&logoColor=white)

## Application preview

![ReactEstate desktop homepage](docs/screenshots/home-desktop.png)

| Property discovery — list and interactive map | Mobile experience |
| --- | --- |
| ![Desktop search results and map](docs/screenshots/list-desktop.png) | ![Responsive mobile home page](docs/screenshots/home-mobile.png) |

![Messaging interface with conversations and chat history](docs/screenshots/chat.png)

*Screenshots from browser qualification using synthetic property listings and accounts. They illustrate the modernized interface, not a verification of the current production deployment.*

## Why this project?

Building a new CRUD application is only one part of software engineering. Maintaining an existing system requires a different set of decisions: identifying weaknesses, understanding dependencies between services, upgrading without breaking existing contracts, and demonstrating that changes actually work.

ReactEstate was selected for modernization because it already combined multiple real application concerns: authentication, database relationships, concurrent writes, frontend state, external integrations, and event-driven communication. It provided a meaningful environment to exercise full-stack engineering, technical risk management, and controlled AI-assisted development together.

## Product capabilities

| Capability | What it enables |
| --- | --- |
| Property discovery | Search, filter, and browse listings with interactive location maps |
| Property management | Create listings with formatted descriptions, images, and property details |
| Saved properties | Save and remove listings with persistent, user-specific state |
| Account management | Registration, authentication, protected routes, and profile management |
| Real-time messaging | Conversation-based communication, read-state handling, and connection recovery |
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

## Engineering modernization

| Area | Engineering work | Why it matters |
| --- | --- | --- |
| Data integrity | Transactional account and message operations, ownership checks, saved-property uniqueness, and concurrency verification | Protects durable application state during repeated requests and failures |
| Application reliability | Explicit mutation handling, navigation corrections, image fallbacks, notification lifecycle cleanup, and conversation-state protection | Reduces silent failures and inconsistent UI state |
| Real-time communication | Authenticated socket sessions, purpose-specific credentials, sender and recipient validation, duplicate suppression, renewal and cleanup | Makes the messaging boundary more predictable |
| Security and dependencies | Removed obsolete integrations and unsafe diagnostics, pruned unused packages, applied targeted dependency upgrades, and sanitized rich-text descriptions | Reduces avoidable exposure while maintaining compatibility |
| Maintainability | Separate service responsibilities, documented environment contracts, reusable frontend components, and verification evidence | Makes the project easier to understand, modify, and review |
| User experience | Responsive layouts, list/map behavior, keyboard controls, empty states, and accessible form elements | Preserves useful behavior across viewport sizes and interaction methods |

### Measured results

| Qualification | Observed result | Scope |
| --- | ---: | --- |
| Backend unit tests | **70/70** | Qualified isolated backend runtime |
| Database integration | **5/5 suites** | Synthetic MongoDB workflows, concurrency, rollback, and message integrity |
| Browser regression | **21/21** | Synthetic API/socket fixtures at 375, 768, and 1440 px |
| Actual Socket.IO server | **19/19** | Synthetic credentials, authenticated polling/WebSocket, delivery authorization and expiry |
| Listing creation | **5/5** | Normal editor input, synthetic submission, and detail navigation |
| Dependency audit findings | **366 → 1** | Reported occurrences across dependency audits; 99.7% reduction |
| Staged-source secret scan | **Zero findings** | Reviewed staged changes, not historical commits |
| Frontend quality | **Lint and build passed** | Node.js 22-qualified candidate |

These results describe separate qualification activities with potentially overlapping coverage. They are not a single aggregate test count or a claim of comprehensive production certification. The browser regression was completed before the final targeted listing-editor correction, which received separate acceptance.

## Engineering case studies

### 01 — Real-time communication reliability

Explore how the application handles authenticated socket connections, credential expiry and renewal, conversation ownership, duplicate delivery, and recovery after server disconnection.

### 02 — Safe legacy application modernization

Examine how dependency remediation, transactional correctness, frontend lifecycle fixes, and regression evidence were used to modernize an existing system without abandoning its architecture.

### 03 — Controlled AI-assisted software development

AI was used to support specification-driven implementation and verification preparation. The workflow incorporated isolated candidates, source-integrity checks, controlled acceptance gates, and human review before publication. Automated evidence was used to evaluate changes rather than treating AI-generated implementation as inherently correct.

**Technical reading:**

- [Engineering case study](docs/engineering-case-study.md)
- [Application reliability specification](specs/002-application-reliability/spec.md)
- [Runtime reproducibility and verification](specs/002-application-reliability/verification/runtime-reproducibility.md)
- [Security remediation record](docs/security/SEC-001.md)
- [Frontend design system](DESIGN.md)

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
├── docs/               Engineering, security and design documentation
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

The modernization is committed to the repository. Qualification evidence is documented under `specs/` and `docs/`. One low-severity dependency advisory remains; historical credential remediation and production deployment acceptance remain unconfirmed. Dedicated adversarial editor testing is incomplete, and continuous live notification-count synchronization is not established. See the [case study](docs/engineering-case-study.md) and [security record](docs/security/SEC-001.md) for the detailed scope and limitations.

## Author

**Rajesh Gautam** — Full-Stack Software Engineer

[GitHub](https://github.com/Rajesh295-dev) · [LinkedIn](https://www.linkedin.com/in/rajesh-gautam-dev/)

ReactEstate is an independent portfolio and engineering case-study project.
