# TaskFlow full-stack capstone
Use Node.js 24 LTS. Run npm ci in client and server separately.

1. Copy each .env.example to .env in its own folder. Set MONGO_URI for Atlas or a dedicated local practice database. Generate a private JWT_SECRET with node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))" and paste the output into server/.env. Keep both the URI and signing secret on the server.
2. Run npm run dev in server and then in client. Load the exact origin in CLIENT_URL. The API base in client/.env must end in /api. Check the API's /api/health route.
3. Trace signup from AuthContext to the auth route. Passwords are hashed, the API signs a one-hour JWT, and subsequent task requests carry it as a Bearer token. For this lab a refresh signs you out. The task API always queries using the authenticated user as owner.
4. Complete the UI by wiring Complete and Delete to updateTask and deleteTask. Disable controls while requests are pending and show an error without discarding the user’s existing list. Add a status filter and test the empty view.
5. Sign up two test accounts. Confirm each sees only its own tasks. Verify an unsigned request receives 401 and that updating or deleting the other account's task receives 404. Test a database-backed task across a server restart.
6. On Render, set root to server, build to npm ci and start to npm start. Set MONGO_URI, JWT_SECRET and CLIENT_URL to the exact Vercel origin. Set TRUST_PROXY=1 when Render is the single trusted proxy. Configure Atlas network access for the service. Use separate credentials for deployments.
7. On Vercel, set root to client and use the Vite preset with output dist. Set VITE_API_URL to your HTTPS Render API URL plus /api. Redeploy after changing Vite environment settings. Only the public API URL belongs in VITE_* settings.
8. Test signup, login, persistence, ownership, and all four task actions end to end. Put the frontend URL, API health URL, setup commands, and verification notes in README.md. Use test identities and sample data.

## Automated grading

Install the client and server packages with `npm ci --prefix client` and `npm ci --prefix server`. Start local MongoDB, then run `npm test` from the repo root. Set `TEST_MONGO_URI` if MongoDB uses a custom local port. The grader generates a test signing secret, checks signup, login, and ownership in a randomly named database, then builds the client. GitHub Actions supplies MongoDB.

Open a pull request targeting `main` and complete the submission checklist. The Autograde Submission check runs when you open or update the pull request.
