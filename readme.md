# ReactEstate

A full-stack real estate platform modernized for application reliability,
security, data integrity, and real-time communication.

## Overview

ReactEstate supports property discovery, interactive maps, listing
management, saved properties, and real-time messaging.

The project demonstrates the modernization of an existing application
while preserving legitimate functionality.

## Features

- Property search, filtering, and interactive maps
- Listing creation and management
- User authentication and profiles
- Persistent saved properties
- Real-time messaging and automatic connection recovery
- Responsive layouts and keyboard navigation

## Architecture

    React Frontend
       |-- Express REST API --> Prisma --> MongoDB
       |-- Socket.IO Service --> Real-time messaging
       |-- Cloudinary --> Image management

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, SCSS |
| Backend | Node.js, Express |
| Database | MongoDB, Prisma |
| Real-time | Socket.IO |
| Authentication | JWT, bcrypt |
| Maps | Leaflet |
| Media | Cloudinary |
| Verification | Node.js tests, Docker, Chrome, ESLint, Gitleaks |

## Engineering Focus

- Safe legacy application modernization
- Database transaction integrity and concurrency
- Authenticated real-time communication
- Socket reconnection and duplicate suppression
- Dependency vulnerability remediation
- Responsive and accessible frontend design
- Controlled AI-assisted software development

## Qualification Results

| Verification | Result |
|---|---:|
| Backend unit tests | 70/70 |
| Database integration suites | 5/5 |
| Browser regression | 21/21 |
| Actual socket server checks | 19/19 |
| Listing creation checks | 5/5 |
| Dependency audit findings | 366 reduced to 1 |
| Scoped source secret scan | Zero findings |
| Production build | Passed |
| ESLint | Passed |

These results reflect local candidate qualification, not production certification.

## Local Development

Requirements: Node.js 22, Yarn Classic, transaction-capable MongoDB.

Install dependencies:

    yarn --cwd api install --frozen-lockfile
    yarn --cwd client install --frozen-lockfile
    yarn --cwd socket install --frozen-lockfile

Configure each service using its environment example.
Never commit actual credentials.

Generate the Prisma client:

    cd api
    yarn prisma generate
    cd ..

Start each service in a separate terminal:

    yarn --cwd api start
    yarn --cwd socket start
    yarn --cwd client dev

## Verification

    yarn --cwd api test
    yarn --cwd client lint
    yarn --cwd client build

## Engineering Case Study

See [Engineering Case Study](docs/engineering-case-study.md)
for architectural decisions and modernization outcomes.

## Known Limitations

- Historical credential remediation remains unconfirmed.
- One low-severity dependency advisory remains.
- Dedicated adversarial editor qualification is incomplete.
- Browser tests used synthetic fixtures.
- Production deployment qualification remains outstanding.

## Author

Rajesh Gautam — Full-Stack Software Engineer

- [GitHub](https://github.com/Rajesh295-dev)
- [LinkedIn](https://www.linkedin.com/in/rajesh-gautam-dev/)
