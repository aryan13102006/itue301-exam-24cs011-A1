# SwiftParcel Courier Booking & Tracking System

ITUE301 Set A - roll number **24cs011**, batch **A1**. The required public repository name is `itue301-exam-24cs011-A1`.

## Run locally

1. Install Node.js and MongoDB Community Server. On this PC, run `powershell -ExecutionPolicy Bypass -File backend/start-local-mongo.ps1` from the project root to start the installed server with persistent data under `%LOCALAPPDATA%\SwiftParcelMongo\data`. In Compass, connect to `mongodb://127.0.0.1:27017`.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT`.
3. In `backend`, run `npm install`, `npm run seed`, then `npm start` (or `node server.js`). The API defaults to port 4000.
4. Copy `frontend/.env.example` to `frontend/.env`; set `VITE_API_URL` to the API base URL, including `/api/v1`.
5. In `frontend`, run `npm install` then `npm run dev`. Open the URL printed by Vite.
6. On the website, choose **Create account** and enter your name, email, and a password of at least 8 characters. Registration signs you in automatically. To test agent access, change that account's `role` to `agent` directly in MongoDB, then log in again. The public register route always assigns `customer`.

MongoDB collections are named exactly `Customer`, `Hub`, and `Parcel`. `npm run seed` adds three hubs, with Surat South initially non-operational. The seed is safe to rerun.

## API

| Method | Path | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

The API reaches **Richardson Maturity Model level 2**: it exposes resource URLs and uses HTTP methods and status codes consistently. It does not supply hypermedia links that guide clients through state transitions, so it does not reach level 3.

## Frontend performance evidence

The Agent Panel uses `React.lazy` and `Suspense`. These readings came from `npm run build` with Vite 6.4.6 and the same dependencies and build settings. For the baseline, `AgentPanel` was temporarily statically imported; the lazy import was restored for the final build.

| Build | Main JS bundle size |
|---|---:|
| Before lazy loading | 271.98 kB (gzip 86.32 kB) |
| After lazy loading | 273.04 kB (gzip 86.73 kB) |

The final build creates a separate 0.21 kB `AgentPanel` chunk. The main chunk is slightly larger because the panel is only a tiny placeholder and lazy-loading runtime overhead exceeds the moved code. Capture the final build output showing the separate chunk. In DevTools Network, select Slow 3G, load `/my-parcels`, clear the Network log, then open `/agent` with an agent account and capture the newly downloaded chunk.

## Cache response times

`GET /api/v1/hubs` returns `X-Cache: MISS` on a database read and `X-Cache: HIT` on a cached read. Cache entries expire after 60 seconds. An agent's hub toggle deletes the entry.

| Sample | MISS response time (ms) | HIT response time (ms) |
|---|---:|---:|
| 1 | Pending | Pending |
| 2 | Pending | Pending |
| 3 | Pending | Pending |
| Average | Pending | Pending |

For three MISS samples, wait over 60 seconds between requests or toggle a hub using the agent endpoint before each sample. Follow each MISS immediately with a HIT. Record Postman response times and the observed average, then interpret the measured difference. No times are asserted here because the database and Postman measurements have not been run.

## Notification evidence

After a parcel is saved, the route sends HTTP 201 and emits `parcel-booked`. The listener schedules a two-second notification simulation with `setImmediate`; it logs `[NOTIFY] start` and `[NOTIFY] done`. Capture server console output showing `[POST] [/api/v1/parcels] [201] [...]` before `[NOTIFY] done`. The event contains tracking ID, destination city, and customer email.

## Scaling analysis

With three API instances, each `node-cache` contains different hub data; invalidation on one instance does not clear the other two. Use a shared Redis cache and publish invalidations or update the shared key. Each in-process EventEmitter can lose work if its instance restarts, and events cannot reach workers on other instances. Put notification jobs on a durable queue such as RabbitMQ or BullMQ with Redis, handled by separate workers. Then API instances keep no durable user or job state in process, supporting stateless scaling behind the load balancer.

## Evidence to collect for the PDF

Use the filename `24cs011_SetA_Report.pdf`. Include: MyParcels with status badges and filter; booking POST 201; a validation or duplicate key 400/409 response; Vite build output with the AgentPanel chunk; Network tab on Slow 3G; `X-Cache: MISS` and `HIT` response headers; server log showing response before notification completion; and a saved Parcel in MongoDB Compass or Atlas. These must be genuine screenshots from a running installation.

Before submission, publish this project as a public repository named `itue301-exam-24cs011-A1`, record the final commit SHA, and submit its URL plus the PDF through the faculty Google Form.
