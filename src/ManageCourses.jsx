import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaPlus, FaArrowDown } from 'react-icons/fa';
import Layout from './Layout';

const ManageCourses = () => {
    const [courses, setCourses] = useState([]);
    const [allSubjects, setAllSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [newSubject, setNewSubject] = useState({ name: '', code: '', course: 'MCA', semester: 'I' });
    const [deleteCourseId, setDeleteCourseId] = useState('');
    const [isAddingCourse, setIsAddingCourse] = useState(false);
    const [newCourseName, setNewCourseName] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [courseRes, subjectRes, studentRes] = await Promise.all([
                axios.get('http://localhost:5001/api/courses'),
                axios.get('http://localhost:5001/api/subjects'),
                axios.get('http://localhost:5001/api/students')
            ]);
            setCourses(courseRes.data);
            setAllSubjects(subjectRes.data);
            setStudents(studentRes.data);
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    const handleAddSubject = async (e) => {
        e.preventDefault();
        if (!newSubject.course) {
            alert("Please select a course");
            return;
        }
        try {
            await axios.post('http://localhost:5001/api/subjects', newSubject);
            setNewSubject({ name: '', code: '', course: 'MCA', semester: 'I' });
            fetchData();
            alert("Subject added successfully!");
        } catch (err) {
            alert("Failed to add subject");
        }
    };

    const handleDeleteCourse = async () => {
        if (!deleteCourseId) {
            alert("Please select a course to delete");
            return;
        }
        if (!window.confirm("Are you sure you want to delete this course and all its subjects?")) {
            return;
        }
        try {
            await axios.delete(`http://localhost:5001/api/courses/${deleteCourseId}`);
            setDeleteCourseId('');
            fetchData();
            alert("Course deleted successfully!");
        } catch (err) {
            alert("Failed to delete course");
        }
    };

    const handleAddCourse = async () => {
        if (!newCourseName) {
            alert("Please enter a course name");
            return;
        }
        try {
            await axios.post('http://localhost:5001/api/courses', { name: newCourseName, code: '' });
            setNewCourseName('');
            setIsAddingCourse(false);
            fetchData();
            alert("Course added successfully!");
        } catch (err) {
            alert("Failed to add course");
        }
    };

    return (
        <Layout title="Courses" subtitle="Manage courses and academic structure">
            {/* Courses Grid */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200 mb-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[15px] font-bold text-gray-800">Manage courses & subjects</h4>
                    <div className="flex items-center gap-3">
                        {isAddingCourse ? (
                            <>
                                <input 
                                    type="text" 
                                    placeholder="Course Name" 
                                    className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-[13px] text-gray-800 focus:outline-none focus:border-blue-500"
                                    value={newCourseName}
                                    onChange={(e) => setNewCourseName(e.target.value)}
                                />
                                <button onClick={handleAddCourse} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-[13px] hover:bg-blue-700 transition-colors">
                                    Save
                                </button>
                                <button onClick={() => setIsAddingCourse(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold text-[13px] hover:bg-gray-300 transition-colors">
                                    Cancel
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setIsAddingCourse(true)} className="bg-white border border-gray-300 text-gray-800 px-4 py-2 rounded-lg font-bold text-[13px] hover:bg-gray-50 transition-colors flex items-center gap-2">
                                <span>+ Add Course</span>
                            </button>
                        )}
                        <select 
                            className="bg-white border border-red-200 rounded-lg px-4 py-2 text-[13px] text-gray-800 focus:outline-none focus:border-red-500 transition-colors appearance-none"
                            value={deleteCourseId}
                            onChange={(e) => setDeleteCourseId(e.target.value)}
                        >
                            <option value="">Select Course to Delete</option>
                            {courses.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <button onClick={handleDeleteCourse} className="bg-red-500 border border-red-600 text-white px-4 py-2 rounded-lg font-bold text-[13px] hover:bg-red-600 transition-colors">
                            Delete Course
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {courses.map((course, idx) => {
                        const courseSubjects = allSubjects.filter(s => s.course === course.name);
                        const courseStudents = students.filter(s => s.course === course.name).length;
                        return (
                            <div key={idx} className="p-6 rounded-xl border border-gray-200 bg-white">
                                <div className="mb-6">
                                    <h5 className="text-[17px] font-bold text-gray-800">{course.name}</h5>
                                    <p className="text-[12px] text-gray-500 mt-1">
                                        {courseSubjects.length} subjects · {courseStudents} students
                                    </p>
                                </div>
                                <div className="space-y-0">
                                    {courseSubjects.map((sub, sIdx) => (
                                        <div key={sIdx} className="py-3 border-b border-gray-100 text-[13px] font-medium text-gray-700 last:border-0">
                                            {sub.name}
                                        </div>
                                    ))}
                                    {courseSubjects.length === 0 && (
                                        <p className="text-xs text-gray-400 italic">No subjects added</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Add Subject Form */}
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm relative mb-12">
                <div className="flex justify-between items-center mb-8">
                    <h4 className="text-[15px] font-bold text-gray-800">Add new subject</h4>
                    <button onClick={handleAddSubject} className="bg-white border border-gray-300 text-gray-800 px-5 py-2 rounded-lg font-bold text-[13px] hover:bg-gray-50 transition-colors flex items-center gap-2">
                        <span>+ Add Subject</span>
                    </button>
                </div>

                <form onSubmit={handleAddSubject} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 pb-4">
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">COURSE</label>
                        <select 
                            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-[14px] text-gray-800 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            value={newSubject.course}
                            onChange={(e) => setNewSubject({...newSubject, course: e.target.value})}
                        >
                            <option value="">Select Course</option>
                            {courses.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">SEMESTER</label>
                        <select 
                            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-[14px] text-gray-800 focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            value={newSubject.semester}
                            onChange={(e) => setNewSubject({...newSubject, semester: e.target.value})}
                        >
                            <option value="I">I</option>
                            <option value="II">II</option>
                            <option value="III">III</option>
                            <option value="IV">IV</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">SUBJECT NAME</label>
                        <input 
                            type="text"
                            placeholder="e.g. Data Structures"
                            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-[14px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                            value={newSubject.name}
                            onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                        />
                    </div>
                    <div>
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-2">SUBJECT CODE</label>
                        <input 
                            type="text"
                            placeholder="e.g. MCA-DS-101"
                            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-[14px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                            value={newSubject.code}
                            onChange={(e) => setNewSubject({...newSubject, code: e.target.value})}
                        />
                    </div>
                </form>

                {/* Circle Down Arrow Button */}
                <div onClick={handleAddSubject} className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full border border-gray-200 shadow-sm flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors text-gray-400">
                    <FaArrowDown />
                </div>
            </div>

        </Layout>
    );
};

export default ManageCourses;
