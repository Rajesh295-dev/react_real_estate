# ReactEstate

A full-stack real estate application for property discovery,
listing management, interactive maps, and real-time messaging.

Built with React, Node.js, Express, MongoDB, Prisma, and Socket.IO.

## Overview

ReactEstate demonstrates the design and implementation of a
full-stack JavaScript application with a component-based frontend,
RESTful backend services, persistent data models, authentication,
and event-driven communication.

The project separates frontend, API, and real-time communication
responsibilities into independently managed application services.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router, SCSS |
| State Management | React Context, Zustand |
| Backend | Node.js, Express.js, REST APIs |
| Database | MongoDB, Prisma ORM |
| Authentication | JWT, bcrypt, HTTP cookies |
| Real-Time Communication | Socket.IO |
| Maps | Leaflet, React Leaflet |
| HTTP Client | Axios |
| Testing | Node.js Test Runner |
| Development | Git, Yarn, Docker-based verification |
| Deployment Configuration | Vercel |

## Features

- Property browsing, filtering, and detailed listing pages.
- Interactive property maps.
- User registration and authentication.
- Property creation and profile management.
- Saved property listings.
- Real-time messaging and notifications.
- Responsive, reusable frontend components.
- Environment-based application configuration.

## Architecture

```mermaid
flowchart TD
    Browser[Web Browser] --> Client[React Frontend]
    Client -->|REST API| API[Express API]
    Client <-->|Socket.IO Events| Socket[Socket.IO Server]
    API --> Auth[Authentication Middleware]
    API --> Controllers[Application Controllers]
    Controllers --> Prisma[Prisma ORM]
    Prisma --> DB[(MongoDB)]
```

The diagram represents the logical application architecture,
not a verified production deployment topology.

## Repository Structure

```text
react_real_estate/
├── client/
│   ├── public/
│   └── src/
│       ├── component/
│       ├── context/
│       ├── library/
│       └── routes/
├── api/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── prisma/
│   ├── tests/
│   ├── app.js
│   └── server.js
├── socket/
│   └── app.js
├── docs/
├── specs/
└── readme.md
```

Each application service maintains its own package manifest
and Yarn lockfile.

## Getting Started

### Prerequisites

- Node.js 22 (verified with v22.24.0)
- Yarn Classic 1.22.22
- A development MongoDB instance compatible with Prisma
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/Rajesh295-dev/react_real_estate.git
cd react_real_estate
```

Install dependencies for each service:

```bash
(cd api && yarn install --frozen-lockfile)
(cd client && yarn install --frozen-lockfile)
(cd socket && yarn install --frozen-lockfile)
```

The existing dependency versions were qualified using frozen
installations and targeted native dependency initialization
in isolated Docker containers. The complete default installation
lifecycle has not been independently verified.

### Environment Configuration

Create local configuration files from the provided examples.
Do not overwrite existing configuration files.

```bash
cp -n api/.env.example api/.env
cp -n client/.env.example client/.env
cp -n socket/.env.example socket/.env
```

Configure the following variables:

| Service | Variable | Purpose |
|---|---|---|
| API | DATABASE_URL | Development MongoDB connection |
| API | JWT_SECRET_KEY | JWT signing secret |
| API | CLIENT_URL | Allowed frontend origin |
| API | PORT | Local API port |
| API | HOST | Local API bind address |
| Client | VITE_REACT_APP_BASE_URL | REST API base URL |
| Client | VITE_SOCKET_URL | Socket.IO endpoint |
| Socket | CORS_ORIGIN | Allowed frontend origin |

Use development-only credentials. Never commit actual secrets.

Generate the Prisma Client:

```bash
cd api
yarn prisma generate
```

### Run Locally

Start each service in a separate terminal from the repository root.

**Backend API**

```bash
cd api
yarn start
```

**Real-time server**

```bash
cd socket
yarn start
```

**Frontend**

```bash
cd client
yarn dev
```

Default local endpoints:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8800/api |
| API health | http://localhost:8800/api/health |
| Socket.IO | http://localhost:4000 |

Database-backed functionality requires a correctly configured
development database.

## Testing and Verification

Run the backend security regression suite:

```bash
cd api
yarn test
```

Build the frontend:

```bash
cd client
yarn build
```

### Verified Results

Verification performed on December 18, 2026, using isolated
Node.js 22 Docker environments.

| Check | Result |
|---|---|
| Backend security regression tests | 39 passed, 0 failed |
| Frontend production build | Passed |
| Public asset reproduction | 28 of 28 verified |
| Express application startup | Passed |
| API health endpoint | Passed |
| bcrypt hashing and verification | Passed |
| Prisma Client generation | Passed |
| Socket.IO startup and handshake | Passed |
| Environment-file protection | Passed |

## Engineering Improvements

The repository has undergone incremental modernization focused
on maintainability, security, and reproducibility.

- Removed unnecessary generated dependencies and build artifacts
  from Git tracking.
- Consolidated package management around verified Yarn lockfiles.
- Removed unsafe diagnostic endpoints and unrestricted user retrieval.
- Added automated authentication and authorization regression tests.
- Separated local API startup from the Vercel application entry point.
- Introduced environment-based socket configuration.
- Preserved existing application source and public assets.

The modernization follows a specification-driven development
workflow with documented requirements and verification evidence.

See [repository hygiene specifications](specs/001-repository-hygiene/)
and [security remediation](docs/security/SEC-001.md).

## Project Status

ReactEstate is a personal full-stack engineering portfolio project.

The frontend build, API startup, selected security controls,
and real-time server handshake have been verified locally.
Complete database-backed workflows, authenticated messaging,
dependency lifecycle installation, and live deployment have
not been fully validated.

Known improvement areas include dependency maintenance,
database relationship integrity, Sass modernization,
frontend bundle optimization, and additional integration testing.

## Author

**Rajesh Gautam**

Software Engineer | Full-Stack Development

- [GitHub](https://github.com/Rajesh295-dev)
- [LinkedIn](https://www.linkedin.com/in/rajesh-gautam-dev/)


### Secure real-time messaging

Configure the same dedicated SOCKET_SIGNING_SECRET in api/.env
and socket/.env. Generate a new value with `openssl rand -hex 32`.

Use at least 32 bytes and do not reuse the JWT signing secret.
Configure CORS_ORIGIN for the socket service.
Never commit actual environment files.

The API issues short-lived connection and message-delivery
credentials. The socket service validates identity, purpose,
signed recipients, expiration and duplicate delivery.

Local verification includes 53 backend regression tests
and 10 authenticated socket integration checks.
