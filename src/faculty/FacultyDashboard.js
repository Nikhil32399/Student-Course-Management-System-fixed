import React, { useState, useEffect } from 'react';
import API from '../services/api';

const FacultyDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Dropdown options
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);

  // Selections
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedExamId, setSelectedExamId] = useState('');

  // Search filter queries
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [historyCourseId, setHistoryCourseId] = useState('');

  // Operations data states
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().substring(0, 10));
  const [attendanceRecords, setAttendanceRecords] = useState([]); // Array of { studentId, status }
  const [marksRecords, setMarksRecords] = useState([]); // Array of { studentId, marksObtained, grade }
  
  // Attendance History & Reports states
  const [attendanceHistory, setAttendanceHistory] = useState([]); // All attendance records for selected course
  const [selectedHistoryDate, setSelectedHistoryDate] = useState('');
  const [editAttendanceRecords, setEditAttendanceRecords] = useState([]); // Records being edited for a date

  // Edit Marks states
  const [editExamId, setEditExamId] = useState('');
  const [editMarksRecords, setEditMarksRecords] = useState([]);

  // Create Exam Form
  const [examForm, setExamForm] = useState({ examName: '', examDate: '', totalMarks: 100, examType: 'SEMESTER' });

  // Performance Reports
  const [performanceReports, setPerformanceReports] = useState([]);

  // Study Materials Form
  const [materialForm, setMaterialForm] = useState({ title: '', materialUrl: '' });

  // Faculty Profile states
  const [facultyProfile, setFacultyProfile] = useState({ id: '', fullname: '', email: '', department: '', designation: '', contact: '' });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });

  const user = JSON.parse(localStorage.getItem('user'));
  const facultyId = user ? user.id : null;

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchStats();
    }
    if (activeTab === 'attendance' && courses.length > 0) {
      if (!selectedCourseId) {
        setSelectedCourseId(courses[0].id.toString());
        fetchStudentsForAttendance(courses[0].id);
      }
      if (!historyCourseId) {
        setHistoryCourseId(courses[0].id.toString());
        fetchAttendanceHistory(courses[0].id);
      }
    }
    if (activeTab === 'marks') {
      fetchExams();
    }
    if (activeTab === 'reports') {
      fetchPerformanceReports();
    }
    if (activeTab === 'profile') {
      fetchFacultyProfile();
    }
  }, [activeTab, courses]);

  const fetchStats = async () => {
    if (!facultyId) return;
    setLoading(true);
    try {
      const response = await API.get(`/api/faculty/dashboard/${facultyId}`);
      setStats(response.data);
      setCourses(response.data.courses || []);
    } catch (err) {
      setError('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentsForAttendance = async (courseId) => {
    setLoading(true);
    try {
      const response = await API.get(`/api/faculty/courses/${courseId}/students`);
      setEnrolledStudents(response.data);
      setAttendanceRecords(response.data.map(s => ({ studentId: s.id, status: 'PRESENT' })));
    } catch (err) {
      setError('Failed to fetch students.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceHistory = async (courseId) => {
    if (!courseId) return;
    try {
      const response = await API.get(`/api/faculty/attendance/history/${courseId}`);
      setAttendanceHistory(response.data);
      setSelectedHistoryDate('');
      setEditAttendanceRecords([]);
    } catch (err) {
      setError('Failed to load attendance history.');
    }
  };

  const fetchStudentsForMarks = async (examId) => {
    if (!examId) return;
    setLoading(true);
    try {
      const exam = exams.find(e => e.id.toString() === examId);
      if (exam) {
        const response = await API.get(`/api/faculty/courses/${exam.course.id}/students`);
        setEnrolledStudents(response.data);
        setMarksRecords(response.data.map(s => ({ studentId: s.id, marksObtained: 0, grade: 'F' })));
      }
    } catch (err) {
      setError('Failed to fetch students for marks upload.');
    } finally {
      setLoading(false);
    }
  };

  const fetchExams = async () => {
    if (!facultyId) return;
    setLoading(true);
    try {
      const response = await API.get(`/api/faculty/exams/${facultyId}`);
      setExams(response.data);
      if (response.data.length > 0) {
        setSelectedExamId(response.data[0].id.toString());
        fetchStudentsForMarks(response.data[0].id.toString());
        setEditExamId(response.data[0].id.toString());
        fetchExistingResults(response.data[0].id.toString());
      }
    } catch (err) {
      setError('Failed to fetch exams.');
    } finally {
      setLoading(false);
    }
  };

  const fetchExistingResults = async (examId) => {
    if (!examId) return;
    try {
      const response = await API.get(`/api/faculty/results/${examId}`);
      setEditMarksRecords(response.data.map(r => ({
        studentId: r.student.id,
        rollNumber: r.student.rollNumber,
        fullname: r.student.fullname,
        marksObtained: r.marksObtained,
        grade: r.grade
      })));
    } catch (err) {
      setError('Failed to fetch existing exam results.');
    }
  };

  const fetchPerformanceReports = async () => {
    if (!facultyId) return;
    setLoading(true);
    try {
      const response = await API.get(`/api/faculty/reports/performance/${facultyId}`);
      setPerformanceReports(response.data);
    } catch (err) {
      setError('Failed to load performance reports.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFacultyProfile = async () => {
    if (!facultyId) return;
    setLoading(true);
    try {
      const response = await API.get(`/api/faculty/profile/${facultyId}`);
      setFacultyProfile(response.data);
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const calculateGrade = (marks) => {
    if (marks >= 90) return 'O';
    if (marks >= 80) return 'A+';
    if (marks >= 70) return 'A';
    if (marks >= 60) return 'B+';
    if (marks >= 50) return 'B';
    if (marks >= 40) return 'C';
    return 'F';
  };

  const handleAttendanceChange = (studentId, status) => {
    setAttendanceRecords(attendanceRecords.map(r => r.studentId === studentId ? { ...r, status } : r));
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/faculty/attendance?courseId=${selectedCourseId}&date=${attendanceDate}`, attendanceRecords);
      setSuccess('Attendance registered successfully.');
      fetchAttendanceHistory(selectedCourseId);
    } catch (err) {
      setError('Failed to submit attendance.');
    }
  };

  const handleEditAttendanceChange = (studentId, status) => {
    setEditAttendanceRecords(editAttendanceRecords.map(r => r.studentId === studentId ? { ...r, status } : r));
  };

  const handleEditAttendanceSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.put(`/api/faculty/attendance?courseId=${historyCourseId}&date=${selectedHistoryDate}`, editAttendanceRecords);
      setSuccess('Attendance record updated successfully.');
      fetchAttendanceHistory(historyCourseId);
    } catch (err) {
      setError('Failed to update attendance.');
    }
  };

  const handleHistoryDateSelect = (date) => {
    setSelectedHistoryDate(date);
    const recordsForDate = attendanceHistory.filter(h => h.date === date);
    setEditAttendanceRecords(recordsForDate.map(r => ({
      studentId: r.student.id,
      fullname: r.student.fullname,
      rollNumber: r.student.rollNumber,
      status: r.status
    })));
  };

  const handleCreateExamSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/faculty/exams?courseId=${selectedCourseId}&examName=${examForm.examName}&examDate=${examForm.examDate}&totalMarks=${examForm.totalMarks}&examType=${examForm.examType}`);
      setSuccess('Exam scheduled successfully.');
      setExamForm({ examName: '', examDate: '', totalMarks: 100, examType: 'SEMESTER' });
      fetchExams();
    } catch (err) {
      setError('Failed to create exam.');
    }
  };

  const handleMarksChange = (studentId, value) => {
    const marks = parseInt(value) || 0;
    const grade = calculateGrade(marks);
    setMarksRecords(marksRecords.map(r => r.studentId === studentId ? { ...r, marksObtained: marks, grade } : r));
  };

  const handleMarksSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/faculty/results?examId=${selectedExamId}`, marksRecords);
      setSuccess('Student grades and marks saved successfully.');
      fetchExams();
    } catch (err) {
      setError('Failed to upload marks.');
    }
  };

  const handleEditMarksChange = (studentId, value) => {
    const marks = parseInt(value) || 0;
    const grade = calculateGrade(marks);
    setEditMarksRecords(editMarksRecords.map(r => r.studentId === studentId ? { ...r, marksObtained: marks, grade } : r));
  };

  const handleEditMarksSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.put(`/api/faculty/results/${editExamId}`, editMarksRecords);
      setSuccess('Student marks updated successfully.');
      fetchExams();
    } catch (err) {
      setError('Failed to update student marks.');
    }
  };

  const handleStudyMaterialSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/faculty/study-materials?courseId=${selectedCourseId}&title=${materialForm.title}&materialUrl=${materialForm.materialUrl}`);
      setSuccess('Study material link uploaded successfully.');
      setMaterialForm({ title: '', materialUrl: '' });
    } catch (err) {
      setError('Failed to upload material link.');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.put(`/api/faculty/profile/${facultyId}`, facultyProfile);
      setSuccess('Profile updated successfully.');
      const updatedUser = { ...user, fullname: facultyProfile.fullname };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (err) {
      setError('Failed to update profile details.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      await API.post(`/api/faculty/profile/change-password/${facultyId}`, {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      setSuccess('Password updated successfully.');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data || 'Failed to update security password.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  // Group attendance records by date for attendance history view
  const attendanceDates = Array.from(new Set(attendanceHistory.map(h => h.date))).sort().reverse();

  // Calculate student attendance percentages
  const calculateStudentAttendanceStats = () => {
    const statsMap = {};
    attendanceHistory.forEach(record => {
      const studentId = record.student.id;
      if (!statsMap[studentId]) {
        statsMap[studentId] = {
          name: record.student.fullname,
          roll: record.student.rollNumber,
          total: 0,
          present: 0
        };
      }
      statsMap[studentId].total += 1;
      if (record.status === 'PRESENT') {
        statsMap[studentId].present += 1;
      }
    });

    return Object.values(statsMap).map(s => ({
      ...s,
      percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0
    }));
  };

  const studentAttendanceStatsList = calculateStudentAttendanceStats();

  return (
    <div class="container-fluid">
      <div class="row">
        {/* Sidebar */}
        <div class="col-md-2 sidebar p-0 shadow-sm bg-dark min-vh-100">
          <div class="d-flex flex-column py-3 align-items-center border-bottom border-secondary mb-3 text-white">
            <h5 class="fw-bold mb-0">{stats.faculty?.fullname || 'Faculty User'}</h5>
            <span class="text-secondary small mt-1">Instructor Portal</span>
          </div>
          <ul class="nav flex-column">
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'overview' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('overview')}>
                <i class="bi bi-speedometer2 me-2"></i> Overview
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'courses' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('courses')}>
                <i class="bi bi-journal-bookmark-fill me-2"></i> My Courses
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'attendance' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('attendance')}>
                <i class="bi bi-calendar-check-fill me-2"></i> Attendance
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'marks' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('marks')}>
                <i class="bi bi-file-earmark-bar-graph me-2"></i> Grades/Marks
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'materials' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('materials')}>
                <i class="bi bi-cloud-arrow-up-fill me-2"></i> Materials
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'reports' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('reports')}>
                <i class="bi bi-bar-chart-steps me-2"></i> Performance Reports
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
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Welcome back, {stats.faculty?.fullname}</h3>
              <div class="row g-3 mb-4">
                <div class="col-md-4">
                  <div class="card p-3 border-0 shadow-sm border-start border-primary border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Assigned Courses</h6>
                        <h3 class="fw-bold mb-0">{courses.length}</h3>
                      </div>
                      <div class="bg-primary-subtle text-primary p-2 rounded">
                        <i class="bi bi-book-half" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="card p-3 border-0 shadow-sm border-start border-success border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Enrolled Students</h6>
                        <h3 class="fw-bold mb-0">{stats.totalStudents || 0}</h3>
                      </div>
                      <div class="bg-success-subtle text-success p-2 rounded">
                        <i class="bi bi-people-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="card p-3 border-0 shadow-sm border-start border-info border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Department</h6>
                        <h4 class="fw-bold mb-0 mt-1">{stats.faculty?.department}</h4>
                      </div>
                      <div class="bg-info-subtle text-info p-2 rounded">
                        <i class="bi bi-mortarboard-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Announcements / Notifications */}
              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3"><i class="bi bi-bell-fill me-2 text-warning"></i>Announcements Board</h5>
                <div class="list-group list-group-flush">
                  {stats.notifications?.map(n => (
                    <div key={n.id} class="list-group-item px-0 py-3 border-bottom">
                      <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1 fw-bold">{n.title}</h6>
                        <small class="text-secondary">{new Date(n.createdAt).toLocaleDateString()}</small>
                      </div>
                      <p class="mb-0 text-secondary small">{n.message}</p>
                    </div>
                  ))}
                  {(!stats.notifications || stats.notifications.length === 0) && (
                    <div class="text-center text-secondary py-3">No announcements available.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MY COURSES TAB */}
          {activeTab === 'courses' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>My Assigned Courses</h3>
              <div class="card p-4 border-0 shadow-sm mb-4">
                <div class="mb-3">
                  <input type="text" class="form-control w-25" placeholder="Search courses by name or code..." value={courseSearchQuery} onChange={(e) => setCourseSearchQuery(e.target.value)} />
                </div>
                <div class="row g-3">
                  {courses.filter(c => c.courseName.toLowerCase().includes(courseSearchQuery.toLowerCase()) || c.courseCode.toLowerCase().includes(courseSearchQuery.toLowerCase())).map(c => (
                    <div key={c.id} class="col-md-4">
                      <div class="card p-3 h-100 border shadow-sm">
                        <span class="badge bg-primary align-self-start mb-2">{c.courseCode}</span>
                        <h5 class="fw-bold mb-1">{c.courseName}</h5>
                        <p class="text-secondary small mb-2">{c.department} Department</p>
                        <div class="border-top pt-2 mt-auto d-flex justify-content-between align-items-center">
                          <span class="fw-semibold text-secondary small"><i class="bi bi-award me-1"></i>{c.credits} Credits</span>
                          <button class="btn btn-sm btn-outline-primary" onClick={() => { setActiveTab('attendance'); setSelectedCourseId(c.id.toString()); fetchStudentsForAttendance(c.id); }}>Manage Attendance</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {courses.length === 0 && (
                    <div class="col-12 text-center text-secondary py-3">No courses assigned.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === 'attendance' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Attendance Management</h3>
              <ul class="nav nav-pills mb-3" id="pills-tab" role="tablist">
                <li class="nav-item" role="presentation">
                  <button class="nav-link active" id="pills-mark-tab" data-bs-toggle="pill" data-bs-target="#pills-mark" type="button" role="tab">Mark Daily Attendance</button>
                </li>
                <li class="nav-item" role="presentation">
                  <button class="nav-link" id="pills-history-tab" data-bs-toggle="pill" data-bs-target="#pills-history" type="button" role="tab" onClick={() => { if(historyCourseId) fetchAttendanceHistory(historyCourseId); }}>Attendance History & Reports</button>
                </li>
              </ul>

              <div class="tab-content" id="pills-tabContent">
                {/* Mark daily attendance */}
                <div class="tab-pane fade show active" id="pills-mark" role="tabpanel">
                  <div class="card p-4 border-0 shadow-sm">
                    <form onSubmit={handleAttendanceSubmit} class="row g-3 align-items-end">
                      <div class="col-md-4">
                        <label class="form-label small fw-semibold">Select Course</label>
                        <select class="form-select" value={selectedCourseId} onChange={(e) => { setSelectedCourseId(e.target.value); fetchStudentsForAttendance(e.target.value); }} required>
                          {courses.map(c => (
                            <option key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</option>
                          ))}
                        </select>
                      </div>
                      <div class="col-md-4">
                        <label class="form-label small fw-semibold">Class Date</label>
                        <input type="date" class="form-control" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)} required />
                      </div>
                      <div class="col-12 mt-4">
                        <div class="table-responsive mb-3">
                          <table class="table table-hover">
                            <thead>
                              <tr>
                                <th>Roll Number</th>
                                <th>Student Name</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {enrolledStudents.map(s => {
                                const record = attendanceRecords.find(r => r.studentId === s.id) || { status: 'PRESENT' };
                                return (
                                  <tr key={s.id}>
                                    <td><strong>{s.rollNumber}</strong></td>
                                    <td>{s.fullname}</td>
                                    <td>
                                      <div class="form-check form-check-inline">
                                        <input class="form-check-input" type="radio" name={`att_${s.id}`} id={`pres_${s.id}`} checked={record.status === 'PRESENT'} onChange={() => handleAttendanceChange(s.id, 'PRESENT')} />
                                        <label class="form-check-label text-success fw-semibold" for={`pres_${s.id}`}>Present</label>
                                      </div>
                                      <div class="form-check form-check-inline">
                                        <input class="form-check-input" type="radio" name={`att_${s.id}`} id={`abs_${s.id}`} checked={record.status === 'ABSENT'} onChange={() => handleAttendanceChange(s.id, 'ABSENT')} />
                                        <label class="form-check-label text-danger fw-semibold" for={`abs_${s.id}`}>Absent</label>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <button type="submit" class="btn btn-primary"><i class="bi bi-save2-fill me-1"></i> Save Attendance</button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Attendance history and reports */}
                <div class="tab-pane fade" id="pills-history" role="tabpanel">
                  <div class="card p-4 border-0 shadow-sm mb-4">
                    <div class="row align-items-end g-3 mb-3">
                      <div class="col-md-6">
                        <label class="form-label small fw-semibold">Select Course</label>
                        <select class="form-select" value={historyCourseId} onChange={(e) => { setHistoryCourseId(e.target.value); fetchAttendanceHistory(e.target.value); }} required>
                          {courses.map(c => (
                            <option key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div class="row">
                      {/* Attendance Dates List */}
                      <div class="col-md-4 border-end">
                        <h6 class="fw-bold border-bottom pb-2">Attendance Sessions</h6>
                        {attendanceDates.length === 0 ? (
                          <p class="text-secondary small py-2">No attendance sessions recorded for this course.</p>
                        ) : (
                          <div class="list-group list-group-flush" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {attendanceDates.map(date => (
                              <button key={date} class={`list-group-item list-group-item-action text-start ${selectedHistoryDate === date ? 'active' : ''}`} onClick={() => handleHistoryDateSelect(date)}>
                                <i class="bi bi-calendar3 me-2"></i> {date}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Editing Attendance panel */}
                      <div class="col-md-8">
                        {selectedHistoryDate ? (
                          <form onSubmit={handleEditAttendanceSubmit}>
                            <h6 class="fw-bold border-bottom pb-2">Edit Attendance for {selectedHistoryDate}</h6>
                            <div class="table-responsive mb-3" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                              <table class="table table-sm table-hover">
                                <thead>
                                  <tr>
                                    <th>Roll No.</th>
                                    <th>Name</th>
                                    <th>Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {editAttendanceRecords.map(r => (
                                    <tr key={r.studentId}>
                                      <td>{r.rollNumber}</td>
                                      <td>{r.fullname}</td>
                                      <td>
                                        <div class="form-check form-check-inline">
                                          <input class="form-check-input" type="radio" name={`edit_att_${r.studentId}`} id={`edit_pres_${r.studentId}`} checked={r.status === 'PRESENT'} onChange={() => handleEditAttendanceChange(r.studentId, 'PRESENT')} />
                                          <label class="form-check-label text-success fw-semibold small" for={`edit_pres_${r.studentId}`}>Present</label>
                                        </div>
                                        <div class="form-check form-check-inline">
                                          <input class="form-check-input" type="radio" name={`edit_att_${r.studentId}`} id={`edit_abs_${r.studentId}`} checked={r.status === 'ABSENT'} onChange={() => handleEditAttendanceChange(r.studentId, 'ABSENT')} />
                                          <label class="form-check-label text-danger fw-semibold small" for={`edit_abs_${r.studentId}`}>Absent</label>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                            <button type="submit" class="btn btn-success btn-sm"><i class="bi bi-check-circle me-1"></i> Update Attendance</button>
                          </form>
                        ) : (
                          <div>
                            <h6 class="fw-bold border-bottom pb-2">Student Attendance Summary & Report</h6>
                            {studentAttendanceStatsList.length === 0 ? (
                              <p class="text-secondary small py-3 text-center">Select an attendance session or record attendance to see summary.</p>
                            ) : (
                              <div class="table-responsive">
                                <table class="table table-sm table-hover">
                                  <thead>
                                    <tr>
                                      <th>Roll No.</th>
                                      <th>Student</th>
                                      <th>Sessions</th>
                                      <th>Attended</th>
                                      <th>Percentage</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {studentAttendanceStatsList.map(s => (
                                      <tr key={s.roll}>
                                        <td>{s.roll}</td>
                                        <td>{s.name}</td>
                                        <td>{s.total}</td>
                                        <td>{s.present}</td>
                                        <td>
                                          <div class="d-flex align-items-center gap-2">
                                            <div class="progress w-50" style={{ height: '6px' }}>
                                              <div class={`progress-bar ${s.percentage >= 75 ? 'bg-success' : 'bg-danger'}`} role="progressbar" style={{ width: `${s.percentage}%` }}></div>
                                            </div>
                                            <span class="fw-semibold small">{s.percentage}%</span>
                                          </div>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MARKS TAB */}
          {activeTab === 'marks' && (
            <div>
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h3 class="fw-bold mb-0" style={{ fontFamily: 'Outfit' }}>Student Marks Management</h3>
                <button class="btn btn-outline-primary" data-bs-toggle="collapse" data-bs-target="#createExamCollapse">
                  <i class="bi bi-plus-circle me-1"></i> Create Exam Schedule
                </button>
              </div>

              <div class="collapse mb-4" id="createExamCollapse">
                <div class="card p-4 border-0 shadow-sm">
                  <h5 class="fw-bold mb-3">Configure New Exam</h5>
                  <form onSubmit={handleCreateExamSubmit} class="row g-3">
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Course</label>
                      <select class="form-select" value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)} required>
                        <option value="">Select Course</option>
                        {courses.map(c => (
                          <option key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</option>
                        ))}
                      </select>
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Exam Title</label>
                      <input type="text" class="form-control" placeholder="e.g. Mid-Term or End-Sem" value={examForm.examName} onChange={(e) => setExamForm({ ...examForm, examName: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Total Marks</label>
                      <input type="number" class="form-control" value={examForm.totalMarks} onChange={(e) => setExamForm({ ...examForm, totalMarks: parseInt(e.target.value) })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Exam Date</label>
                      <input type="date" class="form-control" value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} required />
                    </div>
                    <div class="col-md-4">
                      <label class="form-label small fw-semibold">Exam Type</label>
                      <select class="form-select" value={examForm.examType} onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })} required>
                        <option value="INTERNAL">INTERNAL</option>
                        <option value="SEMESTER">SEMESTER</option>
                      </select>
                    </div>
                    <div class="col-12 text-end">
                      <button type="submit" class="btn btn-primary">Schedule Exam</button>
                    </div>
                  </form>
                </div>
              </div>

              <ul class="nav nav-tabs mb-3" id="marksTab" role="tablist">
                <li class="nav-item" role="presentation">
                  <button class="nav-link active" id="upload-marks-tab" data-bs-toggle="tab" data-bs-target="#upload-marks" type="button" role="tab">Enter New Marks</button>
                </li>
                <li class="nav-item" role="presentation">
                  <button class="nav-link" id="edit-marks-tab" data-bs-toggle="tab" data-bs-target="#edit-marks" type="button" role="tab" onClick={() => { if(editExamId) fetchExistingResults(editExamId); }}>View & Update Submitted Marks</button>
                </li>
              </ul>

              <div class="tab-content" id="marksTabContent">
                {/* Enter New Marks */}
                <div class="tab-pane fade show active" id="upload-marks" role="tabpanel">
                  <div class="card p-4 border-0 shadow-sm">
                    <form onSubmit={handleMarksSubmit} class="row g-3">
                      <div class="col-md-6">
                        <label class="form-label small fw-semibold">Select Scheduled Exam</label>
                        <select class="form-select" value={selectedExamId} onChange={(e) => { setSelectedExamId(e.target.value); fetchStudentsForMarks(e.target.value); }} required>
                          {exams.map(e => (
                            <option key={e.id} value={e.id}>{e.course.courseCode} - {e.examName} ({e.examDate})</option>
                          ))}
                        </select>
                      </div>
                      <div class="col-12 mt-4">
                        <div class="table-responsive mb-3">
                          <table class="table table-hover">
                            <thead>
                              <tr>
                                <th>Roll Number</th>
                                <th>Student Name</th>
                                <th>Marks Obtained (out of 100)</th>
                                <th>Grade Awarded (Auto-calculated)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {enrolledStudents.map(s => {
                                const record = marksRecords.find(r => r.studentId === s.id) || { marksObtained: 0, grade: 'F' };
                                return (
                                  <tr key={s.id}>
                                    <td><strong>{s.rollNumber}</strong></td>
                                    <td>{s.fullname}</td>
                                    <td>
                                      <input type="number" class="form-control form-control-sm w-50" min="0" max="100" value={record.marksObtained} onChange={(e) => handleMarksChange(s.id, e.target.value)} required />
                                    </td>
                                    <td>
                                      <span class={`badge ${record.grade === 'F' ? 'bg-danger' : 'bg-success'} px-2 py-1`}>{record.grade}</span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <button type="submit" class="btn btn-primary"><i class="bi bi-cloud-upload me-1"></i> Upload Grades</button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* View & Update Submitted Marks */}
                <div class="tab-pane fade" id="edit-marks" role="tabpanel">
                  <div class="card p-4 border-0 shadow-sm">
                    <form onSubmit={handleEditMarksSubmit} class="row g-3">
                      <div class="col-md-6">
                        <label class="form-label small fw-semibold">Select Scheduled Exam</label>
                        <select class="form-select" value={editExamId} onChange={(e) => { setEditExamId(e.target.value); fetchExistingResults(e.target.value); }} required>
                          {exams.map(e => (
                            <option key={e.id} value={e.id}>{e.course.courseCode} - {e.examName} ({e.examDate})</option>
                          ))}
                        </select>
                      </div>
                      <div class="col-12 mt-4">
                        <div class="table-responsive mb-3">
                          <table class="table table-hover">
                            <thead>
                              <tr>
                                <th>Roll Number</th>
                                <th>Student Name</th>
                                <th>Marks Obtained</th>
                                <th>Grade Awarded (Auto-calculated)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {editMarksRecords.map(r => (
                                <tr key={r.studentId}>
                                  <td><strong>{r.rollNumber}</strong></td>
                                  <td>{r.fullname}</td>
                                  <td>
                                    <input type="number" class="form-control form-control-sm w-50" min="0" max="100" value={r.marksObtained} onChange={(e) => handleEditMarksChange(r.studentId, e.target.value)} required />
                                  </td>
                                  <td>
                                    <span class={`badge ${r.grade === 'F' ? 'bg-danger' : 'bg-success'} px-2 py-1`}>{r.grade}</span>
                                  </td>
                                </tr>
                              ))}
                              {editMarksRecords.length === 0 && (
                                <tr>
                                  <td colspan="4" class="text-center text-secondary py-3">No marks submitted for this exam yet. Go to 'Enter New Marks' to upload.</td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                        {editMarksRecords.length > 0 && (
                          <button type="submit" class="btn btn-success"><i class="bi bi-save2-fill me-1"></i> Update Submitted Marks</button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MATERIALS TAB */}
          {activeTab === 'materials' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Upload Study Materials</h3>
              <div class="card p-4 border-0 shadow-sm">
                <form onSubmit={handleStudyMaterialSubmit} class="row g-3">
                  <div class="col-md-4">
                    <label class="form-label small fw-semibold">Select Course</label>
                    <select class="form-select" value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)} required>
                      <option value="">Select Course</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.courseCode} - {c.courseName}</option>
                      ))}
                    </select>
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-semibold">Material Topic / Title</label>
                    <input type="text" class="form-control" placeholder="e.g. Unit 1 DBMS Overview" value={materialForm.title} onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })} required />
                  </div>
                  <div class="col-md-4">
                    <label class="form-label small fw-semibold">Link (Dropbox, Drive, URL)</label>
                    <input type="url" class="form-control" placeholder="e.g. https://drive.google.com/..." value={materialForm.materialUrl} onChange={(e) => setMaterialForm({ ...materialForm, materialUrl: e.target.value })} required />
                  </div>
                  <div class="col-12 mt-3 text-end">
                    <button type="submit" class="btn btn-primary"><i class="bi bi-plus-circle me-1"></i> Upload Material Link</button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* REPORTS TAB */}
          {activeTab === 'reports' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Performance Reports</h3>
              <div class="card p-4 border-0 shadow-sm">
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Course</th>
                        <th>Exam Type</th>
                        <th>Students Evaluated</th>
                        <th>Class Average Marks</th>
                        <th>Pass Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {performanceReports.map((r, i) => (
                        <tr key={i}>
                          <td><strong>{r.courseName}</strong></td>
                          <td>{r.examName}</td>
                          <td>{r.totalStudents} students</td>
                          <td>{r.averageMarks} / 100</td>
                          <td>
                            <div class="d-flex align-items-center gap-2">
                              <div class="progress w-50" style={{ height: '6px' }}>
                                <div class={`progress-bar bg-success`} role="progressbar" style={{ width: `${r.passPercentage}%` }}></div>
                              </div>
                              <span class="fw-semibold small">{r.passPercentage}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {performanceReports.length === 0 && (
                        <tr>
                          <td colspan="5" class="text-center text-secondary py-3">No report data generated yet. Please upload marks to see reports.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* PROFILE SETTINGS TAB */}
          {activeTab === 'profile' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Faculty Profile Settings</h3>
              <div class="row g-3">
                <div class="col-md-6">
                  <div class="card p-4 border-0 shadow-sm">
                    <h5 class="fw-bold mb-3">Update Personal Details</h5>
                    <form onSubmit={handleProfileUpdate}>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Faculty ID</label>
                        <input type="text" class="form-control" value={facultyProfile.facultyId || ''} disabled />
                        <span class="text-secondary small">Faculty ID cannot be modified.</span>
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Full Name</label>
                        <input type="text" class="form-control" value={facultyProfile.fullname || ''} onChange={(e) => setFacultyProfile({ ...facultyProfile, fullname: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Email Address</label>
                        <input type="email" class="form-control" value={facultyProfile.email || ''} onChange={(e) => setFacultyProfile({ ...facultyProfile, email: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Department</label>
                        <input type="text" class="form-control" value={facultyProfile.department || ''} onChange={(e) => setFacultyProfile({ ...facultyProfile, department: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Designation</label>
                        <input type="text" class="form-control" value={facultyProfile.designation || ''} onChange={(e) => setFacultyProfile({ ...facultyProfile, designation: e.target.value })} required />
                      </div>
                      <div class="mb-3">
                        <label class="form-label small fw-semibold">Contact No.</label>
                        <input type="text" class="form-control" value={facultyProfile.contact || ''} onChange={(e) => setFacultyProfile({ ...facultyProfile, contact: e.target.value })} required />
                      </div>
                      <button type="submit" class="btn btn-primary w-100">Save Profile changes</button>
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

export default FacultyDashboard;
