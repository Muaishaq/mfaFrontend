import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AcademyNav } from "@/components/AcademyNav";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { BatchCard } from "@/components/BatchCard";

export const Route = createFileRoute("/forex/")({
  head: () => ({
    meta: [
      { title: "Forex Academy — TECH MFA" },
      { name: "description", content: "Elite Forex trading curriculum, mentorship, and live cohorts." },
      { property: "og:title", content: "Forex Academy — TECH MFA" },
      { property: "og:description", content: "Trade with discipline. Profit with precision." },
    ],
  }),
  component: ForexPage,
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
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col gap-4 hover:border-[#C9A84C]/40 transition-colors">
      <div
        className="h-32 w-full rounded-xl flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.05))",
          border: "1px solid rgba(201,168,76,0.2)",
        }}
      >
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover rounded-xl" />
        ) : (
          <span className="text-3xl">📈</span>
        )}
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              color: "#C9A84C",
              background: "rgba(201,168,76,0.1)",
              border: "1px solid rgba(201,168,76,0.2)",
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
          <p className="text-[#C9A84C] font-bold text-lg mt-2">
            ₦{Number(course.price).toLocaleString()}
          </p>
        )}
      </div>

      <div className="mt-auto">
        {!isLoggedIn && (
          <Link
            to="/forex/register"
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#C9A84C", color: "#0A0F2C" }}
          >
            Get Started
          </Link>
        )}
        {isLoggedIn && isEnrolled && (
          <Link
            to={`/dashboard/courses/${course.id}`}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#C9A84C", color: "#0A0F2C" }}
          >
            Continue Learning
          </Link>
        )}
        {isLoggedIn && !isEnrolled && (course.type === "free" || course.type === "promo") && (
          <button
            onClick={handleEnrollFree}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: "#C9A84C", color: "#0A0F2C" }}
          >
            Enroll Free
          </button>
        )}
        {isLoggedIn && !isEnrolled && course.type === "paid" && (
          <Link
            to={`/checkout/${course.id}`}
            className="w-full flex items-center justify-center py-2.5 rounded-xl font-semibold text-sm border-2 transition-all hover:bg-[#C9A84C] hover:text-[#0A0F2C]"
            style={{ borderColor: "#C9A84C", color: "#C9A84C" }}
          >
            Buy Now
          </Link>
        )}
      </div>
    </div>
  );
}

function ForexPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const credentials = [
    "Strategy Focus: SMC + CRT",
    "Markets: Forex Majors (EUR/USD, GBP/USD, USD/CAD…)",
    "Teaching Style: Step-by-step, beginner-friendly",
    "Shariah-Conscious Trading Approach",
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const coursesRes = await api.get("/courses?academy=forex");
        setCourses(coursesRes.data?.data?.courses || []);

        const batchesRes = await api.get("/batches?academy=forex");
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
      <AcademyNav variant="forex" />
      <div className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back to home
        </Link>

        {/* Hero */}
        <div className="mt-8 mb-16">
          <span
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "#C9A84C" }}
          >
            Forex Academy
          </span>
          <h1 className="mt-3 text-4xl font-bold sm:text-6xl text-white">
            Trade with discipline.
            <br />
            <span style={{ color: "#C9A84C" }}>Profit with precision.</span>
          </h1>
          <p className="mt-4 text-lg text-white/60 max-w-xl">
            Learn Smart Money Concepts and Candle Range Theory from someone who's been in the
            trenches — and come out profitable.
          </p>
          <div className="mt-8 flex gap-3">
            <Link
              to="/forex/register"
              className="px-6 py-3 rounded-xl font-semibold text-sm"
              style={{ backgroundColor: "#C9A84C", color: "#0A0F2C" }}
            >
              Join the Academy
            </Link>
            <Link
              to="/forex/login"
              className="px-6 py-3 rounded-xl font-semibold text-sm border border-white/20 text-white hover:bg-white/5"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Courses Section */}
        <section className="mb-20">
          <div className="mb-8">
            <span
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#C9A84C" }}
            >
              Curriculum
            </span>
            <h2 className="mt-2 text-3xl font-semibold text-white">Forex Courses</h2>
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
        <section className="mb-20">
          <div className="mb-8">
            <span
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#C9A84C" }}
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

        {/* Meet Your Mentor */}
        <section>
          <span
            className="text-xs font-semibold uppercase tracking-[0.2em]"
            style={{ color: "#C9A84C" }}
          >
            Meet Your Mentor
          </span>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl text-white">
            The road here wasn't a straight line.
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-[240px_1fr] md:items-start">
            <div className="mx-auto md:mx-0">
              <div
                className="relative h-56 w-56 overflow-hidden rounded-full"
                style={{
                  border: "2px solid rgba(201,168,76,0.6)",
                  boxShadow:
                    "0 0 0 6px rgba(201,168,76,0.08), 0 0 40px rgba(201,168,76,0.35), 0 0 80px rgba(201,168,76,0.15)",
                }}
              >
                <img
                  src="/forex-mentor.png"
                  alt="Forex Academy mentor portrait"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              <p>
                I didn't start as an expert. I started as the only newbie in a room full of
                professionals, trying to decode a market that felt like a foreign language. I lost
                money before I made any — and that's part of the journey nobody warns you about.
                But I stayed consistent, stayed patient, and kept refining my approach.
              </p>
              <p>
                Today, my edge comes from merging{" "}
                <span className="text-foreground">Smart Money Concepts (SMC)</span> with{" "}
                <span className="text-foreground">Candle Range Theory (CRT)</span> — reading
                institutional order flow alongside precise range-based liquidity raids to time
                entries with far more clarity than either method alone. I call this my personal
                trading framework, built from years of screen time, losses, and pattern recognition.
              </p>
              <p>
                I'm not opening this academy because I had a grand business plan. I'm opening it
                because people kept finding me — asking questions, asking for guidance, asking me to
                teach what I had figured out. This academy exists for them: the people who already
                trust my judgment and just needed a structured place to learn it properly.
              </p>
            </div>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2">
            {credentials.map((c) => (
              <li
                key={c}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium"
                style={{
                  borderColor: "rgba(201,168,76,0.35)",
                  color: "#C9A84C",
                  background: "rgba(201,168,76,0.06)",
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
