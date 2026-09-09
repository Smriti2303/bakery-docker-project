# Sunrise Bakery — Containerized Bakery Management System

A multi-container bakery ordering system built with Docker, demonstrating
container orchestration, networking, and asynchronous order processing.

## System Architecture

```
Browser
  │
  ▼
Frontend (Nginx, static HTML/CSS/JS)  — port 8080
  │  (calls REST API)
  ▼
Backend (Node.js + Express)  — port 5000
  │                 │
  ▼                 ▼
PostgreSQL      RabbitMQ  — ports 5432 / 5672 (+15672 dashboard)
(port 5432)         │
                     ▼
                  Worker (Node.js)
                     │
                     ▼
                PostgreSQL (updates order status)
```

All five services run in separate Docker containers, connected over a single
Docker Compose network (`bakery_network`), and are orchestrated with a single
`docker-compose.yml`.

## Technologies

- **Frontend:** HTML, CSS, JavaScript, served by Nginx
- **Backend:** Node.js, Express
- **Database:** PostgreSQL 16
- **Message Queue:** RabbitMQ (with management plugin)
- **Worker:** Node.js consumer service
- **Orchestration:** Docker Compose

## Advanced Features Implemented

1. **Worker service** — consumes order messages from RabbitMQ and asynchronously
   updates order status in PostgreSQL (pending → processing → completed).
2. **Health checks** — every container (postgres, rabbitmq, backend, frontend)
   has a Docker healthcheck so `docker ps` reports real service health, and
   dependent services wait for their dependencies to be healthy before starting.

## Folder Structure

```
bakery/
├── backend/         Express API (Dockerfile, server.js, package.json)
├── worker/          RabbitMQ consumer (Dockerfile, worker.js, package.json)
├── frontend/         Static site (Dockerfile, index.html, style.css, script.js)
├── database/        init.sql (creates tables + seed data)
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Setup Instructions

### Prerequisites
- Docker Desktop installed and running

### Run the project
```bash
docker compose up --build
```

Wait until all containers show as healthy. Then open:
- Frontend: http://localhost:8080
- Backend health check: http://localhost:5000/health
- RabbitMQ dashboard: http://localhost:15672 (login: guest / guest)

### Stop the project
```bash
docker compose down
```

To also remove the saved database data:
```bash
docker compose down -v
```

## API Documentation

### `GET /health`
Returns backend service status.
**Response:** `{ "status": "ok" }`

### `GET /api/products`
Returns all bakery products.
**Example response:**
```json
[
  { "id": 1, "name": "Chocolate Croissant", "description": "...", "price": "3.50" }
]
```

### `POST /api/orders`
Places a new order.
**Request body:**
```json
{ "customerName": "Alice", "productId": 1, "quantity": 2 }
```
**Example response:**
```json
{ "id": 1, "product_id": 1, "product_name": "Chocolate Croissant", "quantity": 2, "customer_name": "Alice", "status": "pending", "created_at": "..." }
```

### `GET /api/orders/:id`
Checks the status of an order.
**Example response:**
```json
{ "id": 1, "status": "completed", ... }
```

## How RabbitMQ Is Used

When an order is placed, the backend stores it in PostgreSQL with status
`pending`, then publishes a message to the `orders` queue in RabbitMQ. The
worker service consumes that message, marks the order `processing`, simulates
preparation time (5 seconds), then marks it `completed` in the database.

## Design Decisions

See `REPORT.md` for detailed design reasoning.
