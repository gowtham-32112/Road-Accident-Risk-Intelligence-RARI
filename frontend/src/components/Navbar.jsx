import { Link, useLocation } from 'react-router-dom';
import { Activity, Map, Home as HomeIcon } from 'lucide-react';
import clsx from 'clsx';

const Navbar = () => {
    const location = useLocation();

    const NavLink = ({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
            <Link
                to={to}
                className={clsx(
                    "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300",
                    isActive
                        ? "bg-rari-accent/10 text-rari-accent shadow-[0_0_15px_rgba(56,189,248,0.3)]"
                        : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
                )}
            >
                <Icon size={18} />
                <span className="font-medium">{label}</span>
            </Link>
        );
    };

    return (
        <nav className="sticky top-0 z-50 backdrop-blur-xl border-b border-white/5 bg-rari-dark/80">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="bg-gradient-to-tr from-rari-accent to-purple-500 p-2 rounded-lg group-hover:shadow-[0_0_20px_rgba(56,189,248,0.5)] transition-all duration-500">
                        <Activity className="text-white" size={24} />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        RARI
                    </span>
                </Link>

                <div className="flex items-center gap-2">
                    <NavLink to="/" icon={HomeIcon} label="Dashboard" />
                    <NavLink to="/route" icon={Map} label="Route Planner" />
                    <NavLink to="/prototypes" icon={Activity} label="Scenarios" />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
