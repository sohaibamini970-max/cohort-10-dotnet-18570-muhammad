import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";

const TaskContext = createContext();
const API_BASE = "http://localhost:5290/api/tasks";

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [trackingTasks, setTrackingTasks] = useState([]);
  const [myTracking, setMyTracking] = useState([]);
  const { user } = useAuth();

  const fetchTasks = async () => {
    if (!user) return;

    const token = localStorage.getItem("tm_token");
    if (!token) return;

    try {
      // 👇 Make sure the URL is JUST API_BASE. Do not add '/tasks' to the end.
      const res = await fetch(API_BASE, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      } else {
        // If it's still failing, this will catch the empty response safely
        console.error("Backend returned status:", res.status);
      }
    } catch (err) {
      console.error("Fetch failed", err);
    }
  };

  const fetchUsers = async () => {
    if (user?.role !== "admin") return;
    const token = localStorage.getItem("tm_token");
    const res = await fetch(`${API_BASE}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
    }
  };

  const fetchMyTracking = async () => {
  if (!user) return;
  const token = localStorage.getItem("tm_token");
  try {
    const res = await fetch(`${API_BASE}/my-tracking`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setMyTracking(data);
    }
  } catch (err) {
    console.error("Error fetching tracking:", err);
  }
};

  useEffect(() => {
    fetchTasks();
    fetchUsers();
    fetchMyTracking();
    if (user?.role === "admin") {
      fetchTrackingData();
    }
  }, [user]);

  const createTask = async (taskData) => {
    const token = localStorage.getItem("tm_token");
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(taskData)
    });
    if (res.ok) await fetchTasks();
  };

  const toggleStep = async (taskId, stepId) => {
    const token = localStorage.getItem("tm_token");
    await fetch(`${API_BASE}/${taskId}/steps/${stepId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });
    await fetchTasks();
  };

  const addChallenge = async (taskId, challenge) => {
    const token = localStorage.getItem("tm_token");
    await fetch(`${API_BASE}/${taskId}/challenges`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(challenge)
    });
    await fetchTasks();
  };

  const submitTask = async (taskId, submission) => {
    const token = localStorage.getItem("tm_token");
    await fetch(`${API_BASE}/${taskId}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(submission)
    });
    await fetchTasks();
  };

  const addStep = async (taskId, title) => {
    const token = localStorage.getItem("tm_token");
    await fetch(`${API_BASE}/${taskId}/steps`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title })
    });
    await fetchTasks();
  };

  const updateSubmission = async (taskId, submission) => {
    const token = localStorage.getItem("tm_token");
    await fetch(`${API_BASE}/${taskId}/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(submission)
    });
    await fetchTasks();
  };

  // Add this inside your TaskProvider
  const reopenTask = async (taskId) => {
    const token = localStorage.getItem("tm_token");
    try {
      const res = await fetch(`${API_BASE}/${taskId}/reopen`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        await fetchTasks(); // Refresh the tasks
      }
    } catch (err) {
      console.error("Error reopening task:", err);
    }
  };

  const fetchTrackingData = async () => {
    const token = localStorage.getItem("tm_token");
    const res = await fetch(`${API_BASE}/tracking`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      const data = await res.json();
      setTrackingTasks(data);
    }
  };

  // Update your Provider value:
  return (
    <TaskContext.Provider value={{ tasks, users,myTracking, createTask, toggleStep, addChallenge, submitTask, addStep, reopenTask, trackingTasks, fetchTrackingData }}>
      {children}
    </TaskContext.Provider>
  );
}

export const useTasks = () => useContext(TaskContext);