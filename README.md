# Medical Insurance Scheme — 2027 Enrollment

MERN application for the 2027 dependant enrollment form. The React/Vite client runs on port 5173 and the Express API runs on port 5000 during development. In production, Express serves the built client and the API from the same origin.

## Setup

1. Install Node.js 20 or newer.
2. Copy `server/.env.example` to `server/.env`.
3. Set `MONGODB_URI` to your MongoDB connection string. Submissions are stored in the `medical_insurance_2027` database.
4. Set `ENCRYPTION_KEY` to a new 32-byte (64-character hexadecimal) key. For example, generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
5. From the repository root, install dependencies and start the client and API:

   ```powershell
   npm install
   npm install --prefix server
   npm install --prefix client
   npm run dev
   ```

6. Open `http://localhost:5173`.

If MongoDB Atlas rejects the connection, add the development machine or deployment server's outbound IP address to the cluster's Network Access allow list. The API still starts when MongoDB is unavailable: `/api/health` reports the database state and submissions return `503` until the database reconnects. The API binds to `127.0.0.1` by default; set `HOST=0.0.0.0` only when deploying behind an appropriate network boundary or reverse proxy.

`server/.env` is ignored by Git. Keep the encryption key backed up in a secure secrets manager: submissions are encrypted with AES-256-GCM before they reach MongoDB, and losing the key makes them unrecoverable. The API intentionally does not expose a public endpoint for reading submitted applications.

## Build and test

```powershell
npm run build
npm test --prefix server
```

## Deploy the frontend to Vercel and API to Render

For Vercel, set the project **Root Directory** to `client`, use the Vite framework preset, build command `npm run build`, and output directory `dist`. Set `VITE_API_BASE_URL` to the Render API origin (for example, `https://your-api.onrender.com`, without a trailing slash). This value is public in the built frontend and must not contain credentials.

In Render, set `CLIENT_ORIGIN` to the exact Vercel site origin (for example, `https://your-site.vercel.app`, without a trailing slash). Keep `MONGODB_URI` and `ENCRYPTION_KEY` only in the Render backend's environment variables.
