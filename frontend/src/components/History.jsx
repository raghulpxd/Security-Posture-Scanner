import React, { useEffect, useState } from "react";
import axios from "axios";

function History() {

    const [history, setHistory] = useState([]);

    useEffect(() => {
        fetchHistory();
    }, []);

    async function fetchHistory() {
        try {
            const res = await axios.get("http://127.0.0.1:8000/history");
            setHistory(res.data);
        } catch (err) {
            console.log(err);
        }
    }

    async function clearHistory() {
        await axios.delete("http://127.0.0.1:8000/history");
        fetchHistory();
    }

    return (

        <div className="h-full bg-[#050B18] text-white p-8">

            <div className="flex items-center justify-between mb-8">

                <div>

                    <h1 className="text-4xl font-bold">
                        Scan History
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Previous website scans
                    </p>

                </div>

                <button
                    onClick={clearHistory}
                    className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-xl"
                >
                    Clear History
                </button>

            </div>

            <div className="space-y-4">

                {history.length === 0 && (

                    <div className="text-slate-400">
                        No scans yet.
                    </div>

                )}

                {history.map((item,index)=>(

                    <div
                        key={index}
                        className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
                    >

                        <div className="text-xl font-semibold">
                            {item.url}
                        </div>

                        <div className="text-slate-400 mt-2">
                            {item.timestamp}
                        </div>

                        <div className="mt-4 flex flex-wrap gap-3">

                            <span className="rounded-lg bg-cyan-500/10 text-cyan-400 px-3 py-1 text-sm">
                                Score: {item.result.summary.score}/100
                            </span>

                            <span className="rounded-lg bg-slate-800 px-3 py-1 text-sm">
                                {item.result.summary.scan_duration}
                            </span>

                            <span className="rounded-lg bg-green-500/10 text-green-400 px-3 py-1 text-sm">
                                SSL {item.result.ssl.valid ? "Secure" : "Invalid"}
                            </span>

                            <span className="rounded-lg bg-purple-500/10 text-purple-400 px-3 py-1 text-sm">
                                {item.result.tech.technologies.length} Technologies
                            </span>

                            <span className="rounded-lg bg-orange-500/10 text-orange-400 px-3 py-1 text-sm">
                                {item.result.ports.open_ports.length} Open Ports
                            </span>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}

export default History;