function SecurityScoreCard({ scanResult }) {

    const score = scanResult
        ? scanResult.summary.score
        : 0;

    let status = "Poor";

    if (score >= 90)
        status = "Excellent";
    else if (score >= 75)
        status = "Good";
    else if (score >= 50)
        status = "Fair";

    return (

        <div className="bg-[#111827] border border-slate-700 rounded-xl p-6">

            <h2 className="text-lg mb-3">
                Security Score
            </h2>

            <div className="text-6xl font-bold text-cyan-400">

                {score}

            </div>

            <div className="text-2xl mb-5">

                /100

            </div>

            <div className="mt-5 border-t border-slate-700 pt-4">

                <div className="text-sm text-slate-400">
                    Overall Security Rating
                </div>

                 <span
                    className={`inline-block mt-2 px-3 py-1 rounded-lg text-sm font-semibold ${
                        score >= 90
                            ? "bg-green-900 text-green-400"
                            : score >= 75
                            ? "bg-cyan-900 text-cyan-400"
                            : score >= 50
                            ? "bg-yellow-900 text-yellow-400"
                            : "bg-red-900 text-red-400"
                    }`}
            >
                    {status}
            </span>

            </div>

        </div>

    );

}

export default SecurityScoreCard;