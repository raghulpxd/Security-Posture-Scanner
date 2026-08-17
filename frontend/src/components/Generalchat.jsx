import React, { useState } from "react";
import axios from "axios";

function GeneralChat() {
    const [messages, setMessages] = useState([
    {
        role: "assistant",
        text:
` Welcome to SPScanner AI.

I'm your built-in cybersecurity assistant.

I can help you with:

• Website Security
• SSL/TLS
• DNS
• HTTP Security Headers
• OWASP Top 10
• VAPT
• Networking
• Linux
• Secure Coding

How can I help you today?`
    }
]);

const [input, setInput] = useState("");

const [loading, setLoading] = useState(false);
async function sendMessage() {

    if (!input.trim() || loading) return;

    const userMessage = input;

    setMessages((prev) => [
        ...prev,
        {
            role: "user",
            text: userMessage,
        },
    ]);

    setInput("");

    setLoading(true);

    try {

        const response = await axios.post(
            "http://127.0.0.1:8000/chat",
            {
                message: userMessage,
            }
        );

        setMessages((prev) => [
            ...prev,
            {
                role: "assistant",
                text: response.data.reply,
            },
        ]);

    } catch (error) {

        setMessages((prev) => [
            ...prev,
            {
                role: "assistant",
                text: "Unable to contact the AI backend. Make sure FastAPI and Ollama are running.",
            },
        ]);

        console.error(error);

    } finally {

        setLoading(false);

    }
}

    return (
        <div className="flex flex-col h-full bg-[#050B18] text-white">

            {/* Header */}

            <div className="border-b border-slate-800 p-6">

                <h1 className="text-3xl font-bold">
                     SPScanner AI
                </h1>

                <p className="text-slate-400 mt-2">
                    General Cybersecurity Assistant
                </p>

            </div>

            {/* Chat Area */}

            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                {messages.map((message, index) => (

    <div
        key={index}
        className={`flex mb-4 ${
            message.role === "user"
                ? "justify-end"
                : "justify-start"
        }`}
    >

        <div
            className={`max-w-[75%] rounded-2xl px-5 py-4 whitespace-pre-wrap shadow-lg ${
                message.role === "user"
                    ? "bg-cyan-500 text-black"
                    : "bg-slate-800 text-white"
            }`}
        >

            {message.text}

        </div>

    </div>

))}

{loading && (

    <div className="text-slate-400 italic">
        SPScanner AI is thinking...
    </div>

)}

            </div>

            {/* Input Area */}

            <div className="border-t border-slate-800 p-5">
                {/* Input Area */}

<div className="border-t border-slate-800 bg-[#0B1220] p-5">

    <div className="flex items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3">

        <textarea
    rows={1}
    value={input}
    onChange={(e) => setInput(e.target.value)}
    onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    }}
    placeholder="Ask anything about cybersecurity..."
            className="flex-1 resize-none bg-transparent text-white placeholder:text-slate-500 outline-none"
        />

        <button
            onClick={sendMessage}
            disabled={loading}
            className="h-11 w-11 rounded-xl bg-cyan-500 text-black font-bold hover:bg-cyan-400 transition disabled:bg-slate-700"
        >
             ➜
        </button>

    </div>

</div>

            </div>

        </div>
    );
}

export default GeneralChat;