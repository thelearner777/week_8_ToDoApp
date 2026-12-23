# Database and JWT setup

## Local MongoDB

Install MongoDB Community Server, with the MongoDB Windows service enabled. If already installed, open Windows Services (Win + R, then services.msc) and start the MongoDB service if stopped.

The app uses mongodb://127.0.0.1:27017/taskdb by default.

## Environment configuration

When started with npm run dev in server, the app creates server/.env with its own private, random JWT_SECRET. Do not copy a secret from any other project. If you already have a non-placeholder JWT secret configured, it is retained.

- PORT: 5000
- MONGO_URI: mongodb://127.0.0.1:27017/taskdb
- JWT_SECRET: generated at first startup
- CLIENT_URL: http://localhost:5173

For Atlas, edit MONGO_URI to your own connection string. Do not commit server/.env. The local frontend uses http://localhost:5000/api by default; change VITE_API_BASE_URL in todo-ui/.env only if using a different API URL.

## Verify initialization

Expected terminal output after a successful connection (illustrative):

```text
MongoDB Connected: taskdb
Server running on port 5000
```

Visit http://localhost:5000/ to check the API welcome response.
Start the frontend separately, create an account, sign in and create a task.

In MongoDB Compass, open taskdb, then users and tasks. Users have hashed passwords; tasks contain title, description, dueDate, isCompleted and owner. Log out and log in again to check persistence, and log in as another account to check account isolation.

Existing tasks without ownership are not shown because they cannot safely be associated with an account.

## Troubleshooting

- Configuration error: check server/.env. The app generates a random secret for a missing or example placeholder secret; an explicitly configured secret shorter than 32 characters must be replaced.
- ECONNREFUSED 127.0.0.1:27017: start MongoDB; verify its port.
- EADDRINUSE: close any previous backend running on port 5000 before starting.
- Cannot reach server: wait for the backend startup messages, then check frontend API URL.
- Port 5173 in use: close the previous frontend first.

## Assignment evidence

Capture real screenshots after running the application: backend terminal with MongoDB connected, signup/login form, dashboard with tasks, edited task, completed task, deletion result, and MongoDB Compass showing a test task. Hide secrets, JWTs and password hashes.
