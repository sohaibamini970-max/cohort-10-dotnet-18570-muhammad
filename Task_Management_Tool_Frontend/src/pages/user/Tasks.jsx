import { useState, useEffect } from "react";
import {
  CalendarDays, ListChecks, AlertTriangle, Send, CheckCircle2, X, ExternalLink, Link2, FileText, Download, PlusCircle, Upload, RefreshCw, Trash2
} from "lucide-react";
import { useTasks } from "../../context/TaskContext";

const statusColor = { Completed: "bg-emerald-100 text-emerald-700", "In Progress": "bg-amber-100 text-amber-700", Pending: "bg-slate-100 text-slate-700" };
const priorityColor = { High: "bg-red-100 text-red-700", Medium: "bg-amber-100 text-amber-700", Low: "bg-slate-100 text-slate-700" };
const statusBar = { Completed: "bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500", "In Progress": "bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500", Pending: "bg-gradient-to-r from-slate-300 via-slate-400 to-slate-500" };
const statusGlow = { Completed: "bg-emerald-400", "In Progress": "bg-amber-400", Pending: "bg-slate-400" };
const statusDot = { Completed: "bg-emerald-500", "In Progress": "bg-amber-500", Pending: "bg-slate-500" };

const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

export default function Tasks() {
  const { tasks, toggleStep, addStep, addChallenge, submitTask, reopenTask } = useTasks();

  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [challengeTaskId, setChallengeTaskId] = useState(null);
  const [submissionTaskId, setSubmissionTaskId] = useState(null);

  const [challengeData, setChallengeData] = useState({ problem: "", impact: "Medium" });
  const [newStepTitle, setNewStepTitle] = useState("");

  // 👇 Dynamic Submission State 👇
  const [submissionLinks, setSubmissionLinks] = useState([""]);
  const [submissionFiles, setSubmissionFiles] = useState([]);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);
  const viewChallenges = tasks.find(t => t.id === challengeTaskId);
  const viewSubmission = tasks.find(t => t.id === submissionTaskId);

  // 👇 PRE-FILL DATA WHEN MODAL OPENS 👇
  useEffect(() => {
    if (viewSubmission) {
      let parsedLinks = [""];
      let parsedFiles = [];

      if (viewSubmission.submission) {
        try {
          if (viewSubmission.submission.links) {
            const l = JSON.parse(viewSubmission.submission.links);
            if (Array.isArray(l) && l.length > 0) parsedLinks = l;
          }
        } catch (e) { }
        try {
          if (viewSubmission.submission.files) {
            const f = JSON.parse(viewSubmission.submission.files);
            if (Array.isArray(f)) parsedFiles = f;
          }
        } catch (e) { }
      }

      setSubmissionLinks(parsedLinks);
      setSubmissionFiles(parsedFiles);
    }
  }, [submissionTaskId, viewSubmission?.submission]);


  const allStepsDone = viewSubmission?.workSteps?.every((s) => s.isDone) ?? true;
  const hasLinks = submissionLinks.some(l => l.trim().length > 0);
  const hasFiles = submissionFiles.length > 0;
  const canSubmit = allStepsDone && (hasLinks || hasFiles);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSubmissionFiles(prev => [...prev, { name: file.name, dataUrl: reader.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleChallengeSubmit = async (e) => {
    e.preventDefault();
    await addChallenge(viewChallenges.id, challengeData);
    setChallengeData({ problem: "", impact: "Medium" });
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    // Filter out empty link inputs
    const linksArray = submissionLinks.filter(l => l.trim() !== "");

    await submitTask(viewSubmission.id, {
      links: JSON.stringify(linksArray),
      files: JSON.stringify(submissionFiles)
    });

    alert("Task submitted successfully!");
    setSubmissionTaskId(null);
  };

  const handleAddStep = async (e) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    await addStep(selectedTask.id, newStepTitle);
    setNewStepTitle("");
  };

  const handleReopenTask = async () => {
    if (window.confirm("Are you sure you want to edit this submission? The task will be marked as In Progress.")) {
      await reopenTask(viewSubmission.id);
      // The useEffect will automatically populate the saved links/files into the form
    }
  };

  // Link Dynamic Handlers
  const handleLinkChange = (index, value) => {
    const newLinks = [...submissionLinks];
    newLinks[index] = value;
    setSubmissionLinks(newLinks);
  };
  const addLinkField = () => setSubmissionLinks([...submissionLinks, ""]);
  const removeLinkField = (index) => {
    const newLinks = submissionLinks.filter((_, i) => i !== index);
    setSubmissionLinks(newLinks.length > 0 ? newLinks : [""]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold dark:text-white">My Tasks</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Review your assigned tasks, track progress, and submit your work.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">No tasks assigned to you yet.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {tasks.map((t) => {
            const steps = t.workSteps || [];
            const done = steps.filter((s) => s.isDone).length;
            const stepPct = steps.length ? Math.round((done / steps.length) * 100) : 0;
            const challengeCount = (t.challenges || []).length;

            return (
              <div key={t.id} className="group relative bg-white rounded-2xl border border-slate-200 p-5 flex flex-col hover:shadow-xl hover:-translate-y-1 hover:border-slate-300 transition-all duration-200 overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-1 ${statusBar[t.status]}`} />
                <div className={`absolute -top-16 -right-16 w-40 h-40 rounded-full opacity-10 pointer-events-none ${statusGlow[t.status]}`} />

                <div className="flex items-start justify-between gap-3 mb-3 relative z-10">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-2">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${statusColor[t.status]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusDot[t.status]}`} />
                        {t.status}
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${priorityColor[t.priority]}`}>
                        {t.priority}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-slate-800 leading-snug line-clamp-2">{t.title}</h3>
                  </div>
                </div>

                {t.description ? <p className="text-sm text-slate-500 mb-4 line-clamp-2 flex-1 relative z-10">{t.description}</p> : <p className="text-sm text-slate-400 italic mb-4 flex-1 relative z-10">No description provided</p>}

                {steps.length > 0 && (
                  <div className="mb-4 relative z-10">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-semibold text-slate-600 flex items-center gap-1"><ListChecks size={12} className="text-primary-500" /> My Progress</span>
                      <span className="font-bold text-slate-700">{done}/{steps.length}<span className="text-slate-400 font-medium ml-1">· {stepPct}%</span></span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-500" style={{ width: `${stepPct}%` }} />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4 relative z-10 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700">
                    <CalendarDays size={12} className="text-slate-500" /> {fmtDate(t.dueDate)}
                  </span>
                  {challengeCount > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-xs font-bold text-amber-700 border border-amber-200">
                      <AlertTriangle size={11} /> {challengeCount} Challenge(s)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 mt-auto relative z-10 pt-3 border-t border-slate-100">
                  <button onClick={() => setSelectedTaskId(t.id)} className="flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-100 transition active:scale-95">
                    <ListChecks size={14} /> Work
                  </button>
                  <button onClick={() => setChallengeTaskId(t.id)} className="flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-100 transition active:scale-95">
                    <AlertTriangle size={14} /> Challenges
                  </button>
                  <button onClick={() => setSubmissionTaskId(t.id)} className={`flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${t.status === "Completed" || t.submission ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100" : "text-white bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-md shadow-emerald-500/30"}`}>
                    {t.status === "Completed" || t.submission ? <><CheckCircle2 size={14} /> Submitted</> : <><Send size={14} /> Submit</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: WORK BREAKDOWN */}
      {selectedTask && (
        <SimpleModal title="Task Work Breakdown" icon={ListChecks} color="text-primary-600" taskTitle={selectedTask.title} onClose={() => setSelectedTaskId(null)}>
          <div className="space-y-4">
            <div className="space-y-2">
              {selectedTask.workSteps?.length === 0 ? (
                <p className="text-sm text-slate-500 italic py-2 text-center">No work breakdown yet.</p>
              ) : (
                selectedTask.workSteps.map((s) => (
                  <label key={s.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer hover:bg-slate-100 transition">
                    <input type="checkbox" checked={s.isDone} onChange={() => toggleStep(selectedTask.id, s.id)} className="w-5 h-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                    <p className={`text-sm ${s.isDone ? "text-slate-500 line-through" : "text-slate-700"}`}>{s.title}</p>
                  </label>
                ))
              )}
            </div>

            {selectedTask.status !== "Completed" && (
              <form onSubmit={handleAddStep} className="flex gap-2 border-t border-slate-200 pt-4 mt-4">
                <input value={newStepTitle} onChange={e => setNewStepTitle(e.target.value)} placeholder="Add a new work step..." className="flex-1 px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" required />
                <button type="submit" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition flex items-center gap-1">
                  <PlusCircle size={16} /> Add
                </button>
              </form>
            )}
          </div>
        </SimpleModal>
      )}

      {/* MODAL: CHALLENGES */}
      {viewChallenges && (
        <SimpleModal title="My Challenges" icon={AlertTriangle} color="text-amber-600" taskTitle={viewChallenges.title} onClose={() => setChallengeTaskId(null)}>
          <div className="space-y-4">
            {viewChallenges.challenges?.length > 0 && (
              <div className="space-y-3">
                {viewChallenges.challenges.map((c, i) => (
                  <div key={c.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                    <div className="flex items-start gap-2.5 mb-2">
                      <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <p className="text-sm font-semibold text-slate-800 leading-snug">{c.problem}</p>
                    </div>
                    <div className="flex gap-2 ml-8">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-red-100 text-red-700">{c.impact} Impact</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">{c.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {viewChallenges.status !== "Completed" && (
              <form onSubmit={handleChallengeSubmit} className="flex flex-col gap-3 border-t border-slate-200 pt-4">
                <h4 className="font-bold text-sm text-slate-800">Report a new challenge</h4>
                <input value={challengeData.problem} onChange={(e) => setChallengeData({ ...challengeData, problem: e.target.value })} placeholder="Describe the problem..." className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" required />
                <div className="flex gap-2">
                  <select value={challengeData.impact} onChange={(e) => setChallengeData({ ...challengeData, impact: e.target.value })} className="flex-1 px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                    <option value="Low">Low Impact</option>
                    <option value="Medium">Medium Impact</option>
                    <option value="High">High Impact</option>
                  </select>
                  <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl font-bold text-sm transition">Add</button>
                </div>
              </form>
            )}
          </div>
        </SimpleModal>
      )}

      {/* MODAL: SUBMISSION */}
      {viewSubmission && (
        <SimpleModal title={viewSubmission.submission ? "My Submission" : "Submit Task"} icon={Send} color="text-emerald-600" taskTitle={viewSubmission.title} onClose={() => setSubmissionTaskId(null)}>

          {/* If task is COMPLETED (and not reopened), show read-only view */}
          {viewSubmission.status === "Completed" ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                <CheckCircle2 size={16} /> Submitted on {fmtDate(viewSubmission.submission?.submittedAt)}
              </div>

              {/* Read-only Links */}
              {(() => {
                let links = [];
                try { if (viewSubmission.submission?.links) links = JSON.parse(viewSubmission.submission.links); } catch (e) { }
                if (links.length === 0) return null;
                return (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">Links</p>
                    <div className="space-y-2">
                      {links.map((l, i) => (
                        <a key={i} href={l} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary-600 bg-slate-50 p-3 rounded-xl border border-slate-200 hover:underline">
                          <Link2 size={16} className="flex-shrink-0" /><span className="truncate">{l}</span><ExternalLink size={14} className="ml-auto flex-shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Read-only Files */}
              {(() => {
                let files = [];
                try { if (viewSubmission.submission?.files) files = JSON.parse(viewSubmission.submission.files); } catch (e) { }
                if (files.length === 0) return null;
                return (
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-2">Files</p>
                    <div className="space-y-2">
                      {files.map((f, i) => (
                        <a key={i} href={f.dataUrl || "#"} download={f.name} className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 hover:bg-slate-100 transition">
                          <FileText size={16} className="text-indigo-500 flex-shrink-0" /><span className="truncate flex-1">{f.name || f}</span><Download size={14} className="ml-auto flex-shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="border-t border-slate-200 pt-4">
                <button onClick={handleReopenTask} className="w-full flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-4 py-3 rounded-xl transition active:scale-95">
                  <RefreshCw size={16} /> Edit / Unsubmit Task
                </button>
              </div>
            </div>
          ) : (
            /* If task is IN PROGRESS (either never submitted or was just reopened), show the editable form */
            <form onSubmit={handleTaskSubmit} className="space-y-4">
              {!allStepsDone && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle size={16} /> You must mark all Work Steps as done before submitting.
                </div>
              )}

              {/* DYNAMIC LINKS SECTION */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-slate-700">Submission Links</label>
                  <button type="button" onClick={addLinkField} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
                    <PlusCircle size={14} /> Add Link
                  </button>
                </div>
                <div className="space-y-2">
                  {submissionLinks.map((link, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        value={link}
                        onChange={(e) => handleLinkChange(index, e.target.value)}
                        placeholder="https://..."
                        className="flex-1 px-3 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeLinkField(index)}
                        className="px-2 text-red-500 hover:text-red-700 bg-red-50 rounded-xl transition"
                        disabled={submissionLinks.length === 1 && !submissionLinks[0]}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* DYNAMIC FILES SECTION */}
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-slate-700">Upload Files (Images, PDFs, etc)</label>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:bg-slate-50 hover:border-emerald-500 transition">
                  <Upload size={20} className="text-slate-400" />
                  <span className="text-sm font-semibold text-slate-600">Click to upload files</span>
                  <input type="file" multiple onChange={handleFileUpload} className="hidden" />
                </label>
                {submissionFiles.length > 0 && (
                  <div className="mt-2 space-y-2">
                    {submissionFiles.map((f, i) => (
                      <div key={i} className="flex items-center justify-between bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-2 rounded-lg border border-emerald-200">
                        <span className="truncate max-w-[200px]">{f.name}</span>
                        <button type="button" onClick={() => setSubmissionFiles(files => files.filter((_, idx) => idx !== i))} className="text-red-500 hover:text-red-700"><X size={14} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {!hasLinks && !hasFiles && (
                <div className="p-3 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-sm font-semibold flex items-center gap-2">
                  <AlertTriangle size={16} /> Please provide at least one link or upload a file to submit.
                </div>
              )}

              <button type="submit" disabled={!canSubmit} className={`w-full px-4 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 ${canSubmit ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 active:scale-95" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>
                Submit Final Work
              </button>
            </form>
          )}
        </SimpleModal>
      )}
    </div>
  );
}

function SimpleModal({ title, icon: Icon, color, taskTitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-start justify-between gap-3 rounded-t-2xl z-10">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Icon size={18} className={color} />
              <span className={`text-xs font-bold uppercase tracking-wide ${color}`}>{title}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 truncate">{taskTitle}</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 flex-shrink-0"><X size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}