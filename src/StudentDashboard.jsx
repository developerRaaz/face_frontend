import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const StudentDashboard = () => {
  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const usn = localStorage.getItem("usn");
    if (!usn) {
      navigate("/Signin");
      return;
    }

    const fetchDashboardData = async () => {
      try {
        const response = await axios.get(`http://localhost:5001/api/student-dashboard/${usn}`);
        setStudent(response.data.student);
        setAttendance(response.data.attendanceRecords);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("usn");
    navigate("/Signin");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="text-2xl text-white font-bold animate-pulse">Loading Dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] text-white">
        <div className="text-2xl text-red-500 font-bold mb-4">{error}</div>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 pb-6 border-b border-slate-700">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Student Dashboard
            </h1>
            <p className="text-slate-400 mt-2 text-lg">Welcome back, {student?.name}</p>
          </div>
          <div className="flex items-center gap-3 mt-4 md:mt-0">
            <Link
              to="/attendence"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-full transition-all duration-300 shadow-lg shadow-blue-500/20 font-medium text-sm flex items-center gap-2"
            >
              📊 View Attendance Report
            </Link>
            <button
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-red-500 hover:text-white text-slate-300 border border-slate-600 px-6 py-2 rounded-full transition-all duration-300 shadow-lg hover:shadow-red-500/20 font-medium"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 to-purple-500"></div>

              <div className="flex justify-center mb-6">
                <div className="w-32 h-32 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-5xl font-bold shadow-lg shadow-indigo-500/30 border-4 border-slate-800">
                  {student?.name?.charAt(0).toUpperCase()}
                </div>
              </div>

              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-1">{student?.name}</h2>
                <p className="text-blue-400 font-mono font-medium">{student?.usn}</p>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Course</span>
                  <span className="text-lg text-slate-200 font-medium">{student?.course}</span>
                </div>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Phone</span>
                  <span className="text-lg text-slate-200 font-medium">{student?.phone}</span>
                </div>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col">
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Age</span>
                  <span className="text-lg text-slate-200 font-medium">{student?.age} Years</span>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Section */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full">
              <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-800/80">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </span>
                  Attendance History
                </h2>
                <div className="bg-slate-900 px-4 py-2 rounded-lg border border-slate-700">
                  <span className="text-sm text-slate-400">Total Classes: </span>
                  <span className="text-emerald-400 font-bold ml-1">{attendance.length}</span>
                </div>
              </div>

              <div className="p-6 flex-1 overflow-auto">
                {attendance.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-500 py-12">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    <p className="text-lg">No attendance records found.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr>
                          <th className="py-4 px-4 text-sm font-semibold text-slate-400 border-b border-slate-700/50 uppercase tracking-wider">Date</th>
                          <th className="py-4 px-4 text-sm font-semibold text-slate-400 border-b border-slate-700/50 uppercase tracking-wider">Period</th>
                          <th className="py-4 px-4 text-sm font-semibold text-slate-400 border-b border-slate-700/50 uppercase tracking-wider">Time Detected</th>
                          <th className="py-4 px-4 text-sm font-semibold text-slate-400 border-b border-slate-700/50 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700/30">
                        {attendance.map((record) => {
                          const recordDate = new Date(record.recognizedAt);
                          return (
                            <tr key={record._id} className="hover:bg-slate-700/20 transition-colors group">
                              <td className="py-4 px-4 whitespace-nowrap">
                                <div className="text-slate-300 font-medium">
                                  {recordDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                                </div>
                              </td>
                              <td className="py-4 px-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                  {record.period}
                                </span>
                              </td>
                              <td className="py-4 px-4 text-slate-400">
                                {recordDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                              </td>
                              <td className="py-4 px-4">
                                <span className="inline-flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 group-hover:animate-pulse"></span>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
