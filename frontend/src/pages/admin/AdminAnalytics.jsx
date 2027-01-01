
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Code2,
  Trophy,
  FileCode2,
  TrendingUp,
  Activity,
  Download,
  Clock3,
  CheckCircle2,
  XCircle,
  Target,
  Zap,
  RefreshCw,
  AlertCircle,
  BarChart3,
  Database,
  CalendarDays,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";

const formatNumber = (value) => {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number.toLocaleString("en-IN") : "0";
};

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatMonth = (value) => {
  if (!value) return "—";

  const date = new Date(`${value}-02T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "2-digit",
  });
};

const formatLabel = (value) =>
  String(value || "Unknown").replaceAll("_", " ");

const difficultyColor = (difficulty) => {
  const value = String(difficulty).toLowerCase();

  if (value === "easy") return "#B8F36B";
  if (value === "medium") return "#60A5FA";
  if (value === "hard") return "#F59E0B";

  return "#A1A1AA";
};

const verdictColor = (verdict) => {
  const value = String(verdict).toLowerCase();

  if (value === "accepted") return "#B8F36B";
  if (value === "wrong_answer") return "#F87171";
  if (value.includes("time_limit")) return "#FBBF24";
  if (value.includes("memory_limit")) return "#FB923C";
  if (value.includes("compile")) return "#C084FC";
  if (value.includes("runtime")) return "#F87171";

  return "#60A5FA";
};

function StatCard({ item, index, loading }) {
  const Icon = item.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#B8F36B]/25"
    >
      <div className="flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-[#B8F36B]">
          <Icon size={21} />
        </div>

        <div className="rounded-lg bg-white/[0.04] p-2 text-gray-500">
          <TrendingUp size={15} />
        </div>
      </div>

      <p className="mt-5 text-sm text-gray-400">{item.label}</p>

      <h3 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
        {loading ? "—" : formatNumber(item.value)}
      </h3>

      <p className="mt-2 text-xs text-gray-500">{item.description}</p>
    </motion.div>
  );
}

function ProgressBar({ label, count, total, color, loading }) {
  const percentage = total > 0 ? (Number(count || 0) / total) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <div className="flex min-w-0 items-center gap-2 text-gray-300">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="truncate capitalize">{label}</span>
        </div>

        <span className="shrink-0 font-semibold text-white">
          {loading ? "—" : formatNumber(count)}
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${loading ? 0 : Math.min(100, percentage)}%`,
            backgroundColor: color,
          }}
        />
      </div>

      <p className="mt-1 text-right text-[11px] text-gray-600">
        {loading ? "—" : `${percentage.toFixed(1)}%`}
      </p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-32 items-center justify-center text-center text-sm text-gray-500">
      {message}
    </div>
  );
}

export default function AdminAnalytics() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await api.get("/analytics/admin/dashboard");

      const data =
        response.data?.data ??
        response.data?.analytics ??
        response.data;

      setDashboard(data);
    } catch (err) {
      console.error("Failed to load admin analytics:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load platform analytics. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const summary = dashboard?.summary ?? {};

  const studentGrowth = dashboard?.student_growth ?? [];
  const submissionActivity = dashboard?.submission_activity ?? [];
  const verdicts = dashboard?.submission_verdicts ?? [];
  const difficulties = dashboard?.problem_difficulty ?? [];
  const contestParticipation = dashboard?.contest_participation ?? [];
  const dailyActivity = dashboard?.daily_activity ?? [];

  const lastSevenDays = useMemo(
    () => dailyActivity.slice(-7),
    [dailyActivity]
  );

  const maxDailySubmissions = Math.max(
    1,
    ...lastSevenDays.map((item) => Number(item.submissions ?? 0))
  );

  const maxDailyStudents = Math.max(
    1,
    ...lastSevenDays.map((item) => Number(item.students ?? 0))
  );

  const totalVerdicts = verdicts.reduce(
    (total, item) => total + Number(item.count ?? 0),
    0
  );

  const totalDifficulty = difficulties.reduce(
    (total, item) => total + Number(item.count ?? 0),
    0
  );

  const acceptedRate = summary.total_submissions
    ? (Number(summary.accepted_submissions ?? 0) /
        Number(summary.total_submissions)) *
      100
    : 0;

  const totalStudents = Number(summary.total_students ?? 0);
  const activeUsers = Number(summary.active_users ?? 0);

  const activeRate = summary.total_users
    ? (activeUsers / Number(summary.total_users)) * 100
    : 0;

  const publishedRate = summary.total_problems
    ? (Number(summary.published_problems ?? 0) /
        Number(summary.total_problems)) *
      100
    : 0;

  const newStudents = studentGrowth.reduce(
    (total, item) => total + Number(item.new_students ?? 0),
    0
  );

  const stats = [
    {
      label: "Total Students",
      value: summary.total_students,
      description: "Registered student accounts",
      icon: Users,
    },
    {
      label: "Published Problems",
      value: summary.published_problems,
      description: "Available coding challenges",
      icon: Code2,
    },
    {
      label: "Total Submissions",
      value: summary.total_submissions,
      description: "All recorded submissions",
      icon: FileCode2,
    },
    {
      label: "Total Contests",
      value: summary.total_contests,
      description: "Created platform contests",
      icon: Trophy,
    },
  ];

  const overview = [
    {
      name: "Accepted submissions",
      value: acceptedRate,
      color: "#B8F36B",
    },
    {
      name: "Active users",
      value: activeRate,
      color: "#60A5FA",
    },
    {
      name: "Published problems",
      value: publishedRate,
      color: "#C084FC",
    },
  ];

  const latestGenerated = dashboard?.generated_at
    ? new Date(dashboard.generated_at).toLocaleString("en-IN")
    : null;

  const exportReport = () => {
    const rows = [
      ["CodeArena Platform Analytics"],
      ["Generated At", latestGenerated || new Date().toISOString()],
      [],
      ["Platform Metric", "Value"],
      ["Total Users", summary.total_users ?? 0],
      ["Total Students", summary.total_students ?? 0],
      ["Active Users", summary.active_users ?? 0],
      ["Total Problems", summary.total_problems ?? 0],
      ["Published Problems", summary.published_problems ?? 0],
      ["Total Submissions", summary.total_submissions ?? 0],
      ["Accepted Submissions", summary.accepted_submissions ?? 0],
      ["Total Contests", summary.total_contests ?? 0],
      [],
      ["Submission Verdict", "Count"],
      ...verdicts.map((item) => [
        formatLabel(item.verdict),
        item.count ?? 0,
      ]),
      [],
      ["Problem Difficulty", "Count"],
      ...difficulties.map((item) => [
        item.difficulty,
        item.count ?? 0,
      ]),
      [],
      ["Daily Activity Date", "Submissions", "Students"],
      ...dailyActivity.map((item) => [
        item.date,
        item.submissions ?? 0,
        item.students ?? 0,
      ]),
      [],
      ["Contest Month", "Participants"],
      ...contestParticipation.map((item) => [
        item.month,
        item.participants ?? 0,
      ]),
      [],
      ["Student Growth Month", "New Students"],
      ...studentGrowth.map((item) => [
        item.month,
        item.new_students ?? 0,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => {
            const text = String(value ?? "");
            return `"${text.replaceAll('"', '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codearena-platform-analytics.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <AdminLayout
      title="Platform Analytics"
      subtitle="Real-time insights from your CodeArena database."
    >
      <div className="mx-auto max-w-[1500px] space-y-7 pb-10">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
              <Activity size={15} className="text-[#B8F36B]" />
              Platform insights
            </div>

            <h1 className="text-3xl font-bold text-white">Analytics</h1>

            <p className="mt-2 text-sm text-gray-400">
              Monitor platform performance, student growth and coding activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => loadAnalytics(true)}
              disabled={loading || refreshing}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-gray-200 transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={exportReport}
              disabled={!dashboard}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#B8F36B] px-4 py-3 text-sm font-semibold text-[#10140C] transition hover:bg-[#caff83] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={17} />
              Export report
            </button>
          </div>
        </motion.section>

        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-400"
              />
              <div>
                <p className="text-sm font-semibold text-red-300">
                  Analytics could not be loaded
                </p>
                <p className="mt-1 text-sm text-gray-400">{error}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => loadAnalytics()}
              className="text-sm font-semibold text-[#B8F36B] hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">
              Platform Statistics
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Live figures from your platform database
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item, index) => (
              <StatCard
                key={item.label}
                item={item}
                index={index}
                loading={loading}
              />
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Daily Submission Activity
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Actual database records over the last seven days
                </p>
              </div>

              <BarChart3 size={20} className="text-[#B8F36B]" />
            </div>

            <div className="mb-5 flex flex-wrap gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B8F36B]" />
                Submissions
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                Students
              </span>
            </div>

            <div className="flex h-64 items-end justify-between gap-2 border-b border-white/[0.07] sm:gap-4">
              {lastSevenDays.map((item, index) => {
                const submissionHeight =
                  (Number(item.submissions ?? 0) / maxDailySubmissions) *
                  100;

                const studentHeight =
                  (Number(item.students ?? 0) / maxDailyStudents) * 100;

                return (
                  <div
                    key={item.date || index}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-full w-full items-end justify-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${submissionHeight}%` }}
                        transition={{
                          duration: 0.65,
                          delay: index * 0.06,
                        }}
                        title={`${item.submissions ?? 0} submissions`}
                        className="w-1/2 max-w-6 rounded-t-md bg-[#B8F36B]"
                      />

                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${studentHeight}%` }}
                        transition={{
                          duration: 0.65,
                          delay: index * 0.06 + 0.08,
                        }}
                        title={`${item.students ?? 0} students`}
                        className="w-1/2 max-w-6 rounded-t-md bg-blue-400"
                      />
                    </div>

                    <span className="pb-3 text-[10px] text-gray-500 sm:text-xs">
                      {formatDate(item.date)}
                    </span>
                  </div>
                );
              })}

              {!loading && lastSevenDays.length === 0 && (
                <EmptyState message="No daily activity data available yet." />
              )}
            </div>

            <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
              <span>
                Submissions in period:{" "}
                <strong className="text-white">
                  {formatNumber(
                    lastSevenDays.reduce(
                      (total, item) =>
                        total + Number(item.submissions ?? 0),
                      0
                    )
                  )}
                </strong>
              </span>
              <span>Last seven days</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Platform Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Key platform performance ratios
                </p>
              </div>

              <Activity size={20} className="text-[#B8F36B]" />
            </div>

            <div className="space-y-7">
              {overview.map((item) => (
                <div key={item.name}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span className="text-gray-400">{item.name}</span>
                    <span className="font-semibold text-white">
                      {loading ? "—" : `${item.value.toFixed(1)}%`}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${loading ? 0 : Math.min(100, item.value)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-[#B8F36B]/10 bg-[#B8F36B]/[0.05] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#B8F36B]">
                <Database size={17} />
                Database analytics
              </div>
              <p className="mt-2 text-xs leading-5 text-gray-500">
                Metrics are calculated from registered users, published
                problems and recorded submissions.
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">
                Submission Verdicts
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Distribution of recorded evaluation results
              </p>
            </div>

            <div className="mb-6 rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-400">
                Total evaluated results
              </p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? "—" : formatNumber(totalVerdicts)}
              </p>
            </div>

            <div className="space-y-5">
              {verdicts.map((item) => (
                <ProgressBar
                  key={item.verdict}
                  label={formatLabel(item.verdict)}
                  count={item.count}
                  total={totalVerdicts}
                  color={verdictColor(item.verdict)}
                  loading={loading}
                />
              ))}

              {!loading && verdicts.length === 0 && (
                <EmptyState message="No submission verdicts recorded yet." />
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">
                Problem Difficulty
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Published problem distribution
              </p>
            </div>

            <div className="mb-6 rounded-xl border border-white/[0.05] bg-[#0D151C] p-4">
              <p className="text-sm text-gray-400">Published problems</p>
              <p className="mt-2 text-2xl font-bold text-white">
                {loading ? "—" : formatNumber(totalDifficulty)}
              </p>
            </div>

            <div className="space-y-5">
              {difficulties.map((item) => (
                <ProgressBar
                  key={item.difficulty}
                  label={item.difficulty}
                  count={item.count}
                  total={totalDifficulty}
                  color={difficultyColor(item.difficulty)}
                  loading={loading}
                />
              ))}

              {!loading && difficulties.length === 0 && (
                <EmptyState message="No published problem data available." />
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">
                Contest Participation
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Monthly contest registrations
              </p>
            </div>

            <Trophy size={21} className="text-[#B8F36B]" />
          </div>

          {contestParticipation.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {contestParticipation.map((item, index) => (
                <div
                  key={item.month || index}
                  className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-3"
                >
                  <p className="text-xs text-gray-500">
                    {formatMonth(item.month)}
                  </p>
                  <p className="mt-2 text-xl font-bold text-white">
                    {formatNumber(item.participants)}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    Registrations
                  </p>
                </div>
              ))}
            </div>
          ) : (
            !loading && (
              <EmptyState message="No contest participation data available yet." />
            )
          )}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
                <Users size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Student Growth
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Registered student account history
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Total students",
                  value: totalStudents,
                },
                {
                  label: "New students in period",
                  value: newStudents,
                },
                {
                  label: "Active users",
                  value: activeUsers,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.05] bg-[#0D151C] p-4"
                >
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">
                    {loading ? "—" : formatNumber(item.value)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              {studentGrowth.map((item, index) => (
                <div
                  key={item.month || index}
                  className="flex items-center justify-between rounded-lg bg-white/[0.02] px-3 py-2.5"
                >
                  <span className="text-sm text-gray-400">
                    {formatMonth(item.month)}
                  </span>
                  <span className="font-semibold text-white">
                    +{formatNumber(item.new_students)}
                  </span>
                </div>
              ))}

              {!loading && studentGrowth.length === 0 && (
                <EmptyState message="No student growth records available." />
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-[#B8F36B]">
                <Target size={21} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Platform Summary
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Overall database totals
                </p>
              </div>
            </div>

            <div className="space-y-0">
              {[
                ["Total users", summary.total_users],
                ["Active users", summary.active_users],
                ["Total problems", summary.total_problems],
                ["Published problems", summary.published_problems],
                ["Total submissions", summary.total_submissions],
                ["Accepted submissions", summary.accepted_submissions],
                ["Total contests", summary.total_contests],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 border-b border-white/[0.05] py-3 last:border-0"
                >
                  <span className="text-sm text-gray-400">{label}</span>
                  <span className="text-sm font-semibold text-white">
                    {loading ? "—" : formatNumber(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B8F36B]/10">
              <CheckCircle2 size={21} className="text-[#B8F36B]" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Accepted submissions</p>
              <p className="mt-1 text-xl font-bold text-white">
                {loading
                  ? "—"
                  : formatNumber(summary.accepted_submissions)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-400/10">
              <XCircle size={21} className="text-red-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Other submissions</p>
              <p className="mt-1 text-xl font-bold text-white">
                {loading
                  ? "—"
                  : formatNumber(
                      Math.max(
                        0,
                        Number(summary.total_submissions ?? 0) -
                          Number(summary.accepted_submissions ?? 0)
                      )
                    )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0A1117] p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10">
              <Zap size={21} className="text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Acceptance rate</p>
              <p className="mt-1 text-xl font-bold text-white">
                {loading ? "—" : `${acceptedRate.toFixed(1)}%`}
              </p>
            </div>
          </div>
        </section>

        <div className="flex flex-col justify-between gap-3 border-t border-white/[0.06] py-5 text-xs text-gray-600 sm:flex-row">
          <div>
            <p>© 2026 CodeArena Admin Panel. All rights reserved.</p>
            {latestGenerated && (
              <p className="mt-1 flex items-center gap-1">
                <Clock3 size={12} />
                Analytics generated: {latestGenerated}
              </p>
            )}
          </div>

          <p className="flex items-center gap-2">
            <CalendarDays size={13} className="text-[#B8F36B]" />
            Code. Compete. Grow.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
