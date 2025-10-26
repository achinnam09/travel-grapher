"""Mock search service for testing without external APIs."""

from typing import List, Dict
from ..models import FlightResult, AccommodationResult, FoodCostResult, AttractionResult


# Global destinations across all continents
GLOBAL_DESTINATIONS = [
    # North America
    {"city": "New York", "airport": "JFK", "country": "USA", "continent": "North America"},
    {"city": "Los Angeles", "airport": "LAX", "country": "USA", "continent": "North America"},
    {"city": "Las Vegas", "airport": "LAS", "country": "USA", "continent": "North America"},
    {"city": "Miami", "airport": "MIA", "country": "USA", "continent": "North America"},
    {"city": "Chicago", "airport": "ORD", "country": "USA", "continent": "North America"},
    {"city": "San Francisco", "airport": "SFO", "country": "USA", "continent": "North America"},
    {"city": "Seattle", "airport": "SEA", "country": "USA", "continent": "North America"},
    {"city": "Boston", "airport": "BOS", "country": "USA", "continent": "North America"},
    {"city": "Toronto", "airport": "YYZ", "country": "Canada", "continent": "North America"},
    {"city": "Vancouver", "airport": "YVR", "country": "Canada", "continent": "North America"},
    {"city": "Mexico City", "airport": "MEX", "country": "Mexico", "continent": "North America"},
    {"city": "Cancun", "airport": "CUN", "country": "Mexico", "continent": "North America"},
    {"city": "Havana", "airport": "HAV", "country": "Cuba", "continent": "North America"},

    # South America
    {"city": "Rio de Janeiro", "airport": "GIG", "country": "Brazil", "continent": "South America"},
    {"city": "Sao Paulo", "airport": "GRU", "country": "Brazil", "continent": "South America"},
    {"city": "Buenos Aires", "airport": "EZE", "country": "Argentina", "continent": "South America"},
    {"city": "Lima", "airport": "LIM", "country": "Peru", "continent": "South America"},
    {"city": "Bogota", "airport": "BOG", "country": "Colombia", "continent": "South America"},
    {"city": "Santiago", "airport": "SCL", "country": "Chile", "continent": "South America"},
    {"city": "Cartagena", "airport": "CTG", "country": "Colombia", "continent": "South America"},
    {"city": "Quito", "airport": "UIO", "country": "Ecuador", "continent": "South America"},

    # Europe
    {"city": "London", "airport": "LHR", "country": "UK", "continent": "Europe"},
    {"city": "Paris", "airport": "CDG", "country": "France", "continent": "Europe"},
    {"city": "Rome", "airport": "FCO", "country": "Italy", "continent": "Europe"},
    {"city": "Barcelona", "airport": "BCN", "country": "Spain", "continent": "Europe"},
    {"city": "Madrid", "airport": "MAD", "country": "Spain", "continent": "Europe"},
    {"city": "Amsterdam", "airport": "AMS", "country": "Netherlands", "continent": "Europe"},
    {"city": "Berlin", "airport": "BER", "country": "Germany", "continent": "Europe"},
    {"city": "Munich", "airport": "MUC", "country": "Germany", "continent": "Europe"},
    {"city": "Prague", "airport": "PRG", "country": "Czech Republic", "continent": "Europe"},
    {"city": "Vienna", "airport": "VIE", "country": "Austria", "continent": "Europe"},
    {"city": "Lisbon", "airport": "LIS", "country": "Portugal", "continent": "Europe"},
    {"city": "Athens", "airport": "ATH", "country": "Greece", "continent": "Europe"},
    {"city": "Istanbul", "airport": "IST", "country": "Turkey", "continent": "Europe"},
    {"city": "Dublin", "airport": "DUB", "country": "Ireland", "continent": "Europe"},
    {"city": "Copenhagen", "airport": "CPH", "country": "Denmark", "continent": "Europe"},
    {"city": "Stockholm", "airport": "ARN", "country": "Sweden", "continent": "Europe"},
    {"city": "Oslo", "airport": "OSL", "country": "Norway", "continent": "Europe"},
    {"city": "Reykjavik", "airport": "KEF", "country": "Iceland", "continent": "Europe"},

    # Asia
    {"city": "Tokyo", "airport": "NRT", "country": "Japan", "continent": "Asia"},
    {"city": "Seoul", "airport": "ICN", "country": "South Korea", "continent": "Asia"},
    {"city": "Bangkok", "airport": "BKK", "country": "Thailand", "continent": "Asia"},
    {"city": "Singapore", "airport": "SIN", "country": "Singapore", "continent": "Asia"},
    {"city": "Hong Kong", "airport": "HKG", "country": "Hong Kong", "continent": "Asia"},
    {"city": "Shanghai", "airport": "PVG", "country": "China", "continent": "Asia"},
    {"city": "Beijing", "airport": "PEK", "country": "China", "continent": "Asia"},
    {"city": "Dubai", "airport": "DXB", "country": "UAE", "continent": "Asia"},
    {"city": "Mumbai", "airport": "BOM", "country": "India", "continent": "Asia"},
    {"city": "Delhi", "airport": "DEL", "country": "India", "continent": "Asia"},
    {"city": "Bali", "airport": "DPS", "country": "Indonesia", "continent": "Asia"},
    {"city": "Phuket", "airport": "HKT", "country": "Thailand", "continent": "Asia"},
    {"city": "Manila", "airport": "MNL", "country": "Philippines", "continent": "Asia"},
    {"city": "Hanoi", "airport": "HAN", "country": "Vietnam", "continent": "Asia"},
    {"city": "Ho Chi Minh", "airport": "SGN", "country": "Vietnam", "continent": "Asia"},
    {"city": "Kuala Lumpur", "airport": "KUL", "country": "Malaysia", "continent": "Asia"},
    {"city": "Tel Aviv", "airport": "TLV", "country": "Israel", "continent": "Asia"},

    # Africa
    {"city": "Cairo", "airport": "CAI", "country": "Egypt", "continent": "Africa"},
    {"city": "Marrakech", "airport": "RAK", "country": "Morocco", "continent": "Africa"},
    {"city": "Cape Town", "airport": "CPT", "country": "South Africa", "continent": "Africa"},
    {"city": "Johannesburg", "airport": "JNB", "country": "South Africa", "continent": "Africa"},
    {"city": "Nairobi", "airport": "NBO", "country": "Kenya", "continent": "Africa"},
    {"city": "Casablanca", "airport": "CMN", "country": "Morocco", "continent": "Africa"},
    {"city": "Lagos", "airport": "LOS", "country": "Nigeria", "continent": "Africa"},
    {"city": "Accra", "airport": "ACC", "country": "Ghana", "continent": "Africa"},
    {"city": "Addis Ababa", "airport": "ADD", "country": "Ethiopia", "continent": "Africa"},

    # Oceania
    {"city": "Sydney", "airport": "SYD", "country": "Australia", "continent": "Oceania"},
    {"city": "Melbourne", "airport": "MEL", "country": "Australia", "continent": "Oceania"},
    {"city": "Brisbane", "airport": "BNE", "country": "Australia", "continent": "Oceania"},
    {"city": "Auckland", "airport": "AKL", "country": "New Zealand", "continent": "Oceania"},
    {"city": "Perth", "airport": "PER", "country": "Australia", "continent": "Oceania"},
    {"city": "Fiji", "airport": "NAN", "country": "Fiji", "continent": "Oceania"},
]

# Price multipliers based on distance/region from US origins
PRICE_MULTIPLIERS = {
    "North America": {"base": 150, "multiplier": 1.0},
    "South America": {"base": 400, "multiplier": 1.3},
    "Europe": {"base": 600, "multiplier": 1.5},
    "Asia": {"base": 700, "multiplier": 1.7},
    "Africa": {"base": 800, "multiplier": 1.6},
    "Oceania": {"base": 900, "multiplier": 1.8},
}

def calculate_flight_price(origin: str, destination: dict) -> float:
    """Calculate realistic flight price based on origin and destination."""
    import random

    continent = destination["continent"]
    pricing = PRICE_MULTIPLIERS[continent]

    # Add some randomness for realism
    base_price = pricing["base"] + random.randint(-100, 200)

    # Adjust based on destination popularity
    if destination["city"] in ["Paris", "London", "Tokyo", "Dubai", "Sydney"]:
        base_price *= 1.1  # Popular destinations slightly more expensive

    return round(base_price, 2)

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

    async def search_flights(self, origin: str, date_range: Dict[str, str], max_results: int = 50) -> List[Dict]:
        """Return mock flight results from global destinations."""
        import random

        # Get up to max_results random destinations
        destinations = random.sample(GLOBAL_DESTINATIONS, min(len(GLOBAL_DESTINATIONS), max_results))

        # Return as search results format
        results = []
        for dest in destinations:
            price = calculate_flight_price(origin, dest)
            results.append({
                "title": f"Flight to {dest['city']}",
                "content": f"Round trip flight from {origin} to {dest['airport']} - ${price}. {dest['city']}, {dest['country']}. Airlines: Multiple carriers available. {dest['continent']}.",
                "url": f"https://flights.example.com/{dest['airport']}",
            })
        return results

    async def search_accommodation(self, city: str, date_range: Dict[str, str]) -> AccommodationResult:
        """Return mock accommodation data with specific hotel names."""
        import random

        pricing = MOCK_ACCOMMODATION.get(city, {"avg": 100.0, "min": 60.0, "max": 150.0})

        # Generate specific hotel names based on city
        hotel_types = ["Grand Hotel", "Plaza Hotel", "Boutique Inn", "City Lodge", "Luxury Resort", "Budget Hostel", "Downtown Apartments"]
        specific_hotels = []

        # Budget option
        budget_name = f"{random.choice(['Cozy', 'Budget', 'Smart'])} {random.choice(['Hostel', 'Lodge', 'Inn'])}"
        specific_hotels.append({
            "name": f"{budget_name} {city}",
            "type": "hostel",
            "price_per_night": pricing["min"],
            "rating": round(random.uniform(3.8, 4.3), 1),
            "amenities": ["WiFi", "Shared Kitchen", "Common Areas"]
        })

        # Mid-range option
        midrange_name = f"{random.choice(['City', 'Central', 'Metropolitan'])} {random.choice(['Hotel', 'Inn', 'Suites'])}"
        specific_hotels.append({
            "name": f"{midrange_name} {city}",
            "type": "hotel",
            "price_per_night": pricing["avg"],
            "rating": round(random.uniform(4.2, 4.6), 1),
            "amenities": ["WiFi", "Breakfast", "Gym", "Restaurant"]
        })

        # Luxury option
        luxury_name = f"{random.choice(['Grand', 'Royal', 'Imperial'])} {random.choice(['Hotel', 'Resort', 'Palace'])}"
        specific_hotels.append({
            "name": f"{luxury_name} {city}",
            "type": "resort",
            "price_per_night": pricing["max"],
            "rating": round(random.uniform(4.6, 4.9), 1),
            "amenities": ["WiFi", "Spa", "Pool", "Fine Dining", "Concierge", "Gym"]
        })

        # Convert to strings or detailed format
        options_detailed = [
            f"{hotel['name']} - {hotel['type'].title()} - ${hotel['price_per_night']:.0f}/night - ⭐{hotel['rating']} - {', '.join(hotel['amenities'][:3])}"
            for hotel in specific_hotels
        ]

        return AccommodationResult(
            city=city,
            avg_nightly_rate=pricing["avg"],
            range={"min": pricing["min"], "max": pricing["max"]},
            options=options_detailed,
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
        """Return mock attraction data with specific names and prices."""
        import random

        # Generic free attractions
        free_base = [
            f"{city} Central Park",
            f"{city} Historic District",
            f"{city} Waterfront Walk",
            f"{city} City Museum (Free Days)",
            f"{city} Public Gardens",
            "Local Markets and Bazaars"
        ]

        # Generic paid attractions with varied types
        attraction_templates = [
            {"type": "museum", "names": ["National Museum", "Art Gallery", "History Museum", "Science Center"]},
            {"type": "landmark", "names": ["City Tower", "Historic Palace", "Cathedral", "Famous Square"]},
            {"type": "tour", "names": ["City Walking Tour", "Boat Tour", "Food Tour", "Bike Tour"]},
            {"type": "entertainment", "names": ["Theater Show", "Concert Hall", "Opera House", "Live Performance"]},
            {"type": "activity", "names": ["Adventure Park", "Zoo", "Aquarium", "Theme Park"]},
        ]

        paid = []
        for template in random.sample(attraction_templates, min(4, len(attraction_templates))):
            name = f"{city} {random.choice(template['names'])}"
            base_cost = {
                "museum": random.randint(15, 35),
                "landmark": random.randint(20, 50),
                "tour": random.randint(25, 75),
                "entertainment": random.randint(40, 120),
                "activity": random.randint(30, 80),
            }[template["type"]]

            paid.append({
                "name": name,
                "cost": float(base_cost),
                "type": template["type"],
                "description": f"Visit the famous {name}",
                "duration": f"{random.choice(['2-3', '3-4', '1-2', '4-5'])} hours",
                "rating": round(random.uniform(4.0, 4.8), 1)
            })

        # Select random free attractions
        free_selected = random.sample(free_base, min(4, len(free_base)))

        return AttractionResult(
            city=city,
            free_attractions=free_selected,
            paid_attractions=paid,
            estimated_activity_cost=sum(a["cost"] for a in paid) * 0.6  # Assume visit 60% of attractions
        )


# Global instance
mock_search = MockSearchService()
