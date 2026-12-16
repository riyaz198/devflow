# DevFlow

A simplified Jira-style project management platform for software teams, built with React, TypeScript and Spring Boot.

## Status

Phases 1 to 4 are done. More phases are coming.

## Features

- Register and login with JWT security and BCrypt password hashing
- Workspaces, projects and team members
- Roles per workspace: Admin, Developer, Tester
- Task management with priority, due date and assignee
- Kanban board with drag and drop (To Do, In Progress, Done)
- Role rules: only admins create tasks, and only an admin or the assigned person can move a task
- Manager dashboard with task counts, overdue tasks, a status chart and a workload chart per person

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Axios, React Router, Recharts
- **Backend:** Java, Spring Boot, Spring Security, Spring Data JPA, JWT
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
- [x] Phase 2: Workspaces, projects, team members and roles
- [x] Phase 3: Tasks and Kanban board
- [x] Phase 4: Dashboard with charts
- [ ] Phase 5: Bugs, sprints, comments, activity history
- [ ] Phase 6: Notifications and live updates
- [ ] Phase 7: Reports and GitHub integration
- [ ] Phase 8: Deployment and demo video

## Author

Mohammed Riyaz ([@riyaz198](https://github.com/riyaz198))