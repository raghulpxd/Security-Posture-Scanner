import { FiShield } from "react-icons/fi";

function ShieldCard({ scanResult }) {

    const score = scanResult?.summary?.score ?? 0;

    let statusText = "Protected";
    let statusColor = "text-cyan-400";
    let circleColor = "bg-cyan-500/10";

    if (score < 71) {
        statusText = "Unprotected";
        statusColor = "text-red-500";
        circleColor = "bg-red-500/10";
    } else if (score < 90) {
        statusText = "Warning";
        statusColor = "text-yellow-400";
        circleColor = "bg-yellow-500/10";
    }

    return (
        <div className="bg-[#111827] rounded-xl border border-slate-700 h-full flex items-center justify-center">

            <div className="text-center">

                <div
                    className={`w-32 h-32 rounded-full ${circleColor} flex items-center justify-center mx-auto`}
                >
                    <FiShield
                        size={72}
                        className={statusColor}
                    />
                </div>

                <h2 className={`mt-6 text-4xl font-bold ${statusColor}`}>
                    {statusText}
                </h2>

                <p className="mt-2 text-slate-400">
                    Security Status
                </p>

                <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2">
                    <span className="text-slate-400 text-sm">
                        Score
                    </span>

                    <span className={`font-bold ${statusColor}`}>
                        {score}/100
                    </span>
                </div>

            </div>

        </div>
    );
}

export default ShieldCard;