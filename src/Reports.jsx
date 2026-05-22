import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaFilePdf } from 'react-icons/fa';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './App.css';
import Layout from './Layout';

const Reports = () => {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [attendanceData, setAttendanceData] = useState([]);
    const [allStudents, setAllStudents] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse && selectedSemester) {
            fetchSubjects();
            fetchStudents();
        } else {
            setSubjects([]);
            setSelectedSubject('');
            setAllStudents([]);
        }
    }, [selectedCourse, selectedSemester]);

    const fetchCourses = async () => {
        try {
            const res = await axios.get('http://localhost:5001/api/courses');
            setCourses(res.data);
        } catch (err) {
            console.error("Error fetching courses:", err);
        }
    };

    const fetchSubjects = async () => {
        try {
            // Fetch by course only — semester matching is optional to avoid empty dropdowns
            const res = await axios.get(`http://localhost:5001/api/subjects?course=${selectedCourse}`);
            setSubjects(res.data);
        } catch (err) {
            console.error("Error fetching subjects:", err);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await axios.get('http://localhost:5001/api/students');
            // Case-insensitive comparison to avoid BSC vs bsc mismatches
            const filtered = res.data.filter(s =>
                s.course?.toLowerCase() === selectedCourse?.toLowerCase() &&
                s.semester === selectedSemester
            );
            setAllStudents(filtered);
        } catch (err) {
            console.error("Error fetching students:", err);
        }
    };

    const handleSearch = async () => {
        if (!selectedCourse || !selectedSemester || !selectedSubject) {
            alert("Please select Course, Semester and Subject");
            return;
        }
        setLoading(true);
        try {
            // Fetch by subject (new records) AND by period (old records before schema update)
            const [bySubject, byPeriod] = await Promise.all([
                axios.get(`http://localhost:5001/api/periodwise-attendance?course=${selectedCourse}&semester=${selectedSemester}&subject=${encodeURIComponent(selectedSubject)}`),
                axios.get(`http://localhost:5001/api/periodwise-attendance?course=${selectedCourse}&semester=${selectedSemester}&period=${encodeURIComponent(selectedSubject)}`)
            ]);

            // Merge and deduplicate by _id
            const merged = [...bySubject.data, ...byPeriod.data];
            const unique = Array.from(new Map(merged.map(r => [r._id, r])).values());
            console.log(`Found ${unique.length} records (${bySubject.data.length} by subject + ${byPeriod.data.length} by period)`);
            setAttendanceData(unique);
        } catch (err) {
            console.error("Error fetching attendance data:", err);
            alert("Failed to fetch attendance data");
        } finally {
            setLoading(false);
        }
    };

    const generatePDF = () => {
        if (attendanceData.length === 0) {
            alert("No data available to export");
            return;
        }

        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.setTextColor(30, 42, 120);
        doc.text("Attendance Report", 105, 15, { align: 'center' });

        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`Course: ${selectedCourse}`, 14, 25);
        doc.text(`Semester: ${selectedSemester}`, 14, 32);
        doc.text(`Subject: ${selectedSubject}`, 14, 39);
        doc.text(`Date Generated: ${new Date().toLocaleDateString()}`, 14, 46);

        const tableColumn = ["Name", "USN", "Date", "Time"];
        const tableRows = [];

        attendanceData.forEach(log => {
            const dateObj = new Date(log.recognizedAt);
            tableRows.push([
                log.name,
                log.usn,
                dateObj.toLocaleDateString(),
                dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            ]);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 55,
            theme: 'grid',
            headStyles: { fillColor: [30, 42, 120], textColor: [255, 255, 255], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [245, 247, 250] },
            margin: { top: 55 },
        });

        doc.save(`Attendance_${selectedCourse}_Sem${selectedSemester}_${selectedSubject}.pdf`);
    };

    const renderDefaulters = () => {
        if (attendanceData.length === 0 || allStudents.length === 0) return null;

        const uniqueSessions = new Set(attendanceData.map(log => log.recognizedAt.split('T')[0])).size || 1;
        const maxSessions = Math.max(10, uniqueSessions); // Base denominator 10 for prototype

        return (
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm mb-8 animate-fadeIn">
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6">Student Overview & Defaulters</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allStudents.map((s, idx) => {
                        const count = attendanceData.filter(log => log.usn === s.usn).length;
                        const percentage = Math.min(100, Math.round((count / maxSessions) * 100));

                        let colorClass = "bg-green-50 border-green-100 text-green-700";
                        if (percentage < 50) colorClass = "bg-red-50 border-red-100 text-red-700";
                        else if (percentage < 75) colorClass = "bg-amber-50 border-amber-100 text-amber-700";

                        return (
                            <div key={idx} className={`p-4 rounded-2xl border flex items-center justify-between ${colorClass}`}>
                                <div>
                                    <h5 className="font-bold text-sm">{s.name}</h5>
                                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">{s.usn}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-black">{percentage}%</p>
                                    {percentage < 75 && <span className="text-[8px] font-black uppercase tracking-widest text-red-600 bg-red-100 px-2 py-0.5 rounded-sm">Defaulter</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <Layout title="Reports" subtitle="Export attendance reports to PDF">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm mb-8">
                <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-8">Filter records</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Course</label>
                        <select
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={selectedCourse}
                            onChange={(e) => setSelectedCourse(e.target.value)}
                        >
                            <option value="">Select Course</option>
                            {courses.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Semester</label>
                        <select
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                        >
                            <option value="">Select Semester</option>
                            {['I', 'II', 'III', 'IV', 'V', 'VI'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Subject</label>
                        <select
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            disabled={!subjects.length}
                        >
                            <option value="">Select Subject</option>
                            {subjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={handleSearch}
                        className="flex-1 bg-[#1E293B] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#0F172A] transition-colors"
                        disabled={loading}
                    >
                        {loading ? "Searching..." : "Search Records"}
                    </button>
                    <button
                        onClick={generatePDF}
                        className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${attendanceData.length > 0 ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                        disabled={attendanceData.length === 0}
                    >
                        Export to PDF
                    </button>
                </div>
            </div>



            {attendanceData.length > 0 && (
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm animate-fadeIn">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-6">Session Logs ({attendanceData.length})</h4>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-l-xl">Name</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">USN</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-r-xl">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {attendanceData.map((log, i) => (
                                    <tr key={i} className="hover:bg-gray-50/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-800">{log.name}</td>
                                        <td className="px-6 py-4 text-gray-500 font-bold text-xs uppercase tracking-wider">{log.usn}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium text-sm">{new Date(log.recognizedAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium text-sm">{new Date(log.recognizedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default Reports;
