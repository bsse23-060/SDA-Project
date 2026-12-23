# Healthcare Management System

Academic software architecture project: a React frontend, Java Spring Boot services, API gateway, gRPC billing, PostgreSQL and Kafka event processing.

## Demonstration

[Open the synthetic healthcare workflow demo](https://bsse23-060.github.io/SDA-Project/). This browser-only lab exercises fictional patient registration, archive/remove, bill creation, payment-state changes and totals. It never stores or sends real healthcare records. The full microservice system is not deployed.

## Local frontend

Use Node.js and npm:

```sh
cd frontend
npm ci
npm run build
npm start
```

The local React frontend listens at port 3000 and expects its gateway at port 4004 unless configured otherwise. Authentication is required, and failures are reported rather than simulated. The backend and database need secure environment configuration before running. Do not use credentials documented in historic files; configure unique local values instead.

## Architecture

- Auth service: login and session validation.
- Patient service: CRUD and published Kafka events.
- Billing service: gRPC billing operations. An HTTP gateway billing route still needs implementation.
- Analytics service: event processing.
- API gateway: routes requests to backend services.
- Frontend: authentication, patient and billing views.

## Quality maintenance

```sh
node --test frontend/tests/*.test.mjs
```

Tests cover rejected logins, token validation, failed mutations, billing and demo data validation. The React production build compiles. Backend Docker, Kafka, databases, billing service integration and production security have not been verified. This academic prototype must not process real patient data.

## Security

No sample passwords or credential values are published in this README. Existing historic configuration should be reviewed, any exposed credentials rotated, and private configuration supplied through environment variables before deploying backend services.

Original architecture and coursework source remain in the repository.
