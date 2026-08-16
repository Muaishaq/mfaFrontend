import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AcademyNav } from "@/components/AcademyNav";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { BatchCard } from "@/components/BatchCard";

export const Route = createFileRoute("/tech/")({
  head: () => ({
    meta: [
      { title: "Tech Academy — TECH MFA" },
      { name: "description", content: "Modern software engineering, AI, and product craft." },
      { property: "og:title", content: "Tech Academy — TECH MFA" },
      { property: "og:description", content: "Build the products defining the next decade." },
    ],
  }),
  component: TechPage,
});

interface Course {
  id: string;
  title: string;
  description?: string;
  type: string;
  price: number;
  thumbnail_url?: string;
}

interface Enrollment {
  course_id: string;
  status: string;
  batch_id?: string;
}

interface Batch {
  id: string;
  name: string;
  academy: "forex" | "tech";
  max_students: number;
  status: "open" | "closed" | "completed";
  open_date?: string;
  close_date?: string;
  _count?: {
    enrollments: number;
  };
}

function CourseCard({
  course,
  isLoggedIn,
  isEnrolled,
}: {
  course: Course;
  isLoggedIn: boolean;
  isEnrolled: boolean;
}) {
  const navigate = useNavigate();

  const handleEnrollFree = async () => {
    try {
      await api.post(`/enrollments/free`, { course_id: course.id });
      navigate({ to: `/dashboard/courses/${course.id}` });
    } catch (error) {
      console.error('Enrollment failed:', error);
      navigate({ to: `/dashboard/courses/${course.id}` });
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col gap-4 hover:border-[#00CFFF]/40 transition-colors">
      <div
        className="h-32 w-full rounded-xl flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, rgba(0,207,255,0.15), rgba(0,207,255,0.05))",
          border: "1px solid rgba(0,207,255,0.2)",
        }}
      >
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover rounded-xl" />
        ) : (
          <span className="text-3xl">💻</span>
        )}
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              color: "#00CFFF",
              background: "rgba(0,207,255,0.1)",
              border: "1px solid rgba(0,207,255,0.2)",
            }}
          >
            {course.type === "free" || course.type === "promo" ? "Free" : "Paid"}
          </span>
        </div>
        <h3 className="text-white font-semibold text-base mb-1">{course.title}</h3>
        {course.description && (
          <p className="text-white/50 text-sm line-clamp-2">{course.description}</p>
        )}
        {course.type === "paid" && !isEnrolled && (
          <p className="text-[#00CFFF] font-bold text-lg mt-2">
            ₦{Number(course.price).toLocaleString()}
          </p>
        )}
      </div>

      <div className="mt-auto">
        {!isLoggedIn && (
          <Link
            to="/tech/register"
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#00CFFF", color: "#0A0F2C" }}
          >
            Get Started
          </Link>
        )}
        {isLoggedIn && isEnrolled && (
          <Link
            to={`/dashboard/courses/${course.id}`}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#00CFFF", color: "#0A0F2C" }}
          >
            Continue Learning
          </Link>
        )}
        {isLoggedIn && !isEnrolled && (course.type === "free" || course.type === "promo") && (
          <button
            onClick={handleEnrollFree}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#00CFFF", color: "#0A0F2C" }}
          >
            Enroll Free
          </button>
        )}
        {isLoggedIn && !isEnrolled && course.type === "paid" && (
          <Link
            to={`/checkout/${course.id}`}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm border-2 transition-all hover:bg-[#00CFFF] hover:text-[#0A0F2C]"
            style={{ borderColor: "#00CFFF", color: "#00CFFF" }}
          >
            Buy Now
          </Link>
        )}
      </div>
    </div>
  );
}

function TechPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const credentials = [
    "Computer Science Graduate, Federal University Dutsin-Ma",
    "Huawei ICT Academy National Finalist",
    "Former Student President, Faculty of Computing",
    "Founder · AI/ML Engineer · Software Engineer",
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await api.get("/courses?academy=tech");
        setCourses(coursesRes.data?.data?.courses || []);

        const batchesRes = await api.get("/batches?academy=tech");
        setBatches(batchesRes.data?.data?.batches || []);

        if (user) {
          try {
            const enrollRes = await api.get("/enrollments/my");
            setEnrollments(enrollRes.data?.data?.enrollments || []);
          } catch {
            setEnrollments([]);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const enrolledCourseIds = new Set(enrollments.map((e) => e.course_id));
  const enrolledBatchIds = new Set(enrollments.filter((e) => e.batch_id).map((e) => e.batch_id));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AcademyNav variant="tech" />
      <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back</Link>
        <span
          className="mt-8 block text-xs font-semibold uppercase tracking-[0.2em]"
          style={{ color: "#00CFFF" }}
        >
          Tech Academy
        </span>
        <h1 className="mt-2 text-5xl font-semibold text-white">Build the products defining the next decade.</h1>
        <p className="mt-6 max-w-2xl text-lg text-white/60">
          Full-stack engineering, AI integration, and product thinking with project-based learning and
          real mentor reviews.
        </p>
        <Link
          to="/tech/register"
          className="mt-10 inline-block rounded-md px-5 py-3 text-sm font-semibold transition-transform hover:scale-[1.02]"
          style={{ background: "#00CFFF", color: "#0A0F2C" }}
        >
          Join the next cohort
        </Link>

        {/* Courses Section */}
        <section className="mt-24 mb-20">
          <div className="mb-8">
            <span
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#00CFFF" }}
            >
              Curriculum
            </span>
            <h2 className="mt-2 text-3xl font-semibold text-white">Tech Courses</h2>
            <p className="mt-2 text-white/50">
              Start free, go deeper at your own pace.
            </p>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-64 bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-16 text-white/30 border border-dashed border-white/10 rounded-2xl">
              Courses coming soon — register to be notified
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  isLoggedIn={!!user}
                  isEnrolled={enrolledCourseIds.has(course.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Open Mentorship Batches */}
        <section className="mt-24 mb-20">
          <div className="mb-8">
            <span
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#00CFFF" }}
            >
              Mentorship Batches
            </span>
            <h2 className="mt-2 text-3xl font-semibold text-white">Open Mentorship Batches</h2>
            <p className="mt-2 text-white/50">
              Apply for exclusive mentorship cohorts with limited spots.
            </p>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : batches.length === 0 ? (
            <div className="text-center py-16 text-white/30 border border-dashed border-white/10 rounded-2xl">
              No open batches at the moment — check back soon
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard
                  key={batch.id}
                  batch={batch}
                  isLoggedIn={!!user}
                  hasApplied={enrolledBatchIds.has(batch.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-24">
          <span
            className="block text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "#00CFFF" }}
          >
            Meet Your Mentor
          </span>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl text-white">Mentorship kept finding me.</h2>

          <div className="mt-10 grid gap-10 md:grid-cols-[240px_1fr] md:items-start">
            <div className="mx-auto md:mx-0">
              <div
                className="relative h-56 w-56 overflow-hidden rounded-2xl"
                style={{
                  border: "2px solid rgba(0,207,255,0.6)",
                  boxShadow:
                    "0 0 0 6px rgba(0,207,255,0.08), 0 0 40px rgba(0,207,255,0.4), 0 0 80px rgba(0,207,255,0.18)",
                }}
              >
                <img
                  src="/tech-mentor.jpg"
                  alt="Tech Academy mentor portrait"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-5 text-base leading-relaxed text-white/60 sm:text-lg">
            <p>
              Before any of this, I was a Computer Science student figuring things out the hard way —
              through late nights, broken builds, and a lot of trial and error. Somewhere along the way,
              people started coming to me for help: classmates, juniors, people in my community who
              wanted to break into tech but didn't know where to start.
            </p>
            <p>
              That's the real reason this academy exists. Not because I set out to build a coding
              school, but because mentorship kept finding me, and I wanted to give it a proper home —
              a structured, honest space to learn software engineering and AI/ML from someone who's
              still building, still learning, and still in the trenches with you.
            </p>
            </div>
          </div>

          <ul className="mt-10 flex flex-wrap gap-2">
            {credentials.map((c) => (
              <li
                key={c}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: "rgba(0,207,255,0.35)",
                  color: "#00CFFF",
                  background: "rgba(0,207,255,0.06)",
                }}
              >
                {c}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}