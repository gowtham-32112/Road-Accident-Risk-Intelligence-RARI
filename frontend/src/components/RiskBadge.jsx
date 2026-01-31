import clsx from 'clsx';

const RiskBadge = ({ score, category }) => {
    const getColors = () => {
        if (score <= 30) return "bg-green-500/10 text-green-400 border-green-500/20";
        if (score <= 60) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
        return "bg-red-500/10 text-red-400 border-red-500/20";
    };

    return (
        <div className={clsx(
            "inline-flex items-center gap-2 px-3 py-1 rounded-full border backdrop-blur-md",
            getColors()
        )}>
            <span className="relative flex h-2 w-2">
                <span className={clsx(
                    "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                    score > 60 ? "bg-red-400" : score > 30 ? "bg-amber-400" : "bg-green-400"
                )}></span>
                <span className={clsx(
                    "relative inline-flex rounded-full h-2 w-2",
                    score > 60 ? "bg-red-500" : score > 30 ? "bg-amber-500" : "bg-green-500"
                )}></span>
            </span>
            <span className="font-semibold text-sm">{category} ({score})</span>
        </div>
    );
};

export default RiskBadge;
