import { useState, useEffect } from "react";
import { Send, User, ShieldCheck, Search, Mail } from "lucide-react";
import { useMessages } from "../../context/MessageContext";
import { useAuth } from "../../context/AuthContext";

export default function UserMessages() {
  const { user } = useAuth();
  const { conversation, activeContactId, setActiveContactId, sendMessage } = useMessages();
  const [adminContact, setAdminContact] = useState(null);
  const [text, setText] = useState("");

  // In a real app, you would fetch the Admin's ID. 
  // For simplicity, we assume the admin's ID is fetched from your users list.
  useEffect(() => {
    const fetchAdmin = async () => {
      const token = localStorage.getItem("tm_token");
      const res = await fetch("https://localhost:7213/api/tasks/users", { // Fetch all users
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const users = await res.json();
        // Assuming the first user with role admin is the one
        const admin = users.find(u => u.role === "admin"); 
        // If not found (since endpoint only returns role=user), we fallback to a known admin ID or set manually.
        // For now, let's just create a mock admin object.
        setAdminContact({ id: "ADMIN_ID_HERE", name: "Admin Support", role: "Administrator" });
        setActiveContactId("ADMIN_ID_HERE");
      }
    };
    // Since the endpoint only gets "user" roles, we'll hardcode the admin for now, 
    // but in production, you'd have a separate endpoint to get the admin's ID.
    setAdminContact({ id: "ed0c0188-5bd9-40f2-9329-042a3353198e", name: "Admin Support", role: "Administrator" });
    setActiveContactId("ed0c0188-5bd9-40f2-9329-042a3353198e");
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeContactId) return;
    sendMessage(text, activeContactId);
    setText("");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">Messages</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Talk directly with the Admin.</p>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex overflow-hidden shadow-sm">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
          {adminContact && (
            <>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3 bg-white">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-800">{adminContact.name}</p>
                  <p className="text-xs text-slate-500">{adminContact.role}</p>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {conversation.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Mail size={40} className="opacity-20 mb-3" />
                    <p>No messages yet. Send a message to the admin.</p>
                  </div>
                ) : (
                  conversation.map(msg => (
                    <div key={msg.id} className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`p-3 rounded-2xl text-sm max-w-[75%] ${msg.isMe ? "bg-primary-600 text-white rounded-br-sm" : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm"}`}>
                        {msg.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-4 bg-white border-t border-slate-200">
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input value={text} onChange={e => setText(e.target.value)} placeholder="Message Admin..." className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button type="submit" disabled={!text.trim()} className="px-5 py-3 rounded-xl bg-primary-600 text-white font-bold flex items-center gap-2 hover:bg-primary-700 disabled:opacity-50 transition">
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}