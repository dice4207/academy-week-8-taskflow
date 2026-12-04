# TaskFlow Full-Stack Capstone · Week 8

Start with [INSTRUCTIONS.md](./INSTRUCTIONS.md). This is a standalone academy lab template with its own baseline and student exercises.

## Hosted capstone

- React preview: https://dice4207.github.io/academy-week-8-taskflow/
- Express API health: https://academy-week-8-taskflow.onrender.com/api/health

Copy each .env.example to .env in its own folder. Use a dedicated MongoDB database, a private JWT signing key, and the exact frontend origin for CLIENT_URL. Set VITE_API_URL to the API base ending in /api. Run npm ci in client and server, then npm run dev in each folder.

The GitHub autograder exercises signup, login, task CRUD, cross-account access checks, and task persistence across an API listener restart using disposable MongoDB. The React app keeps the session in memory, so refreshing requires signing in again.
