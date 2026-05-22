import "./App.css";
import { FaUserGraduate, FaClipboardList, FaUsers } from "react-icons/fa";
import { Link } from 'react-router-dom';
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import Layout from './Layout';

const DashboardHome = () => {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCourses: 0,
        todayAttendance: '0/0',
        activeSessions: 2
    });

    const [recentAttendance, setRecentAttendance] = useState([]);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [studentsRes, coursesRes, attendanceRes] = await Promise.all([
                    axios.get('http://localhost:5001/api/students'),
                    axios.get('http://localhost:5001/api/courses'),
                    axios.get('http://localhost:5001/api/periodwise-attendance')
                ]);

                setStats({
                    totalStudents: studentsRes.data.length,
                    totalCourses: coursesRes.data.length,
                    todayAttendance: `${attendanceRes.data.length}/${studentsRes.data.length}`,
                    activeSessions: 2
                });

                setRecentAttendance(attendanceRes.data.slice(0, 5));
            } catch (err) {
                console.error("Error fetching stats:", err);
            }
        };
        fetchStats();
    }, []);

    const statCards = [
        { title: 'Total Students', value: stats.totalStudents, icon: <FaUsers className="text-blue-600" />, bg: 'bg-blue-50' },
        { title: 'Total Courses', value: stats.totalCourses, icon: <FaUserGraduate className="text-purple-600" />, bg: 'bg-purple-50' },
        { title: 'Today Attendance', value: stats.todayAttendance, icon: <FaClipboardList className="text-green-600" />, bg: 'bg-green-50' },
        { title: 'Active Sessions', value: stats.activeSessions, icon: <FaUsers className="text-orange-600" />, bg: 'bg-orange-50' },
    ];

    return (
        <Layout title="Dashboard" subtitle="Welcome back, Teacher Admin">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map((card, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">{card.title}</p>
                                <h3 className="text-3xl font-black text-gray-900 mt-2">{card.value}</h3>
                            </div>
                            <div className={`${card.bg} p-3 rounded-2xl`}>
                                {card.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Activity Table */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Recent attendance sessions</h4>
                        <Link to="/Reports" className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline">View all</Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-l-xl">Course</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Period</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Attendance</th>
                                    <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-r-xl">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {recentAttendance.map((session, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-800">{session.course || 'MCA'}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium text-sm">{session.period || 'Period 1'}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-blue-500" style={{ width: '85%' }}></div>
                                                </div>
                                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">1/7</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">Active</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-6">
                    <div className="bg-[#1E293B] p-8 rounded-3xl text-white shadow-xl shadow-gray-200">
                        <h4 className="text-sm font-bold uppercase tracking-wider mb-6 opacity-60">Quick Actions</h4>
                        <div className="grid grid-cols-1 gap-4">
                            <Link to="/Period" className="group flex items-center justify-between p-4 bg-white/10 rounded-2xl hover:bg-white/20 transition-colors">
                                <span className="font-bold text-sm">Take Attendance</span>
                                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center group-hover:translate-x-1 transition-transform">→</div>
                            </Link>
                            <Link to="/Addstudent" className="group flex items-center justify-between p-4 bg-white/10 rounded-2xl hover:bg-white/20 transition-colors">
                                <span className="font-bold text-sm">Enroll New Student</span>
                                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center group-hover:translate-x-1 transition-transform">→</div>
                            </Link>
                        </div>
                    </div>

                    <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-100 relative overflow-hidden group cursor-pointer">
                        <div className="relative z-10">
                            <h4 className="text-sm font-bold uppercase tracking-wider mb-2">New Update!</h4>
                            <p className="text-xs font-medium opacity-80 leading-relaxed">The new face recognition algorithm is now 40% faster.</p>
                        </div>
                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export { DashboardHome };

export const SubjectDetail = () => {
    return (
        <Layout title="Subject Detail" subtitle="Subject attendance view">
            <div className="p-8 bg-white rounded-3xl">
                <h3>This feature is being updated. Please use the Reports or Period tab.</h3>
            </div>
        </Layout>
    );
};
