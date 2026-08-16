import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, Play } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/courses")({
  component: DashboardCourses,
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

interface Enrollment {
  id: string;
  course_id: string;
  status: string;
  course: Course;
  progress?: {
    completed: number;
    total: number;
    percentage: number;
  };
}

function DashboardCourses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  useEffect(() => {
    const fetchEnrollments = async () => {
      try {
        setLoading(true);
        const res = await api.get("/enrollments/my");
        setEnrollments(res.data?.data?.enrollments || []);
      } catch (e) {
        // fallback: fetch all published courses filtered by academy
        try {
          const res = await api.get(`/courses?academy=${user?.academy || "forex"}`);
          // show as available courses if no enrollments endpoint
          setEnrollments([]);
        } catch {
          setError("Failed to load courses");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchEnrollments();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <h1 className="text-white text-2xl font-bold">My Courses</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-white text-2xl font-bold">My Courses</h1>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
            <BookOpen size={32} className="text-white/30" />
          </div>
          <h2 className="text-white text-xl font-semibold mb-2">No courses yet</h2>
          <p className="text-white/40 text-sm mb-6">You haven't enrolled in any courses yet.</p>
          <button
            onClick={() => navigate({ to: user?.academy === "tech" ? "/tech" : "/forex" })}
            className="px-6 py-3 rounded-xl font-semibold text-sm text-black"
            style={{ backgroundColor: accent }}
          >
            Browse {user?.academy === "tech" ? "Tech" : "Forex"} Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-white text-2xl font-bold">My Courses</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {enrollments.map((enrollment) => {
          const course = enrollment.course;
          if (!course) return null;
          return (
            <div key={enrollment.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors">
              {/* Thumbnail */}
              <div className="h-36 bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center relative">
                {course.thumbnail_url ? (
                  <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen size={32} className="text-white/20" />
                )}
                <div className="absolute top-3 left-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${course.academy === "forex" ? "bg-[#C9A84C]/20 text-[#C9A84C]" : "bg-[#00CFFF]/20 text-[#00CFFF]"}`}>
                    {course.academy === "forex" ? "Forex" : "Tech"}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="text-white font-semibold text-sm mb-1 line-clamp-2">{course.title}</h3>
                {course.description && (
                  <p className="text-white/40 text-xs mb-3 line-clamp-2">{course.description}</p>
                )}

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-white/40 mb-1">
                    <span>Progress</span>
                    <span>{enrollment.progress?.percentage || 0}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all" style={{ width: `${enrollment.progress?.percentage || 0}%`, backgroundColor: accent }} />
                  </div>
                </div>

                <button
                  onClick={() => navigate({ to: `/dashboard/courses/${course.id}` })}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm text-black transition-opacity hover:opacity-90"
                  style={{ backgroundColor: accent }}
                >
                  <Play size={14} /> Continue Learning
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
