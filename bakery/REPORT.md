# Design Report — Sunrise Bakery System

## Why this architecture?
The system separates concerns into distinct, single-responsibility containers:
a frontend for user interaction, a backend for business logic and data access,
a database for persistence, and a message queue with a worker for asynchronous
processing. This mirrors real-world microservice-style design while staying
simple enough to build, run, and explain in a short timeframe.

## Why Docker?
Docker packages each service with its exact dependencies and runtime, so the
entire system runs identically on any machine with Docker installed, without
needing to manually install PostgreSQL, RabbitMQ, or Node.js locally.

## Why Docker Compose?
Docker Compose lets us define all five services, their environment variables,
networking, volumes, and startup order in a single declarative file, and start
the entire system with one command (`docker compose up`).

## Why PostgreSQL?
PostgreSQL is a reliable, widely-used relational database, well suited to the
structured, relational nature of products and orders data. A named Docker
volume ensures data persists even if the container is removed and recreated.

## Why RabbitMQ?
RabbitMQ decouples order placement from order processing. The backend does not
need to wait for an order to be "prepared" — it hands the message off to
RabbitMQ and responds to the user immediately, while processing happens
asynchronously in the background. This is a standard pattern for improving
responsiveness and reliability in real systems.

## Why a worker service?
A separate worker process consumes messages from RabbitMQ independently of the
backend. This means order processing logic is isolated, can be scaled
independently (e.g. running multiple worker instances) and won't block the
API layer.

## Why health checks?
Health checks let Docker (and `docker ps`) report whether a container is
actually ready to serve traffic, not just running. `depends_on` with
`condition: service_healthy` ensures the backend and worker only start after
PostgreSQL and RabbitMQ are truly ready, preventing race-condition startup
failures.

## How networking works
All services are attached to a single custom Docker bridge network
(`bakery_network`). Containers reach each other using their service name as a
hostname (e.g. the backend connects to `postgres:5432` and `rabbitmq:5672`)
rather than IP addresses, which Docker's internal DNS resolves automatically.

## How persistence works
A named volume (`postgres_data`) is mounted to PostgreSQL's data directory.
Docker manages this volume outside of the container's writable layer, so data
survives container restarts, rebuilds, and removal (unless the volume itself
is explicitly deleted with `docker compose down -v`).

## How services communicate
- Frontend → Backend: HTTP REST calls (JSON) from the browser to `localhost:5000`.
- Backend → PostgreSQL: SQL queries over the `pg` Node.js driver.
- Backend → RabbitMQ: AMQP protocol, publishing messages to the `orders` queue.
- Worker → RabbitMQ: AMQP protocol, consuming messages from the `orders` queue.
- Worker → PostgreSQL: SQL queries to update order status.
