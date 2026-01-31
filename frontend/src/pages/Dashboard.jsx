import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, Users, Skull, Activity, AlertCircle } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Dashboard = () => {
    const { cityName } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const res = await api.getCityDetails(cityName);
            setData(res);
            setLoading(false);
        };
        load();
    }, [cityName]);

    if (loading) return <div className="text-center py-20 animate-pulse text-slate-500">Loading analysis data...</div>;
    if (!data) return <div className="text-center py-20 text-red-400">City not found.</div>;

    const junctionData = Object.entries(data.junction_stats).map(([key, value]) => ({
        name: key,
        value: value
    }));

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-slate-900 border border-white/10 p-3 rounded-lg shadow-xl">
                    <p className="font-bold text-slate-200">{label}</p>
                    <p className="text-rari-accent">{payload[0].value} accidents</p>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition"><ArrowLeft size={20} /></Link>
                <div>
                    <h1 className="text-4xl font-bold">{data.city}</h1>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-slate-400 text-sm">Risk Assessment:</span>
                        <RiskBadge score={data.risk_score} category={data.risk_category} />
                    </div>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Activity className="text-blue-400 mb-2" size={32} />
                    <span className="text-4xl font-bold">{data.total_accidents}</span>
                    <span className="text-sm text-slate-400 uppercase tracking-wider">Total Accidents</span>
                </div>
                <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Skull className="text-red-400 mb-2" size={32} />
                    <span className="text-4xl font-bold">{data.persons_killed}</span>
                    <span className="text-sm text-slate-400 uppercase tracking-wider">Fatalities</span>
                </div>
                <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-2">
                    <Users className="text-amber-400 mb-2" size={32} />
                    <span className="text-4xl font-bold">{data.persons_injured}</span>
                    <span className="text-sm text-slate-400 uppercase tracking-wider">Injuries</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart Section */}
                <div className="glass-card p-6">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Activity size={20} className="text-rari-accent" /> Junction Analysis</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={junctionData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickMargin={10} />
                                <YAxis stroke="#94a3b8" fontSize={12} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                    {junctionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#38bdf8' : '#818cf8'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* AI Recommendations */}
                <div className="glass-card p-6">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><AlertCircle size={20} className="text-green-400" /> Improvement Suggestions</h3>
                    <div className="space-y-4">
                        {data.recommendations.length > 0 ? (
                            data.recommendations.map((rec, i) => (
                                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                    <div className="shrink-0 w-8 h-8 rounded-full bg-rari-accent/10 flex items-center justify-center text-rari-accent font-bold text-sm">
                                        {i + 1}
                                    </div>
                                    <p className="text-slate-300 text-sm leading-relaxed">{rec}</p>
                                </div>
                            ))
                        ) : (
                            <div className="p-4 text-slate-500">No specific critical warnings for this city. Maintain standard safety protocols.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
