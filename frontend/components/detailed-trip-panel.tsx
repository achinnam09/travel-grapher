"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import {
  MapPin,
  Plane,
  Home,
  Utensils,
  Ticket,
  Star,
  DollarSign,
  Clock,
  Lightbulb,
  AlertCircle,
} from "lucide-react"
import type { Route, PaidAttraction, AccommodationOption, FoodSpotDetail } from "@/lib/types"

interface DetailedTripPanelProps {
  route: Route
  tripDuration: number
}

export function DetailedTripPanel({ route, tripDuration }: DetailedTripPanelProps) {
  const nights = tripDuration - 1

  // Helper to check if options are detailed objects or just strings
  const isDetailedAccommodation = (options: any): options is AccommodationOption[] => {
    return Array.isArray(options) && options.length > 0 && typeof options[0] === 'object' && 'name' in options[0]
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold">{route.city}</h2>
            <Badge variant={route.is_feasible ? "default" : "destructive"}>
              {route.is_feasible ? "Within Budget" : "Over Budget"}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{route.country}</span>
            <span className="mx-2">•</span>
            <Plane className="h-4 w-4" />
            <span>{route.airport}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground mb-1">Total Cost</div>
          <div className="text-3xl font-bold">${route.total_cost.toLocaleString()}</div>
          {route.is_feasible && (
            <div className="text-sm text-green-600 dark:text-green-400">
              ${route.remaining_budget.toLocaleString()} remaining
            </div>
          )}
        </div>
      </div>

      <Tabs defaultValue="flights" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="flights">Flights</TabsTrigger>
          <TabsTrigger value="accommodation">Hotels</TabsTrigger>
          <TabsTrigger value="food">Food</TabsTrigger>
          <TabsTrigger value="attractions">Activities</TabsTrigger>
          <TabsTrigger value="insights">AI Tips</TabsTrigger>
        </TabsList>

        {/* FLIGHTS TAB */}
        <TabsContent value="flights" className="space-y-4 mt-4">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-blue-600 rounded-full">
                <Plane className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Round Trip Flight</h3>
                <p className="text-sm text-muted-foreground">
                  {route.details.flight_info.airline || "Multiple airlines available"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Distance</div>
                <div className="text-xl font-bold">{route.route_path.distance_km.toFixed(0)} km</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Duration</div>
                <div className="text-xl font-bold">{route.route_path.flight_duration}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Route</div>
                <div className="text-xl font-bold">{route.airport}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Total Price</div>
                <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                  ${route.breakdown.flight.toLocaleString()}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* ACCOMMODATION TAB */}
        <TabsContent value="accommodation" className="space-y-4 mt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold">Accommodation Options</h3>
              <p className="text-sm text-muted-foreground">
                {nights} nights • Avg ${route.details.accommodation_info.avg_nightly_rate.toFixed(0)}/night
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Total</div>
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                ${route.breakdown.accommodation.toLocaleString()}
              </div>
            </div>
          </div>

          <Card className="p-4 bg-muted">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Price Range</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                ${route.details.accommodation_info.range.min}/night
              </Badge>
              <span className="text-muted-foreground">to</span>
              <Badge variant="outline">
                ${route.details.accommodation_info.range.max}/night
              </Badge>
            </div>
          </Card>

          <div className="space-y-3">
            {isDetailedAccommodation(route.details.accommodation_info.options) ? (
              route.details.accommodation_info.options.map((hotel, idx) => (
                <Card key={idx} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Home className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        <h4 className="font-semibold">{hotel.name}</h4>
                        {hotel.rating && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm">{hotel.rating}</span>
                          </div>
                        )}
                      </div>
                      <Badge variant="secondary" className="mb-2">{hotel.type}</Badge>
                      {hotel.amenities && hotel.amenities.length > 0 && (
                        <div className="text-xs text-muted-foreground mt-2">
                          {hotel.amenities.slice(0, 3).join(" • ")}
                        </div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-lg font-bold">
                        ${hotel.price_per_night.toFixed(0)}
                      </div>
                      <div className="text-xs text-muted-foreground">per night</div>
                      <div className="text-sm font-medium text-purple-600 dark:text-purple-400 mt-1">
                        ${(hotel.price_per_night * nights).toFixed(0)} total
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-4">
                <h4 className="font-semibold mb-3">Recommended Areas & Hotels</h4>
                <div className="space-y-2">
                  {(route.details.accommodation_info.options as string[]).map((option, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <Home className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <span>{option}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* FOOD TAB */}
        <TabsContent value="food" className="space-y-4 mt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold">Food & Dining</h3>
              <p className="text-sm text-muted-foreground">
                {tripDuration} days • Avg ${route.details.food_info.avg_daily_budget.toFixed(0)}/day
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Total</div>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                ${route.breakdown.food.toLocaleString()}
              </div>
            </div>
          </div>

          <Card className="p-4 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-950 dark:to-yellow-950">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="bg-white dark:bg-gray-800">
                {route.details.food_info.price_level.toUpperCase()}
              </Badge>
              <span className="text-sm">Price Level</span>
            </div>
          </Card>

          {route.details.food_info.recommended_spots && route.details.food_info.recommended_spots.length > 0 ? (
            <div className="space-y-3">
              <h4 className="font-semibold">Recommended Restaurants & Spots</h4>
              {route.details.food_info.recommended_spots.map((spot, idx) => (
                <Card key={idx} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Utensils className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        <h5 className="font-semibold">{spot.name}</h5>
                        {spot.rating && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm">{spot.rating}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 mb-2">
                        <Badge variant="secondary">{spot.type}</Badge>
                        {spot.cuisine && <Badge variant="outline">{spot.cuisine}</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {spot.price_level} • Avg ${spot.avg_meal_cost} per meal
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                        ${spot.avg_meal_cost}
                      </div>
                      <div className="text-xs text-muted-foreground">per meal</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-4">
              <p className="text-sm text-muted-foreground">
                Food costs are estimated based on local price levels. Actual costs may vary based on your dining preferences.
              </p>
            </Card>
          )}
        </TabsContent>

        {/* ATTRACTIONS TAB */}
        <TabsContent value="attractions" className="space-y-4 mt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold">Activities & Attractions</h3>
              <p className="text-sm text-muted-foreground">
                Things to see and do in {route.city}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Estimated</div>
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                ${route.breakdown.attractions.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Free Attractions */}
          {route.details.attraction_info.free_attractions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-green-600 dark:text-green-400" />
                <h4 className="font-semibold">Free Attractions</h4>
                <Badge variant="secondary">{route.details.attraction_info.free_attractions.length}</Badge>
              </div>
              <Card className="p-4 bg-green-50 dark:bg-green-950">
                <div className="grid grid-cols-1 gap-2">
                  {route.details.attraction_info.free_attractions.map((attraction, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full"></div>
                      <span className="text-sm">{attraction}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* Paid Attractions */}
          {route.details.attraction_info.paid_attractions.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h4 className="font-semibold">Paid Attractions</h4>
                <Badge variant="secondary">{route.details.attraction_info.paid_attractions.length}</Badge>
              </div>
              {route.details.attraction_info.paid_attractions.map((attraction, idx) => (
                <Card key={idx} className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h5 className="font-semibold">{attraction.name}</h5>
                        {attraction.rating && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm">{attraction.rating}</span>
                          </div>
                        )}
                      </div>
                      {attraction.type && <Badge variant="outline" className="mb-2">{attraction.type}</Badge>}
                      {attraction.description && (
                        <p className="text-sm text-muted-foreground mb-2">{attraction.description}</p>
                      )}
                      {attraction.duration && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{attraction.duration}</span>
                        </div>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                        ${attraction.cost.toFixed(0)}
                      </div>
                      <div className="text-xs text-muted-foreground">per person</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {route.details.attraction_info.free_attractions.length === 0 &&
           route.details.attraction_info.paid_attractions.length === 0 && (
            <Card className="p-6 text-center">
              <Ticket className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No specific attractions listed yet. Check AI insights for recommendations.
              </p>
            </Card>
          )}
        </TabsContent>

        {/* AI INSIGHTS & TIPS TAB */}
        <TabsContent value="insights" className="space-y-4 mt-4">
          {/* AI Insights */}
          {route.ai_insights && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <h4 className="font-semibold">AI Insights</h4>
              </div>
              <Card className="p-4 bg-blue-50 dark:bg-blue-950">
                <p className="text-sm leading-relaxed">{route.ai_insights}</p>
              </Card>
            </div>
          )}

          {/* Savings Tips */}
          {route.savings_tips && route.savings_tips.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
                <h4 className="font-semibold">Money-Saving Tips</h4>
              </div>
              {route.savings_tips.map((tip, idx) => (
                <Card key={idx} className="p-4">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center text-green-600 dark:text-green-400 font-bold text-sm">
                      {idx + 1}
                    </div>
                    <p className="text-sm leading-relaxed">{tip}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Warnings */}
          {route.warnings && route.warnings.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                <h4 className="font-semibold">Important Warnings</h4>
              </div>
              {route.warnings.map((warning, idx) => (
                <Card key={idx} className="p-4 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
                  <div className="flex gap-3">
                    <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">{warning}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {!route.ai_insights && (!route.savings_tips || route.savings_tips.length === 0) && (
            <Card className="p-6 text-center">
              <Lightbulb className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No AI insights available for this destination yet.
              </p>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  )
}
