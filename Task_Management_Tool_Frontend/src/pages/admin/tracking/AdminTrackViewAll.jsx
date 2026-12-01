import { useMemo, useState } from "react";
import { ListTodo, Search, Send, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { useTasks } from "../../../context/TaskContext";
import { TimelineView, TableView } from "../../../components/AdminTrackingViews";

export default function AdminTrackViewAll() {
  const { trackingTasks } = useTasks();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deadlineFilter, setDeadlineFilter] = useState("All");
  const [view, setView] = useState("timeline");

  const filtered = useMemo(() => {
    return trackingTasks.filter((t) => {
      const matchesQuery = t.title.toLowerCase().includes(query.toLowerCase()) || t.assigneeName.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || t.status === statusFilter;
      const matchesDeadline = deadlineFilter === "All" || t.deadlineState === deadlineFilter;
      return matchesQuery && matchesStatus && matchesDeadline;
    });
  }, [trackingTasks, query, statusFilter, deadlineFilter]);

  const metrics = useMemo(() => ({
    submitted: trackingTasks.filter(t => t.isSubmitted).length,
    pending: trackingTasks.filter(t => !t.isSubmitted && t.deadlineState !== "overdue").length,
    completed: trackingTasks.filter(t => t.status === "Completed").length,
    overdue: trackingTasks.filter(t => t.deadlineState === "overdue").length,
  }), [trackingTasks]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-dark">Task Tracking: View All</h1>
        <p className="text-gray-700 mt-1">Complete timeline of all submissions, deadlines, and statuses.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard label="Submitted" value={metrics.submitted} icon={Send} gradient="from-emerald-500 to-teal-500" />
        <MetricCard label="Pending" value={metrics.pending} icon={Clock} gradient="from-amber-500 to-orange-500" />
        <MetricCard label="Completed" value={metrics.completed} icon={CheckCircle2} gradient="from-indigo-500 to-purple-500" />
        <MetricCard label="Overdue" value={metrics.overdue} icon={AlertTriangle} gradient="from-red-500 to-rose-500" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
        </div>
        <div className="flex gap-3">
          <select value={deadlineFilter} onChange={(e) => setDeadlineFilter(e.target.value)} className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700">
            <option value="All">All Deadlines</option>
            <option value="on-time">On Time</option>
            <option value="late">Late</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Overdue</option>
          </select>
          <div className="flex rounded-xl overflow-hidden border border-slate-200">
            <button onClick={() => setView("timeline")} className={`px-3 py-2.5 text-sm font-bold ${view === "timeline" ? "bg-primary-600 text-white" : "bg-slate-50 text-slate-600"}`}>Timeline</button>
            <button onClick={() => setView("table")} className={`px-3 py-2.5 text-sm font-bold ${view === "table" ? "bg-primary-600 text-white" : "bg-slate-50 text-slate-600"}`}>Table</button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? <EmptyState /> : view === "timeline" ? <TimelineView tasks={filtered} /> : <TableView tasks={filtered} />}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, gradient }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 p-5 bg-white shadow-sm">
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`} />
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg mb-3`}><Icon size={22} className="text-white" /></div>
        <p className="text-3xl font-extrabold text-slate-800">{value}</p>
        <p className="text-sm font-bold mt-0.5 text-slate-600">{label}</p>
      </div>
    </div>
  );
}
function EmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
      <ListTodo size={32} className="mx-auto text-slate-300 mb-3" />
      <p className="font-semibold text-slate-700">No tasks match your filters</p>
    </div>
  );
}