import { useState, useEffect } from "react";
import api from "@/services/api";
import { Plus, Pencil, Trash2, Eye, EyeOff, Tag, BookOpen } from "lucide-react";
import CourseContentManager from "./CourseContentManager";

interface Course {
  id: string;
  title: string;
  description?: string;
  academy: string;
  type: string;
  price: number;
  thumbnail_url?: string;
  is_published: boolean;
  promo_expires?: string;
  prerequisites?: string;
  duration?: string;
  schedule?: string;
  level?: string;
  certificate?: boolean;
}

const AcademyBadge = ({ academy }: { academy: string }) => (
  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${academy === "forex" ? "bg-[#C9A84C]/20 text-[#C9A84C]" : "bg-[#00CFFF]/20 text-[#00CFFF]"}`}>
    {academy === "forex" ? "Forex" : "Tech"}
  </span>
);

const TypeBadge = ({ type }: { type: string }) => {
  const colors: Record<string, string> = {
    free: "bg-green-500/20 text-green-400",
    promo: "bg-yellow-500/20 text-yellow-400",
    paid: "bg-purple-500/20 text-purple-400",
  };
  return <span className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${colors[type] || ""}`}>{type}</span>;
};

export default function CoursesAdmin() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [managingCourse, setManagingCourse] = useState<Course | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", academy: "forex", type: "free", price: 0, thumbnail_url: "",
    prerequisites: "", duration: "", schedule: "", level: "beginner", certificate: false,
  });

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get("/courses?all=true");
      setCourses(res.data?.data?.courses || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const openAdd = () => {
    setEditingCourse(null);
    setForm({ title: "", description: "", academy: "forex", type: "free", price: 0, thumbnail_url: "", prerequisites: "", duration: "", schedule: "", level: "beginner", certificate: false });
    setShowModal(true);
  };

  const openEdit = (course: Course) => {
    setEditingCourse(course);
    setForm({ title: course.title, description: course.description || "", academy: course.academy, type: course.type, price: course.price, thumbnail_url: course.thumbnail_url || "", prerequisites: course.prerequisites || "", duration: course.duration || "", schedule: course.schedule || "", level: course.level || "beginner", certificate: course.certificate || false });
    setShowModal(true);
  };

  const saveCourse = async () => {
    setSaving(true);
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse.id}`, form);
      } else {
        await api.post("/courses", form);
      }
      setShowModal(false);
      fetchCourses();
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const deleteCourse = async (id: string) => {
    try {
      await api.delete(`/courses/${id}`);
      setConfirmDelete(null);
      fetchCourses();
    } catch (e) { console.error(e); }
  };

  const togglePublished = async (course: Course) => {
    try {
      await api.put(`/courses/${course.id}`, { is_published: !course.is_published });
      fetchCourses();
    } catch (e) { console.error(e); }
  };

  const togglePromo = async (course: Course) => {
    try {
      await api.patch(`/courses/${course.id}/promo-toggle`, { is_promo: course.type !== "promo" });
      fetchCourses();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-white text-2xl font-bold">Courses</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-[#C9A84C] text-black px-4 py-2 rounded-lg font-semibold text-sm hover:bg-[#C9A84C]/90">
          <Plus size={16} /> Add Course
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />)}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16 text-white/30">No courses yet — add your first one</div>
      ) : (
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Course</th>
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Academy</th>
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Type</th>
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Price</th>
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Published</th>
                <th className="text-left text-white/50 text-xs font-semibold uppercase tracking-wider px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-white/5">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#C9A84C]/20 rounded-lg flex items-center justify-center">
                        <BookOpen size={14} className="text-[#C9A84C]" />
                      </div>
                      <span className="text-white text-sm font-medium">{course.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><AcademyBadge academy={course.academy} /></td>
                  <td className="px-4 py-3"><TypeBadge type={course.type} /></td>
                  <td className="px-4 py-3 text-white/70 text-sm">
                    {course.type === "free" ? "Free" : `₦${Number(course.price).toLocaleString()}`}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold ${course.is_published ? "text-green-400" : "text-red-400"}`}>
                      {course.is_published ? "✓ Published" : "✗ Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setManagingCourse(course)} title="Manage Content" className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-lg text-xs font-medium">
                        Content
                      </button>
                      <button onClick={() => togglePublished(course)} title={course.is_published ? "Unpublish" : "Publish"} className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg">
                        {course.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => togglePromo(course)} title="Toggle Promo" className="p-1.5 text-yellow-400/60 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg">
                        <Tag size={14} />
                      </button>
                      <button onClick={() => openEdit(course)} className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => setConfirmDelete(course.id)} className="p-1.5 text-red-400/60 hover:text-red-400 hover:bg-red-400/10 rounded-lg">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0D1535] border border-white/10 rounded-2xl w-full max-w-lg p-6">
            <h3 className="text-white font-bold text-lg mb-4">{editingCourse ? "Edit Course" : "Add New Course"}</h3>
            <div className="space-y-4">
              <div>
                <label className="text-white/60 text-sm mb-1 block">Title</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="Course title" />
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1 block">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50 min-h-20 resize-none" placeholder="Course description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Academy</label>
                  <select value={form.academy} onChange={e => setForm(f => ({ ...f, academy: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50">
                    <option value="forex">Forex</option>
                    <option value="tech">Tech</option>
                  </select>
                </div>
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50">
                    <option value="free">Free</option>
                    <option value="promo">Promo</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
              </div>
              {form.type !== "free" && (
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Price (₦)</label>
                  <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="0" />
                </div>
              )}
              <div>
                <label className="text-white/60 text-sm mb-1 block">Thumbnail URL</label>
                <input value={form.thumbnail_url} onChange={e => setForm(f => ({ ...f, thumbnail_url: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="Paste image URL" />
              </div>
              <div>
                <label className="text-white/60 text-sm mb-1 block">Prerequisites</label>
                <input value={form.prerequisites} onChange={e => setForm(f => ({ ...f, prerequisites: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="e.g. Basic trading knowledge required" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Duration</label>
                  <input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="e.g. 8 weeks" />
                </div>
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Schedule</label>
                  <input value={form.schedule} onChange={e => setForm(f => ({ ...f, schedule: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50" placeholder="e.g. Weekends, 2pm-4pm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white/60 text-sm mb-1 block">Level</label>
                  <select value={form.level} onChange={e => setForm(f => ({ ...f, level: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white outline-none focus:border-[#C9A84C]/50">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div className="flex items-center gap-3 pt-6">
                  <input type="checkbox" id="certificate" checked={form.certificate} onChange={e => setForm(f => ({ ...f, certificate: e.target.checked }))}
                    className="w-4 h-4 rounded border-white/10 bg-white/5 text-[#C9A84C] focus:ring-[#C9A84C]/50" />
                  <label htmlFor="certificate" className="text-white/60 text-sm">Certificate on completion</label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-white/60 hover:text-white text-sm">Cancel</button>
              <button onClick={saveCourse} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#C9A84C] text-black font-semibold text-sm disabled:opacity-50">
                {saving ? "Saving..." : editingCourse ? "Update Course" : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0D1535] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-white font-bold mb-2">Delete course?</h3>
            <p className="text-white/50 text-sm mb-6">This will also delete all modules and lessons. This cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-white/60 text-sm">Cancel</button>
              <button onClick={() => deleteCourse(confirmDelete)} className="flex-1 py-2.5 rounded-lg bg-red-500 text-white font-semibold text-sm">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Course Content Manager */}
      {managingCourse && (
        <CourseContentManager
          courseId={managingCourse.id}
          courseTitle={managingCourse.title}
          onClose={() => setManagingCourse(null)}
        />
      )}
    </div>
  );
}
