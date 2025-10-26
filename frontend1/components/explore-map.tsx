"use client"

import { useEffect, useRef, useState } from "react"
import type { DestinationSummary } from "@/lib/types"

interface ExploreMapProps {
  destinations: DestinationSummary[]
  onDestinationClick?: (destination: DestinationSummary) => void
}

export function ExploreMap({ destinations, onDestinationClick }: ExploreMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const [selectedDest, setSelectedDest] = useState<DestinationSummary | null>(null)

  useEffect(() => {
    // Simple map visualization using CSS
    // In production, this would use maplibre-gl
  }, [destinations])

  return (
    <div ref={mapContainerRef} className="w-full h-full relative bg-muted">
      {/* Simplified map view - in production use maplibre-gl */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Interactive Map View</p>
          <div className="grid grid-cols-2 gap-2 max-w-md">
            {destinations.slice(0, 4).map((dest) => (
              <button
                key={dest.id}
                onClick={() => {
                  setSelectedDest(dest)
                  onDestinationClick?.(dest)
                }}
                className="p-4 bg-card border rounded-lg hover:shadow-md transition-shadow text-left"
              >
                <div className="font-semibold">{dest.name}</div>
                <div className="text-sm text-muted-foreground">{dest.country}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
