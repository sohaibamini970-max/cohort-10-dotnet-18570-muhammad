import { CheckCircle2, Clock, AlertTriangle, PlayCircle, Send, Timer } from "lucide-react";

// 👇 DYNAMIC DEADLINE STATE LOGIC 👇
export const getDeadlineState = (task) => {
  return task.deadlineState; // Comes directly from backend now
};

// Timeline View
export function TimelineView({ tasks }) {
  return (
    <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-4">
      {tasks.map((t) => {
        const state = getDeadlineState(t);
        const isSubmitted = t.isSubmitted;

        let dotColor = "bg-slate-300";
        let Icon = Clock;
        let statusText = "Upcoming";

        if (state === "overdue") { dotColor = "bg-red-500"; Icon = AlertTriangle; statusText = "Overdue"; }
        else if (state === "on-time") { dotColor = "bg-emerald-500"; Icon = CheckCircle2; statusText = "On Time"; }
        else if (state === "late") { dotColor = "bg-orange-500"; Icon = Timer; statusText = "Late"; }

        return (
          <div key={t.id} className="relative pl-6">
            <div className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-4 border-white ${dotColor}`} />
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={16} className={dotColor.replace('bg-', 'text-')} />
                  <span className={`text-xs font-bold uppercase ${dotColor.replace('bg-', 'text-')}`}>{statusText}</span>
                </div>
                <h3 className="font-bold text-slate-800">{t.title}</h3>
                <p className="text-sm text-slate-500">Assigned to {t.assigneeName}</p>
                <div className="mt-2 text-xs font-medium text-slate-600">
                  Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}
                  {isSubmitted && <span className="ml-2">· Submitted: {new Date(t.submittedAt).toLocaleDateString()}</span>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Table View
export function TableView({ tasks }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <table className="w-full text-sm text-left">
        <thead className="bg-indigo-600 text-white">
          <tr>
            <th className="px-4 py-3 font-bold">Task</th>
            <th className="px-4 py-3 font-bold">Assignee</th>
            <th className="px-4 py-3 font-bold">Due Date</th>
            <th className="px-4 py-3 font-bold">Submitted At</th>
            <th className="px-4 py-3 font-bold">Deadline Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-300">
          {tasks.map((t) => {
            const state = getDeadlineState(t);
            let statusColor = "bg-slate-100 text-slate-700";
            if (state === "on-time") statusColor = "bg-emerald-100 text-emerald-700";
            if (state === "late") statusColor = "bg-orange-100 text-orange-700";
            if (state === "overdue") statusColor = "bg-red-100 text-red-700";

            return (
              <tr key={t.id} className="hover:bg-slate-50 transition">
                <td className="px-4 py-3 font-semibold text-slate-800">{t.title}</td>
                <td className="px-4 py-3 text-slate-600">{t.assigneeName}</td>
                <td className="px-4 py-3 text-slate-600">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3 text-slate-600">{t.submittedAt ? new Date(t.submittedAt).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${statusColor}`}>
                    {state.replace("-", " ")}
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