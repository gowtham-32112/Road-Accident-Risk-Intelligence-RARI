import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Map, ArrowRight, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import RiskBadge from '../components/RiskBadge';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet Default Icon Issue in React
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const RouteAnalyzer = () => {
    const [cities, setCities] = useState([]);
    const [start, setStart] = useState('');
    const [end, setEnd] = useState('');
    const [routes, setRoutes] = useState([]);
    const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);
    const [initializing, setInitializing] = useState(true);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    useEffect(() => {
        console.log("RouteAnalyzer mounted");
        loadCities();
    }, []);

    const loadCities = async () => {
        console.log("Fetching cities...");
        try {
            const data = await api.getCities();
            console.log("Cities fetched:", data?.length);
            if (Array.isArray(data)) {
                setCities(data);
            }
        } catch (error) {
            console.error("Failed to load cities", error);
        } finally {
            setInitializing(false);
        }
    };

    const handlAnalyze = async () => {
        if (!start || !end) return;
        setLoading(true);
        setResult(null);
        setRoutes([]);
        setSelectedRouteIdx(0);

        const startCity = cities.find(c => c.name === start);
        const endCity = cities.find(c => c.name === end);

        if (!startCity || !endCity) {
            setLoading(false);
            return;
        }

        // 2. Fetch Real Routes
        const osrmRoutes = await api.getRoute(
            { lat: startCity.lat, lng: startCity.lng },
            { lat: endCity.lat, lng: endCity.lng }
        );

        if (!osrmRoutes || osrmRoutes.length === 0) {
            alert("Could not find a route between these cities.");
            setLoading(false);
            return;
        }

        // 3. Process all routes in parallel
        const analyzedRoutes = await Promise.all(osrmRoutes.map(async (route, idx) => {
            const rawCoordinates = route.geometry.coordinates;
            const pathPoints = rawCoordinates.map(coord => [coord[1], coord[0]]); // [lat, lng]

            let riskAnalysis = await api.analyzePath(pathPoints);

            // Defensive check: if backend analysis fails, provide safe default
            if (!riskAnalysis) {
                riskAnalysis = {
                    summary: {
                        average_route_risk: 0,
                        total_risk_zones: 0,
                        recommendation: "Risk Analysis Unavailable"
                    },
                    risk_zones: []
                };
            }

            // Heuristic to label routes
            let label = "Route " + (idx + 1);
            let type = "Standard";

            // Simple logic: if multiple routes exist, try to categorize
            // The OSRM routes are usually sorted by duration (best first)
            if (idx === 0) {
                label = "Fastest / Shortest";
                type = "fast"; // Usually highest risk if main highways
            } else if (riskAnalysis.summary.average_route_risk < 30) {
                label = "Safest Route";
                type = "safe";
            } else {
                label = "Balanced Option";
                type = "balanced";
            }

            return {
                id: idx,
                osrm: route,
                path: pathPoints,
                risk: riskAnalysis,
                start: startCity,
                end: endCity,
                label,
                type,
                duration: (route.duration / 3600).toFixed(1) + " hrs",
                distance: (route.distance / 1000).toFixed(0) + " km"
            };
        }));

        setRoutes(analyzedRoutes);
        setResult(analyzedRoutes[0]); // Default to first
        setLoading(false);
    };

    if (initializing) {
        return (
            <div className="flex items-center justify-center min-h-[600px]">
                <div className="text-xl font-bold text-slate-400 animate-pulse">Loading Map Data...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8 min-h-[600px] animate-fade-in">
            {/* Sidebar Controls */}
            <div className="w-full lg:w-1/3 space-y-6">
                <div className="glass-card p-6">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <Map className="text-rari-accent" /> Route Planner
                    </h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Start Location</label>
                            <select
                                className="glass-input text-slate-200"
                                value={start}
                                onChange={(e) => setStart(e.target.value)}
                            >
                                <option value="">Select City</option>
                                {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>

                        <div className="flex justify-center text-slate-500"><ArrowRight className="rotate-90 lg:rotate-0" /></div>

                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Destination</label>
                            <select
                                className="glass-input text-slate-200"
                                value={end}
                                onChange={(e) => setEnd(e.target.value)}
                            >
                                <option value="">Select City</option>
                                {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>

                        <button
                            onClick={handlAnalyze}
                            disabled={loading || !start || !end}
                            className="btn-primary w-full mt-4 flex justify-center items-center gap-2"
                        >
                            {loading ? (
                                <>Processing Routes...</>
                            ) : (
                                <>Find Safe Routes <ArrowRight size={16} /></>
                            )}
                        </button>
                    </div>
                </div>

                {routes.length > 0 && (
                    <div className="space-y-4">
                        {/* Route Selection Tabs */}
                        <div className="flex gap-2 p-1 bg-slate-900/50 rounded-xl overflow-x-auto">
                            {routes.map((r, i) => (
                                <button
                                    key={i}
                                    onClick={() => { setSelectedRouteIdx(i); setResult(r); }}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${selectedRouteIdx === i ? 'bg-rari-accent text-white shadow-lg' : 'text-slate-400 hover:bg-white/5'}`}
                                >
                                    {r.label}
                                </button>
                            ))}
                        </div>

                        {/* Selected Route Detail */}
                        {result && result.risk && (
                            <div className="glass-card p-6 animate-slide-up bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-900/20">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-bold text-lg">{result.label}</h3>
                                    <div className="text-right">
                                        <div className="text-xs text-slate-400">Duration</div>
                                        <div className="font-mono text-rari-accent">{result.duration}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                                        <div className="text-slate-400 text-xs uppercase">Avg Risk Score</div>
                                        <div className={`text-2xl font-bold ${result.risk.summary.average_route_risk < 30 ? 'text-green-400' : result.risk.summary.average_route_risk < 60 ? 'text-amber-400' : 'text-red-400'}`}>
                                            {result.risk.summary.average_route_risk}
                                        </div>
                                    </div>
                                    <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                                        <div className="text-slate-400 text-xs uppercase">Risk Zones</div>
                                        <div className="text-2xl font-bold text-slate-200">{result.risk.summary.total_risk_zones}</div>
                                    </div>
                                </div>

                                <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-sm mb-4">
                                    {result.risk.summary.recommendation}
                                </div>

                                {result.risk.risk_zones.length > 0 && (
                                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                        <p className="text-xs text-red-400 font-bold mb-2 uppercase tracking-wider sticky top-0 bg-slate-900 py-2">High Risk Zones</p>
                                        <div className="space-y-2">
                                            {result.risk.risk_zones.map((zone, i) => (
                                                <div key={i} className="flex justify-between items-center p-2 rounded bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition cursor-default">
                                                    <span className="text-sm font-medium">{zone.name}</span>
                                                    <span className="text-xs font-bold text-red-400 px-2 py-0.5 bg-black/30 rounded">{zone.risk_score}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Map View */}
            <div className="w-full lg:w-2/3 glass-card p-2 h-[600px] relative z-0">
                <MapContainer center={[22.5, 79]} zoom={5} className="dark-map-tiles rounded-xl h-full w-full">
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Show all cities as faint dots */}
                    {cities.map(c => c.lat && c.lng && (
                        <Marker key={c.name} position={[c.lat, c.lng]} opacity={0.3}>
                            <Popup>
                                <strong>{c.name}</strong><br />
                                Risk: {c.risk_score}
                            </Popup>
                        </Marker>
                    ))}

                    {result && (
                        <>
                            {/* Start/End Markers */}
                            <Marker position={[result.start.lat, result.start.lng]} opacity={1.0}>
                                <Popup>START: {result.start.name}</Popup>
                            </Marker>
                            <Marker position={[result.end.lat, result.end.lng]} opacity={1.0}>
                                <Popup>END: {result.end.name}</Popup>
                            </Marker>

                            {/* OSRM Route Line */}
                            <Polyline
                                key={result.id} // Force re-render on switch
                                positions={result.path}
                                color={result.type === 'safe' ? '#22c55e' : result.type === 'balanced' ? '#eab308' : '#ef4444'}
                                weight={5}
                                opacity={0.8}
                            />

                            {/* Risk Stamps on Route */}
                            {result.risk.risk_zones.map((zone, idx) => (
                                <Marker
                                    key={`risk-${idx}-${result.id}`}
                                    position={[zone.lat, zone.lng]}
                                    icon={L.divIcon({
                                        className: 'custom-icon',
                                        html: `<div style="background-color: ${result.type === 'safe' ? '#f59e0b' : '#ef4444'}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>`
                                    })}
                                >
                                    <Popup className="glass-popup">
                                        <div className="text-slate-900 min-w-[150px]">
                                            <div className="flex items-center gap-2 mb-1">
                                                <AlertTriangle size={16} className="text-red-600" />
                                                <strong className="text-red-600">High Risk Zone</strong>
                                            </div>
                                            <div className="font-bold text-lg">{zone.name}</div>
                                            <div className="text-xs text-slate-600 my-1">{zone.description}</div>
                                            <div className="flex justify-between mt-2 pt-2 border-t border-slate-300">
                                                <span className="text-xs font-bold">Risk Score: {zone.risk_score}</span>
                                                <span className="text-xs text-slate-500">Fatalities: {zone.fatalities}</span>
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            ))}
                        </>
                    )}
                </MapContainer>
            </div>
        </div>
    );
};

export default RouteAnalyzer;
