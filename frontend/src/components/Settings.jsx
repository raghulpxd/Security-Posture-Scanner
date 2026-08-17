import React, { useState } from "react";

function Settings() {

    const [settings, setSettings] = useState({
        ssl: true,
        dns: true,
        headers: true,
        ports: true,
        technology: true,
        securityFiles: true,
        securityScore: true,
    });

    const toggleSetting = (key) => {
        setSettings((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const modules = [
        { key: "ssl", label: "SSL Scanner" },
        { key: "dns", label: "DNS Scanner" },
        { key: "headers", label: "HTTP Headers" },
        { key: "ports", label: "Port Scanner" },
        { key: "technology", label: "Technology Scanner" },
        { key: "securityFiles", label: "Security Files" },
        { key: "securityScore", label: "Security Score" },
    ];

    return (
        <div className="p-8 text-white">

            <h1 className="text-3xl font-bold">
                Settings
            </h1>

            <p className="text-slate-400 mt-2 mb-8">
                Manage scanner modules and application preferences.
            </p>

            <div className="bg-slate-900 border border-slate-700 rounded-xl p-8 max-w-5xl shadow-lg">
            <div className="mb-8">

                    <h2 className="text-2xl font-semibold">
                     Scanner Modules
                    </h2>

                    <p className="text-sm text-slate-400 mt-2">
                     Enable or disable individual scanners before starting a scan.
                    </p>

                </div>

                <div className="space-y-4">

                    {modules.map((module) => (

                        <div
                            key={module.key}
                            className="flex items-center justify-between py-4 border-b border-slate-800"                        >

                            <div>

                    <h3 className="font-medium text-white">
                      {module.label}
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">

                        {module.key === "ssl" && "Certificate validation and TLS configuration."}

                        {module.key === "dns" && "DNS records and security configuration."}

                        {module.key === "headers" && "Analyse HTTP security headers."}

                        {module.key === "ports" && "Detect open TCP ports."}

                        {module.key === "technology" && "Identify frameworks and web technologies."}

                        {module.key === "securityFiles" && "Inspect robots.txt and security.txt."}

                        {module.key === "securityScore" && "Calculate the overall security score."}

                 </p>

                </div>

                            <button
                                onClick={() => toggleSetting(module.key)}
                                className={`w-14 h-8 rounded-full transition ${
                                    settings[module.key]
                                        ? "bg-cyan-500"
                                        : "bg-slate-600"
                                }`}
                            >
                                <div
                                    className={`h-6 w-6 rounded-full bg-white transition transform ${
                                        settings[module.key]
                                            ? "translate-x-7"
                                            : "translate-x-1"
                                    }`}
                                />
                            </button>

                        </div>

                    ))}

                </div>
                <div className="mt-4 pt-4 border-t border-slate-800">

                <div className="flex items-center justify-between">

                <p className="text-sm text-slate-500">
                 Changes take effect immediately.
                </p>

                <span className="text-xs text-cyan-400 font-medium">
                 Auto Saved
                </span>

            </div>

</div>

            </div>

        </div>
    );
}

export default Settings;