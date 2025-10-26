# Architecture: Live Budget Map (Agent-Powered)

This document outlines the architecture for a web application that allows a user to find feasible travel destinations based on a total trip budget, including flights, hotels, and local costs.

## Overview

This is a **backend-heavy, agent-driven system**. The architecture is asynchronous, designed to handle long-running, complex research tasks without blocking the user interface. It consists of a thin frontend client, a lightweight API server to manage jobs, a task queue to broker work, and a powerful Python-based agent worker to perform the research.



---

## 1. Frontend (Client)

The frontend is a "thin client" responsible only for user input and data visualization.

* **Stack:**
    * **Framework:** React (Next.js) or Svelte (SvelteKit)
    * **Mapping:** Mapbox GL JS or Leaflet.js
    * **Real-time:** `socket.io-client`
    * **Styling:** Tailwind CSS

* **Key Responsibilities:**
    1.  Provide a simple UI for user input:
        * Origin Airport (e.g., "SAN")
        * Date Range (e.g., "Nov 15 - Nov 20", which implies 5 nights)
        * Total Trip Budget (e.g., "$1500")
    2.  On submit, send this data via an HTTP POST request to the Backend API.
    3.  Receive a `jobId` (e.g., `job-12345`) back from the API immediately.
    4.  Instantly open a WebSocket connection to the API server and "subscribe" to updates for that `jobId`.
    5.  Display a loading/progress state (e.g., "Agent is researching flights...").
    6.  When a "COMPLETED" message arrives via WebSocket, receive the final JSON payload.
    7.  Parse the JSON and render the results on the map (e.g., color-coding pins green for "feasible" and red for "over budget").
    8.  Display detailed results (est. flight cost, hotel, food) in a popup or sidebar when a user clicks a pin.

---

## 2. Backend API (Web Server / Request Manager)

This server's only job is to manage requests and user connections. It **does not** perform any heavy research itself.

* **Stack:**
    * **Framework:** Node.js (TypeScript) + Fastify (recommended) or Express
    * **Real-time:** `socket.io` (server-side)

* **Key Responsibilities:**
    1.  Expose a REST API endpoint (e.g., `/api/v1/create-trip`).
    2.  When a request is received:
        * Generate a unique `jobId`.
        * Package the user's request (origin, dates, budget) into a "job."
        * Push this job onto the **Task Queue (Redis)**.
        * Immediately send the `jobId` back to the frontend (HTTP 202 Accepted).
    3.  Manage the WebSocket server.
    4.  When a user connects via WebSocket, map their `socketId` to the `jobId` they are subscribing to.
    5.  Listen for "COMPLETED" messages from the Task Queue (via a Pub/Sub channel in Redis).
    6.  When a "COMPLETED" message for `job-12345` is received, fetch the final result (also from Redis) and push it to the specific client subscribed to that job.

---

## 3. Task Queue (The "Broker")

The central hub that decouples the fast API from the slow worker.

* **Stack:**
    * **Broker:** **Redis**
    * **Python Library:** **Celery**

* **Key Responsibilities:**
    1.  Act as the message broker for Celery.
    2.  Hold the queue of pending research jobs (e.g., "find all trips from SAN...").
    3.  Store the results of completed jobs (using Redis as the Celery "backend").
    4.  Provide a Pub/Sub channel for workers to announce job completion to the API server.

---

## 4. Backend Agent (The "Worker")

This is the "brain" of the operation. It's a separate, long-running Python process that constantly watches the Task Queue for new jobs.

* **Stack:**
    * **Language:** **Python**
    * **Agent Framework:** **LangGraph** (or a custom state machine)
    * **Task Management:** **Celery** (Worker)
    * **Tools (SDKs):**
        * `Google Flights`
        * `Google Hotels`
        * `Google Search` (for food costs, attractions)

* **Key Responsibilities (The Agent's Workflow):**
    1.  Pull a job (e.g., `job-12345`) from the Task Queue.
    2.  **Step 1: Find Flights.**
        * Call `Google Flights` for the user's origin/dates to find the 10-20 cheapest destinations.
        * Filter out any flights that are > 70% of the *total* trip budget. Create a "candidate list."
    3.  **Step 2: Parallel Research.**
        * For each "candidate city" in the list, run a parallel sub-task:
        * Calculate `remaining_budget = total_budget - flight_price`.
        * Call `Google Hotels` for the city/dates.
        * Call `Google Search` to find "average daily food cost in [City]" and "free attractions in [City]".
    4.  **Step 3: Tally & Decide.**
        * Gather all parallel results.
        * For each city, calculate:
            `Total_Cost = Flight_Price + (Avg_Hotel_Price * Nights) + (Avg_Food_Cost * Days)`
    5.  **Step 4: Generate Final Report.**
        * Create the final JSON payload, which is an array of objects.
        * Each object includes: `city_name`, `airport_code`, `is_feasible` (boolean), `estimated_total`, `flight_price`, `hotel_price`, `food_price`, `agent_notes` (e.g., "Found free attractions to keep costs down").
    6.  **Step 5: Complete Job.**
        * Save the final JSON report to Redis using the `jobId` as the key.
        * Publish a message to the Redis Pub/Sub channel: `"COMPLETED: job-12345"`.

---

## User Workflow (Step-by-Step)

1.  **User** -> **Frontend:** Enters "SAN", "Nov 15-20", "$1200".
2.  **Frontend** -> **API (HTTP):** `POST /api/v1/create-trip` with user data.
3.  **API** -> **Task Queue:** Pushes `{job: "job-12345", data: ...}` to Redis.
4.  **API** -> **Frontend (HTTP):** Responds with `{"jobId": "job-12345"}`.
5.  **Frontend** -> **API (WebSocket):** Connects and subscribes to `"job-12345"`.
6.  **Agent Worker** -> **Task Queue:** Pulls `{job: "job-12345", data: ...}` from Redis.
7.  **Agent Worker:** (15 seconds of processing...)
    * Calls `Google Flights`... (Finds LAS for $120).
    * Calls `Google Hotels` for LAS... (Finds $150/night).
    * Calls `Google Search` for LAS... (Finds $80/day food).
    * Calculates: $120 + ($150 * 5) + ($80 * 6) = $1350.
    * Result: `{city: "LAS", is_feasible: false, ...}`.
    * (Repeats for all other cities...)
8.  **Agent Worker** -> **Task Queue:**
    * Saves final JSON result to Redis key `"result-12345"`.
    * Publishes message on "job-updates" channel: `"COMPLETED: job-12345"`.
9.  **API** -> **Frontend (WebSocket):** Hears the "COMPLETED" message, fetches the result from Redis, and pushes the final JSON to the user's browser.
10. **Frontend:** Receives the JSON. The loading spinner disappears, and the map pins light up.