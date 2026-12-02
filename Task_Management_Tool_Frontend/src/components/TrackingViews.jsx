import { CheckCircle2, Clock, AlertTriangle, PlayCircle, Send, Timer } from "lucide-react";

// Helper to get color and icon based on backend state
const getStateMeta = (state) => {
  switch (state) {
    case "on-time": return { color: "text-emerald-500", bg: "bg-emerald-500", icon: CheckCircle2, label: "On Time" };
    case "late": return { color: "text-orange-500", bg: "bg-orange-500", icon: Timer, label: "Late" };
    case "overdue": return { color: "text-red-500", bg: "bg-red-500", icon: AlertTriangle, label: "Overdue" };
    case "upcoming": return { color: "text-amber-500", bg: "bg-amber-500", icon: Clock, label: "Upcoming" };
    default: return { color: "text-slate-500", bg: "bg-slate-500", icon: Clock, label: "Pending" };
  }
};

export function TimelineView({ tasks }) {
  return (
    <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-4">
      {tasks.map((t) => {
        const meta = getStateMeta(t.deadlineState);
        const Icon = meta.icon;

        return (
          <div key={t.id} className="relative pl-6">
            <div className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-4 border-white ${meta.bg}`} />
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={16} className={meta.color} />
                  <span className={`text-xs font-bold uppercase ${meta.color}`}>{meta.label}</span>
                </div>
                <h3 className="font-bold text-slate-800">{t.title}</h3>
                <p className="text-sm text-slate-500">Assigned to {t.assigneeName}</p>
                <div className="mt-2 text-xs font-medium text-slate-600">
                  Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                  {t.isSubmitted && <span className="ml-2">· Submitted: {new Date(t.submittedAt).toLocaleDateString()}</span>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function TableView({ tasks }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-4 py-3 font-bold">Task</th>
            <th className="px-4 py-3 font-bold">Due Date</th>
            <th className="px-4 py-3 font-bold">Submitted At</th>
            <th className="px-4 py-3 font-bold">Deadline Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tasks.map((t) => {
            const meta = getStateMeta(t.deadlineState);
            return (
              <tr key={t.id} className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 font-semibold text-slate-800">{t.title}</td>
                <td className="px-4 py-3 text-slate-600">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3 text-slate-600">{t.submittedAt ? new Date(t.submittedAt).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${meta.color.replace('text-', 'bg-').replace('500', '100')} ${meta.color.replace('500', '700')}`}>
                    {meta.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}