# ToDoApp

A React, Express, MongoDB and JWT task management application.

## Run on Windows

Install Node.js 24 LTS and MongoDB Community Server, and make sure the MongoDB service is running. Open the extracted TodoApp folder in VS Code.

**Terminal 1 — backend** (from the TodoApp folder)

```powershell
cd server
npm ci
npm run dev
```

The backend automatically creates its private server/.env file and a unique random JWT secret when starting for the first time. You do not need to generate or paste a JWT secret manually. If you use MongoDB Atlas instead of local MongoDB, edit MONGO_URI in server/.env and restart.

Wait for these messages:

```text
MongoDB Connected: taskdb
Server running on port 5000
```

**Terminal 2 — frontend** (open a new terminal from the TodoApp folder)

```powershell
cd todo-ui
npm ci
npm run dev
```

Open http://localhost:5173, create an account, log in, and add your tasks.

## Features

- Create an account, log in and log out.
- JWT authentication with an in-memory access token and a protected dashboard.
- Add, view, edit, complete and delete your own tasks.
- Task summary counts, task grid, loading skeletons and error messages.
- MongoDB database persistence and account isolation.

The token is kept in memory for the one-hour session, so refreshing the page requires logging in again. Saved tasks stay in the database.

## Repository layout

- server/ — API, controllers, models, routes, authentication middleware, configuration and integration test
- todo-ui/ — React UI and API client
- DATABASE_SETUP.md — MongoDB initialization, environment configuration and verification steps

## API

| Method | Endpoint | Function |
|---|---|---|
| POST | /api/auth/signup | Register |
| POST | /api/auth/login | Sign in |
| GET | /api/tasks | Read owned tasks |
| GET | /api/tasks/:id | Read one owned task |
| POST | /api/tasks | Add task |
| PATCH | /api/tasks/:id | Update task or status |
| DELETE | /api/tasks/:id | Delete task |

Task requests use Authorization: Bearer TOKEN. Dates use YYYY-MM-DD.

## Checks

In todo-ui: `npm run lint` and `npm run build`.

With a running server and test MongoDB database, in server: `npm run test:api`.
The API test creates two unique test accounts (which remain) and removes its test task.

Upload this folder's contents, not the ZIP, to your public GitHub repository. The .gitignore excludes dependencies, generated files and actual environment settings. Do not upload your .env file.
