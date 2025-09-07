import { useState, useMemo } from "react";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RotateCcw, ZoomIn, ZoomOut, Globe } from "lucide-react";

const geoUrl = "https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson";

interface CountryData {
  country: string;
  scans: number;
  percentage: number;
}

interface WorldMapChartProps {
  countryData: CountryData[];
}

// Country name mapping for better compatibility
const countryNameMap: { [key: string]: string[] } = {
  "United States": ["United States of America", "USA", "US"],
  "Russia": ["Russian Federation", "RU"],
  "United Kingdom": ["United Kingdom", "UK", "GB"],
  "Germany": ["Germany", "DE"],
  "China": ["China", "CN"],
  "India": ["India", "IN"],
  "Brazil": ["Brazil", "BR"],
  "France": ["France", "FR"],
  "Japan": ["Japan", "JP"],
  "Canada": ["Canada", "CA"],
  "Australia": ["Australia", "AU"],
  "South Korea": ["Korea", "South Korea", "KR"],
  "Netherlands": ["Netherlands", "NL"],
  "Spain": ["Spain", "ES"],
  "Italy": ["Italy", "IT"],
};

export function WorldMapChart({ countryData }: WorldMapChartProps) {
  const [position, setPosition] = useState({ coordinates: [0, 0], zoom: 1 });
  const [tooltipContent, setTooltipContent] = useState("");
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  // Create a lookup map for scan data by country
  const scanDataMap = useMemo(() => {
    const map = new Map<string, CountryData>();
    
    countryData.forEach(item => {
      // Add the main country name
      map.set(item.country.toLowerCase(), item);
      
      // Add alternative names if they exist
      const alternatives = countryNameMap[item.country];
      if (alternatives) {
        alternatives.forEach(alt => {
          map.set(alt.toLowerCase(), item);
        });
      }
    });
    
    return map;
  }, [countryData]);

  const getCountryColor = (countryName: string) => {
    const data = scanDataMap.get(countryName.toLowerCase());
    if (!data) return "hsl(var(--muted))";
    
    const maxScans = Math.max(...countryData.map(c => c.scans));
    const intensity = data.scans / maxScans;
    
    // Create a gradient from light blue to dark blue based on intensity
    const hue = 210; // Blue hue
    const saturation = 70 + (intensity * 30); // 70-100%
    const lightness = 85 - (intensity * 40); // 85-45%
    
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  const handleCountryClick = (geo: any) => {
    const countryName = geo.properties.NAME || geo.properties.name;
    const data = scanDataMap.get(countryName.toLowerCase());
    
    if (data) {
      setTooltipContent(`${data.country}: ${data.scans.toLocaleString()} scans (${data.percentage}%)`);
    }
  };

  const handleZoomIn = () => {
    if (position.zoom >= 4) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom * 2 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom / 2 }));
  };

  const handleReset = () => {
    setPosition({ coordinates: [0, 0], zoom: 1 });
    setTooltipContent("");
    setHoveredCountry(null);
  };

  const maxScans = Math.max(...countryData.map(c => c.scans));
  const topCountries = countryData.slice(0, 5);

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Interactive World Map
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomIn}
              disabled={position.zoom >= 4}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleZoomOut}
              disabled={position.zoom <= 1}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3">
            <div className="relative bg-gradient-to-b from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 rounded-lg overflow-hidden">
              <ComposableMap
                projection="geoMercator"
                projectionConfig={{
                  scale: 100,
                }}
                width={800}
                height={500}
                style={{ width: "100%", height: "auto" }}
              >
                <ZoomableGroup
                  zoom={position.zoom}
                  center={position.coordinates as [number, number]}
                  onMoveEnd={setPosition}
                >
                  <Geographies geography={geoUrl}>
                    {({ geographies }: { geographies: any[] }) =>
                      geographies.map((geo: any) => {
                        const countryName = geo.properties.NAME || geo.properties.name;
                        const data = scanDataMap.get(countryName.toLowerCase());
                        
                        return (
                          <Geography
                            key={geo.rsmKey}
                            geography={geo}
                            onClick={() => handleCountryClick(geo)}
                            onMouseEnter={() => {
                              setHoveredCountry(countryName);
                              if (data) {
                                setTooltipContent(`${data.country}: ${data.scans.toLocaleString()} scans (${data.percentage}%)`);
                              } else {
                                setTooltipContent(`${countryName}: 0 scans`);
                              }
                            }}
                            onMouseLeave={() => {
                              setHoveredCountry(null);
                              setTooltipContent("");
                            }}
                            style={{
                              default: {
                                fill: getCountryColor(countryName),
                                stroke: "hsl(var(--border))",
                                strokeWidth: 0.5,
                                outline: "none",
                              },
                              hover: {
                                fill: data ? "hsl(210, 90%, 35%)" : "hsl(var(--muted-foreground))",
                                stroke: "hsl(var(--primary))",
                                strokeWidth: 1,
                                outline: "none",
                                cursor: "pointer",
                              },
                              pressed: {
                                fill: "hsl(210, 90%, 25%)",
                                stroke: "hsl(var(--primary))",
                                strokeWidth: 1,
                                outline: "none",
                              },
                            }}
                          />
                        );
                      })
                    }
                  </Geographies>
                  
                  {/* Markers for top countries */}
                  {topCountries.map((country, index) => {
                    // Approximate coordinates for major countries (in a real app, you'd have a proper mapping)
                    const coordinates: { [key: string]: [number, number] } = {
                      "Russia": [100, 60],
                      "United States": [-100, 40],
                      "Germany": [10, 51],
                      "United Kingdom": [0, 54],
                      "China": [104, 35],
                      "India": [77, 20],
                      "Brazil": [-55, -15],
                      "France": [2, 46],
                      "Japan": [138, 36],
                      "Canada": [-106, 56],
                    };
                    
                    const coords = coordinates[country.country];
                    if (!coords) return null;
                    
                    const size = 4 + (country.scans / maxScans) * 12; // 4-16px radius
                    
                    return (
                      <Marker key={country.country} coordinates={coords}>
                        <circle
                          r={size}
                          fill="hsl(var(--destructive))"
                          stroke="white"
                          strokeWidth={2}
                          opacity={0.8}
                          style={{ cursor: "pointer" }}
                          onClick={() => setTooltipContent(`${country.country}: ${country.scans.toLocaleString()} scans (${country.percentage}%)`)}
                        />
                      </Marker>
                    );
                  })}
                </ZoomableGroup>
              </ComposableMap>
              
              {/* Tooltip */}
              {tooltipContent && (
                <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm border rounded-lg p-3 shadow-lg max-w-xs">
                  <p className="text-sm font-medium">{tooltipContent}</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Legend and Stats */}
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-3">Top Countries</h4>
              <div className="space-y-2">
                {topCountries.map((country, index) => (
                  <div
                    key={country.country}
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getCountryColor(country.country) }}
                      />
                      <span className="text-sm font-medium">#{index + 1}</span>
                      <span className="text-sm">{country.country}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{country.scans.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">{country.percentage}%</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Heat Map Legend</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: "hsl(210, 100%, 45%)" }} />
                  <span className="text-xs">High activity</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: "hsl(210, 85%, 65%)" }} />
                  <span className="text-xs">Medium activity</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded" style={{ backgroundColor: "hsl(210, 70%, 85%)" }} />
                  <span className="text-xs">Low activity</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-muted" />
                  <span className="text-xs">No activity</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}