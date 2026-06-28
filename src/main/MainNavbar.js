import React from 'react';
import './style.css';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Home from './Home';
import About from './About';
import Contact from './Contact';
import AdminLogin from './../admin/AdminLogin';
import StudentRegistration from './../student/StudentRegistration';
import StudentLogin from './../student/StudentLogin';
import FacultyLogin from './../faculty/FacultyLogin';
import FacultyRegistration from './../faculty/FacultyRegistration';

// Import dashboards and route protection
import ProtectedRoute from '../components/ProtectedRoute';
import StudentDashboard from '../student/StudentDashboard';
import FacultyDashboard from '../faculty/FacultyDashboard';
import AdminDashboard from '../admin/AdminDashboard';

export default function MainNavbar() {
  const location = useLocation();
  
  // Hide the main header and navigation menu when viewing a dashboard
  const isDashboard = location.pathname.toLowerCase().includes('dashboard');

  return (
    <div>
      {!isDashboard && (
        <div>
          <h2 align="center" style={{ color: 'red', marginTop: '20px' }}>STUDENT COURSE MANAGEMENT SYSTEM</h2>
          <nav>
            <ul>
              <Link to="/">Home</Link>
              <Link to="/AdminLogin">Admin Login</Link>
              <Link to="/FacultyLogin">Faculty Login</Link>
              <Link to="/FacultyRegistration">Faculty Registration</Link>
              <Link to="/StudentRegistration">Student Registration</Link>
              <Link to="/StudentLogin">Student Login</Link>
              <Link to="/about">About</Link>
              <Link to="/contact">Contact</Link>
            </ul>
          </nav>
        </div>
      )}

      <Routes>
        {/* Public Landing Pages */}
        <Route path='/' element={<Home />} exact />
        <Route path='/about' element={<About />} exact />
        <Route path='/contact' element={<Contact />} exact />
        <Route path='/AdminLogin' element={<AdminLogin />} exact />
        <Route path='/StudentRegistration' element={<StudentRegistration />} exact />
        <Route path='/StudentLogin' element={<StudentLogin />} exact />
        <Route path='/FacultyLogin' element={<FacultyLogin />} exact />
        <Route path='/FacultyRegistration' element={<FacultyRegistration />} exact />

        {/* Protected Dashboard Views */}
        <Route
          path='/studentdashboard'
          element={
            <ProtectedRoute allowedRoles={['ROLE_STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path='/facultydashboard'
          element={
            <ProtectedRoute allowedRoles={['ROLE_FACULTY']}>
              <FacultyDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path='/admindashboard'
          element={
            <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}
