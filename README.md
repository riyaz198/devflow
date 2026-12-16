# DevFlow

A simplified Jira-style project management platform for software teams, built with React, TypeScript and Spring Boot.

## Status

Phase 1 (Authentication) is done. More phases are coming.

## Features (Phase 1)

- Register and login
- Passwords hashed with BCrypt
- JWT token security
- Protected API routes and pages
- Three roles: Admin, Developer, Tester

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Axios
- **Backend:** Java, Spring Boot, Spring Security, JWT
- **Database:** PostgreSQL

## Run it locally

You need Java 25, Node.js and PostgreSQL.

1. Create a PostgreSQL database named `devflow`.
2. In `devflow-backend/src/main/resources`, create a file named `application-local.properties` with these lines:

```
spring.datasource.password=YOUR_DATABASE_PASSWORD
jwt.secret=YOUR_BASE64_SECRET_KEY
```

3. Start the backend:

```
cd devflow-backend
.\mvnw spring-boot:run
```

4. Start the frontend in a second terminal:

```
cd devflow-frontend
npm install
npm run dev
```

5. Open http://localhost:5173

## Roadmap

- [x] Phase 1: Authentication
- [ ] Phase 2: Workspaces, projects, team members and roles
- [ ] Phase 3: Tasks and Kanban board
- [ ] Phase 4: Dashboard with charts
- [ ] Phase 5: Bugs, sprints, comments, activity history
- [ ] Phase 6: Notifications and live updates
- [ ] Phase 7: Reports and GitHub integration
- [ ] Phase 8: Deployment and demo video

## Author

Mohammed Riyaz ([@riyaz198](https://github.com/riyaz198))