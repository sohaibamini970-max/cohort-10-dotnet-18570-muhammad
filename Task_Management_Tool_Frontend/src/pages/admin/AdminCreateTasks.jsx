import { useState } from "react";
import { Plus, CalendarDays, ListTodo, Save, Search, ListChecks, Trash2, Sparkles } from "lucide-react";
import { useTasks } from "../../context/TaskContext";

const statusColor = {
  Completed: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  "In Progress": "bg-amber-100 text-amber-700 border border-amber-200",
  Pending: "bg-slate-100 text-slate-700 border border-slate-200",
};

export default function AdminCreateTasks() {
  const { tasks, users, createTask } = useTasks();
  const [query, setQuery] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigneeId: "",
    dueDate: "",
    priority: "Medium",
  });

  const [workSteps, setWorkSteps] = useState([]);
  const [newStep, setNewStep] = useState("");

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleAddStep = () => {
    if (!newStep.trim()) return;
    setWorkSteps([...workSteps, newStep.trim()]);
    setNewStep("");
  };

  const handleRemoveStep = (index) => {
    setWorkSteps(workSteps.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.assigneeId) return;

    createTask({
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
      assigneeId: formData.assigneeId,
      workSteps: workSteps
    });

    setFormData({ title: "", description: "", assigneeId: "", dueDate: "", priority: "Medium" });
    setWorkSteps([]);
    alert("Task created and assigned successfully!");
  };

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    ((t.assignee?.firstName || "") + " " + (t.assignee?.lastName || "")).toLowerCase().includes(query.toLowerCase())
  );

  const inputClass = "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-sm";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-dark">Manage Tasks</h1>
        <p className="text-gray-700 mt-1">
          Create, assign, and view a summary of all tasks across the team.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT: CREATE TASK FORM (Colorful & Attractive) */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-indigo-100 shadow-xl overflow-hidden self-start relative">
          {/* Decorative Top Gradient */}
          <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

          <div className="p-6 relative z-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full opacity-50 pointer-events-none -z-10" />

            <h2 className="font-bold text-xl mb-5 text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <Plus size={18} />
              </span>
              Create & Assign
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Task Title <span className="text-red-500">*</span></label>
                <input
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Design new landing page"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Provide clear instructions..."
                  className={inputClass + " resize-none"}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-700">Assign To <span className="text-red-500">*</span></label>
                  <select
                    required
                    name="assigneeId"
                    value={formData.assigneeId}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select a user...</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-slate-700">Due Date</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Priority</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className={inputClass}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>

              {/* WORK BREAKDOWN */}
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-sm font-semibold mb-2 text-slate-700 flex items-center gap-2">
                  <ListChecks size={16} className="text-indigo-500" /> Assign Task Work
                </label>

                <div className="space-y-2 mb-3">
                  {workSteps.map((s, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-sm shadow-sm transition hover:bg-indigo-100">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm">{i + 1}</span>
                      <span className="flex-1 truncate text-indigo-900 font-medium">{s}</span>
                      <button type="button" onClick={() => handleRemoveStep(i)} className="text-indigo-400 hover:text-red-500 transition">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {workSteps.length === 0 && (
                    <p className="text-xs text-slate-400 italic py-2">No steps added yet. Break the task down below.</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddStep())}
                    placeholder="e.g. Create wireframes..."
                    className={inputClass + " text-sm py-2"}
                  />
                  <button type="button" onClick={handleAddStep} className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-xl font-bold hover:bg-indigo-200 transition shrink-0 flex items-center gap-1">
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>

              <button type="submit" className="w-full flex items-center justify-center gap-2 mt-6 px-5 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-600/30 transition active:scale-95">
                <Sparkles size={16} /> Create Task
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: TASK TABLE (Indigo Strip & Alternating Rows) */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shadow-lg">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
            <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <ListTodo size={18} />
              </span>
              Task Directory
            </h2>
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 shadow-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left border-collapse">
              {/* 👇 Indigo Strip Header 👇 */}
              <thead className="bg-indigo-600 text-white">
                <tr>
                  <th className="px-5 py-4 font-bold whitespace-nowrap rounded-tl-none tracking-wide text-xs uppercase">Task Title</th>
                  <th className="px-5 py-4 font-bold whitespace-nowrap tracking-wide text-xs uppercase">Assignee</th>
                  <th className="px-5 py-4 font-bold whitespace-nowrap tracking-wide text-xs uppercase">Due Date</th>
                  <th className="px-5 py-4 font-bold whitespace-nowrap tracking-wide text-xs uppercase">Status</th>
                </tr>
              </thead>

              {/* 👇 Alternating Gray/White Rows 👇 */}
              <tbody className="divide-y divide-slate-100">
                {filteredTasks.map((t, idx) => (
                  <tr
                    key={t.id}
                    className={`transition hover:bg-indigo-50/50 ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"}`}
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800 max-w-[200px] truncate">{t.title}</p>
                      {(t.workSteps?.length > 0) && (
                        <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-md mt-1.5 inline-block">
                          {t.workSteps.length} Steps
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-slate-700">
                      <span className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
                          {t.assignee?.firstName?.[0] || "?"}{t.assignee?.lastName?.[0] || ""}
                        </div>
                        <span className="font-medium">{t.assignee?.firstName || "Unknown"} {t.assignee?.lastName || ""}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      <span className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-sm w-fit">
                        <CalendarDays size={12} className="text-indigo-400" />
                        <span className="font-medium">{t.dueDate ? new Date(t.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md ${statusColor[t.status] || "bg-slate-100 text-slate-700"}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-5 py-12 text-center text-slate-400 italic bg-white">
                      No tasks found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}