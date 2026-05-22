import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';

const Layout = ({ children, title, subtitle }) => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit', 
            hour12: true 
        }).toLowerCase();
    };

    return (
        <div className="flex min-h-screen bg-[#F8FAFC]">
            <Sidebar />
            <div className="flex-1 ml-72 p-8">
                {/* Header */}
                <header className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
                        <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border border-blue-100 shadow-sm">
                            Admin + Teacher
                        </div>
                        <div className="text-gray-900 font-mono text-sm bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
                            {formatTime(currentTime)}
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main>
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Layout;
