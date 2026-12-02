import { useState, useEffect } from "react";
import { Search, Send, Inbox, User, ShieldCheck } from "lucide-react";
import { useMessages } from "../../context/MessageContext";
import { useAuth } from "../../context/AuthContext";

export default function AdminMessages() {
  const { user } = useAuth();
  const { conversation, activeContactId, setActiveContactId, sendMessage } = useMessages();
  const [contacts, setContacts] = useState([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  // Fetch all users to chat with
  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("tm_token");
      const res = await fetch("https://localhost:7213/api/tasks/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setContacts(await res.json());
    };
    fetchUsers();
  }, []);

  const filteredContacts = contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  const activeContact = contacts.find(c => c.id === activeContactId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeContactId) return;
    sendMessage(text, activeContactId);
    setText("");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">Admin Messages</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Communicate privately with team members.</p>
      </div>

      <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex overflow-hidden shadow-sm">
        {/* Contacts Sidebar */}
        <div className="w-80 border-r border-slate-200 flex flex-col flex-shrink-0 hidden md:flex">
          <div className="p-4 border-b border-slate-200">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredContacts.map(c => (
              <button key={c.id} onClick={() => setActiveContactId(c.id)} className={`w-full text-left p-4 border-b border-slate-100 transition flex items-center gap-3 ${activeContactId === c.id ? "bg-primary-50 border-l-4 border-l-primary-600" : "hover:bg-slate-50 border-l-4 border-l-transparent"}`}>
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">
                  {c.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-bold truncate ${activeContactId === c.id ? "text-primary-700" : "text-slate-800"}`}>{c.name}</p>
                  <p className="text-xs text-slate-500 truncate">Team Member</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
          {activeContact ? (
            <>
              <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-3 bg-white">
                <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold">{activeContact.name[0]}</div>
                <div>
                  <p className="font-bold text-sm text-slate-800">{activeContact.name}</p>
                  <p className="text-xs text-slate-500">Team Member</p>
                </div>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {conversation.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <Inbox size={40} className="opacity-20 mb-3" />
                    <p>No messages yet. Say hello!</p>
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
                  <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                  <button type="submit" disabled={!text.trim()} className="px-5 py-3 rounded-xl bg-primary-600 text-white font-bold flex items-center gap-2 hover:bg-primary-700 disabled:opacity-50 transition">
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 flex-col gap-2">
              <Inbox size={48} className="opacity-20" />
              <p>Select a member to chat</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}