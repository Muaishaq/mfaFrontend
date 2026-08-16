import { useState, useEffect } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import {
  ChevronDown, ChevronRight, CheckCircle, Circle,
  Video, FileText, Type, ArrowLeft, ArrowRight, Lock
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  type: "video" | "pdf" | "text";
  content_url?: string;
  rich_text?: string;
  order_index: number;
  completed?: boolean;
}

interface Module {
  id: string;
  title: string;
  order_index: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  academy: string;
  type: string;
  modules: Module[];
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function LessonContent({ lesson, accent }: { lesson: Lesson; accent: string }) {
  if (lesson.type === "video" && lesson.content_url) {
    const youtubeId = extractYouTubeId(lesson.content_url);
    if (youtubeId) {
      return (
        <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}`}
            className="w-full h-full"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>
      );
    }
    return (
      <div className="w-full aspect-video rounded-xl overflow-hidden bg-black">
        <video controls src={lesson.content_url} className="w-full h-full" />
      </div>
    );
  }

  if (lesson.type === "pdf" && lesson.content_url) {
    return (
      <div className="space-y-3">
        <div className="w-full h-[600px] rounded-xl overflow-hidden border border-white/10">
          <iframe src={lesson.content_url} className="w-full h-full" title={lesson.title} />
        </div>
        <a
          href={lesson.content_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors"
          style={{ borderColor: accent, color: accent }}
        >
          <FileText size={14} /> Open in new tab
        </a>
      </div>
    );
  }

  if (lesson.type === "text" && lesson.rich_text) {
    return (
      <div className="prose prose-invert max-w-none bg-white/5 rounded-xl p-6 border border-white/10 text-white/80 leading-relaxed whitespace-pre-wrap">
        {lesson.rich_text}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-64 bg-white/5 rounded-xl border border-white/10 text-white/30">
      No content available for this lesson
    </div>
  );
}

export default function CoursePlayer() {
  const { courseId } = useParams({ strict: false }) as { courseId: string };
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [marking, setMarking] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(true);

  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  const fetchCourse = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/courses/${courseId}`);
      const data = res.data?.data?.course;
      setCourse(data);

      // Auto-expand first module and select first lesson
      if (data?.modules?.length > 0) {
        const firstModule = data.modules[0];
        setExpandedModules(new Set([firstModule.id]));
        if (firstModule.lessons?.length > 0) {
          setActiveLesson(firstModule.lessons[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCourse(); }, [courseId]);

  const allLessons = course?.modules?.flatMap(m => m.lessons) || [];
  const currentIndex = allLessons.findIndex(l => l.id === activeLesson?.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;
  const progress = allLessons.length > 0 ? Math.round((completedLessons.size / allLessons.length) * 100) : 0;

  const markComplete = async () => {
    if (!activeLesson || marking) return;
    setMarking(true);
    try {
      await api.patch(`/lessons/${activeLesson.id}/complete`);
      setCompletedLessons(prev => new Set([...prev, activeLesson.id]));
      // Auto-advance after 1.5s
      if (nextLesson) {
        setTimeout(() => {
          setActiveLesson(nextLesson);
          // Auto-expand module containing next lesson
          const moduleOfNext = course?.modules?.find(m => m.lessons.some(l => l.id === nextLesson.id));
          if (moduleOfNext) {
            setExpandedModules(prev => new Set([...prev, moduleOfNext.id]));
          }
        }, 1500);
      }
    } catch (e) { console.error(e); }
    setMarking(false);
  };

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => {
      const next = new Set(prev);
      if (next.has(moduleId)) next.delete(moduleId);
      else next.add(moduleId);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center text-white/50">
        Course not found
      </div>
    );
  }

  if (!isEnrolled && course.type === "paid") {
    return (
      <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
            <Lock size={32} className="text-white/30" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-3">Course Locked</h2>
          <p className="text-white/50 mb-6">You need to enroll in this course to access the content.</p>
          <button
            onClick={() => navigate({ to: `/checkout/${courseId}` })}
            className="px-6 py-3 rounded-xl font-semibold text-black"
            style={{ backgroundColor: accent }}
          >
            Enroll to Access
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F2C] flex flex-col">
      {/* Top bar */}
      <div className="h-14 border-b border-white/10 flex items-center px-4 gap-4 shrink-0">
        <button onClick={() => navigate({ to: "/dashboard/courses" })} className="text-white/50 hover:text-white flex items-center gap-2 text-sm">
          <ArrowLeft size={16} /> Back to Courses
        </button>
        <div className="flex-1">
          <h1 className="text-white font-semibold text-sm truncate">{course.title}</h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-white/50">
          <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: accent }} />
          </div>
          <span>{progress}%</span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-72 border-r border-white/10 flex flex-col overflow-hidden shrink-0">
          <div className="flex-1 overflow-y-auto py-3">
            {course.modules?.map((mod) => (
              <div key={mod.id}>
                <button
                  onClick={() => toggleModule(mod.id)}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/5 text-left"
                >
                  <span className="text-white/80 text-sm font-medium">{mod.title}</span>
                  {expandedModules.has(mod.id) ? <ChevronDown size={14} className="text-white/40" /> : <ChevronRight size={14} className="text-white/40" />}
                </button>
                {expandedModules.has(mod.id) && (
                  <div className="pb-2">
                    {mod.lessons?.map((lesson) => (
                      <button
                        key={lesson.id}
                        onClick={() => setActiveLesson(lesson)}
                        className={`w-full flex items-center gap-3 px-4 py-2 text-left transition-colors ${activeLesson?.id === lesson.id ? "bg-white/10" : "hover:bg-white/5"}`}
                      >
                        <div className="shrink-0">
                          {completedLessons.has(lesson.id)
                            ? <CheckCircle size={16} style={{ color: accent }} />
                            : <Circle size={16} className="text-white/20" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs truncate ${activeLesson?.id === lesson.id ? "text-white" : "text-white/60"}`}>{lesson.title}</p>
                        </div>
                        <div className="shrink-0 text-white/30">
                          {lesson.type === "video" && <Video size={11} />}
                          {lesson.type === "pdf" && <FileText size={11} />}
                          {lesson.type === "text" && <Type size={11} />}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeLesson ? (
            <div className="max-w-3xl mx-auto space-y-6">
              <LessonContent lesson={activeLesson} accent={accent} />
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-white text-xl font-bold">{activeLesson.title}</h2>
                  <p className="text-white/40 text-sm capitalize mt-1">{activeLesson.type} lesson</p>
                </div>
                <button
                  onClick={markComplete}
                  disabled={marking || completedLessons.has(activeLesson.id)}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${completedLessons.has(activeLesson.id) ? "bg-green-500/20 text-green-400 border border-green-500/30" : "text-black"}`}
                  style={!completedLessons.has(activeLesson.id) ? { backgroundColor: accent } : {}}
                >
                  {completedLessons.has(activeLesson.id) ? "✅ Completed" : marking ? "Marking..." : "Mark as Complete"}
                </button>
              </div>
              <div className="flex gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => prevLesson && setActiveLesson(prevLesson)}
                  disabled={!prevLesson}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-colors"
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                <button
                  onClick={() => nextLesson && setActiveLesson(nextLesson)}
                  disabled={!nextLesson}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-white/50 hover:text-white hover:border-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-sm transition-colors ml-auto"
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-white/30">
              Select a lesson to start learning
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
