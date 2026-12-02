import { useState, useMemo } from "react";
import { Search, CheckCircle2 } from "lucide-react";
import { useTasks } from "../../../context/TaskContext";
import { TimelineView, TableView } from "../../../components/TrackingViews";

export default function TrackingCompleted() {
  const { myTracking } = useTasks();
  const [query, setQuery] = useState("");
  const [view, setView] = useState("timeline");

  const completedTasks = useMemo(() => {
    return myTracking
      .filter((t) => t.status === "Completed" || t.isSubmitted)
      .filter((t) => t.title.toLowerCase().includes(query.toLowerCase()));
  }, [myTracking, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Completed Tasks</h1>
        <p className="text-slate-500 mt-1">Your successfully submitted and completed work.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search completed tasks..." className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm" />
        </div>
        <div className="flex rounded-xl overflow-hidden border border-slate-200 shadow-sm">
          <button onClick={() => setView("timeline")} className={`px-4 py-2.5 text-sm font-bold ${view === "timeline" ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>Timeline</button>
          <button onClick={() => setView("table")} className={`px-4 py-2.5 text-sm font-bold ${view === "table" ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>Table</button>
        </div>
      </div>

      {completedTasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-3" />
          <p className="font-semibold text-slate-700">No completed tasks yet</p>
        </div>
      ) : view === "timeline" ? <TimelineView tasks={completedTasks} /> : <TableView tasks={completedTasks} />}
    </div>
  );
}