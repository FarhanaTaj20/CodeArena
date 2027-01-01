
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Copy,
  Cpu,
  Database,
  Eye,
  FileCode2,
  Filter,
  Loader2,
  Search,
  Terminal,
  X,
  XCircle,
  RefreshCw,
  History,
  User,
  Calendar,
  Layers,
} from "lucide-react";

import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../services/api";

const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "queued", label: "Queued" },
  { value: "running", label: "Running" },
  { value: "accepted", label: "Accepted" },
  { value: "wrong_answer", label: "Wrong Answer" },
  { value: "time_limit_exceeded", label: "Time Limit Exceeded" },
  { value: "memory_limit_exceeded", label: "Memory Limit Exceeded" },
  { value: "runtime_error", label: "Runtime Error" },
  { value: "compile_error", label: "Compilation Error" },
  { value: "internal_error", label: "Internal Error" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_STYLES = {
  accepted: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
  wrong_answer: "bg-red-400/10 text-red-400 border-red-400/20",
  time_limit_exceeded: "bg-amber-400/10 text-amber-400 border-amber-400/20",
  memory_limit_exceeded: "bg-orange-400/10 text-orange-400 border-orange-400/20",
  runtime_error: "bg-red-400/10 text-red-400 border-red-400/20",
  compile_error: "bg-rose-400/10 text-rose-400 border-rose-400/20",
  internal_error: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  queued: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  running: "bg-cyan-400/10 text-cyan-400 border-cyan-400/20",
  cancelled: "bg-zinc-400/10 text-zinc-400 border-zinc-400/20",
};

const STATUS_LABELS = {
  accepted: "Accepted",
  wrong_answer: "Wrong Answer",
  time_limit_exceeded: "Time Limit Exceeded",
  memory_limit_exceeded: "Memory Limit Exceeded",
  runtime_error: "Runtime Error",
  compile_error: "Compilation Error",
  internal_error: "Internal Error",
  queued: "Queued",
  running: "Running",
  cancelled: "Cancelled",
};

const formatStatus = (value) =>
  STATUS_LABELS[value] ||
  String(value || "Unknown").replaceAll("_", " ");

const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDuration = (value) => {
  if (value === null || value === undefined) return "—";
  return `${value} ms`;
};

const formatMemory = (value) => {
  if (value === null || value === undefined) return "—";

  if (value >= 1024) {
    return `${(value / 1024).toFixed(2)} MB`;
  }

  return `${value} KB`;
};

const getErrorMessage = (error) =>
  error?.response?.data?.detail ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();

  const Icon =
    normalized === "accepted"
      ? CheckCircle2
      : ["queued", "running"].includes(normalized)
        ? Clock3
        : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
        STATUS_STYLES[normalized] ||
        "border-white/10 bg-white/5 text-zinc-400"
      }`}
    >
      <Icon size={12} />
      {formatStatus(normalized)}
    </span>
  );
}

function MetricCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#111411] p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-500">{label}</span>
        <div className="rounded-xl bg-[#B8F36B]/10 p-2 text-[#B8F36B]">
          <Icon size={17} />
        </div>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-white">
        {value}
      </div>
      <p className="mt-1 text-xs text-zinc-600">{description}</p>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-white/[0.06] py-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-zinc-500">{label}</span>
      <span className="break-all text-sm font-medium text-zinc-200 sm:text-right">
        {value ?? "—"}
      </span>
    </div>
  );
}

function SubmissionDetails({ submission, onClose }) {
  const [copied, setCopied] = useState(false);

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(submission.source_code || "");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const result = submission.result;
  const events = submission.events || [];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101310] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <FileCode2 className="text-[#B8F36B]" size={19} />
                <h2 className="text-lg font-semibold text-white">
                  Submission Details
                </h2>
              </div>
              <p className="mt-1 break-all font-mono text-xs text-zinc-500">
                {submission.id}
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close details"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-xs text-zinc-500">Student</p>
                <p className="mt-2 flex items-center gap-2 font-medium text-white">
                  <User size={15} className="text-[#B8F36B]" />
                  {submission.username}
                </p>
                <p className="mt-1 truncate text-xs text-zinc-500">
                  {submission.email}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-xs text-zinc-500">Problem</p>
                <p className="mt-2 font-medium text-white">
                  {submission.problem_title}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {submission.problem_slug}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-xs text-zinc-500">Language</p>
                <p className="mt-2 font-medium text-white">
                  {submission.language_name}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Version {submission.language_version || "—"}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-xs text-zinc-500">Submission type</p>
                <p className="mt-2 font-medium text-white">
                  {submission.is_contest_submission ? "Contest" : "Practice"}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {formatDate(submission.submitted_at)}
                </p>
              </div>
            </div>

            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Activity size={17} className="text-[#B8F36B]" />
                  <h3 className="font-semibold text-white">
                    Evaluation Result
                  </h3>
                </div>
                <StatusBadge status={submission.status} />
              </div>

              {result ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    {
                      label: "Verdict",
                      value: formatStatus(result.verdict),
                      icon: CheckCircle2,
                    },
                    {
                      label: "Test cases",
                      value: `${result.passed_test_cases}/${result.total_test_cases}`,
                      icon: Layers,
                    },
                    {
                      label: "Execution time",
                      value: formatDuration(result.execution_time_ms),
                      icon: Clock3,
                    },
                    {
                      label: "Memory used",
                      value: formatMemory(result.memory_used_kb),
                      icon: Database,
                    },
                    {
                      label: "Score",
                      value: result.score ?? "—",
                      icon: Cpu,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"
                    >
                      <item.icon size={15} className="text-zinc-500" />
                      <p className="mt-2 text-xs text-zinc-500">
                        {item.label}
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-white">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm text-zinc-500">
                  Evaluation result is not available yet.
                </div>
              )}

              {result?.error_message && (
                <div className="mt-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                    Error message
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">
                    {result.error_message}
                  </p>
                </div>
              )}

              {result?.compiler_output && (
                <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                    Compiler output
                  </p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-sm text-zinc-300">
                    {result.compiler_output}
                  </pre>
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Terminal size={17} className="text-[#B8F36B]" />
                  <h3 className="font-semibold text-white">Source Code</h3>
                </div>
                <button
                  onClick={copySource}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:border-[#B8F36B]/40 hover:text-[#B8F36B]"
                >
                  <Copy size={13} />
                  {copied ? "Copied" : "Copy code"}
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#090C09]">
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2">
                  <span className="font-mono text-xs text-zinc-500">
                    {submission.language_slug || "source"}
                  </span>
                  <span className="text-xs text-zinc-600">
                    {submission.language_name}
                  </span>
                </div>
                <pre className="max-h-[420px] overflow-auto p-4 font-mono text-xs leading-6 text-zinc-300 sm:text-sm">
                  <code>{submission.source_code || "Source code unavailable."}</code>
                </pre>
              </div>
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <History size={17} className="text-[#B8F36B]" />
                <h3 className="font-semibold text-white">
                  Execution Timeline
                </h3>
              </div>

              {events.length > 0 ? (
                <div className="space-y-0">
                  {events.map((event, index) => (
                    <div key={event.id} className="relative flex gap-3 pb-5">
                      <div className="flex flex-col items-center">
                        <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[#B8F36B]" />
                        {index !== events.length - 1 && (
                          <div className="mt-1 h-full w-px bg-white/10" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold capitalize text-zinc-200">
                            {String(event.event_type || "Event").replaceAll(
                              "_",
                              " "
                            )}
                          </p>
                          <span className="text-xs text-zinc-600">
                            {formatDate(event.created_at)}
                          </span>
                        </div>
                        {event.message && (
                          <p className="mt-1 text-sm text-zinc-400">
                            {event.message}
                          </p>
                        )}
                        {(event.previous_status || event.new_status) && (
                          <p className="mt-2 text-xs text-zinc-500">
                            {event.previous_status || "—"} →{" "}
                            {event.new_status || "—"}
                          </p>
                        )}
                        {event.event_data && (
                          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-zinc-500">
                            {JSON.stringify(event.event_data, null, 2)}
                          </pre>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-sm text-zinc-500">
                  No execution events have been recorded.
                </div>
              )}
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <Calendar size={17} className="text-[#B8F36B]" />
                <h3 className="font-semibold text-white">Submission Timing</h3>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4">
                <DetailRow
                  label="Submitted"
                  value={formatDate(submission.submitted_at)}
                />
                <DetailRow
                  label="Execution started"
                  value={formatDate(submission.started_at)}
                />
                <DetailRow
                  label="Completed"
                  value={formatDate(submission.completed_at)}
                />
              </div>
            </section>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const loadSubmissions = useCallback(
    async (showRefresh = false) => {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const params = {
          page,
          page_size: PAGE_SIZE,
        };

        if (search) params.search = search;
        if (statusFilter) params.status = statusFilter;

        const response = await api.get("/admin/submissions", { params });
        const data = response.data;

        setSubmissions(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.total_pages || 0);
        setHasNext(Boolean(data.has_next));
        setHasPrevious(Boolean(data.has_previous));
      } catch (err) {
        setError(getErrorMessage(err));
        setSubmissions([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, statusFilter]
  );

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  const openDetails = async (submission) => {
    setSelectedSubmission(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await api.get(
        `/admin/submissions/${submission.id}`
      );
      setSelectedSubmission(response.data);
    } catch (err) {
      setDetailError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const pageMetrics = useMemo(() => {
    return {
      accepted: submissions.filter(
        (item) => item.status === "accepted"
      ).length,
      running: submissions.filter(
        (item) => ["running", "queued"].includes(item.status)
      ).length,
      failed: submissions.filter(
        (item) =>
          [
            "wrong_answer",
            "time_limit_exceeded",
            "memory_limit_exceeded",
            "runtime_error",
            "compile_error",
            "internal_error",
          ].includes(item.status)
      ).length,
    };
  }, [submissions]);

  const exportCurrentPage = () => {
    const columns = [
      "Submission ID",
      "Username",
      "Email",
      "Problem",
      "Language",
      "Status",
      "Type",
      "Submitted At",
    ];

    const rows = submissions.map((item) => [
      item.id,
      item.username,
      item.email,
      item.problem_title,
      item.language_name,
      item.status,
      item.is_contest_submission ? "Contest" : "Practice",
      item.submitted_at,
    ]);

    const escapeCsv = (value) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;

    const csv = [columns, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `codearena-submissions-page-${page}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const changeStatus = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="mx-auto w-full max-w-[1600px] space-y-6 pb-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#B8F36B]">
              <Code2 size={14} />
              Platform Management
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Submissions
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Monitor student code submissions and execution results.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={exportCurrentPage}
              disabled={!submissions.length}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FileCode2 size={16} />
              Export page CSV
            </button>

            <button
              onClick={() => loadSubmissions(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#B8F36B] px-4 py-2.5 text-sm font-semibold text-[#10140C] transition hover:bg-[#c9ff7c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total submissions"
            value={total.toLocaleString("en-IN")}
            icon={FileCode2}
            description="Matching all current filters"
          />
          <MetricCard
            label="Accepted on this page"
            value={pageMetrics.accepted}
            icon={CheckCircle2}
            description="Current page only"
          />
          <MetricCard
            label="Queued / running"
            value={pageMetrics.running}
            icon={Clock3}
            description="Current page only"
          />
          <MetricCard
            label="Unsuccessful on this page"
            value={pageMetrics.failed}
            icon={AlertCircle}
            description="Current page only"
          />
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#111411] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={16} className="text-[#B8F36B]" />
            <h2 className="text-sm font-semibold text-white">Filters</h2>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_240px]">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search student, email, problem or language..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0E0B] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-[#B8F36B]/50"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => changeStatus(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0B0E0B] px-4 py-3 text-sm text-zinc-300 outline-none transition focus:border-[#B8F36B]/50"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
            <span>
              {search || statusFilter
                ? "Showing results matching your filters."
                : "Showing all submissions."}
            </span>
            {(searchInput || statusFilter) && (
              <button
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setStatusFilter("");
                  setPage(1);
                }}
                className="text-[#B8F36B] transition hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-red-400"
              />
              <div>
                <p className="text-sm font-semibold text-red-300">
                  Could not load submissions
                </p>
                <p className="mt-1 text-sm text-zinc-400">{error}</p>
              </div>
            </div>
            <button
              onClick={() => loadSubmissions()}
              className="rounded-lg border border-red-400/20 px-3 py-2 text-sm text-red-300 transition hover:bg-red-400/10"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#111411]">
          <div className="flex flex-col justify-between gap-2 border-b border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-white">
                Submission Records
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                {total.toLocaleString("en-IN")} matching records
              </p>
            </div>
            <span className="text-xs text-zinc-600">
              Page {page} of {Math.max(totalPages, 1)}
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">
              <Loader2
                size={28}
                className="animate-spin text-[#B8F36B]"
              />
              <p className="text-sm text-zinc-500">
                Loading submission records...
              </p>
            </div>
          ) : submissions.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                <FileCode2 size={27} className="text-zinc-500" />
              </div>
              <h3 className="mt-4 font-semibold text-white">
                No submissions found
              </h3>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                No records match the current search or status filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead>
                    <tr className="border-b border-white/[0.06] bg-white/[0.02] text-xs uppercase tracking-wider text-zinc-500">
                      <th className="px-5 py-4 font-medium">Student</th>
                      <th className="px-5 py-4 font-medium">Problem</th>
                      <th className="px-5 py-4 font-medium">Language</th>
                      <th className="px-5 py-4 font-medium">Type</th>
                      <th className="px-5 py-4 font-medium">Verdict</th>
                      <th className="px-5 py-4 font-medium">Submitted</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Details
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.05]">
                    {submissions.map((submission) => (
                      <tr
                        key={submission.id}
                        className="transition hover:bg-white/[0.025]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B8F36B]/10 text-sm font-bold text-[#B8F36B]">
                              {(submission.username || "?")
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[170px] truncate text-sm font-semibold text-zinc-200">
                                {submission.username}
                              </p>
                              <p className="max-w-[170px] truncate text-xs text-zinc-600">
                                {submission.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[190px] truncate text-sm font-medium text-zinc-200">
                            {submission.problem_title}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">
                            {submission.problem_slug}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-zinc-300">
                            {submission.language_name}
                          </p>
                          <p className="mt-1 text-xs text-zinc-600">
                            {submission.language_version || "Version unavailable"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-lg border px-2.5 py-1 text-xs ${
                              submission.is_contest_submission
                                ? "border-purple-400/20 bg-purple-400/10 text-purple-300"
                                : "border-white/10 bg-white/[0.03] text-zinc-400"
                            }`}
                          >
                            {submission.is_contest_submission
                              ? "Contest"
                              : "Practice"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={submission.status} />
                          {submission.result && (
                            <p className="mt-1 text-xs text-zinc-600">
                              {submission.result.passed_test_cases}/
                              {submission.result.total_test_cases} tests
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-zinc-300">
                            {formatDate(submission.submitted_at)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => openDetails(submission)}
                            title="View submission details"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-[#B8F36B]/40 hover:bg-[#B8F36B]/5 hover:text-[#B8F36B]"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-white/[0.07] px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-xs text-zinc-500">
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, total)} of{" "}
                  {total.toLocaleString("en-IN")} submissions
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((current) => current - 1)}
                    disabled={!hasPrevious || loading}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="px-2 text-xs text-zinc-500">
                    {page} / {Math.max(totalPages, 1)}
                  </span>

                  <button
                    onClick={() => setPage((current) => current + 1)}
                    disabled={!hasNext || loading}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-sm text-zinc-300 transition hover:border-[#B8F36B]/30 hover:text-[#B8F36B] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {detailLoading && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111411] px-5 py-4">
              <Loader2
                size={20}
                className="animate-spin text-[#B8F36B]"
              />
              <span className="text-sm text-zinc-300">
                Loading submission details...
              </span>
            </div>
          </div>
        )}

        {detailError && (
          <div className="fixed bottom-5 right-5 z-[110] flex max-w-sm items-start gap-3 rounded-xl border border-red-400/20 bg-[#17110F] p-4 shadow-xl">
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-red-400"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-red-300">
                Could not load details
              </p>
              <p className="mt-1 break-words text-xs text-zinc-400">
                {detailError}
              </p>
            </div>
            <button
              onClick={() => setDetailError("")}
              className="text-zinc-500 hover:text-white"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {selectedSubmission && (
          <SubmissionDetails
            submission={selectedSubmission}
            onClose={() => setSelectedSubmission(null)}
          />
        )}
      </div>
    </AdminLayout>
  );
}
