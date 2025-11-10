# Travel Grapher

A trip planning system that searches for affordable destinations from your home airport and displays them on an interactive map. Uses Parallel API for concurrent flight searches and Claude AI for cost analysis.

## What It Does

You enter an origin airport, travel dates, and budget. The system:

1. Searches for flights to multiple destinations in parallel
2. Filters the top destinations based on your budget
3. Searches for hotel, food, and attraction costs for each destination
4. Uses Claude AI to analyze total costs and provide insights
5. Returns a map visualization with all destinations marked as within budget or over budget

Results include complete cost breakdowns, AI-generated insights, and money-saving tips for each destination.

## How It Works

The backend runs parallel searches across multiple destinations using Parallel API. For each destination, it gathers flight prices, accommodation costs, food estimates, and attraction prices. Claude AI then analyzes this data to determine feasibility, generate natural language insights, and suggest ways to reduce costs.

Search time is typically 8-12 seconds. Results are cached, so repeated queries return in under a second.

## Getting Started

Setup:

1. Add your API key to `.env`:
```bash
ANTHROPIC_API_KEY=key
```

2. Run the backend:
```bash
cd backend
./run.sh
```

3. Test the API:
run: `python example_request.py`

## API Usage

Create a search:

```bash
curl -X POST http://localhost:4000/api/v1/trips/search \
  -H "Content-Type: application/json" \
  -d '{
    "origin": "SAN",
    "date_range": {"start": "2024-12-15", "end": "2024-12-20"},
    "budget": 1500
  }'
```

Response:
```json
{
  "job_id": "abc123xyz",
  "status": "processing"
}
```

Get results (wait 10-15 seconds):

```bash
curl http://localhost:4000/api/v1/trips/results/abc123xyz
```

Response:
```json
{
  "hub": {
    "airport_code": "SAN",
    "city": "San Diego",
    "coordinates": {"lat": 32.7338, "lng": -117.1933}
  },
  "routes": [
    {
      "destination_id": "r1a2b3c4",
      "city": "Las Vegas",
      "airport": "LAS",
      "coordinates": {"lat": 36.0840, "lng": -115.1537},
      "route_path": {
        "start": {"lat": 32.7338, "lng": -117.1933},
        "end": {"lat": 36.0840, "lng": -115.1537},
        "distance_km": 420.5,
        "flight_duration": "1h 15m"
      },
      "is_feasible": true,
      "total_cost": 1029.00,
      "breakdown": {
        "flight": 89.00,
        "accommodation": 550.00,
        "food": 390.00,
        "attractions": 0.00
      },
      "ai_insights": "Las Vegas offers excellent value...",
      "savings_tips": ["Stay off-strip...", "..."]
    }
  ],
  "map_bounds": {
    "north": 40.0,
    "south": 30.0,
    "east": -110.0,
    "west": -120.0
  },
  "recommended_zoom": 6
}
```

The response includes hub coordinates, route paths, destination details, cost breakdowns, and AI insights. Each route has a `is_feasible` boolean indicating whether it fits within budget.

## Frontend

The frontend is a Next.js application with an interactive map using MapLibre GL JS.

Running the full system:

1. Start backend:
```bash
cd backend
python -m uvicorn src.main:app --reload --port 4000
```

2. Start frontend:
```bash
cd frontend
npm install
npm run dev
```

3. Open http://localhost:3000

The map displays your origin as the hub with lines radiating to each destination. Destinations are color-coded based on whether they fit your budget. Click any destination to see the full cost breakdown and AI insights.

## Technical Stack

Backend:
- FastAPI for async HTTP handling
- Parallel API for concurrent flight searches
- Claude SDK for AI analysis
- In-memory caching with Redis

Frontend:
- Next.js with TypeScript
- MapLibre GL JS for map rendering
- Real-time WebSocket updates

## API Endpoints

- POST `/api/v1/trips/search` - Create search job
- GET `/api/v1/trips/status/{job_id}` - Get job status
- GET `/api/v1/trips/results/{job_id}` - Get results
- WS `/ws/{job_id}` - Real-time updates

## License

MIT
