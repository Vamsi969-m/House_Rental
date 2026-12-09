# House Rental

## Deploying to Vercel

Deploy the backend and frontend as separate Vercel projects from this repository:

1. Create a backend project with the Root Directory set to `backend`. Vercel will deploy the Express app from `server.js`.
2. Add the backend environment variables in Vercel Project Settings, including `MONGO_URI` and `JWT_SECRET`.
3. Create a frontend project with the Root Directory set to `frontend`.
4. Set the frontend environment variable `VITE_API_URL` to the backend deployment URL followed by `/api`, for example `https://your-backend.vercel.app/api`.
5. Redeploy the frontend after setting the environment variable.

The frontend uses `http://localhost:5000/api` for local development. In production, it uses `VITE_API_URL` or `/api` when the frontend and API share an origin.
