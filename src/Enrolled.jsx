import "./App.css";
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import { FaPlus, FaSearch } from 'react-icons/fa';

const Enrolled = () => {
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', usn: '', course: '', semester: 'I', email: '', phone: '' });

  useEffect(() => {
    fetchStudents();
    fetchAttendance();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get('http://127.0.0.1:5001/api/students');
      setStudents(res.data);
    } catch (err) {
      console.error("Error fetching students:", err);
    }
  };

  const fetchAttendance = async () => {
      try {
          const res = await axios.get('http://127.0.0.1:5001/api/periodwise-attendance');
          setAttendanceData(res.data);
      } catch (err) {
          console.error("Error fetching attendance:", err);
      }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://127.0.0.1:5001/api/students', {
        name: newStudent.name,
        usn: newStudent.usn,
        course: newStudent.course,
        semester: newStudent.semester,
        phone: newStudent.phone,
        age: "20" // default for now
      });
      setShowAddModal(false);
      setNewStudent({ name: '', usn: '', course: '', semester: 'I', email: '', phone: '' });
      fetchStudents();
      alert("Student added successfully!");
    } catch (err) {
      alert("Failed to add student");
    }
  };

  const handleRemoveStudent = async (id) => {
      if(window.confirm("Are you sure you want to remove this student?")) {
          try {
              await axios.delete(`http://127.0.0.1:5001/api/students/${id}`);
              fetchStudents();
              alert("Student removed successfully!");
          } catch(err) {
              alert("Failed to remove student");
          }
      }
  };

  const filteredStudents = students.filter(s => 
    s.name?.toLowerCase().includes(search.toLowerCase()) || 
    s.usn?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout title="Students" subtitle="Add and manage student records">
      {/* Student Directory Card */}
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Student directory</h4>
            <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="relative flex-1 md:w-80">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input 
                        type="text"
                        placeholder="Search name / roll..."
                        className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl pl-12 pr-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="bg-white border-2 border-gray-100 text-gray-900 px-6 py-3 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                    <FaPlus className="text-xs" />
                    <span>Add Student</span>
                </button>
            </div>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="bg-gray-50/50">
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-l-xl">Name</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Roll No</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Course</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Semester</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Attendance</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-r-xl">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {filteredStudents.map((s, idx) => {
                        const studentAttendanceCount = attendanceData.filter(log => log.usn === s.usn).length;
                        const totalPeriods = 10; // Assume 10 for prototype, or fetch from period schedules
                        const attendancePercentage = Math.min(100, Math.round((studentAttendanceCount / totalPeriods) * 100));
                        
                        let colorClass = "bg-green-500";
                        let textClass = "text-green-600";
                        if (attendancePercentage < 50) {
                            colorClass = "bg-red-500";
                            textClass = "text-red-600";
                        } else if (attendancePercentage < 75) {
                            colorClass = "bg-yellow-500";
                            textClass = "text-yellow-600";
                        }

                        return (
                        <tr key={idx} className="hover:bg-gray-50/30 transition-colors">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center text-[10px] font-black">
                                        {s.name?.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <span className="font-bold text-gray-800">{s.name}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-gray-500 font-bold text-xs uppercase tracking-wider">{s.usn}</td>
                            <td className="px-6 py-4">
                                <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                                    {s.course}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-gray-500 font-medium text-sm">Sem {s.semester || 'I'}</td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 w-16 bg-gray-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${colorClass}`} style={{ width: `${attendancePercentage}%` }}></div>
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-wider ${textClass}`}>{attendancePercentage}%</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <button onClick={() => handleRemoveStudent(s._id)} className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-red-500 transition-colors">Remove</button>
                            </td>
                        </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden animate-slideUp">
                  <div className="p-8 pb-0 flex justify-between items-center">
                      <h3 className="text-xl font-black text-gray-900">Add new student</h3>
                      <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors text-2xl">&times;</button>
                  </div>
                  <form onSubmit={handleAddStudent} className="p-8 grid grid-cols-2 gap-6">
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Full Name</label>
                          <input 
                            type="text"
                            placeholder="Student full name"
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.name}
                            onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                          />
                      </div>
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Roll Number</label>
                          <input 
                            type="text"
                            placeholder="e.g. MCA/25/01"
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.usn}
                            onChange={(e) => setNewStudent({...newStudent, usn: e.target.value})}
                          />
                      </div>
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Course</label>
                          <select 
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.course}
                            onChange={(e) => setNewStudent({...newStudent, course: e.target.value})}
                          >
                              <option value="">Select Course</option>
                              <option value="MCA">MCA</option>
                              <option value="MSc CS">MSc CS</option>
                              <option value="Cyber Security">Cyber Security</option>
                          </select>
                      </div>
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Semester</label>
                          <select 
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.semester}
                            onChange={(e) => setNewStudent({...newStudent, semester: e.target.value})}
                          >
                              <option value="I">I</option>
                              <option value="II">II</option>
                              <option value="III">III</option>
                          </select>
                      </div>
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Email</label>
                          <input 
                            type="email"
                            placeholder="student@college.edu"
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.email}
                            onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                          />
                      </div>
                      <div className="col-span-1">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Phone</label>
                          <input 
                            type="text"
                            placeholder="9XXXXXXXXX"
                            className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors"
                            value={newStudent.phone}
                            onChange={(e) => setNewStudent({...newStudent, phone: e.target.value})}
                          />
                      </div>
                      <div className="col-span-2 flex gap-4 mt-4">
                          <button 
                            type="button"
                            onClick={() => setShowAddModal(false)}
                            className="flex-1 bg-gray-50 text-gray-900 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-100 transition-colors"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit"
                            className="flex-1 bg-white border-2 border-gray-100 text-gray-900 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-gray-50 transition-colors"
                          >
                              Save Student
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </Layout>
  );
};

export default Enrolled;
