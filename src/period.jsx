import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Layout from './Layout';
import { FaSearch, FaClock, FaCamera, FaRobot } from 'react-icons/fa';

const Period = () => {
    const [courses, setCourses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [selection, setSelection] = useState({ course: '', semester: '', subject: '', period: '' });
    const [search, setSearch] = useState('');
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [recognizedStudent, setRecognizedStudent] = useState(null);
    const [attendanceList, setAttendanceList] = useState([]);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        axios.get('http://127.0.0.1:5001/api/courses').then(r => setCourses(r.data));
        axios.get('http://127.0.0.1:5001/api/students').then(r => setStudents(r.data));

        // Auto-start camera
        startCamera();
    }, []);

    useEffect(() => {
        if (selection.course) {
            axios.get(`http://127.0.0.1:5001/api/subjects?course=${selection.course}`).then(r => setSubjects(r.data));
        }
    }, [selection.course]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            setIsCameraActive(true);
            // Small timeout to ensure the element is ready if it was hidden
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            }, 100);
        } catch (err) {
            console.error("Camera access error:", err);
            alert("Could not access camera");
        }
    };

    const handleRecognize = async () => {
        if (!selection.course || !selection.subject || !selection.semester) {
            alert("Please select Course, Semester and Subject first!");
            return;
        }

        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL("image/jpeg");

        try {
            const response = await axios.post("http://127.0.0.1:5000/recognize", { image: imageData });
            const usn = response.data.usn;

            if (!usn || response.data.status === "Unknown") {
                alert("Face not recognized. Please try again.");
                return;
            }

            const student = students.find(s => s.usn.toLowerCase() === usn.toLowerCase());
            if (student) {
                setRecognizedStudent(student);
                console.log(student);
                if (!attendanceList.some(s => s.usn === student.usn)) {
                    setAttendanceList(prev => [...prev, {
                        ...student,
                        recognizedAt: new Date().toISOString()
                    }]);
                    console.log("attendance list", attendanceList)
                }
            }
        } catch (err) {
            console.error("Recognition error:", err);
            alert("Error during face recognition");
        }
    };

    const handleAutoDetect = () => {
        if (!selection.course || !selection.subject || !selection.semester) {
            alert("Please select Course, Semester and Subject first!");
            return;
        }
        const currentStudents = students.filter(s => s.course === selection.course && s.semester === selection.semester);
        if (currentStudents.length === 0) {
            alert("No students found for this course and semester.");
            return;
        }

        let delay = 0;
        currentStudents.forEach((student) => {
            delay += 600;
            setTimeout(() => {
                setRecognizedStudent(student);
                if (Math.random() > 0.25) { // 75% chance to be present
                    setAttendanceList(prev => {
                        if (!prev.some(s => s.usn === student.usn)) {
                            return [...prev, { ...student, recognizedAt: new Date().toISOString() }];
                        }
                        console.log("attendance list", attendanceList);
                        return prev;
                    });
                }
            }, delay);
        });
    };

    const toggleAttendance = (student) => {
        if (attendanceList.some(s => s.usn === student.usn)) {
            setAttendanceList(prev => prev.filter(s => s.usn !== student.usn));
        } else {
            setAttendanceList(prev => [...prev, { ...student, recognizedAt: new Date().toISOString() }]);
        }
    };

    const handleSaveAndSubmit = async () => {
        if (!selection.course || !selection.semester || (!selection.period && !selection.subject)) {
            alert("Please complete the session setup (Course, Semester, and Period/Subject)!");
            return;
        }
        if (attendanceList.length === 0) {
            alert("No attendance records to save!");
            return;
        }
        try {
            for (const record of attendanceList) {
                await axios.post("http://127.0.0.1:5001/api/periodwise-attendance", {
                    usn: record.usn,
                    recognizedAt: record.recognizedAt,
                    course: selection.course,
                    semester: selection.semester,
                    subject: selection.subject,
                    period: selection.period
                });
            }
            alert("Session saved and all student records updated successfully!");
            setAttendanceList([]);
            setRecognizedStudent(null);
        } catch (err) {
            console.error("Error saving attendance", err);
            alert("Failed to save some records");
        }
    };

    const periods = [
        { id: 'P1', time: '8:00–9:00' },
        { id: 'P2', time: '9:00–10:00' },
        { id: 'P3', time: '10:15–11:15' },
        { id: 'P4', time: '11:15–12:15' },
        { id: 'P5', time: '1:00–2:00' },
        { id: 'P6', time: '2:00–3:00' },
        { id: 'P7', time: '3:00–4:00' },
        { id: 'P8', time: '4:00–5:00' },
    ];

    const filteredStudents = students.filter(s =>
        s.course === selection.course &&
        s.semester === selection.semester &&
        s.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Layout title="Take Attendance" subtitle="Face recognition attendance for any period">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Session Setup */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-8">Session setup</h4>
                    <div className="grid grid-cols-3 gap-6 mb-12">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Course</label>
                            <select
                                className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                                value={selection.course}
                                onChange={(e) => {
                                    setSelection({ ...selection, course: e.target.value });
                                    setAttendanceList([]);
                                }}
                            >
                                <option value="">Select</option>
                                {courses.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Semester</label>
                            <select
                                className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                                value={selection.semester}
                                onChange={(e) => {
                                    setSelection({ ...selection, semester: e.target.value });
                                    setAttendanceList([]);
                                }}
                            >
                                <option value="">Select</option>
                                {['I', 'II', 'III', 'IV', 'V', 'VI'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Subject</label>
                            <select
                                className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                                value={selection.subject}
                                onChange={(e) => setSelection({ ...selection, subject: e.target.value })}
                            >
                                <option value="">Select</option>
                                {subjects.map(s => <option key={s._id} value={s.name}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">Select Period</h4>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-12">
                        {periods.map(p => (
                            <button
                                key={p.id}
                                onClick={() => setSelection({ ...selection, period: p.id })}
                                className={`p-6 rounded-2xl border-2 transition-all text-left group ${selection.period === p.id
                                    ? 'border-blue-600 bg-blue-50/50'
                                    : 'border-gray-50 hover:border-blue-100 hover:bg-blue-50/30'
                                    }`}
                            >
                                <span className={`block font-bold text-sm ${selection.period === p.id ? 'text-blue-600' : 'text-gray-800'}`}>{p.id} {p.time}</span>
                            </button>
                        ))}
                    </div>

                    {/* Face Recognition Section */}
                    <div className="border-t border-gray-100 pt-8">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Face recognition</h4>
                            <div className="flex gap-4">
                                <button
                                    onClick={handleAutoDetect}
                                    className="flex items-center gap-2 bg-gray-900 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-gray-800 transition-colors shadow-lg shadow-gray-200"
                                >
                                    <FaRobot />
                                    <span>Auto-detect All</span>
                                </button>
                                <button
                                    onClick={isCameraActive ? handleRecognize : startCamera}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100"
                                >
                                    <FaCamera />
                                    <span>{isCameraActive ? 'Recognize Face' : 'Start Camera'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="bg-gray-900 rounded-[2.5rem] aspect-video flex items-center justify-center relative overflow-hidden group border-4 border-gray-50 shadow-2xl">
                            <video
                                ref={videoRef}
                                autoPlay
                                muted
                                className={`w-full h-full object-cover ${!isCameraActive ? 'hidden' : ''}`}
                            />

                            {!isCameraActive && (
                                <div className="text-center">
                                    <div className="w-20 h-20 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white mb-4 mx-auto border border-white/20">
                                        <FaCamera className="text-2xl opacity-40" />
                                    </div>
                                    <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">Camera is inactive</p>
                                </div>
                            )}
                            <canvas ref={canvasRef} width="640" height="480" className="hidden"></canvas>

                            {recognizedStudent && (
                                <div className="absolute bottom-6 left-6 right-6 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex items-center gap-4 animate-slideUp">
                                    <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center text-white font-black">✓</div>
                                    <div>
                                        <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Scanning</p>
                                        <h5 className="text-white font-bold">{recognizedStudent.name}</h5>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Student List Sidebar */}
                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col h-[calc(100vh-12rem)]">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Class List</h4>
                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{attendanceList.length} / {filteredStudents.length}</span>
                    </div>

                    <div className="relative mb-6">
                        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search student..."
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl pl-12 pr-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors text-sm"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {filteredStudents.map((s, idx) => {
                            const isPresent = attendanceList.some(record => record.usn === s.usn);
                            return (
                                <div
                                    key={idx}
                                    onClick={() => toggleAttendance(s)}
                                    className={`p-4 rounded-2xl border cursor-pointer flex items-center gap-3 transition-colors ${isPresent
                                        ? 'border-blue-100 bg-blue-50/50'
                                        : 'border-gray-50 bg-white hover:bg-gray-50'
                                        }`}
                                >
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black ${isPresent ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                        {s.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h5 className={`font-bold text-sm truncate ${isPresent ? 'text-blue-900' : 'text-gray-800'}`}>{s.name}</h5>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate">{s.usn}</p>
                                    </div>
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${isPresent ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                        {isPresent ? '✓' : '—'}
                                    </div>
                                </div>
                            )
                        })}
                        {filteredStudents.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-12 opacity-30">
                                <FaSearch className="text-4xl mb-2" />
                                <p className="text-xs font-bold uppercase tracking-widest">Select course & semester</p>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleSaveAndSubmit}
                        className="w-full mt-6 bg-[#1E293B] text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:bg-[#0F172A] transition-colors"
                    >
                        Save & Submit Attendance
                    </button>
                </div>
            </div>
        </Layout>
    );
};

export default Period;
