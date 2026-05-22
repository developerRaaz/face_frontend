import "./App.css";
import axios from 'axios';
import React, { useState, useEffect, useRef } from 'react';
import Layout from './Layout';

const Addstudent = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [student, setStudent] = useState({
    name: '',
    usn: '',
    age: '',
    course: '',
    semester: 'I',
    phone: ''
  });

  const [courses, setCourses] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5001/api/courses')
      .then(res => setCourses(res.data))
      .catch(err => console.error("Error fetching courses:", err));
  }, []);

  useEffect(() => {
    const getCameraStream = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Error accessing webcam: ", err);
      }
    };

    getCameraStream();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      }
    };
  }, []);

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const captureAndSend = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!student.name || !student.usn || !student.age || !student.course || !student.phone) {
      alert("Please fill in all student details.");
      return;
    }

    if (video && canvas) {
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = canvas.toDataURL('image/jpeg');

      try {
        const response = await axios.post('http://127.0.0.1:5000/enroll', {
          usn: student.usn,
          image: imageData
        });

        alert(response.data.message);

        const dataResponse = await axios.post('http://127.0.0.1:5001/api/students', student);

        console.log('Student DB response:', dataResponse.data.message);

        alert('Student enrolled successfully!');
        setStudent({ name: '', age: '', course: '', phone: '', usn: '', semester: 'I' });

      } catch (err) {
        console.error('Error sending data to backend:', err);
        alert(err.response?.data?.message || "Failed to enroll student.");
      }
    }
  };

  return (
    <Layout title="Add Student" subtitle="Enroll new students with face data">
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Form Section */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-8">Student details</h4>
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Full Name</label>
                <input type="text" name="name" value={student.name} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors" placeholder="Enter student name" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">USN / Roll No</label>
                <input type="text" name="usn" value={student.usn} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors" placeholder="e.g. MCA/25/01" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Age</label>
                <input type="text" name="age" value={student.age} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors" placeholder="Enter age" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Course</label>
                <select name="course" value={student.course} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors">
                  <option value="">Select Course</option>
                  {courses.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Semester</label>
                <select name="semester" value={student.semester} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors">
                  <option value="I">I</option>
                  <option value="II">II</option>
                  <option value="III">III</option>
                  <option value="IV">IV</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Phone Number</label>
                <input type="text" name="phone" value={student.phone} onChange={handleChange} className="w-full bg-gray-50 border-2 border-gray-50 rounded-xl px-4 py-3 font-bold text-gray-800 focus:border-blue-100 transition-colors" placeholder="9XXXXXXXXX" />
              </div>
            </div>
          </div>

          {/* Camera Section */}
          <div>
            <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-8">Face enrollment</h4>
            <div className="bg-gray-900 rounded-[2.5rem] aspect-video relative overflow-hidden mb-8 border-4 border-gray-50 shadow-xl">
              <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
              <canvas ref={canvasRef} width="640" height="480" className="hidden"></canvas>
              <div className="absolute inset-0 border-[20px] border-black/20 pointer-events-none"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-white/50 border-dashed rounded-full pointer-events-none animate-pulse"></div>
            </div>
            <button
              onClick={captureAndSend}
              className="w-full bg-[#1E293B] text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-gray-200 hover:bg-[#0F172A] transition-all transform active:scale-95"
            >
              Enroll Student Face
            </button>
            <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-6">
              Ensure student is facing the camera directly in good lighting
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Addstudent;
