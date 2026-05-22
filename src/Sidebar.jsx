import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaHome, FaBook, FaUsers, FaClipboardList, FaFileAlt, FaSignOutAlt, FaGraduationCap, FaChartBar } from 'react-icons/fa';

const Sidebar = () => {
    const location = useLocation();
    const currentPath = location.pathname;

    const menuItems = [
        {
            section: 'MAIN', items: [
                { name: 'Dashboard', path: '/dashboard', icon: <FaHome /> },
            ]
        },
        {
            section: 'ACADEMIC', items: [
                { name: 'Courses', path: '/manage-courses', icon: <FaBook /> },
                { name: 'Students', path: '/Enrolled', icon: <FaUsers /> },
                { name: 'Attendance', path: '/Period', icon: <FaClipboardList /> },
            ]
        },
        {
            section: 'REPORTS', items: [
                { name: 'Analytics', path: '/attendence', icon: <FaChartBar /> },
                { name: 'Reports', path: '/Reports', icon: <FaFileAlt /> },
            ]
        }
    ];

    return (
        <div className="w-72 bg-[#0F172A] text-gray-400 flex flex-col h-screen fixed left-0 top-0 overflow-y-auto">
            {/* Header */}
            <div className="p-6 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-blue-900/20">
                    <FaGraduationCap />
                </div>
                <div>
                    <h2 className="text-white font-bold leading-tight">CS Dept</h2>
                    <p className="text-[10px] uppercase tracking-wider text-gray-500">Attendance System</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-4">
                {menuItems.map((group, idx) => (
                    <div key={idx} className="mb-8">
                        <p className="px-4 text-[11px] font-bold text-gray-500 mb-2 tracking-widest">{group.section}</p>
                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const isActive = currentPath === item.path;
                                return (
                                    <Link key={item.path} to={item.path}>
                                        <button className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${isActive
                                            ? 'bg-blue-600/10 text-blue-500 shadow-[inset_0px_0px_10px_rgba(59,130,246,0.1)]'
                                            : 'hover:bg-white/5 hover:text-gray-200'
                                            }`}>
                                            <span className={`text-lg ${isActive ? 'text-blue-500' : 'group-hover:text-blue-400'}`}>
                                                {item.icon}
                                            </span>
                                            <span className="font-medium text-sm">{item.name}</span>
                                            {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0px_0px_8px_#3b82f6]" />}
                                        </button>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom Profile */}
            <div className="p-4 mt-auto">
                <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-3 border border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                        AD
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <h4 className="text-white text-sm font-bold truncate">Admin</h4>
                        <p className="text-[10px] text-gray-500 truncate">Admin + Teacher</p>
                    </div>
                </div>
                <Link to="/" className="flex items-center justify-center gap-2 mt-4 text-red-400 hover:text-red-300 transition-colors text-xs font-bold uppercase tracking-wider py-2">
                    <FaSignOutAlt />
                    <span>Sign Out</span>
                </Link>
            </div>
        </div>
    );
};

export default Sidebar;
