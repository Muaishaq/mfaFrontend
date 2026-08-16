import { useState, useEffect } from "react";
import api from "@/services/api";
import { X, Plus, Pencil, Trash2, Video, FileText, Type, ChevronRight } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  type: "video" | "pdf" | "text";
  content_url?: string;
  rich_text?: string;
  order_index: number;
}

interface Module {
  id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
}

interface Props {
  courseId: string;
  courseTitle: string;
  onClose: () => void;
}

const lessonTypeIcon = (type: string) => {
  if (type === "video") return <Video size={14} className="text-blue-400" />;
  if (type === "pdf") return <FileText size={14} className="text-red-400" />;
  return <Type size={14} className="text-green-400" />;
};

export default function CourseContentManager({ courseId, courseTitle, onClose }: Props) {
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingModule, setAddingModule] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [editModuleTitle, setEditModuleTitle] = useState("");
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    type: "video",
    content_url: "",
    rich_text: "",
    order_index: 1,
  });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ type: "module" | "lesson"; id: string } | null>(null);

  const fetchModules = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/courses/${courseId}/modules`);
      const data = res.data?.data?.modules || [];
      setModules(data);
      if (data.length > 0 && !selectedModule) {
        setSelectedModule(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchModules(); }, [courseId]);

  const addModule = async () => {
    if (!newModuleTitle.trim()) return;
    try {
      await api.post(`/courses/${courseId}/modules`, {
        title: newModuleTitle,
        order_index: modules.length + 1,
      });
      setNewModuleTitle("");
      setAddingModule(false);
      fetchModules();
    } catch (e) { console.error(e); }
  };

  const updateModule = async (id: string) => {
    try {
      await api.put(`/modules/${id}`, { title: editModuleTitle });
      setEditingModule(null);
      fetchModules();
    } catch (e) { console.error(e); }
  };

  const deleteModule = async (id: string) => {
    try {
      await api.delete(`/modules/${id}`);
      setConfirmDelete(null);
      if (selectedModule?.id === id) setSelectedModule(null);
      fetchModules();
    } catch (e) { console.error(e); }
  };

  const openAddLesson = () => {
    setEditingLesson(null);
    setLessonForm({
      title: "",
      type: "video",
      content_url: "",
      rich_text: "",
      order_index: (selectedModule?.lessons?.length || 0) + 1,
    });
    setShowLessonModal(true);
  };

  const openEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonForm({
      title: lesson.title,
      type: lesson.type,
      content_url: lesson.content_url || "",
      rich_text: lesson.rich_text || "",
      order_index: lesson.order_index,
    });
    setShowLessonModal(true);
  };

  const saveLesson = async () => {
    if (!selectedModule) return;
    setSaving(true);
    try {
      const payload = {
        title: lessonForm.title,
        type: lessonForm.type,
        content_url: lessonForm.type !== "text" ? lessonForm.content_url : undefined,
        rich_text: lessonForm.type === "text" ? lessonForm.rich_text : undefined,
        order_index: lessonForm.order_index,
      };
      if (editingLesson) {
        await api.put(`/lessons/${editingLesson.id}`, payload);
      } else {
        await api.post(`/modules/${selectedModule.id}/lessons`, payload);
      }
      setShowLessonModal(false);
      fetchModules();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const deleteLesson = async (id: string) => {
    try {
      await api.delete(`/lessons/${id}`);
      setConfirmDelete(null);
      fetchModules();
    } catch (e) { console.error(e); }
  };

  const currentLessons = modules.find(m => m.id === selectedModule?.id)?.lessons || [];

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-[#0A0F2C] border border-white/10 rounded-2xl w-full max-w-5xl h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div>
            <h2 className="text-white font-bold text-xl">Manage Content</h2>
            <p className="text-white/50 text-sm mt-1">{courseTitle}</p>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Modules Panel */}
          <div className="w-72 border-r border-white/10 flex flex-col">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-white/70 text-sm font-semibold uppercase tracking-wider">Modules</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {loading ? (
                <div className="text-white/40 text-sm p-3">Loading...</div>
              ) : modules.length === 0 ? (
                <div className="text-white/40 text-sm p-3">No modules yet</div>
              ) : modules.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => setSelectedModule(mod)}
                  className={`p-3 rounded-lg cursor-pointer flex items-center justify-between group ${selectedModule?.id === mod.id ? "bg-[#C9A84C]/20 border border-[#C9A84C]/40" : "hover:bg-white/5 border border-transparent"}`}
                >
                  {editingModule === mod.id ? (
                    <input
                      value={editModuleTitle}
                      onChange={e => setEditModuleTitle(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && updateModule(mod.id)}
                      onBlur={() => updateModule(mod.id)}
                      className="bg-transparent text-white text-sm outline-none flex-1"
                      autoFocus
                      onClick={e => e.stopPropagation()}
                    />
                  ) : (
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <ChevronRight size={14} className="text-[#C9A84C] shrink-0" />
                      <span className="text-white text-sm truncate">{mod.title}</span>
                    </div>
                  )}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 shrink-0" onClick={e => e.stopPropagation()}>
                    <button onClick={() => { setEditingModule(mod.id); setEditModuleTitle(mod.title); }} className="text-white/40 hover:text-white p-1">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => setConfirmDelete({ type: "module", id: mod.id })} className="text-red-400/60 hover:text-red-400 p-1">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-white/10">
              {addingModule ? (
                <div className="flex gap-2">
                  <input
                    value={newModuleTitle}
                    onChange={e => setNewModuleTitle(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addModule()}
                    placeholder="Module title..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-[#C9A84C]/50"
                    autoFocus
                  />
                  <button onClick={addModule} className="bg-[#C9A84C] text-black px-3 py-2 rounded-lg text-sm font-semibold">Add</button>
                  <button onClick={() => setAddingModule(false)} className="text-white/40 px-2">✕</button>
                </div>
              ) : (
                <button onClick={() => setAddingModule(true)} className="w-full flex items-center gap-2 text-[#C9A84C] text-sm hover:bg-[#C9A84C]/10 rounded-lg p-2 transition-colors">
                  <Plus size={16} /> Add Module
                </button>
              )}
            </div>
          </div>

          {/* Lessons Panel */}
          <div className="flex-1 flex flex-col">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-white/70 text-sm font-semibold uppercase tracking-wider">
                {selectedModule ? `Lessons — ${selectedModule.title}` : "Select a module"}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {!selectedModule ? (
                <div className="text-white/30 text-sm p-4">← Select a module to manage its lessons</div>
              ) : currentLessons.length === 0 ? (
                <div className="text-white/30 text-sm p-4">No lessons yet — add one below</div>
              ) : currentLessons.map((lesson) => (
                <div key={lesson.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 group">
                  <div className="flex items-center gap-3">
                    {lessonTypeIcon(lesson.type)}
                    <span className="text-white text-sm">{lesson.title}</span>
                    <span className="text-white/30 text-xs capitalize bg-white/5 px-2 py-0.5 rounded">{lesson.type}</span>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                    <button onClick={() => openEditLesson(lesson)} className="text-white/40 hover:text-white p-1">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setConfirmDelete({ type: "lesson", id: lesson.id })} className="text-red-400/60 hover:text-red-400 p-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {selectedModule && (
              <div className="p-4 border-t border-white/10">
                <button onClick={openAddLesson} className="flex items-center gap-2 text-[#C9A84C] text-sm hover:bg-[#C9A84C]/10 rounded-lg p-2 transition-colors">
                  <Plus size={16} /> Add Lesson
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lesson Modal */}
      {showLessonModal && (
        <div className="fixed inset-0 bg-black/60 z-60 flex items-center justify-center p-4">
          <div className="bg-[#0D1535] border border-white/10 rounded-2xl w-full max-w-lg p-6">
            <h3 className="text-white font-bold text-lg mb-4">{editingLesson ? "Edit Lesson" : "Add Lesson"}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-white/60 text-sm mb-1 block">Title</label>
                <input
                  value={lessonForm.title}
                  onChange={e => setLessonForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50"
                  placeholder="Lesson title"
                />
              </div>
              <div>
                <label className="text-white/60 text-sm mb-2 block">Type</label>
                <div className="flex gap-3">
                  {["video", "pdf", "text"].map(t => (
                    <button
                      key={t}
                      onClick={() => setLessonForm(f => ({ ...f, type: t }))}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize border transition-colors ${lessonForm.type === t ? "bg-[#C9A84C] text-black border-[#C9A84C]" : "bg-white/5 text-white/60 border-white/10 hover:border-white/20"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {lessonForm.type === "video" && (
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Video URL</label>
                  <input
                    value={lessonForm.content_url}
                    onChange={e => setLessonForm(f => ({ ...f, content_url: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50"
                    placeholder="Paste YouTube or video URL"
                  />
                </div>
              )}
              {lessonForm.type === "pdf" && (
                <div>
                  <label className="text-white/60 text-sm mb-1 block">PDF URL</label>
                  <input
                    value={lessonForm.content_url}
                    onChange={e => setLessonForm(f => ({ ...f, content_url: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50"
                    placeholder="Paste Google Drive or PDF link"
                  />
                  <p className="text-white/30 text-xs mt-1">💡 Tip: Use Google Drive → Share → Anyone with link can view</p>
                </div>
              )}
              {lessonForm.type === "text" && (
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Content</label>
                  <textarea
                    value={lessonForm.rich_text}
                    onChange={e => setLessonForm(f => ({ ...f, rich_text: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50 min-h-32 resize-none"
                    placeholder="Write your lesson content here..."
                  />
                </div>
              )}
              <div>
                <label className="text-white/60 text-sm mb-1 block">Order</label>
                <input
                  type="number"
                  value={lessonForm.order_index}
                  onChange={e => setLessonForm(f => ({ ...f, order_index: Number(e.target.value) }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowLessonModal(false)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-white/60 hover:text-white text-sm">Cancel</button>
              <button onClick={saveLesson} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#C9A84C] text-black font-semibold text-sm disabled:opacity-50">
                {saving ? "Saving..." : "Save Lesson"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 z-60 flex items-center justify-center p-4">
          <div className="bg-[#0D1535] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-white font-bold mb-2">Delete {confirmDelete.type}?</h3>
            <p className="text-white/50 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-white/60 text-sm">Cancel</button>
              <button
                onClick={() => confirmDelete.type === "module" ? deleteModule(confirmDelete.id) : deleteLesson(confirmDelete.id)}
                className="flex-1 py-2.5 rounded-lg bg-red-500 text-white font-semibold text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}