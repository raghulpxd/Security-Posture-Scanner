import { useEffect, useState } from "react";
import axios from "axios";
import {
  FiHome,
  FiSearch,
  FiFileText,
  FiActivity,
  FiSettings,
  FiKey,
  FiShield,
  FiClock
} from "react-icons/fi";

function Sidebar({ currentPage, setCurrentPage }) {
    const [systemStatus, setSystemStatus] = useState({
    backend: false,
    ai: false,
    scanner: false,
    version: "--"
    });

    useEffect(() => {

    async function fetchHealth() {

        try {

            const res = await axios.get("http://127.0.0.1:8000/health");

            setSystemStatus(res.data);

        } catch {

            setSystemStatus({
                backend: false,
                ai: false,
                scanner: false,
                version: "--"
            });

        }

    }

    fetchHealth();

}, []);

    const menuItems = [
        {
            icon: <FiHome />,
            label: "Dashboard",
            page: "dashboard"
        },

        {
            icon: <FiKey />,
            label: "AI Assistant",
            page: "chat"
        },
        {
            icon: <FiClock />,
            label: "History",
            page: "history"
        },
        {
            icon: <FiSettings />,
            label: "Settings",
            page: "settings"
        }

    ];

    return (
        <aside className="w-80 bg-[#08111F] border-r border-slate-800 flex flex-col">
            {/* Logo */}
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <FiShield className="text-cyan-400 text-3xl" />

                    <div>
                        <h1 className="font-bold text-xl">SPScanner</h1>

                        <p className="text-sm text-slate-400">
                            Security Posture Scanner
                        </p>
                    </div>
                </div>
            </div>

            {/* Menu */}
            <div className="flex-1 p-5">
                {menuItems.map((item, index) => (
            <button
                key={index}
                onClick={() => setCurrentPage(item.page)}
                className={`w-full flex items-center gap-3 p-3 mb-2 rounded-lg transition ${
                 currentPage === item.page
                     ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                     : "text-slate-300 hover:bg-slate-800 hover:text-cyan-400"
             }`}
>
                {item.icon}
                {item.label}
            </button>
                ))}
            </div>
        <div className="border-t border-slate-800 p-5">

    <div className="rounded-xl bg-slate-900 border border-slate-800 p-4">

        <h3 className="text-sm font-semibold text-slate-300 mb-4">
            System Status
        </h3>

        <div className="space-y-3">

            <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${
            systemStatus.backend ? "bg-green-500" : "bg-red-500"
        }`}
                    />
                    <span className="text-sm text-slate-300">
                        Backend
                    </span>
                </div>

                <span className="text-xs font-medium text-green-400">
                    {systemStatus.backend ? "Online" : "Offline"}
                </span>

            </div>

            <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${
            systemStatus.ai ? "bg-green-500" : "bg-red-500"
        }`}
                    />
                    <span className="text-sm text-slate-300">
                        AI Model
                    </span>
                </div>

                <span className="text-xs font-medium text-green-400">
                    {systemStatus.ai ? "Connected" : "Offline"}
                </span>

            </div>

            <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                    <span
                        className={`h-2.5 w-2.5 rounded-full ${
                        systemStatus.scanner ? "bg-green-500" : "bg-red-500"
                        }`}
                    />
                    <span className="text-sm text-slate-300">
                        Scanner
                    </span>
                </div>

                <span className="text-xs font-medium text-green-400">
                    {systemStatus.scanner ? "Ready" : "Unavailable"}
                </span>

            </div>

        </div>

        <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">

            <span className="text-xs text-slate-500">
                Version
            </span>

            <span className="text-xs font-medium text-slate-400">
                v{systemStatus.version}
            </span>

        </div>

    </div>

</div>
        </aside>
    );
}

export default Sidebar;