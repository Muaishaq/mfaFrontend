import { useState, useEffect } from "react";
import { useNavigate, useParams } from "@tanstack/react-router";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Play, BookOpen } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/courses/$courseId")({
  component: CoursePlayer,
});

interface Course {
  id: string;
  title: string;
  description?: string;
  academy: string;
  type: string;
  price: number;
  thumbnail_url?: string;
  is_published: boolean;
  prerequisites?: string;
  duration?: string;
  schedule?: string;
  level?: string;
  certificate?: boolean;
}

interface Lesson {
  id: string;
  title: string;
  content?: string;
  video_url?: string;
  order: number;
}

function CoursePlayer() {
  const { courseId } = useParams({ from: "/dashboard/courses/$courseId" });
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);

  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true);
        const courseRes = await api.get(`/courses/${courseId}`);
        setCourse(courseRes.data?.data?.course || null);
        
        // For now, we'll create placeholder lessons
        // In a real implementation, this would come from the API
        setLessons([
          { id: "1", title: "Introduction", content: "Welcome to the course!", order: 1 },
          { id: "2", title: "Getting Started", content: "Let's begin your journey.", order: 2 },
          { id: "3", title: "Core Concepts", content: "Understanding the fundamentals.", order: 3 },
        ]);
        setCurrentLesson({ id: "1", title: "Introduction", content: "Welcome to the course!", order: 1 });
      } catch (e) {
        setError("Failed to load course");
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCourseData();
  }, [courseId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-white/5 rounded w-1/3 animate-pulse" />
        <div className="h-64 bg-white/5 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <BookOpen size={48} className="text-white/20 mb-4" />
        <h2 className="text-white text-xl font-semibold mb-2">Course not found</h2>
        <p className="text-white/40 text-sm mb-6">The course you're looking for doesn't exist or you don't have access.</p>
        <button
          onClick={() => navigate({ to: "/dashboard/courses" })}
          className="px-6 py-3 rounded-xl font-semibold text-sm text-black"
          style={{ backgroundColor: accent }}
        >
          Back to My Courses
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate({ to: "/dashboard/courses" })}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors"
        >
          <ArrowLeft size={20} className="text-white/60" />
        </button>
        <div className="flex-1">
          <h1 className="text-white text-2xl font-bold">{course.title}</h1>
          <p className="text-white/40 text-sm">{course.academy === "forex" ? "Forex Academy" : "Tech Academy"}</p>
        </div>
        {course.certificate && (
          <div className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold">
            Certificate Available
          </div>
        )}
      </div>

      {/* Course Details */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {course.level && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Level</p>
            <p className="text-white text-sm font-medium capitalize">{course.level}</p>
          </div>
        )}
        {course.duration && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Duration</p>
            <p className="text-white text-sm font-medium">{course.duration}</p>
          </div>
        )}
        {course.schedule && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-3">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Schedule</p>
            <p className="text-white text-sm font-medium">{course.schedule}</p>
          </div>
        )}
        {course.prerequisites && (
          <div className="bg-white/5 border border-white/10 rounded-lg p-3 col-span-2 md:col-span-4">
            <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Prerequisites</p>
            <p className="text-white text-sm font-medium">{course.prerequisites}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video/Content Area */}
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="aspect-video bg-black/50 flex items-center justify-center">
              {currentLesson?.video_url ? (
                <video
                  src={currentLesson.video_url}
                  controls
                  className="w-full h-full"
                />
              ) : (
                <div className="text-center">
                  <Play size={48} className="text-white/20 mx-auto mb-2" />
                  <p className="text-white/40 text-sm">Video content coming soon</p>
                </div>
              )}
            </div>
            <div className="p-6">
              <h2 className="text-white text-xl font-semibold mb-2">{currentLesson?.title}</h2>
              {currentLesson?.content && (
                <p className="text-white/60">{currentLesson.content}</p>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Lessons */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Lessons</h3>
          <div className="space-y-2">
            {lessons.map((lesson) => (
              <button
                key={lesson.id}
                onClick={() => setCurrentLesson(lesson)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  currentLesson?.id === lesson.id
                    ? "bg-white/10 border border-white/20"
                    : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{
                      backgroundColor: currentLesson?.id === lesson.id ? accent : "rgba(255,255,255,0.1)",
                      color: currentLesson?.id === lesson.id ? "#0A0F2C" : "white",
                    }}
                  >
                    {lesson.order}
                  </div>
                  <span className="text-white text-sm">{lesson.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
