import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    Bar,
    CartesianGrid,
    Cell,
    ComposedChart,
    Label,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { ChartTooltipContent, selectEvenlySpacedItems } from "./components/application/charts/charts-base";

const API_BASE = "http://localhost:5001";

interface AttendanceRecord {
    _id: string;
    usn: string;
    name: string;
    course: string;
    period: string;
    semester: number;
    recognizedAt: string;
}

interface Subject {
    _id: string;
    name: string;
    code: string;
    course: string;
    semester: number;
}

interface RiskStats {
    attended: number;
    total: number;
    percentage: number;
    riskLevel: "Low" | "Medium" | "High";
}

interface StudentInfo {
    name: string;
    usn: string;
    course: string;
    semester: number;
    phone: string;
    age: string;
}

interface SubjectStat {
    subject: string;
    attended: number;
    total: number;
    percentage: number;
}


const RISK_COLOR: Record<string, string> = {
    Low: "#10b981",
    Medium: "#f59e0b",
    High: "#ef4444",
};

const RISK_BG: Record<string, string> = {
    Low: "rgba(16,185,129,0.15)",
    Medium: "rgba(245,158,11,0.15)",
    High: "rgba(239,68,68,0.15)",
};

export default function AttendenceChart() {
    const navigate = useNavigate();

    // Detect if viewer is admin (no usn in localStorage) or student
    const storedUsn = localStorage.getItem("usn");
    const isAdmin = !storedUsn;

    const [student, setStudent] = useState<StudentInfo | null>(null);
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [riskStats, setRiskStats] = useState<RiskStats | null>(null);
    const [loading, setLoading] = useState(!isAdmin); // admin starts without loading
    const [error, setError] = useState<string | null>(null);

    // Admin-mode student picker
    const [allStudents, setAllStudents] = useState<StudentInfo[]>([]);
    const [selectedUsn, setSelectedUsn] = useState<string>("");

    // Derived data
    const [subjectStats, setSubjectStats] = useState<SubjectStat[]>([]);

    // Load all students list when admin opens the page
    useEffect(() => {
        if (!isAdmin) return;
        axios.get(`${API_BASE}/api/students`)
            .then(res => setAllStudents(res.data || []))
            .catch(() => setAllStudents([]));
    }, [isAdmin]);

    const fetchForUsn = async (usn: string) => {
        if (!usn) return;
        try {
            setLoading(true);
            setError(null);

            // 1. Fetch student dashboard (attendance records + risk stats + subjectStats)
            const dashRes = await axios.get(`${API_BASE}/api/student-dashboard/${usn}`);
            const dashData = dashRes.data;

            setStudent(dashData.student);
            setAttendanceRecords(dashData.attendanceRecords || []);
            setRiskStats(dashData.riskStats || null);

            // 2. Fetch subjects list (for metadata / names)
            const subRes = await axios.get(`${API_BASE}/api/subjects`, {
                params: {
                    course: dashData.student?.course,
                    semester: dashData.student?.semester,
                },
            });
            setSubjects(subRes.data || []);

            // 3. Use server-computed per-subject/period stats from dashboard response
            //    Falls back to a separate endpoint for detailed stats
            if (dashData.subjectStats && dashData.subjectStats.length > 0) {
                setSubjectStats(dashData.subjectStats);
            } else {
                try {
                    const statsRes = await axios.get(`${API_BASE}/api/student-subject-stats/${usn}`);
                    setSubjectStats(statsRes.data.stats || []);
                    if (!subRes.data?.length && statsRes.data.subjects?.length) {
                        setSubjects(statsRes.data.subjects);
                    }
                } catch {
                    const records: AttendanceRecord[] = dashData.attendanceRecords || [];
                    const periodMap: Record<string, number> = {};
                    records.forEach((r) => {
                        periodMap[r.period] = (periodMap[r.period] || 0) + 1;
                    });
                    const fallbackStats: SubjectStat[] = Object.entries(periodMap).map(
                        ([period, count]) => ({
                            subject: period,
                            attended: count,
                            total: dashData.riskStats?.total || count,
                            percentage:
                                dashData.riskStats?.total > 0
                                    ? Math.round((count / dashData.riskStats.total) * 100)
                                    : 100,
                        })
                    );
                    setSubjectStats(fallbackStats);
                }
            }

        } catch (err) {
            console.error("AttendenceChart fetch error:", err);
            setError("Failed to load attendance data for this student.");
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch for student login
    useEffect(() => {
        if (!isAdmin && storedUsn) {
            fetchForUsn(storedUsn);
        }
    }, [isAdmin, storedUsn]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f172a]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-400 text-lg font-medium animate-pulse">Loading Attendance Data...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f172a] text-white gap-4">
                <p className="text-red-400 text-xl font-bold">{error}</p>
                <button
                    onClick={() => navigate("/Signin")}
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg transition font-medium"
                >
                    Back to Login
                </button>
            </div>
        );
    }

    const riskColor = riskStats ? RISK_COLOR[riskStats.riskLevel] : "#10b981";
    const riskBg = riskStats ? RISK_BG[riskStats.riskLevel] : "rgba(16,185,129,0.15)";

    return (
        <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans">
            {/* ─── Top Nav ─────────────────────────────────────────────── */}
            <header className="sticky top-0 z-30 bg-[#0f172a]/90 backdrop-blur border-b border-slate-800 px-8 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        {isAdmin ? "👨‍🏫" : (student?.name?.charAt(0).toUpperCase() ?? "S")}
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                            {isAdmin ? "Admin View · Attendance Report" : "Attendance Report"}
                        </p>
                        <p className="text-sm font-bold text-white">
                            {student?.name ?? (isAdmin ? "Select a student below" : "Student")}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    {student?.usn && (
                        <span className="text-xs text-slate-400 bg-slate-800 border border-slate-700 px-3 py-1 rounded-full font-mono">
                            {student.usn}
                        </span>
                    )}
                    <button
                        onClick={() => navigate(isAdmin ? "/dashboard" : "/student-dashboard")}
                        className="text-xs bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 px-4 py-1.5 rounded-full transition font-medium"
                    >
                        ← {isAdmin ? "Dashboard" : "My Dashboard"}
                    </button>
                </div>
            </header>

            {/* ─── Admin Student Picker ─────────────────────────────────── */}
            {isAdmin && (
                <div className="bg-slate-800/80 border-b border-slate-700 px-8 py-5">
                    <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-3">
                        Select Student to View Attendance
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            value={selectedUsn}
                            onChange={(e) => setSelectedUsn(e.target.value)}
                            className="bg-slate-900 border border-slate-600 text-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[280px]"
                        >
                            <option value="">— Choose a student —</option>
                            {allStudents.map((s) => (
                                <option key={s.usn} value={s.usn}>
                                    {s.name} · {s.usn} ({s.course} Sem {s.semester})
                                </option>
                            ))}
                        </select>
                        <button
                            onClick={() => fetchForUsn(selectedUsn)}
                            disabled={!selectedUsn || loading}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Loading...
                                </>
                            ) : "View Report"}
                        </button>
                        {student && (
                            <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg font-medium">
                                ✓ Showing: {student.name} ({student.usn})
                            </span>
                        )}
                    </div>
                </div>
            )}

            <main className="max-w-7xl mx-auto px-6 py-10 space-y-10">
                {/* ─── Admin empty state ───────────────────────────────── */}
                {isAdmin && !student && !loading && (
                    <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-4">
                        <div className="text-6xl">📊</div>
                        <p className="text-xl font-semibold text-slate-400">Select a student above</p>
                        <p className="text-sm">Choose a student from the dropdown to view their attendance report</p>
                    </div>
                )}

                {/* ─── Main content (shown when student data is loaded) ─ */}
                {student && (
                  <>

                {/* ─── Summary Cards ───────────────────────────────────── */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                    {[
                        {
                            label: "Classes Attended",
                            value: riskStats?.attended ?? attendanceRecords.length,
                            icon: "✅",
                            color: "from-emerald-500 to-teal-500",
                        },
                        {
                            label: "Total Classes",
                            value: riskStats?.total ?? "--",
                            icon: "📚",
                            color: "from-blue-500 to-indigo-500",
                        },
                        {
                            label: "Attendance %",
                            value: riskStats ? `${riskStats.percentage}%` : "--",
                            icon: "📊",
                            color: "from-violet-500 to-purple-500",
                        },
                        {
                            label: "Risk Level",
                            value: riskStats?.riskLevel ?? "--",
                            icon: riskStats?.riskLevel === "Low" ? "🟢" : riskStats?.riskLevel === "Medium" ? "🟡" : "🔴",
                            color:
                                riskStats?.riskLevel === "Low"
                                    ? "from-emerald-500 to-green-500"
                                    : riskStats?.riskLevel === "Medium"
                                    ? "from-yellow-500 to-amber-500"
                                    : "from-red-500 to-rose-500",
                        },
                    ].map((card, i) => (
                        <div
                            key={i}
                            className="relative bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 overflow-hidden group hover:border-slate-600 transition-all"
                        >
                            <div
                                className={`absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r ${card.color}`}
                            />
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-2">
                                {card.label}
                            </p>
                            <div className="flex items-end gap-2">
                                <span className="text-3xl font-black text-white">{card.value}</span>
                                <span className="text-xl mb-0.5">{card.icon}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ─── Attendance % Ring + Info ────────────────────────── */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Circular Progress */}
                    <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8 flex flex-col items-center justify-center gap-4">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">Overall Attendance</p>
                        <div className="relative w-40 h-40">
                            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                                <circle cx="60" cy="60" r="50" fill="none" stroke="#1e293b" strokeWidth="12" />
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="50"
                                    fill="none"
                                    stroke={riskColor}
                                    strokeWidth="12"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 50}`}
                                    strokeDashoffset={`${2 * Math.PI * 50 * (1 - (riskStats?.percentage ?? 0) / 100)}`}
                                    style={{ transition: "stroke-dashoffset 1s ease" }}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-black" style={{ color: riskColor }}>
                                    {riskStats?.percentage ?? 0}%
                                </span>
                                <span className="text-xs text-slate-400 mt-1">attendance</span>
                            </div>
                        </div>
                        <div
                            className="px-4 py-1.5 rounded-full text-sm font-bold border"
                            style={{ color: riskColor, borderColor: riskColor, background: riskBg }}
                        >
                            {riskStats?.riskLevel ?? "N/A"} Risk
                        </div>
                        {riskStats && riskStats.percentage < 75 && (
                            <p className="text-xs text-amber-400 text-center max-w-[200px]">
                                ⚠️ Minimum 75% required. Need{" "}
                                <strong>
                                    {Math.max(
                                        0,
                                        Math.ceil(0.75 * (riskStats.total || 0) - (riskStats.attended || 0))
                                    )}
                                </strong>{" "}
                                more class(es).
                            </p>
                        )}
                    </div>

                    {/* Student Info */}
                    <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-6">
                            Student Profile
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: "Full Name", value: student?.name },
                                { label: "USN", value: student?.usn },
                                { label: "Course", value: student?.course },
                                { label: "Semester", value: student?.semester ? `Semester ${student.semester}` : "--" },
                                { label: "Phone", value: student?.phone },
                                { label: "Age", value: student?.age ? `${student.age} years` : "--" },
                            ].map((item, i) => (
                                <div key={i} className="bg-slate-900/50 border border-slate-700/40 rounded-xl p-4">
                                    <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">
                                        {item.label}
                                    </p>
                                    <p className="text-slate-200 font-semibold">{item.value ?? "--"}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ─── Subject-wise Attendance ──────────────────────────── */}
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-8">
                    <div className="mb-6">
                        <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                            Subject-wise Breakdown
                        </p>
                        <p className="text-white font-bold text-lg mt-1">
                            Attendance by Subject —{" "}
                            <span className="text-blue-400">{student?.course}</span>{" "}
                            {student?.semester ? `· Sem ${student.semester}` : ""}
                        </p>
                    </div>

                    {subjects.length === 0 && subjectStats.length === 0 ? (
                        <div className="py-8 text-center text-slate-500">
                            <p>No subjects configured for your course/semester.</p>
                            <p className="text-xs mt-1">Ask your teacher to add subjects in Manage Courses.</p>
                        </div>
                    ) : (
                        <div className="h-64 mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart
                                    data={
                                        subjectStats.length > 0
                                            ? subjectStats
                                            : subjects.map((s) => ({
                                                  subject: s.name,
                                                  attended: 0,
                                                  total: riskStats?.total ?? 0,
                                                  percentage: 0,
                                              }))
                                    }
                                    margin={{ left: -16, right: 8, top: 8, bottom: 24 }}
                                >
                                    <CartesianGrid vertical={false} stroke="#1e293b" />
                                    <XAxis
                                        dataKey="subject"
                                        axisLine={false}
                                        tickLine={false}
                                        tickMargin={10}
                                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                                    >
                                        <Label
                                            value="Subject"
                                            fill="#64748b"
                                            fontSize={11}
                                            position="bottom"
                                        />
                                    </XAxis>
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: "#94a3b8", fontSize: 11 }}
                                        domain={[0, 100]}
                                        tickFormatter={(v) => `${v}%`}
                                    />
                                    <Tooltip
                                        content={<ChartTooltipContent />}
                                        formatter={(value, name, props) => [
                                            `${value}% (${props?.payload?.attended ?? 0}/${props?.payload?.total > 0 ? props.payload.total : "?"} classes)`,
                                            "Attendance",
                                        ]}
                                        cursor={{ fill: "rgba(255,255,255,0.04)" }}
                                    />
                                    <Bar
                                        dataKey="percentage"
                                        name="percentage"
                                        maxBarSize={48}
                                        radius={[6, 6, 0, 0]}
                                        isAnimationActive={false}
                                    >
                                        {(subjectStats.length > 0
                                            ? subjectStats
                                            : subjects.map((s) => ({
                                                  subject: s.name,
                                                  attended: 0,
                                                  total: riskStats?.total ?? 0,
                                                  percentage: 0,
                                              }))
                                        ).map((entry, index) => {
                                            const pct = entry.percentage;
                                            const barColor =
                                                pct >= 75 ? "#10b981" : pct >= 50 ? "#f59e0b" : "#ef4444";
                                            return <Cell key={`cell-${index}`} fill={barColor} />;
                                        })}
                                    </Bar>
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* ─── Attendance History Table ─────────────────────────── */}
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl overflow-hidden">
                    <div className="px-8 py-6 border-b border-slate-700 flex justify-between items-center">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold">
                                Attendance History
                            </p>
                            <p className="text-white font-bold text-lg mt-1">All Recorded Sessions</p>
                        </div>
                        <span className="text-xs bg-blue-500/10 border border-blue-500/30 text-blue-400 px-3 py-1 rounded-full font-semibold">
                            {attendanceRecords.length} records
                        </span>
                    </div>

                    {attendanceRecords.length === 0 ? (
                        <div className="py-16 text-center text-slate-500">
                            <p className="text-lg">No attendance records found.</p>
                            <p className="text-sm mt-1">Your attendance will appear here after face recognition.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-900/60">
                                    <tr>
                                        {["#", "Date", "Subject / Period", "Time Detected", "Status"].map(
                                            (h) => (
                                                <th
                                                    key={h}
                                                    className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider"
                                                >
                                                    {h}
                                                </th>
                                            )
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-700/30">
                                    {attendanceRecords.map((rec, idx) => {
                                        const d = new Date(rec.recognizedAt);
                                        return (
                                            <tr
                                                key={rec._id}
                                                className="hover:bg-slate-700/20 transition-colors group"
                                            >
                                                <td className="px-6 py-4 text-slate-500 text-sm font-mono">
                                                    {idx + 1}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-slate-300 font-medium text-sm">
                                                        {d.toLocaleDateString("en-US", {
                                                            weekday: "short",
                                                            month: "short",
                                                            day: "numeric",
                                                            year: "numeric",
                                                        })}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                                        {rec.period ?? rec.course ?? "—"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-slate-400 text-sm font-mono">
                                                    {d.toLocaleTimeString("en-US", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                        second: "2-digit",
                                                    })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500 group-hover:animate-pulse" />
                                                        Present
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
                  </>
                )}
            </main>
        </div>
    );
}