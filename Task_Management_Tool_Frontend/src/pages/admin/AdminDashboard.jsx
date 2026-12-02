import { useMemo } from "react";
import {
  Users,
  Clock,
  CheckCircle2,
  TrendingUp,
  Activity,
  ArrowRight,
  ClipboardList,
  CalendarDays,
  AlertCircle
} from "lucide-react";
import { useTasks } from "../../context/TaskContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const statusColor = {
  Completed: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  "In Progress": "bg-amber-100 text-amber-700 border border-amber-200",
  Pending: "bg-slate-100 text-slate-700 border border-slate-200",
};

const priorityColor = {
  High: "bg-red-100 text-red-700 border border-red-200",
  Medium: "bg-amber-100 text-amber-700 border border-amber-200",
  Low: "bg-slate-100 text-slate-700 border border-slate-200",
};

export default function AdminDashboard() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const total = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = tasks.filter((t) => t.status === "Pending").length;

    // Get unique assignees and their task counts
    const teamStats = {};
    tasks.forEach((t) => {
      const name = t.assignee
        ? `${t.assignee.firstName} ${t.assignee.lastName}`.trim()
        : "Unassigned";

      if (!teamStats[name]) {
        teamStats[name] = { total: 0, completed: 0 };
      }
      teamStats[name].total += 1;
      if (t.status === "Completed") teamStats[name].completed += 1;
    });

    return { total, inProgress, completed, pending, teamStats };
  }, [tasks]);

  function redirectToTask() {
    navigate('/admin/all-tasks');
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Welcome back, {user?.firstName || user?.name?.split(" ")[0] || "Admin"}. Here is the overview of all team activities.
        </p>
      </div>

      {/* Top Stats - Colorful Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={metrics.total}
          icon={ClipboardList}
          gradient="from-indigo-500 to-purple-600"
          subtitle="Across all teams"
        />
        <StatCard
          label="In Progress"
          value={metrics.inProgress}
          icon={Activity}
          gradient="from-amber-400 to-orange-500"
          subtitle="Currently being worked on"
        />
        <StatCard
          label="Completed"
          value={metrics.completed}
          icon={CheckCircle2}
          gradient="from-emerald-400 to-teal-500"
          subtitle="Successfully delivered"
        />
        <StatCard
          label="Pending"
          value={metrics.pending}
          icon={Clock}
          gradient="from-slate-500 to-slate-700"
          subtitle="Not started yet"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 👇 IMPROVISED RECENT TASKS PANEL 👇 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          {/* Top Color Border */}
          <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
          
          <div className="p-5 flex-1">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Activity size={18} />
                </span>
                Recent Tasks
              </h2>
              <button 
                onClick={redirectToTask} 
                className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors bg-indigo-50 px-3 py-1.5 rounded-lg"
              >
                View All <ArrowRight size={14} />
              </button>
            </div>

            <div className="space-y-2.5">
              {tasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="group flex items-center justify-between p-3.5 rounded-xl bg-slate-50/50 border border-slate-100 hover:bg-white hover:border-slate-200 hover:shadow-sm transition-all duration-200"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Colorful Avatar */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 border border-indigo-200 flex items-center justify-center flex-shrink-0 font-bold shadow-sm">
                      {t.assignee?.firstName?.[0]?.toUpperCase() || "?"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate text-slate-800 group-hover:text-indigo-600 transition-colors">
                        {t.title}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <CalendarDays size={12} className="text-slate-400" />
                        <span>Assigned to {t.assignee?.firstName} {t.assignee?.lastName}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className={`flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg ${priorityColor[t.priority] || "bg-slate-100"}`}>
                      {t.priority === "High" && <AlertCircle size={10} />}
                      {t.priority}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg ${statusColor[t.status] || "bg-slate-100"}`}>
                      {t.status}
                    </span>
                  </div>
                </div>
              ))}
              
              {tasks.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-slate-400 italic text-sm">No tasks created yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Team Leaderboard */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2 mb-5">
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Users size={18} />
            </span>
            Team Progress
          </h2>
          <div className="space-y-5">
            {Object.entries(metrics.teamStats)
              .sort((a, b) => b[1].total - a[1].total)
              .slice(0, 5)
              .map(([name, data]) => {
                const pct = Math.round((data.completed / data.total) * 100);
                return (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-semibold text-slate-700 truncate mr-2">
                        {name}
                      </span>
                      <span className="font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md text-xs">
                        {data.completed}/{data.total}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            {Object.keys(metrics.teamStats).length === 0 && (
              <p className="text-center text-slate-500 text-sm py-4 italic">No team data yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, gradient, subtitle }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-200 bg-gradient-to-br ${gradient}`}>
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white opacity-10 pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
            <Icon size={22} />
          </div>
          <TrendingUp size={16} className="text-white/80" />
        </div>
        <p className="text-4xl font-extrabold text-white">{value}</p>
        <p className="text-sm font-bold text-white mt-1">{label}</p>
        <p className="text-xs text-white/80 mt-0.5">{subtitle}</p>
      </div>
    </div>
  );
}