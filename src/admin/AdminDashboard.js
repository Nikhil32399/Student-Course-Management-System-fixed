import React, { useState, useEffect } from 'react';
import API from '../services/api';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Data states
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [courses, setCourses] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  // Search filter queries
  const [searchQuery, setSearchQuery] = useState('');
  const [enrollSearchQuery, setEnrollSearchQuery] = useState('');
  const [announceSearchQuery, setAnnounceSearchQuery] = useState('');

  // Form states
  const [studentForm, setStudentForm] = useState({ fullname: '', email: '', rollNumber: '', password: '', gender: '', dateOfBirth: '', branch: '', location: '', contact: '', semester: 1 });
  const [facultyForm, setFacultyForm] = useState({ facultyId: '', fullname: '', email: '', password: '', department: '', designation: '', contact: '' });
  const [courseForm, setCourseForm] = useState({ courseCode: '', courseName: '', credits: 3, department: '', facultyId: '' });
  const [enrollmentForm, setEnrollmentForm] = useState({ studentId: '', courseId: '' });
  const [announcementForm, setAnnouncementForm] = useState({ title: '', message: '', targetRole: 'ALL' });
  const [adminProfile, setAdminProfile] = useState({ id: '', fullname: '', email: '', username: '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  const [editingId, setEditingId] = useState(null);
  const [notifEditingId, setNotifEditingId] = useState(null);

  const user = JSON.parse(localStorage.getItem('user'));
  const adminName = user ? user.fullname : 'Administrator';
  const adminId = user ? user.id : null;

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'students') fetchStudents();
    if (activeTab === 'faculty') fetchFaculty();
    if (activeTab === 'courses') fetchCourses();
    if (activeTab === 'complaints') fetchComplaints();
    if (activeTab === 'enrollments') {
      fetchEnrollments();
      fetchStudents();
      fetchCourses();
    }
    if (activeTab === 'announcements') fetchAnnouncements();
    if (activeTab === 'profile') fetchAdminProfile();
  }, [activeTab]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/dashboard');
      setStats(response.data);
      // Fetch announcements to show on overview
      const notifResponse = await API.get('/api/admin/notifications');
      setAnnouncements(notifResponse.data);
    } catch (err) {
      setError('Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/students');
      setStudents(response.data);
    } catch (err) {
      setError('Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/faculty');
      setFaculty(response.data);
    } catch (err) {
      setError('Failed to load faculty.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/courses');
      setCourses(response.data);
    } catch (err) {
      setError('Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/complaints');
      setComplaints(response.data);
    } catch (err) {
      setError('Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/enrollments');
      setEnrollments(response.data);
    } catch (err) {
      setError('Failed to load enrollments.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const response = await API.get('/api/admin/notifications');
      setAnnouncements(response.data);
    } catch (err) {
      setError('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdminProfile = async () => {
    if (!adminId) return;
    setLoading(true);
    try {
      const response = await API.get(`/api/admin/profile/${adminId}`);
      setAdminProfile(response.data);
    } catch (err) {
      setError('Failed to load admin profile.');
    } finally {
      setLoading(false);
    }
  };

  // Student Actions
  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await API.put(`/api/admin/students/${editingId}`, studentForm);
        setSuccess('Student updated successfully.');
      } else {
        await API.post('/api/admin/students', studentForm);
        setSuccess('Student created successfully.');
      }
      setStudentForm({ fullname: '', email: '', rollNumber: '', password: '', gender: '', dateOfBirth: '', branch: '', location: '', contact: '', semester: 1 });
      setEditingId(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data || 'Failed to submit student record.');
    }
  };

  const handleStudentDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await API.delete(`/api/admin/students/${id}`);
        setSuccess('Student deleted successfully.');
        fetchStudents();
      } catch (err) {
        setError('Failed to delete student.');
      }
    }
  };

  // Faculty Actions
  const handleFacultySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await API.put(`/api/admin/faculty/${editingId}`, facultyForm);
        setSuccess('Faculty member updated successfully.');
      } else {
        await API.post('/api/admin/faculty', facultyForm);
        setSuccess('Faculty member created successfully.');
      }
      setFacultyForm({ facultyId: '', fullname: '', email: '', password: '', department: '', designation: '', contact: '' });
      setEditingId(null);
      fetchFaculty();
    } catch (err) {
      setError(err.response?.data || 'Failed to submit faculty record.');
    }
  };

  const handleFacultyDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this faculty member?')) {
      try {
        await API.delete(`/api/admin/faculty/${id}`);
        setSuccess('Faculty deleted successfully.');
        fetchFaculty();
      } catch (err) {
        setError('Failed to delete faculty member.');
      }
    }
  };

  // Course Actions
  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        courseCode: courseForm.courseCode,
        courseName: courseForm.courseName,
        credits: courseForm.credits,
        department: courseForm.department,
        faculty: courseForm.facultyId ? { id: parseInt(courseForm.facultyId) } : null
      };
      if (editingId) {
        await API.put(`/api/admin/courses/${editingId}`, payload);
        setSuccess('Course updated successfully.');
      } else {
        await API.post('/api/admin/courses', payload);
        setSuccess('Course created successfully.');
      }
      setCourseForm({ courseCode: '', courseName: '', credits: 3, department: '', facultyId: '' });
      setEditingId(null);
      fetchCourses();
    } catch (err) {
      setError(err.response?.data || 'Failed to submit course.');
    }
  };

  const handleCourseDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await API.delete(`/api/admin/courses/${id}`);
        setSuccess('Course deleted successfully.');
        fetchCourses();
      } catch (err) {
        setError('Failed to delete course.');
      }
    }
  };

  // Enrollment Actions
  const handleEnrollmentSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!enrollmentForm.studentId || !enrollmentForm.courseId) {
      setError('Please select both a student and a course.');
      return;
    }
    try {
      await API.post(`/api/admin/enroll?studentId=${enrollmentForm.studentId}&courseId=${enrollmentForm.courseId}`);
      setSuccess('Student enrolled in course successfully.');
      setEnrollmentForm({ studentId: '', courseId: '' });
      fetchEnrollments();
    } catch (err) {
      setError(err.response?.data || 'Failed to enroll student.');
    }
  };

  const handleEnrollmentDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this enrollment?')) {
      try {
        await API.delete(`/api/admin/enroll/${id}`);
        setSuccess('Enrollment deleted successfully.');
        fetchEnrollments();
      } catch (err) {
        setError('Failed to delete enrollment.');
      }
    }
  };

  // Announcement Actions
  const handleAnnouncementSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (notifEditingId) {
        await API.put(`/api/admin/notifications/${notifEditingId}`, announcementForm);
        setSuccess('Announcement updated successfully.');
      } else {
        await API.post('/api/admin/notifications', announcementForm);
        setSuccess('Announcement broadcasted successfully.');
      }
      setAnnouncementForm({ title: '', message: '', targetRole: 'ALL' });
      setNotifEditingId(null);
      fetchAnnouncements();
    } catch (err) {
      setError('Failed to submit announcement.');
    }
  };

  const handleAnnouncementDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this announcement?')) {
      try {
        await API.delete(`/api/admin/notifications/${id}`);
        setSuccess('Announcement deleted successfully.');
        fetchAnnouncements();
      } catch (err) {
        setError('Failed to delete announcement.');
      }
    }
  };

  // Profile Actions
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.put(`/api/admin/profile/${adminId}`, adminProfile);
      setSuccess('Profile details updated successfully.');
      
      const updatedUser = { ...user, fullname: adminProfile.fullname };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      setError('Failed to update profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    try {
      await API.post(`/api/admin/profile/change-password/${adminId}`, {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      setSuccess('Password changed successfully.');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data || 'Failed to change password. Make sure current password is correct.');
    }
  };

  // Resolve Complaint
  const handleResolveComplaint = async (id) => {
    try {
      await API.post(`/api/admin/complaints/${id}/resolve`);
      setSuccess('Complaint status updated to RESOLVED.');
      fetchComplaints();
    } catch (err) {
      setError('Failed to resolve complaint.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div class="container-fluid">
      <div class="row">
        {/* Sidebar */}
        <div class="col-md-2 sidebar p-0 shadow-sm bg-dark min-vh-100">
          <div class="d-flex flex-column py-3 align-items-center border-bottom border-secondary mb-3 text-white">
            <h5 class="fw-bold mb-0">{adminName}</h5>
            <span class="text-secondary small mt-1">Admin Portal</span>
          </div>
          <ul class="nav flex-column">
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'overview' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('overview')}>
                <i class="bi bi-speedometer2 me-2"></i> Overview
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'students' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('students')}>
                <i class="bi bi-people me-2"></i> Students
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'faculty' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('faculty')}>
                <i class="bi bi-person-workspace me-2"></i> Faculty
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'courses' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => { setActiveTab('courses'); fetchFaculty(); }}>
                <i class="bi bi-journal-bookmark-fill me-2"></i> Courses
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'enrollments' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('enrollments')}>
                <i class="bi bi-clipboard-check me-2"></i> Enrollments
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'announcements' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('announcements')}>
                <i class="bi bi-megaphone me-2"></i> Announcements
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'complaints' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('complaints')}>
                <i class="bi bi-exclamation-triangle me-2"></i> Complaints
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'profile' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('profile')}>
                <i class="bi bi-person-circle me-2"></i> Profile Settings
              </button>
            </li>
            <li class="nav-item mt-4">
              <button class="nav-link w-100 text-start border-0 bg-transparent text-danger py-2" onClick={handleLogout}>
                <i class="bi bi-box-arrow-right me-2"></i> Logout
              </button>
            </li>
          </ul>
        </div>

        {/* Dashboard Area */}
        <div class="col-md-10 p-4 bg-light min-vh-100">
          {error && <div class="alert alert-danger alert-dismissible fade show">{error}<button type="button" class="btn-close" onClick={() => setError('')}></button></div>}
          {success && <div class="alert alert-success alert-dismissible fade show">{success}<button type="button" class="btn-close" onClick={() => setSuccess('')}></button></div>}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>System Overview</h3>
              <div class="row g-3 mb-4">
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-primary border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Students</h6>
                        <h3 class="fw-bold mb-0">{stats.students || 0}</h3>
                      </div>
                      <div class="bg-primary-subtle text-primary p-2 rounded">
                        <i class="bi bi-people-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-success border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Faculty</h6>
                        <h3 class="fw-bold mb-0">{stats.faculty || 0}</h3>
                      </div>
                      <div class="bg-success-subtle text-success p-2 rounded">
                        <i class="bi bi-person-workspace" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-warning border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Courses</h6>
                        <h3 class="fw-bold mb-0">{stats.courses || 0}</h3>
                      </div>
                      <div class="bg-warning-subtle text-warning p-2 rounded">
                        <i class="bi bi-book-half" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-danger border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Complaints</h6>
                        <h3 class="fw-bold mb-0">{stats.pendingComplaints || 0}</h3>
                      </div>
                      <div class="bg-danger-subtle text-danger p-2 rounded">
                        <i class="bi bi-exclamation-octagon-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row g-3">
                <div class="col-md-6">
                  <div class="card p-4 border-0 shadow-sm h-100">
                    <h5 class="fw-bold mb-3">Finance Overview</h5>
                    <div class="d-flex justify-content-around align-items-center py-3">
                      <div class="text-center">
                        <h6 class="text-secondary mb-1">Fees Collected</h6>
                        <h4 class="text-success fw-bold">₹{stats.totalCollected?.toLocaleString() || 0}</h4>
                      </div>
                      <div class="border-end" style={{ height: '50px' }}></div>
                      <div class="text-center">
                        <h6 class="text-secondary mb-1">Outstanding Dues</h6>
                        <h4 class="text-danger fw-bold">₹{stats.totalDue?.toLocaleString() || 0}</h4>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="card p-4 border-0 shadow-sm h-100">
                    <h5 class="fw-bold mb-3">Recent Announcements</h5>
                    {announcements.length === 0 ? (
                      <p class="text-secondary small">No recent announcements posted.</p>
                    ) : (
                      <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                        {announcements.slice(-3).reverse().map(a => (
                          <div key={a.id} class="border-bottom pb-2 mb-2">
                            <div class="d-flex justify-content-between align-items-center">
                              <h6 class="fw-bold mb-0 text-primary">{a.title}</h6>
                              <span class="badge bg-secondary small">{a.targetRole}</span>
                            </div>
                            <p class="text-secondary small mb-0">{a.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}
          {activeTab === 'students' && (
            <div>
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h3 class="fw-bold mb-0" style={{ fontFamily: 'Outfit' }}>Manage Students</h3>
                <button class="btn btn-primary" data-bs-toggle="collapse" data-bs-target="#studentFormCollapse">
                  <i class="bi bi-plus-circle me-1"></i> Add New Student
                </button>
              </div>

              <div class="collapse mb-4" id="studentFormCollapse">
                <div class="card p-4 border-0 shadow-sm">
                  <h5 class="fw-bold mb-3">{editingId ? 'Edit Student Details' : 'Register New Student'}</h5>
                  <form onSubmit={handleStudentSubmit} class="row g-3">
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Full Name</label>
                      <input type="text" class="form-control" value={studentForm.fullname} onChange={(e) => setStudentForm({ ...studentForm, fullname: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Email</label>
                      <input type="email" class="form-control" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Roll Number</label>
                      <input type="text" class="form-control" value={studentForm.rollNumber} onChange={(e) => setStudentForm({ ...studentForm, rollNumber: e.target.value })} required />
                    </div>
                    {!editingId && (
                      <div class="col-md-4">
                        <label class="form-label small fw-semibold">Password</label>
                        <input type="password" class="form-control" placeholder="Default: password" value={studentForm.password} onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })} />
                      </div>
                    )}
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Gender</label>
                      <select class="form-select" value={studentForm.gender} onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })} required>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Date of Birth</label>
                      <input type="date" class="form-control" value={studentForm.dateOfBirth} onChange={(e) => setStudentForm({ ...studentForm, dateOfBirth: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Branch</label>
                      <input type="text" class="form-control" placeholder="e.g. CSE" value={studentForm.branch} onChange={(e) => setStudentForm({ ...studentForm, branch: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Semester</label>
                      <input type="number" class="form-control" min="1" max="8" value={studentForm.semester} onChange={(e) => setStudentForm({ ...studentForm, semester: parseInt(e.target.value) })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Location</label>
                      <input type="text" class="form-control" value={studentForm.location} onChange={(e) => setStudentForm({ ...studentForm, location: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Contact No.</label>
                      <input type="text" class="form-control" value={studentForm.contact} onChange={(e) => setStudentForm({ ...studentForm, contact: e.target.value })} required />
                    </div>
                    <div class="col-12 text-end">
                      <button type="button" class="btn btn-light me-2" onClick={() => { setEditingId(null); setStudentForm({ fullname: '', email: '', rollNumber: '', password: '', gender: '', dateOfBirth: '', branch: '', location: '', contact: '', semester: 1 }); }}>Cancel</button>
                      <button type="submit" class="btn btn-primary">{editingId ? 'Save Changes' : 'Register Student'}</button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Data Table */}
              <div class="card p-4 border-0 shadow-sm">
                <div class="mb-3">
                  <input type="text" class="form-control w-25" placeholder="Search by name or roll..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Roll Number</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Branch</th>
                        <th>Semester</th>
                        <th>Contact</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.filter(s => s.fullname.toLowerCase().includes(searchQuery.toLowerCase()) || s.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())).map(s => (
                        <tr key={s.id}>
                          <td><strong>{s.rollNumber}</strong></td>
                          <td>{s.fullname}</td>
                          <td>{s.email}</td>
                          <td>{s.branch}</td>
                          <td>Sem {s.semester}</td>
                          <td>{s.contact}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-secondary me-2" onClick={() => { setEditingId(s.id); setStudentForm({ ...s }); window.scrollTo(0,0); }}><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onClick={() => handleStudentDelete(s.id)}><i class="bi bi-trash"></i></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FACULTY TAB */}
          {activeTab === 'faculty' && (
            <div>
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h3 class="fw-bold mb-0" style={{ fontFamily: 'Outfit' }}>Manage Faculty</h3>
                <button class="btn btn-primary" data-bs-toggle="collapse" data-bs-target="#facultyFormCollapse">
                  <i class="bi bi-plus-circle me-1"></i> Add New Faculty
                </button>
              </div>

              <div class="collapse mb-4" id="facultyFormCollapse">
                <div class="card p-4 border-0 shadow-sm">
                  <h5 class="fw-bold mb-3">{editingId ? 'Edit Faculty Details' : 'Register New Faculty'}</h5>
                  <form onSubmit={handleFacultySubmit} class="row g-3">
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Full Name</label>
                      <input type="text" class="form-control" value={facultyForm.fullname} onChange={(e) => setFacultyForm({ ...facultyForm, fullname: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Email</label>
                      <input type="email" class="form-control" value={facultyForm.email} onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Faculty ID</label>
                      <input type="text" class="form-control" value={facultyForm.facultyId} onChange={(e) => setFacultyForm({ ...facultyForm, facultyId: e.target.value })} required />
                    </div>
                    {!editingId && (
                      <div class="col-md-4">
                        <label class="form-label small fw-semibold">Password</label>
                        <input type="password" class="form-control" placeholder="Default: password" value={facultyForm.password} onChange={(e) => setFacultyForm({ ...facultyForm, password: e.target.value })} />
                      </div>
                    )}
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Department</label>
                      <input type="text" class="form-control" placeholder="e.g. CSE" value={facultyForm.department} onChange={(e) => setFacultyForm({ ...facultyForm, department: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Designation</label>
                      <input type="text" class="form-control" placeholder="e.g. Professor" value={facultyForm.designation} onChange={(e) => setFacultyForm({ ...facultyForm, designation: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Contact No.</label>
                      <input type="text" class="form-control" value={facultyForm.contact} onChange={(e) => setFacultyForm({ ...facultyForm, contact: e.target.value })} required />
                    </div>
                    <div class="col-12 text-end">
                      <button type="button" class="btn btn-light me-2" onClick={() => { setEditingId(null); setFacultyForm({ facultyId: '', fullname: '', email: '', password: '', department: '', designation: '', contact: '' }); }}>Cancel</button>
                      <button type="submit" class="btn btn-primary">{editingId ? 'Save Changes' : 'Register Faculty'}</button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Data Table */}
              <div class="card p-4 border-0 shadow-sm">
                <div class="mb-3">
                  <input type="text" class="form-control w-25" placeholder="Search by name or faculty ID..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Faculty ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Designation</th>
                        <th>Contact</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {faculty.filter(f => f.fullname.toLowerCase().includes(searchQuery.toLowerCase()) || f.facultyId.toLowerCase().includes(searchQuery.toLowerCase())).map(f => (
                        <tr key={f.id}>
                          <td><strong>{f.facultyId}</strong></td>
                          <td>{f.fullname}</td>
                          <td>{f.email}</td>
                          <td>{f.department}</td>
                          <td>{f.designation}</td>
                          <td>{f.contact}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-secondary me-2" onClick={() => { setEditingId(f.id); setFacultyForm({ ...f }); window.scrollTo(0,0); }}><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onClick={() => handleFacultyDelete(f.id)}><i class="bi bi-trash"></i></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* COURSES TAB */}
          {activeTab === 'courses' && (
            <div>
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h3 class="fw-bold mb-0" style={{ fontFamily: 'Outfit' }}>Manage Courses</h3>
                <button class="btn btn-primary" data-bs-toggle="collapse" data-bs-target="#courseFormCollapse">
                  <i class="bi bi-plus-circle me-1"></i> Add New Course
                </button>
              </div>

              <div class="collapse mb-4" id="courseFormCollapse">
                <div class="card p-4 border-0 shadow-sm">
                  <h5 class="fw-bold mb-3">{editingId ? 'Edit Course Details' : 'Create New Course'}</h5>
                  <form onSubmit={handleCourseSubmit} class="row g-3">
                    <div class="col-md-3">
                      <label class="form-label small fw-semibold">Course Code</label>
                      <input type="text" class="form-control" value={courseForm.courseCode} onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Course Name</label>
                      <input type="text" class="form-control" value={courseForm.courseName} onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })} required />
                    </div>
                    <div class="col-md-2">
                      <label class="form-label small fw-semibold">Credits</label>
                      <input type="number" class="form-control" min="1" max="5" value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: parseInt(e.target.value) })} required />
                    </div>
                    <div class="col-md-3">
                      <label class="form-label small fw-semibold">Department</label>
                      <input type="text" class="form-control" value={courseForm.department} onChange={(e) => setCourseForm({ ...courseForm, department: e.target.value })} required />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Assign Faculty</label>
                      <select class="form-select" value={courseForm.facultyId} onChange={(e) => setCourseForm({ ...courseForm, facultyId: e.target.value })}>
                        <option value="">Select Faculty</option>
                        {faculty.map(f => (
                          <option key={f.id} value={f.id}>{f.fullname} ({f.department})</option>
                        ))}
                      </select>
                    </div>
                    <div class="col-12 text-end">
                      <button type="button" class="btn btn-light me-2" onClick={() => { setEditingId(null); setCourseForm({ courseCode: '', courseName: '', credits: 3, department: '', facultyId: '' }); }}>Cancel</button>
                      <button type="submit" class="btn btn-primary">{editingId ? 'Save Changes' : 'Create Course'}</button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Data Table */}
              <div class="card p-4 border-0 shadow-sm">
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Course Code</th>
                        <th>Course Name</th>
                        <th>Credits</th>
                        <th>Department</th>
                        <th>Assigned Faculty</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {courses.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.courseCode}</strong></td>
                          <td>{c.courseName}</td>
                          <td>{c.credits} Credits</td>
                          <td>{c.department}</td>
                          <td>{c.faculty ? c.faculty.fullname : <span class="text-danger small">Unassigned</span>}</td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-secondary me-2" onClick={() => { setEditingId(c.id); setCourseForm({ courseCode: c.courseCode, courseName: c.courseName, credits: c.credits, department: c.department, facultyId: c.faculty ? c.faculty.id.toString() : '' }); window.scrollTo(0,0); }}><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onClick={() => handleCourseDelete(c.id)}><i class="bi bi-trash"></i></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ENROLLMENTS TAB */}
          {activeTab === 'enrollments' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Course Enrollments</h3>
              <div class="row g-3 mb-4">
                <div class="col-md-4">
                  <div class="card p-4 border-0 shadow-sm">
                    <h5 class="fw-bold mb-3">Assign Student to Course</h5>
                    <form onSubmit={handleEnrollmentSubmit}>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Select Student</label>
                        <select class="form-select" value={enrollmentForm.studentId} onChange={(e) => setEnrollmentForm({ ...enrollmentForm, studentId: e.target.value })} required>
                          <option value="">Choose Student...</option>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.fullname} ({s.rollNumber})</option>
                          ))}
                        </select>
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Select Course</label>
                        <select class="form-select" value={enrollmentForm.courseId} onChange={(e) => setEnrollmentForm({ ...enrollmentForm, courseId: e.target.value })} required>
                          <option value="">Choose Course...</option>
                          {courses.map(c => (
                            <option key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</option>
                          ))}
                        </select>
                      </div>
                      <button type="submit" class="btn btn-primary w-100"><i class="bi bi-plus-circle me-1"></i> Enroll Student</button>
                    </form>
                  </div>
                </div>

                <div class="col-md-8">
                  <div class="card p-4 border-0 shadow-sm">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                      <h5 class="fw-bold mb-0">Active Course Enrollments</h5>
                      <input type="text" class="form-control w-50" placeholder="Search by student name..." value={enrollSearchQuery} onChange={(e) => setEnrollSearchQuery(e.target.value)} />
                    </div>
                    <div class="table-responsive">
                      <table class="table table-hover">
                        <thead>
                          <tr>
                            <th>Student</th>
                            <th>Roll Number</th>
                            <th>Course</th>
                            <th>Enrollment Date</th>
                            <th class="text-end">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {enrollments.filter(e => e.student.fullname.toLowerCase().includes(enrollSearchQuery.toLowerCase())).map(e => (
                            <tr key={e.id}>
                              <td>{e.student.fullname}</td>
                              <td><strong>{e.student.rollNumber}</strong></td>
                              <td>{e.course.courseCode} - {e.course.courseName}</td>
                              <td>{e.enrollmentDate}</td>
                              <td class="text-end">
                                <button class="btn btn-sm btn-outline-danger" onClick={() => handleEnrollmentDelete(e.id)}><i class="bi bi-trash"></i></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ANNOUNCEMENTS TAB */}
          {activeTab === 'announcements' && (
            <div>
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h3 class="fw-bold mb-0" style={{ fontFamily: 'Outfit' }}>Broadcast Announcements</h3>
                <button class="btn btn-primary" data-bs-toggle="collapse" data-bs-target="#announceCollapse">
                  <i class="bi bi-plus-circle me-1"></i> Create Announcement
                </button>
              </div>

              <div class="collapse mb-4" id="announceCollapse">
                <div class="card p-4 border-0 shadow-sm">
                  <h5 class="fw-bold mb-3">{notifEditingId ? 'Edit Announcement' : 'Post New Announcement'}</h5>
                  <form onSubmit={handleAnnouncementSubmit} class="row g-3">
                    <div class="col-md-8">
                      <label class="form-label small fw-semibold">Title</label>
                      <input type="text" class="form-control" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Target Audience</label>
                      <select class="form-select" value={announcementForm.targetRole} onChange={(e) => setAnnouncementForm({ ...announcementForm, targetRole: e.target.value })} required>
                        <option value="ALL">All Users</option>
                        <option value="STUDENT">Students Only</option>
                        <option value="FACULTY">Faculty Only</option>
                      </select>
                    </div>
                    <div class="col-md-12">
                      <label class="form-label small fw-semibold">Message</label>
                      <textarea class="form-control" rows="3" value={announcementForm.message} onChange={(e) => setAnnouncementForm({ ...announcementForm, message: e.target.value })} required></textarea>
                    </div>
                    <div class="col-12 text-end">
                      <button type="button" class="btn btn-light me-2" onClick={() => { setNotifEditingId(null); setAnnouncementForm({ title: '', message: '', targetRole: 'ALL' }); }}>Cancel</button>
                      <button type="submit" class="btn btn-primary">{notifEditingId ? 'Update' : 'Post'}</button>
                    </div>
                  </form>
                </div>
              </div>

              <div class="card p-4 border-0 shadow-sm">
                <div class="mb-3">
                  <input type="text" class="form-control w-25" placeholder="Search announcements..." value={announceSearchQuery} onChange={(e) => setAnnounceSearchQuery(e.target.value)} />
                </div>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Message</th>
                        <th>Target Role</th>
                        <th class="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {announcements.filter(a => a.title.toLowerCase().includes(announceSearchQuery.toLowerCase()) || a.message.toLowerCase().includes(announceSearchQuery.toLowerCase())).map(a => (
                        <tr key={a.id}>
                          <td><strong>{a.title}</strong></td>
                          <td>{a.message}</td>
                          <td><span class="badge bg-info text-dark">{a.targetRole}</span></td>
                          <td class="text-end">
                            <button class="btn btn-sm btn-outline-secondary me-2" onClick={() => { setNotifEditingId(a.id); setAnnouncementForm({ title: a.title, message: a.message, targetRole: a.targetRole }); window.scrollTo(0,0); }}><i class="bi bi-pencil"></i></button>
                            <button class="btn btn-sm btn-outline-danger" onClick={() => handleAnnouncementDelete(a.id)}><i class="bi bi-trash"></i></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Complaints Support Panel</h3>
              <div class="card p-4 border-0 shadow-sm">
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Raised By</th>
                        <th>Issue</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th class="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complaints.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.student.fullname}</strong><br/><span class="text-secondary small">{c.student.rollNumber}</span></td>
                          <td>{c.title}</td>
                          <td>{c.description}</td>
                          <td>
                            {c.status === 'PENDING' ? (
                              <span class="badge bg-warning text-dark">Pending</span>
                            ) : (
                              <span class="badge bg-success">Resolved</span>
                            )}
                          </td>
                          <td class="text-end">
                            {c.status === 'PENDING' && (
                              <button class="btn btn-sm btn-success" onClick={() => handleResolveComplaint(c.id)}><i class="bi bi-check-circle me-1"></i> Resolve</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE SETTINGS TAB */}
          {activeTab === 'profile' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Profile Settings</h3>
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="card p-4 border-0 shadow-sm">
                    <h5 class="fw-bold mb-3">Update Personal Details</h5>
                    <form onSubmit={handleProfileUpdate}>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Username</label>
                        <input type="text" class="form-control" value={adminProfile.username} disabled />
                        <span class="text-secondary small">Username cannot be changed.</span>
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Full Name</label>
                        <input type="text" class="form-control" value={adminProfile.fullname} onChange={(e) => setAdminProfile({ ...adminProfile, fullname: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Email Address</label>
                        <input type="email" class="form-control" value={adminProfile.email} onChange={(e) => setAdminProfile({ ...adminProfile, email: e.target.value })} required />
                      </div>
                      <button type="submit" class="btn btn-primary w-100">Save Changes</button>
                    </form>
                  </div>
                </div>

                <div class="col-md-6">
                  <div class="card p-4 border-0 shadow-sm">
                    <h5 class="fw-bold mb-3">Change Security Password</h5>
                    <form onSubmit={handlePasswordChange}>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Current Password</label>
                        <input type="password" class="form-control" value={passwordForm.oldPassword} onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">New Password</label>
                        <input type="password" class="form-control" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Confirm New Password</label>
                        <input type="password" class="form-control" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required />
                      </div>
                      <button type="submit" class="btn btn-warning w-100">Update Password</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
