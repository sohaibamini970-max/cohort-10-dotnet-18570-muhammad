import { useMemo, useState } from "react";
import { ListTodo, Search, Send, Clock, CheckCircle2, AlertTriangle, TrendingUp } from "lucide-react";
import { useTasks } from "../../../context/TaskContext";
import { TimelineView, TableView } from "../../../components/TrackingViews";

export default function TrackingViewAll() {
  const { myTracking } = useTasks();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deadlineFilter, setDeadlineFilter] = useState("All");
  const [view, setView] = useState("timeline");

  const filtered = useMemo(() => {
    return myTracking.filter((t) => {
      const matchesQuery = t.title.toLowerCase().includes(query.toLowerCase()) || t.assigneeName.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesDeadline = deadlineFilter === "All" || t.deadlineState === deadlineFilter;
      return matchesQuery && matchesStatus && matchesDeadline;
    });
  }, [myTracking, query, statusFilter, deadlineFilter]);

  const metrics = useMemo(() => ({
    submitted: myTracking.filter(t => t.isSubmitted).length,
    pending: myTracking.filter(t => !t.isSubmitted && t.deadlineState !== "overdue").length,
    completed: myTracking.filter(t => t.status === "Completed").length,
    overdue: myTracking.filter(t => t.deadlineState === "overdue").length,
  }), [myTracking]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">My Tracking: View All</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Complete timeline of your submissions, deadlines, and statuses.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <MetricCard label="Submitted" value={metrics.submitted} icon={Send} bg="bg-emerald-500" />
        <MetricCard label="Pending" value={metrics.pending} icon={Clock} bg="bg-amber-500" />
        <MetricCard label="Completed" value={metrics.completed} icon={CheckCircle2} bg="bg-indigo-500" />
        <MetricCard label="Overdue" value={metrics.overdue} icon={AlertTriangle} bg="bg-rose-500" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium">
            <option value="All">All Status</option>
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>
          <select value={deadlineFilter} onChange={(e) => setDeadlineFilter(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium">
            <option value="All">All Deadlines</option>
            <option value="on-time">On Time</option>
            <option value="late">Late</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Overdue</option>
          </select>
          <div className="flex rounded-xl overflow-hidden border border-slate-200 shadow-sm">
            <button onClick={() => setView("timeline")} className={`px-4 py-2.5 text-sm font-bold ${view === "timeline" ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>Timeline</button>
            <button onClick={() => setView("table")} className={`px-4 py-2.5 text-sm font-bold ${view === "table" ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>Table</button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? <EmptyState /> : view === "timeline" ? <TimelineView tasks={filtered} /> : <TableView tasks={filtered} />}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, bg }) {
  return (
    <div className={`${bg} rounded-2xl p-5 text-white shadow-md relative overflow-hidden`}>
      <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white opacity-10 pointer-events-none" />
      <div className="relative z-10">
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-3">
          <Icon size={24} />
        </div>
        <p className="text-white/90 text-sm font-semibold uppercase">{label}</p>
        <p className="text-3xl font-extrabold mt-1">{value}</p>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
      <ListTodo size={32} className="mx-auto text-slate-300 mb-3" />
      <p className="font-semibold text-slate-700">No tasks found</p>
    </div>
  );
}