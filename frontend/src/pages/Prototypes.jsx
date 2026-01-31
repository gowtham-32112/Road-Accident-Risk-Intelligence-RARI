import { ArrowLeft, Car, AlertTriangle, Shield, Crosshair } from 'lucide-react';
import { Link } from 'react-router-dom';

const Prototypes = () => {
    const scenarios = [
        {
            title: "T-Junction Collision",
            risk: "High Risk (48% of urban accidents)",
            icon: <Crosshair className="text-red-400" size={40} />,
            desc: "Occurs when a vehicle entering from the side road fails to yield to traffic on the main road. Particularly common in high-density areas like Bengaluru and Chennai.",
            prevention: "Install convex mirrors and wide-angle cameras. Signal synchronization is key.",
            color: "border-red-500/30 bg-red-500/5",
            stats: [
                { label: "Likelihood", value: "High", color: "text-red-400" },
                { label: "Severity", value: "Medium", color: "text-amber-400" }
            ]
        },
        {
            title: "Blind Spot Overtaking",
            risk: "Critical (Major Fatality Cause)",
            icon: <Car className="text-amber-400" size={40} />,
            desc: "Drivers attempting to overtake on single-lane highways with limited visibility. Major cause of head-on collisions at night.",
            prevention: "Strict lane discipline enforcement and 'No Overtaking' zones marked with smart sensors.",
            color: "border-amber-500/30 bg-amber-500/5",
            stats: [
                { label: "Likelihood", value: "Medium", color: "text-amber-400" },
                { label: "Severity", value: "Critical", color: "text-red-500" }
            ]
        },
        {
            title: "Roundabout Confusion",
            risk: "Moderate Risk",
            icon: <AlertTriangle className="text-blue-400" size={40} />,
            desc: "Accidents caused by lack of lane discipline while entering or exiting roundabouts. Common in planned cities like Chandigarh.",
            prevention: "Clearer signage and yield rules. Education campaigns for new drivers.",
            color: "border-blue-500/30 bg-blue-500/5",
            stats: [
                { label: "Likelihood", value: "Low", color: "text-green-400" },
                { label: "Severity", value: "Low", color: "text-green-400" }
            ]
        },
        {
            title: "Pedestrian Crossing",
            risk: "Severe Risk to Vulnerable Users",
            icon: <Shield className="text-green-400" size={40} />,
            desc: "Jaywalking and lack of designated crossings lead to high pedestrian fatalities on highways passing through cities.",
            prevention: "Skywalks, underpasses, and automated pedestrian signals.",
            color: "border-green-500/30 bg-green-500/5",
            stats: [
                { label: "Likelihood", value: "High", color: "text-red-400" },
                { label: "Severity", value: "Critical", color: "text-red-500" }
            ]
        }
    ];

    return (
        <div className="animate-fade-in space-y-8">
            <div className="flex items-center gap-4">
                <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition"><ArrowLeft size={20} /></Link>
                <div>
                    <h1 className="text-4xl font-bold">Accident Prototypes</h1>
                    <p className="text-slate-400">Analysis of common accident scenarios & safety mechanisms</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {scenarios.map((item, idx) => (
                    <div key={idx} className={`glass-card p-6 border ${item.color} hover:scale-[1.02] transition-transform duration-300 relative overflow-hidden group`}>
                        <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity bg-gradient-to-bl from-white to-transparent rounded-bl-full w-32 h-32"></div>

                        <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5">{item.icon}</div>
                            <span className="text-xs font-bold px-2 py-1 rounded bg-white/5 border border-white/10">{item.risk}</span>
                        </div>

                        <h3 className="text-2xl font-bold mb-2">{item.title}</h3>
                        <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                            {item.desc}
                        </p>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            {item.stats.map((stat, i) => (
                                <div key={i} className="bg-slate-900/50 p-3 rounded-lg border border-white/5">
                                    <div className="text-xs text-slate-500 uppercase">{stat.label}</div>
                                    <div className={`font-bold ${stat.color}`}>{stat.value}</div>
                                </div>
                            ))}
                        </div>

                        <div className="pt-4 border-t border-white/10">
                            <div className="text-xs text-slate-500 uppercase mb-1">Proposed Solution</div>
                            <p className="text-sm font-medium text-slate-200">{item.prevention}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Prototype Visualization Section (Conceptual) */}
            <div className="glass-card p-8 text-center bg-gradient-to-r from-slate-900 to-indigo-900/30">
                <h2 className="text-2xl font-bold mb-4">AI-Driven Impact Simulation</h2>
                <p className="text-slate-400 max-w-2xl mx-auto mb-8">
                    Our platform uses future predictive modeling to simulate these scenarios on actual city maps to suggest infrastructure changes before accidents happen.
                </p>
                <div className="flex justify-center gap-4">
                    <div className="h-32 w-1/3 bg-slate-800/50 rounded-xl border border-dashed border-slate-600 flex items-center justify-center text-slate-500">
                        Simulation View A
                    </div>
                    <div className="h-32 w-1/3 bg-slate-800/50 rounded-xl border border-dashed border-slate-600 flex items-center justify-center text-slate-500">
                        Simulation View B
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Prototypes;
