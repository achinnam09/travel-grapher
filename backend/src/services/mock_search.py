"""Mock search service for testing without external APIs."""

from typing import List, Dict
from ..models import FlightResult, AccommodationResult, FoodCostResult, AttractionResult


# Mock flight data
MOCK_FLIGHTS = {
    "SAN": [
        {"city": "Las Vegas", "airport": "LAS", "country": "USA", "price": 89.0},
        {"city": "Phoenix", "airport": "PHX", "country": "USA", "price": 120.0},
        {"city": "Seattle", "airport": "SEA", "country": "USA", "price": 150.0},
        {"city": "Denver", "airport": "DEN", "country": "USA", "price": 180.0},
        {"city": "Portland", "airport": "PDX", "country": "USA", "price": 165.0},
        {"city": "Austin", "airport": "AUS", "country": "USA", "price": 220.0},
        {"city": "Tijuana", "airport": "TIJ", "country": "Mexico", "price": 45.0},
        {"city": "Salt Lake City", "airport": "SLC", "country": "USA", "price": 140.0},
    ],
    "LAX": [
        {"city": "Las Vegas", "airport": "LAS", "country": "USA", "price": 75.0},
        {"city": "San Francisco", "airport": "SFO", "country": "USA", "price": 110.0},
        {"city": "Seattle", "airport": "SEA", "country": "USA", "price": 130.0},
        {"city": "New York", "airport": "JFK", "country": "USA", "price": 280.0},
        {"city": "Chicago", "airport": "ORD", "country": "USA", "price": 240.0},
        {"city": "Miami", "airport": "MIA", "country": "USA", "price": 320.0},
    ],
}

# Mock accommodation pricing
MOCK_ACCOMMODATION = {
    "Las Vegas": {"avg": 110.0, "min": 60.0, "max": 200.0},
    "Phoenix": {"avg": 95.0, "min": 65.0, "max": 150.0},
    "Seattle": {"avg": 180.0, "min": 120.0, "max": 300.0},
    "Denver": {"avg": 140.0, "min": 90.0, "max": 220.0},
    "Portland": {"avg": 150.0, "min": 100.0, "max": 250.0},
    "Austin": {"avg": 130.0, "min": 85.0, "max": 200.0},
    "Tijuana": {"avg": 60.0, "min": 30.0, "max": 100.0},
    "Salt Lake City": {"avg": 120.0, "min": 80.0, "max": 180.0},
    "San Francisco": {"avg": 220.0, "min": 150.0, "max": 400.0},
    "New York": {"avg": 250.0, "min": 180.0, "max": 500.0},
    "Chicago": {"avg": 160.0, "min": 110.0, "max": 280.0},
    "Miami": {"avg": 170.0, "min": 120.0, "max": 300.0},
}

# Mock food costs
MOCK_FOOD = {
    "Las Vegas": 65.0,
    "Phoenix": 55.0,
    "Seattle": 85.0,
    "Denver": 70.0,
    "Portland": 75.0,
    "Austin": 60.0,
    "Tijuana": 40.0,
    "Salt Lake City": 60.0,
    "San Francisco": 95.0,
    "New York": 100.0,
    "Chicago": 80.0,
    "Miami": 75.0,
}


class MockSearchService:
    """Mock search service for testing."""

    async def search_flights(self, origin: str, date_range: Dict[str, str], max_results: int = 20) -> List[Dict]:
        """Return mock flight results."""
        flights = MOCK_FLIGHTS.get(origin, MOCK_FLIGHTS.get("SAN", []))

        # Return as search results format
        results = []
        for flight in flights[:max_results]:
            results.append({
                "title": f"Flight to {flight['city']}",
                "content": f"Round trip flight from {origin} to {flight['airport']} - ${flight['price']}. {flight['city']}, {flight['country']}. Direct flights available.",
                "url": f"https://flights.example.com/{flight['airport']}",
            })
        return results

    async def search_accommodation(self, city: str, date_range: Dict[str, str]) -> AccommodationResult:
        """Return mock accommodation data."""
        pricing = MOCK_ACCOMMODATION.get(city, {"avg": 100.0, "min": 60.0, "max": 150.0})

        return AccommodationResult(
            city=city,
            avg_nightly_rate=pricing["avg"],
            range={"min": pricing["min"], "max": pricing["max"]},
            options=[
                f"Budget hotels from ${pricing['min']:.0f}/night",
                f"Mid-range hotels from ${pricing['avg']:.0f}/night",
                f"Luxury hotels from ${pricing['max']:.0f}/night"
            ],
            source="mock_data"
        )

    async def search_food_costs(self, city: str) -> FoodCostResult:
        """Return mock food cost data."""
        daily_cost = MOCK_FOOD.get(city, 70.0)

        price_level = "budget" if daily_cost < 60 else ("moderate" if daily_cost < 90 else "expensive")

        return FoodCostResult(
            city=city,
            avg_daily_budget=daily_cost,
            price_level=price_level,
            sources=["Mock Data", "Test Source"],
            confidence="high"
        )

    async def search_attractions(self, city: str) -> AttractionResult:
        """Return mock attraction data."""
        attractions = {
            "Las Vegas": {
                "free": ["Bellagio Fountains", "Fremont Street", "Welcome to Las Vegas Sign"],
                "paid": [{"name": "High Roller", "cost": 30.0}, {"name": "Cirque du Soleil", "cost": 150.0}]
            },
            "Phoenix": {
                "free": ["Desert Botanical Garden Trail", "Camelback Mountain", "Old Town Scottsdale"],
                "paid": [{"name": "Desert Botanical Garden", "cost": 25.0}]
            },
            "Seattle": {
                "free": ["Pike Place Market", "Kerry Park", "Olympic Sculpture Park"],
                "paid": [{"name": "Space Needle", "cost": 35.0}, {"name": "Chihuly Garden", "cost": 30.0}]
            },
        }

        city_attractions = attractions.get(city, {
            "free": ["City Park", "Historic District", "Waterfront"],
            "paid": [{"name": "Local Museum", "cost": 15.0}]
        })

        return AttractionResult(
            city=city,
            free_attractions=city_attractions["free"],
            paid_attractions=city_attractions["paid"],
            estimated_activity_cost=sum(a["cost"] for a in city_attractions["paid"]) / 2  # Assume visit half
        )


# Global instance
mock_search = MockSearchService()
