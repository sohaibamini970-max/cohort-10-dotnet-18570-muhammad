import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();
const API_BASE = "https://localhost:7213"; // 👈 centralized

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("tm_user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  // ---------- LOGIN (unchanged logic, uses API_BASE) ----------
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        return { success: false, message: "Server returned an invalid response" };
      }

      if (!response.ok) {
        return { success: false, message: data.message || "Invalid credentials" };
      }

      const safeUser = data.user;
      localStorage.setItem("tm_token", data.token);
      localStorage.setItem("tm_user", JSON.stringify(safeUser));
      setUser(safeUser);
      return { success: true, role: safeUser.role };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, message: "Failed to connect to the server" };
    }
  };

  // ---------- REGISTER (NEW) ----------
  const register = async ({ firstName, lastName, email, password, confirmPassword, dateOfBirth }) => {
    try {
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
          confirmPassword,
          dateOfBirth,
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        return { success: false, message: "Server returned an invalid response" };
      }

      if (!response.ok) {
        return { success: false, message: data.message || "Registration failed" };
      }

      // Registration does NOT log the user in — they go to /login next.
      return { success: true, message: data.message || "Registration successful" };
    } catch (error) {
      console.error("Register error:", error);
      return { success: false, message: "Failed to connect to the server" };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("tm_user");
    localStorage.removeItem("tm_token");
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);