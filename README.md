# Pastebin Lite

Pastebin Lite is a minimal paste-sharing application built as a take-home assignment.
It allows users to create text pastes with optional expiration (TTL) and view limits,
and access them via a public URL.

The project focuses on backend correctness, persistence, and reliability
rather than heavy UI or styling.

---

## Features

- Create text pastes via API
- Optional expiration using TTL (in seconds)
- Optional maximum view count
- Public HTML page to view pastes
- Automatic deletion after expiry or view limit
- Safe rendering (no script execution)
- Health check endpoint
- Serverless-friendly persistence using Redis

---

## Tech Stack

- Next.js (App Router)
- TypeScript
- Upstash Redis
- Tailwind CSS
- SweetAlert2

---

## API Endpoints

### Health Check

GET /api/healthz

Response:

````json
{
  "ok": true
}

---

### Create Paste

POST /api/pastes

Request Body:
```json
{
  "content": "Hello world",
  "ttl_seconds": 60,
  "max_views": 3
}

Response:

{
  "id": "abc123",
  "url": "/p/abc123"
}


### Fetch Paste (API)

GET /api/pastes/:id

Returns the paste content if available.

Returns **404** if:
- Paste does not exist
- TTL has expired
- View limit has been reached

Environment Variables:
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN


## License

This project was created for technical evaluation purposes only
````
