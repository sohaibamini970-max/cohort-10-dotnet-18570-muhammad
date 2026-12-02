import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const MessageContext = createContext();
const API_BASE = "https://localhost:7213/api/messages";

export function MessageProvider({ children }) {
  const [activeContactId, setActiveContactId] = useState(null);
  const [conversation, setConversation] = useState([]);
  const { user } = useAuth();

  const fetchConversation = async (contactId) => {
    if (!user || !contactId) return;
    const token = localStorage.getItem("tm_token");
    try {
      const res = await fetch(`${API_BASE}/conversation/${contactId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setConversation(data);
      }
    } catch (err) {
      console.error("Fetch conversation failed", err);
    }
  };

  useEffect(() => {
    if (activeContactId) fetchConversation(activeContactId);
  }, [activeContactId]);

  const sendMessage = async (text, receiverId) => {
    const token = localStorage.getItem("tm_token");
    const res = await fetch(`${API_BASE}/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ receiverId, text })
    });
    if (res.ok) await fetchConversation(receiverId);
  };

  return (
    <MessageContext.Provider value={{ conversation, activeContactId, setActiveContactId, sendMessage }}>
      {children}
    </MessageContext.Provider>
  );
}

export const useMessages = () => useContext(MessageContext);