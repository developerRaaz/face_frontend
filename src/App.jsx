import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import AttendenceChart from "./AttendenceChart"
import Front from './frontpage';
import { DashboardHome, SubjectDetail } from './dashboard';
import Addstudent from './Addstudent';
import Enrolled from './Enrolled';
import Signin from './signin';
import Period from './period';
import StudentDashboard from './StudentDashboard';
import ManageCourses from './ManageCourses';
import Reports from './Reports';

function App() {
  return (
    <>

      <Router>
        <Routes>
          {/* <Route path="/" element={<Front />} /> */}
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/attendence" element={<AttendenceChart />} />
          <Route path="/dashboard/subject/:subject" element={<SubjectDetail />} />
          <Route path="/Addstudent" element={<Addstudent />} />
          <Route path="/Enrolled" element={<Enrolled />} />
          <Route path="/" element={<Signin />} />
          <Route path="/Period" element={<Period />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/manage-courses" element={<ManageCourses />} />
          <Route path="/Reports" element={<Reports />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;