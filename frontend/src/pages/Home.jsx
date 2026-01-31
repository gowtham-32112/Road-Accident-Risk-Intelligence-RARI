import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import RiskBadge from '../components/RiskBadge';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const Home = () => {
    const [cities, setCities] = useState([]);
    const [hotspots, setHotspots] = useState([]);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [citiesData, hotspotsData] = await Promise.all([
                api.getCities(),
                api.getHotspots()
            ]);
            setCities(citiesData || []);
            setHotspots(hotspotsData || []);
        } catch (e) {
            console.error("Failed to load data", e);
            setCities([]);
            setHotspots([]);
        }
    };

    const filteredCities = cities.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
    );

    const topRisky = [...cities]
        .sort((a, b) => b.risk_score - a.risk_score)
        .slice(0, 3);

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <section className="text-center space-y-6 pt-10 animate-fade-in">
                <div className="inline-block p-1 px-3 rounded-full bg-rari-accent/10 border border-rari-accent/20 text-rari-accent text-sm font-medium mb-4">
                    🚑 AI-Powered Accident Analysis
                </div>
                <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                    Risk <span className="text-transparent bg-clip-text bg-gradient-to-r from-rari-accent to-purple-500">Intelligence</span><br />
                    for Safer Roads
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                    Analyze accident patterns, identify high-risk zones, and plan safer routes across Indian cities using advanced data analytics.
                </p>

                {/* Search Box */}
                <div className="max-w-md mx-auto relative group z-20">
                    <div className="absolute inset-0 bg-gradient-to-r from-rari-accent to-purple-500 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                    <div className="relative bg-slate-900 rounded-xl flex items-center p-2 shadow-2xl border border-white/10">
                        <Search className="text-slate-500 ml-3" />
                        <input
                            type="text"
                            placeholder="Search for a city (e.g., Mumbai, Delhi)..."
                            className="bg-transparent border-none outline-none text-white w-full px-4 py-2 placeholder:text-slate-600"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Search Dropdown */}
                    {search && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl p-2 z-50 max-h-60 overflow-y-auto">
                            {filteredCities.length > 0 ? (
                                filteredCities.map(city => (
                                    <div
                                        key={city.name}
                                        onClick={() => navigate(`/city/${city.name}`)}
                                        className="p-3 hover:bg-white/5 rounded-lg cursor-pointer flex justify-between items-center group/item transition-all"
                                    >
                                        <span className="font-medium group-hover/item:text-rari-accent transition-colors">{city.name}</span>
                                        <RiskBadge score={city.risk_score} category={city.risk_category} />
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 text-slate-500 text-center">No city found</div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            {/* Stats Grid */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up">
                {topRisky.map((city, idx) => (
                    <div key={city.name} className="glass-card p-6 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <AlertTriangle size={80} />
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-slate-400 text-sm font-uppercase tracking-wider">High Risk Zone #{idx + 1}</h3>
                            <h2 className="text-2xl font-bold my-2">{city.name}</h2>
                            <div className="flex items-center gap-4 mt-4">
                                <RiskBadge score={city.risk_score} category={city.risk_category} />
                                <button
                                    onClick={() => navigate(`/city/${city.name}`)}
                                    className="text-sm font-medium text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                                >
                                    View Details <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </section>

            {/* Interactive Map Preview */}
            <section className="h-[400px] w-full rounded-3xl overflow-hidden shadow-2xl border border-white/10 relative z-0">
                <MapContainer center={[22.5937, 78.9629]} zoom={4} scrollWheelZoom={false} className="dark-map-tiles">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {cities.map(city => (
                        city.lat && city.lng && (
                            <CircleMarker
                                key={city.name}
                                center={[city.lat, city.lng]}
                                radius={city.risk_score / 10 + 2} // Scale size by risk
                                fillColor={city.risk_score > 60 ? '#ef4444' : city.risk_score > 30 ? '#f59e0b' : '#22c55e'}
                                color="transparent"
                                fillOpacity={0.4}
                            >
                                <Popup className="glass-popup">
                                    <div className="text-slate-900">
                                        <strong>{city.name}</strong><br />
                                        Risk: {city.risk_score}
                                    </div>
                                </Popup>
                            </CircleMarker>
                        )
                    ))}
                    {hotspots && hotspots.map(spot => (
                        <CircleMarker
                            key={spot.id}
                            center={[spot.lat, spot.lng]}
                            radius={3}
                            fillColor={spot.severity === 'Critical' ? '#ef4444' : '#f59e0b'}
                            color="transparent"
                            fillOpacity={0.8}
                        >
                            <Popup className="glass-popup">
                                <div className="text-slate-900 text-xs">
                                    <strong>{spot.type}</strong><br />
                                    {spot.description}
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}
                </MapContainer>
                <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md p-4 rounded-xl border border-white/10 z-[400]">
                    <h3 className="font-bold text-sm mb-2">Accident Heatmap</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div> High
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div> Moderate
                        <div className="w-3 h-3 rounded-full bg-green-500"></div> Low
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
