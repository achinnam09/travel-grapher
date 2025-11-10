"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Calendar, MapPin, Plus, X, Plane } from "lucide-react"
import { mockTrips, mockLocations } from "@/lib/mock-data"

export function TripPlannerDrawer() {
  const [trips, setTrips] = useState(mockTrips)
  const [isCreating, setIsCreating] = useState(false)
  const [newTrip, setNewTrip] = useState({
    name: "",
    startDate: "",
    endDate: "",
  })

  const handleCreateTrip = () => {
    if (newTrip.name && newTrip.startDate && newTrip.endDate) {
      const trip = {
        id: Date.now().toString(),
        ...newTrip,
        entries: [],
      }
      setTrips([...trips, trip])
      setNewTrip({ name: "", startDate: "", endDate: "" })
      setIsCreating(false)
    }
  }

  const handleDeleteTrip = (tripId: string) => {
    setTrips(trips.filter((t) => t.id !== tripId))
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm">
          <Plane className="w-4 h-4 mr-2" />
          My Trips
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Plane className="w-5 h-5" />
            Trip Planner
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {/* Create New Trip Button */}
          {!isCreating && (
            <Button onClick={() => setIsCreating(true)} className="w-full" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Create New Trip
            </Button>
          )}

          {/* Create Trip Form */}
          {isCreating && (
            <Card className="p-4">
              <h3 className="font-semibold mb-4">New Trip</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="trip-name">Trip Name</Label>
                  <Input
                    id="trip-name"
                    placeholder="e.g., Summer in Europe"
                    value={newTrip.name}
                    onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={newTrip.startDate}
                    onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={newTrip.endDate}
                    onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleCreateTrip} className="flex-1" size="sm">
                    Create
                  </Button>
                  <Button
                    onClick={() => {
                      setIsCreating(false)
                      setNewTrip({ name: "", startDate: "", endDate: "" })
                    }}
                    variant="outline"
                    className="flex-1"
                    size="sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Trips List */}
          <div className="space-y-3">
            {trips.map((trip) => {
              const uniqueLocations = new Set(trip.entries.map((e) => e.locationId))
              const locationNames = Array.from(uniqueLocations)
                .map((locId) => mockLocations.find((l) => l.id === locId)?.name)
                .filter(Boolean)

              return (
                <Card key={trip.id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg mb-1">{trip.name}</h3>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(trip.startDate).toLocaleDateString()} -{" "}
                          {new Date(trip.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteTrip(trip.id)} className="h-8 w-8 p-0">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  {trip.entries.length > 0 ? (
                    <>
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {locationNames.length} {locationNames.length === 1 ? "location" : "locations"}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {locationNames.slice(0, 3).map((name) => (
                          <span key={name} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded-full">
                            {name}
                          </span>
                        ))}
                        {locationNames.length > 3 && (
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                            +{locationNames.length - 3} more
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-gray-500">No entries yet</p>
                  )}
                </Card>
              )
            })}
          </div>

          {trips.length === 0 && !isCreating && (
            <div className="text-center py-8">
              <Plane className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 text-sm">No trips planned yet</p>
              <p className="text-gray-500 text-xs">Create your first trip to get started</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
