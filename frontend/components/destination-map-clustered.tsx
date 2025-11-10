"use client"

import { useEffect, useRef, useState } from "react"
import maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import type { DestinationSummary } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { X, MapPin, Calendar, Thermometer, TrendingUp, ZoomIn, ZoomOut } from "lucide-react"
import { useTheme } from "next-themes"

interface DestinationMapClusteredProps {
  destinations: DestinationSummary[]
  onDestinationClick?: (destination: DestinationSummary) => void
  selectedDestinationId?: string | null
  className?: string
}

export function DestinationMapClustered({
  destinations,
  onDestinationClick,
  selectedDestinationId,
  className = "",
}: DestinationMapClusteredProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<{ [key: string]: maplibregl.Marker }>({})
  const clusterMarkersRef = useRef<maplibregl.Marker[]>([])
  const [selectedDestination, setSelectedDestination] = useState<DestinationSummary | null>(null)
  const { theme } = useTheme()

  // Map styles for light and dark mode
  const getMapStyle = (isDark: boolean) => ({
    version: 8,
    sources: {
      "raster-tiles": {
        type: "raster",
        tiles: isDark
          ? [
              "https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png",
            ]
          : ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: isDark
          ? '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>'
          : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    },
    layers: [
      {
        id: "simple-tiles",
        type: "raster",
        source: "raster-tiles",
        minzoom: 0,
        maxzoom: 22,
      },
    ],
  })

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return

    const isDark = theme === "dark"

    // Create map instance
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: getMapStyle(isDark),
      center: [0, 20],
      zoom: 1.5,
      minZoom: 1,
      maxZoom: 18,
    })

    // Add navigation controls
    map.addControl(new maplibregl.NavigationControl(), "top-right")
    map.addControl(
      new maplibregl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true,
        },
        trackUserLocation: true,
      }),
      "top-right"
    )

    // Add fullscreen control
    map.addControl(new maplibregl.FullscreenControl(), "top-right")

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Update map style when theme changes
  useEffect(() => {
    if (!mapRef.current) return
    const isDark = theme === "dark"
    mapRef.current.setStyle(getMapStyle(isDark))
  }, [theme])

  // Clustering algorithm - simple grid-based clustering
  const clusterDestinations = (destinations: DestinationSummary[], zoom: number) => {
    if (zoom >= 6) return { clusters: [], singles: destinations } // No clustering at high zoom

    const gridSize = zoom < 3 ? 20 : zoom < 4 ? 10 : 5 // Degrees
    const grid: { [key: string]: DestinationSummary[] } = {}

    destinations.forEach((dest) => {
      const gridX = Math.floor(dest.coordinates.lng / gridSize) * gridSize
      const gridY = Math.floor(dest.coordinates.lat / gridSize) * gridSize
      const key = `${gridX},${gridY}`

      if (!grid[key]) grid[key] = []
      grid[key].push(dest)
    })

    const clusters: Array<{ destinations: DestinationSummary[]; center: { lat: number; lng: number } }> = []
    const singles: DestinationSummary[] = []

    Object.values(grid).forEach((dests) => {
      if (dests.length > 1) {
        const avgLat = dests.reduce((sum, d) => sum + d.coordinates.lat, 0) / dests.length
        const avgLng = dests.reduce((sum, d) => sum + d.coordinates.lng, 0) / dests.length
        clusters.push({ destinations: dests, center: { lat: avgLat, lng: avgLng } })
      } else {
        singles.push(dests[0])
      }
    })

    return { clusters, singles }
  }

  // Add/update markers when destinations change
  useEffect(() => {
    if (!mapRef.current || !destinations.length) return

    const map = mapRef.current

    // Remove existing markers
    Object.values(markersRef.current).forEach((marker) => marker.remove())
    clusterMarkersRef.current.forEach((marker) => marker.remove())
    markersRef.current = {}
    clusterMarkersRef.current = []

    const updateMarkers = () => {
      const zoom = map.getZoom()
      const { clusters, singles } = clusterDestinations(destinations, zoom)

      // Clear existing markers
      Object.values(markersRef.current).forEach((marker) => marker.remove())
      clusterMarkersRef.current.forEach((marker) => marker.remove())
      markersRef.current = {}
      clusterMarkersRef.current = []

      // Add cluster markers
      clusters.forEach((cluster) => {
        const el = document.createElement("div")
        el.className = "cluster-marker"

        el.innerHTML = `
          <div class="relative cursor-pointer group">
            <div class="absolute -inset-3 bg-purple-500 rounded-full opacity-20 group-hover:opacity-40 transition-opacity blur-lg"></div>
            <div class="relative w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full border-4 border-white dark:border-gray-800 shadow-xl group-hover:scale-110 transition-all flex items-center justify-center">
              <span class="text-white font-bold text-lg">${cluster.destinations.length}</span>
            </div>
          </div>
        `

        const marker = new maplibregl.Marker({ element: el, anchor: "center" })
          .setLngLat([cluster.center.lng, cluster.center.lat])
          .addTo(map)

        el.addEventListener("click", () => {
          // Zoom into cluster
          const bounds = new maplibregl.LngLatBounds()
          cluster.destinations.forEach((d) => bounds.extend([d.coordinates.lng, d.coordinates.lat]))
          map.fitBounds(bounds, { padding: 100, maxZoom: 10, duration: 1000 })
        })

        clusterMarkersRef.current.push(marker)
      })

      // Add single destination markers
      singles.forEach((destination) => {
        const { lat, lng } = destination.coordinates
        const isSelected = selectedDestinationId === destination.id

        const el = document.createElement("div")
        el.className = "destination-marker"

        el.innerHTML = `
          <div class="relative cursor-pointer group">
            <div class="absolute -inset-2 bg-blue-500 rounded-full opacity-20 group-hover:opacity-40 transition-opacity blur-md"></div>
            <div class="relative w-10 h-10 ${
              isSelected ? "bg-blue-600" : "bg-red-500"
            } rounded-full border-4 border-white dark:border-gray-800 shadow-lg group-hover:scale-110 transition-all flex items-center justify-center">
              <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg">
              ${destination.name}
            </div>
          </div>
        `

        const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([lng, lat])
          .addTo(map)

        el.addEventListener("click", () => {
          setSelectedDestination(destination)
          onDestinationClick?.(destination)

          map.flyTo({
            center: [lng, lat],
            zoom: Math.max(map.getZoom(), 6),
            duration: 1000,
          })
        })

        markersRef.current[destination.id] = marker
      })
    }

    // Initial marker setup
    updateMarkers()

    // Update markers on zoom
    map.on("zoomend", updateMarkers)
    map.on("moveend", updateMarkers)

    // Calculate bounds for all destinations
    const bounds = new maplibregl.LngLatBounds()
    destinations.forEach((d) => bounds.extend([d.coordinates.lng, d.coordinates.lat]))

    // Fit map to show all markers
    if (destinations.length > 0) {
      map.fitBounds(bounds, {
        padding: { top: 50, bottom: 50, left: 50, right: selectedDestination ? 350 : 50 },
        maxZoom: 10,
        duration: 1000,
      })
    }

    return () => {
      map.off("zoomend", updateMarkers)
      map.off("moveend", updateMarkers)
    }
  }, [destinations, selectedDestinationId, onDestinationClick])

  // Update selected marker when selectedDestinationId changes
  useEffect(() => {
    if (selectedDestinationId) {
      const destination = destinations.find((d) => d.id === selectedDestinationId)
      if (destination) {
        setSelectedDestination(destination)

        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [destination.coordinates.lng, destination.coordinates.lat],
            zoom: Math.max(mapRef.current.getZoom(), 6),
            duration: 1000,
          })
        }
      }
    }
  }, [selectedDestinationId, destinations])

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full rounded-lg overflow-hidden" />

      {/* Destination Detail Panel */}
      {selectedDestination && (
        <Card className="absolute top-4 right-4 w-80 max-h-[calc(100%-2rem)] overflow-auto shadow-2xl">
          <div className="relative">
            {selectedDestination.imageUrl && (
              <div className="relative h-48 w-full">
                <img
                  src={selectedDestination.imageUrl}
                  alt={selectedDestination.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 bg-white/90 hover:bg-white"
                  onClick={() => setSelectedDestination(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            {!selectedDestination.imageUrl && (
              <div className="flex justify-end p-4 pb-0">
                <Button variant="ghost" size="icon" onClick={() => setSelectedDestination(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-2xl font-bold">{selectedDestination.name}</h3>
                <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {selectedDestination.country}, {selectedDestination.continent}
                  </span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedDestination.description}
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Best Time to Visit</div>
                    <div className="text-sm text-muted-foreground">
                      {selectedDestination.bestTimeToVisit}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Thermometer className="h-5 w-5 text-orange-500 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium">Temperature Range</div>
                    <div className="text-sm text-muted-foreground">
                      {selectedDestination.averageTempRange}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <div className="text-sm font-medium mb-1">Popularity Score</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-blue-500"
                          style={{ width: `${selectedDestination.popularityScore}%` }}
                        />
                      </div>
                      <Badge variant="secondary">{selectedDestination.popularityScore}/100</Badge>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <Button className="w-full" onClick={() => onDestinationClick?.(selectedDestination)}>
                  Plan Trip to {selectedDestination.name}
                </Button>
                <Button variant="outline" className="w-full">
                  Learn More
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Legend */}
      <Card className="absolute bottom-4 left-4 p-4 shadow-lg">
        <div className="space-y-2">
          <div className="text-sm font-semibold mb-3">Map Legend</div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-red-500 rounded-full border-4 border-white dark:border-gray-800 shadow-md"></div>
            <span className="text-sm text-muted-foreground">Destination</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-blue-600 rounded-full border-4 border-white dark:border-gray-800 shadow-md"></div>
            <span className="text-sm text-muted-foreground">Selected</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full border-4 border-white dark:border-gray-800 shadow-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">3</span>
            </div>
            <span className="text-sm text-muted-foreground">Cluster</span>
          </div>
          <div className="text-xs text-muted-foreground mt-3 pt-3 border-t">
            Click markers to view details
            <br />
            Click clusters to zoom in
          </div>
        </div>
      </Card>
    </div>
  )
}
