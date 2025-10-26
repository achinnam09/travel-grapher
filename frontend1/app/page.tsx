"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MapPin, Search, SlidersHorizontal, Plane, Calendar, TrendingUp, ListIcon, MapIcon } from "lucide-react"
import { mockDestinations, mockTripListItems } from "@/lib/mock-data"
import Link from "next/link"
import { ExploreMap } from "@/components/explore-map"

type ViewMode = "map" | "list"
type DrilldownLevel = "continent" | "country" | "city"

export default function ExplorePage() {
  const [viewMode, setViewMode] = useState<ViewMode>("map")
  const [searchQuery, setSearchQuery] = useState("")
  const [budgetRange, setBudgetRange] = useState([1000, 5000])
  const [selectedContinent, setSelectedContinent] = useState<string | null>(null)
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)

  // Determine current drilldown level
  const drilldownLevel: DrilldownLevel = selectedCountry ? "city" : selectedContinent ? "country" : "continent"

  // Get unique continents, countries
  const continents = useMemo(() => [...new Set(mockDestinations.map((d) => d.continent))], [])
  const countries = useMemo(() => {
    if (!selectedContinent) return []
    return [...new Set(mockDestinations.filter((d) => d.continent === selectedContinent).map((d) => d.country))]
  }, [selectedContinent])

  // Filter destinations based on drilldown and search
  const filteredDestinations = useMemo(() => {
    let filtered = mockDestinations

    if (selectedCountry) {
      filtered = filtered.filter((d) => d.country === selectedCountry)
    } else if (selectedContinent) {
      filtered = filtered.filter((d) => d.continent === selectedContinent)
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (d) =>
          d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.country.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    return filtered.sort((a, b) => b.popularityScore - a.popularityScore)
  }, [selectedContinent, selectedCountry, searchQuery])

  // Get considering trips count
  const consideringCount = mockTripListItems.filter((t) => t.status === "CONSIDERING").length

  const handleReset = () => {
    setSelectedContinent(null)
    setSelectedCountry(null)
    setSearchQuery("")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-20 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Plane className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold">TripPlanner</h1>
            </div>
            <nav className="flex items-center gap-2">
              <Link href="/considering">
                <Button variant="ghost" size="sm" className="relative">
                  <Calendar className="w-4 h-4 mr-2" />
                  Considering
                  {consideringCount > 0 && (
                    <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1">
                      {consideringCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link href="/trips">
                <Button variant="ghost" size="sm">
                  <ListIcon className="w-4 h-4 mr-2" />
                  My Trips
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Breadcrumb & Controls */}
        <div className="mb-6 space-y-4">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm">
            <button onClick={handleReset} className="text-muted-foreground hover:text-foreground transition-colors">
              All Destinations
            </button>
            {selectedContinent && (
              <>
                <span className="text-muted-foreground">/</span>
                <button
                  onClick={() => setSelectedCountry(null)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  {selectedContinent}
                </button>
              </>
            )}
            {selectedCountry && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="text-foreground font-medium">{selectedCountry}</span>
              </>
            )}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search destinations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filters
              </Button>
              <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
                <TabsList>
                  <TabsTrigger value="map" className="gap-2">
                    <MapIcon className="w-4 h-4" />
                    Map
                  </TabsTrigger>
                  <TabsTrigger value="list" className="gap-2">
                    <ListIcon className="w-4 h-4" />
                    List
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <Card className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Budget Range</label>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground">${budgetRange[0]}</span>
                  <Slider
                    value={budgetRange}
                    onValueChange={setBudgetRange}
                    min={500}
                    max={10000}
                    step={100}
                    className="flex-1"
                  />
                  <span className="text-sm text-muted-foreground">${budgetRange[1]}</span>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Continent Selection (when at continent level) */}
        {drilldownLevel === "continent" && !searchQuery && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Explore by Continent</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {continents.map((continent) => {
                const count = mockDestinations.filter((d) => d.continent === continent).length
                return (
                  <Button
                    key={continent}
                    variant="outline"
                    className="h-auto py-4 flex-col gap-1 bg-transparent"
                    onClick={() => setSelectedContinent(continent)}
                  >
                    <span className="font-semibold">{continent}</span>
                    <span className="text-xs text-muted-foreground">{count} destinations</span>
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        {/* Country Selection (when at country level) */}
        {drilldownLevel === "country" && !searchQuery && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Countries in {selectedContinent}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {countries.map((country) => {
                const count = mockDestinations.filter((d) => d.country === country).length
                return (
                  <Button
                    key={country}
                    variant="outline"
                    className="h-auto py-4 flex-col gap-1 bg-transparent"
                    onClick={() => setSelectedCountry(country)}
                  >
                    <span className="font-semibold">{country}</span>
                    <span className="text-xs text-muted-foreground">{count} cities</span>
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        {/* Map or List View */}
        {viewMode === "map" ? (
          <div className="h-[600px] rounded-lg overflow-hidden border">
            <ExploreMap
              destinations={filteredDestinations}
              onDestinationClick={(dest) => {
                // Navigate to trip detail or open dialog
                window.location.href = `/trip/trip-1`
              }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDestinations.map((destination) => (
              <Link key={destination.id} href={`/trip/trip-1`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="aspect-video relative bg-muted">
                    {destination.imageUrl && (
                      <img
                        src={destination.imageUrl || "/placeholder.svg"}
                        alt={destination.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-bold text-lg mb-1">{destination.name}</h3>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>{destination.country}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">{destination.popularityScore}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{destination.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{destination.bestTimeToVisit}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {filteredDestinations.length === 0 && (
          <div className="text-center py-12">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No destinations found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}
      </main>
    </div>
  )
}
