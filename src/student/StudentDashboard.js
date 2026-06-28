import React, { useState, useEffect } from 'react';
import API from '../services/api';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Module data states
  const [profile, setProfile] = useState({});
  const [attendance, setAttendance] = useState({ records: [], subjectWise: [] });
  const [courses, setCourses] = useState([]);
  const [examResults, setExamResults] = useState({ exams: [], results: [], gpa: 0.0 });
  const [fees, setFees] = useState([]);
  const [hostel, setHostel] = useState(null);
  const [transport, setTransport] = useState(null);
  const [library, setLibrary] = useState([]);
  const [complaints, setComplaints] = useState([]);

  // Edit profile form
  const [profileForm, setProfileForm] = useState({ fullname: '', email: '', gender: '', dateOfBirth: '', location: '', contact: '', photoUrl: '' });
  const [editMode, setEditMode] = useState(false);

  // Complaint form
  const [complaintForm, setComplaintForm] = useState({ title: '', description: '' });

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (activeTab === 'profile') fetchProfile();
    if (activeTab === 'attendance') fetchAttendance();
    if (activeTab === 'courses') fetchCourses();
    if (activeTab === 'exams') fetchExams();
    if (activeTab === 'fees') fetchFees();
    if (activeTab === 'hostel') fetchHostel();
    if (activeTab === 'transport') fetchTransport();
    if (activeTab === 'library') fetchLibrary();
    if (activeTab === 'complaints') fetchComplaints();
  }, [activeTab]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/dashboard/${user.userId}`);
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/profile/${user.userId}`);
      setProfile(response.data);
      setProfileForm({ ...response.data });
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await API.put(`/api/student/profile/${user.userId}`, profileForm);
      setProfile(response.data);
      setSuccess('Profile updated successfully.');
      setEditMode(false);
    } catch (err) {
      setError('Failed to update profile.');
    }
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/attendance/${user.userId}`);
      setAttendance(response.data);
    } catch (err) {
      setError('Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/courses/${user.userId}`);
      setCourses(response.data);
    } catch (err) {
      setError('Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  const fetchExams = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/exams/${user.userId}`);
      setExamResults(response.data);
    } catch (err) {
      setError('Failed to load exam structures.');
    } finally {
      setLoading(false);
    }
  };

  const fetchFees = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/fees/${user.userId}`);
      setFees(response.data);
    } catch (err) {
      setError('Failed to load fees.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayFee = async (feeId) => {
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/student/fees/pay/${feeId}`);
      setSuccess('Payment successful! Your fee receipt has been generated.');
      fetchFees();
    } catch (err) {
      setError('Payment gateway error. Please try again.');
    }
  };

  const fetchHostel = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/hostel/${user.userId}`);
      setHostel(response.data);
    } catch (err) {
      setHostel(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransport = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/transport/${user.userId}`);
      setTransport(response.data);
    } catch (err) {
      setTransport(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchLibrary = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/library/${user.userId}`);
      setLibrary(response.data);
    } catch (err) {
      setError('Failed to load library logs.');
    } finally {
      setLoading(false);
    }
  };

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await API.get(`/api/student/complaints/${user.userId}`);
      setComplaints(response.data);
    } catch (err) {
      setError('Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await API.post(`/api/student/complaints?studentId=${user.userId}&title=${complaintForm.title}&description=${complaintForm.description}`);
      setSuccess('Your complaint has been logged and sent to administration.');
      setComplaintForm({ title: '', description: '' });
      fetchComplaints();
    } catch (err) {
      setError('Failed to register complaint.');
    }
  };

  return (
    <div class="container-fluid">
      <div class="row">
        {/* Sidebar */}
        <div class="col-md-2 sidebar p-0 shadow-sm bg-dark min-vh-100">
          <div class="d-flex flex-column py-3 align-items-center border-bottom border-secondary mb-3 text-white">
            <h5 class="fw-bold mb-0">Student Dashboard</h5>
            <span class="text-secondary small mt-1">Roll: {dashboardData.student?.rollNumber}</span>
          </div>
          <ul class="nav flex-column">
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'overview' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('overview')}>
                <i class="bi bi-speedometer2 me-2"></i> Overview
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'profile' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('profile')}>
                <i class="bi bi-person-circle me-2"></i> Profile
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'attendance' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('attendance')}>
                <i class="bi bi-calendar3 me-2"></i> Attendance
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'courses' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('courses')}>
                <i class="bi bi-book-half me-2"></i> Courses
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'exams' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('exams')}>
                <i class="bi bi-file-earmark-check me-2"></i> Exams & GPA
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'fees' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('fees')}>
                <i class="bi bi-credit-card-2-back-fill me-2"></i> Fees
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'hostel' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('hostel')}>
                <i class="bi bi-house-door-fill me-2"></i> Hostel
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'transport' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('transport')}>
                <i class="bi bi-bus-front-fill me-2"></i> Transport
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'library' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('library')}>
                <i class="bi bi-book me-2"></i> Library
              </button>
            </li>
            <li class="nav-item">
              <button class={`nav-link w-100 text-start border-0 bg-transparent text-secondary py-2 ${activeTab === 'complaints' ? 'text-white bg-secondary bg-opacity-25' : ''}`} onClick={() => setActiveTab('complaints')}>
                <i class="bi bi-chat-left-text-fill me-2"></i> Help Desk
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
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Welcome back, {dashboardData.student?.fullname}</h3>
              <div class="row g-3 mb-4">
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-primary border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Attendance</h6>
                        <h3 class="fw-bold mb-0">{dashboardData.attendancePercentage || 0}%</h3>
                      </div>
                      <div class="bg-primary-subtle text-primary p-2 rounded">
                        <i class="bi bi-calendar-check-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-success border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Upcoming Exams</h6>
                        <h3 class="fw-bold mb-0">{dashboardData.upcomingExams?.length || 0}</h3>
                      </div>
                      <div class="bg-success-subtle text-success p-2 rounded">
                        <i class="bi bi-file-earmark-check" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-warning border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Pending Fees</h6>
                        <h3 class="fw-bold mb-0">₹{dashboardData.pendingFees?.toLocaleString() || 0}</h3>
                      </div>
                      <div class="bg-warning-subtle text-warning p-2 rounded">
                        <i class="bi bi-credit-card-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-3">
                  <div class="card p-3 border-0 shadow-sm border-start border-info border-4">
                    <div class="d-flex align-items-center justify-content-between">
                      <div>
                        <h6 class="text-secondary mb-1">Semester / Branch</h6>
                        <h5 class="fw-bold mb-0 mt-1">S{dashboardData.student?.semester} - {dashboardData.student?.branch}</h5>
                      </div>
                      <div class="bg-info-subtle text-info p-2 rounded">
                        <i class="bi bi-journal-bookmark-fill" style={{ fontSize: '24px' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* College Announcements */}
              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3"><i class="bi bi-bell-fill me-2 text-warning"></i>Announcements Board</h5>
                <div class="list-group list-group-flush">
                  {dashboardData.notifications?.map(n => (
                    <div key={n.id} class="list-group-item px-0 py-3 border-bottom">
                      <div class="d-flex w-100 justify-content-between">
                        <h6 class="mb-1 fw-bold">{n.title}</h6>
                        <small class="text-secondary">{new Date(n.createdAt).toLocaleDateString()}</small>
                      </div>
                      <p class="mb-0 text-secondary small">{n.message}</p>
                    </div>
                  ))}
                  {(!dashboardData.notifications || dashboardData.notifications.length === 0) && (
                    <div class="text-center text-secondary py-3">No announcements at this time.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Profile Details</h3>
              <div class="card p-4 border-0 shadow-sm">
                <div class="d-flex align-items-center gap-4 mb-4">
                  <div class="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '96px', height: '96px', fontSize: '48px' }}>
                    {profile.photoUrl ? <img src={profile.photoUrl} alt="profile" style={{ width: '96px', height: '96px', borderRadius: '50%' }} /> : <i class="bi bi-person"></i>}
                  </div>
                  <div>
                    <h4 class="fw-bold mb-0">{profile.fullname}</h4>
                    <span class="text-secondary">Student ID: {profile.rollNumber}</span>
                  </div>
                </div>

                {!editMode ? (
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Email Address</label>
                      <span class="fw-semibold">{profile.email}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Contact Number</label>
                      <span class="fw-semibold">{profile.contact}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Gender</label>
                      <span class="fw-semibold">{profile.gender}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Date of Birth</label>
                      <span class="fw-semibold">{profile.dateOfBirth}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Location / City</label>
                      <span class="fw-semibold">{profile.location}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Branch</label>
                      <span class="fw-semibold">{profile.branch}</span>
                    </div>
                    <div class="col-12 mt-4">
                      <button class="btn btn-primary" onClick={() => setEditMode(true)}><i class="bi bi-pencil me-1"></i> Edit Profile</button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleProfileSubmit} class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Full Name</label>
                      <input type="text" class="form-control" value={profileForm.fullname} onChange={(e) => setProfileForm({ ...profileForm, fullname: e.target.value })} required />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Contact No.</label>
                      <input type="text" class="form-control" value={profileForm.contact} onChange={(e) => setProfileForm({ ...profileForm, contact: e.target.value })} required />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Location</label>
                      <input type="text" class="form-control" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} required />
                    </div>
                    <div class="col-md-6">
                      <label class="form-label small fw-semibold">Photo URL (Link)</label>
                      <input type="url" class="form-control" placeholder="https://..." value={profileForm.photoUrl || ''} onChange={(e) => setProfileForm({ ...profileForm, photoUrl: e.target.value })} />
                    </div>
                    <div class="col-12 mt-4 text-end">
                      <button type="button" class="btn btn-light me-2" onClick={() => setEditMode(false)}>Cancel</button>
                      <button type="submit" class="btn btn-primary">Save Changes</button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === 'attendance' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Attendance Logs</h3>
              <div class="row g-3 mb-4">
                {attendance.subjectWise.map((item, i) => (
                  <div key={i} class="col-md-4">
                    <div class="card p-3 border-0 shadow-sm">
                      <h6 class="fw-bold mb-2">{item.courseName}</h6>
                      <div class="d-flex align-items-center justify-content-between">
                        <span class="text-secondary small">Classes: {item.presentClasses}/{item.totalClasses}</span>
                        <span class={`badge ${item.percentage >= 75 ? 'bg-success' : 'bg-danger'}`}>{item.percentage}%</span>
                      </div>
                      <div class="progress mt-2" style={{ height: '4px' }}>
                        <div class={`progress-bar ${item.percentage >= 75 ? 'bg-success' : 'bg-danger'}`} role="progressbar" style={{ width: `${item.percentage}%` }}></div>
                      </div>
                      {item.percentage < 75 && (
                        <small class="text-danger mt-1 small d-block"><i class="bi bi-exclamation-triangle me-1"></i> Low attendance Alert!</small>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3">Attendance History</h5>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Subject</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.records.map(r => (
                        <tr key={r.id}>
                          <td>{r.date}</td>
                          <td><strong>{r.course.courseName}</strong></td>
                          <td>
                            <span class={`badge ${r.status === 'PRESENT' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                              {r.status}
                            </span>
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
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Registered Courses</h3>
              <div class="row g-3">
                {courses.map(c => (
                  <div key={c.id} class="col-md-6">
                    <div class="card p-4 border-0 shadow-sm">
                      <div class="d-flex justify-content-between mb-2">
                        <span class="badge bg-primary-subtle text-primary fw-semibold">{c.courseCode}</span>
                        <span class="text-secondary small">{c.credits} Credits</span>
                      </div>
                      <h5 class="fw-bold mb-2">{c.courseName}</h5>
                      <p class="text-secondary small mb-2"><i class="bi bi-person-fill-check me-2"></i>Faculty: {c.faculty?.fullname}</p>
                      <p class="text-secondary small mb-0"><i class="bi bi-envelope-fill me-2"></i>Email: {c.faculty?.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EXAMS TAB */}
          {activeTab === 'exams' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Academic Performance</h3>
              <div class="card p-4 border-0 shadow-sm mb-4">
                <h5 class="fw-bold mb-3">Results & Grade Card</h5>
                <div class="table-responsive mb-3">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Subject</th>
                        <th>Exam Component</th>
                        <th>Marks Obtained</th>
                        <th>Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {examResults.results.map(r => (
                        <tr key={r.id}>
                          <td><strong>{r.exam.course.courseName}</strong></td>
                          <td>{r.exam.examName}</td>
                          <td>{r.marksObtained} / {r.exam.totalMarks}</td>
                          <td><span class="badge bg-secondary">{r.grade}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div class="text-end border-top pt-3">
                  <h5 class="fw-bold">CGPA / SGPA: <span class="text-primary">{examResults.gpa} / 10.0</span></h5>
                </div>
              </div>

              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3">Exam Schedules</h5>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Subject Code</th>
                        <th>Exam Name</th>
                        <th>Date</th>
                        <th>Exam Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {examResults.exams.map(e => (
                        <tr key={e.id}>
                          <td><strong>{e.course.courseCode}</strong></td>
                          <td>{e.examName}</td>
                          <td>{e.examDate}</td>
                          <td><span class="badge bg-dark-subtle text-dark">{e.examType}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FEES TAB */}
          {activeTab === 'fees' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Fee Management</h3>
              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3">Dues & History</h5>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Fee Particulars</th>
                        <th>Total Amount</th>
                        <th>Paid Amount</th>
                        <th>Due Date</th>
                        <th>Status</th>
                        <th class="text-end">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fees.map(f => (
                        <tr key={f.id}>
                          <td><strong>{f.feeType} FEE</strong></td>
                          <td>₹{f.totalAmount}</td>
                          <td>₹{f.paidAmount}</td>
                          <td>{f.dueDate}</td>
                          <td>
                            {f.status === 'PAID' ? (
                              <span class="badge bg-success">Paid</span>
                            ) : f.status === 'PENDING' ? (
                              <span class="badge bg-danger">Pending</span>
                            ) : (
                              <span class="badge bg-warning text-dark">Partial</span>
                            )}
                          </td>
                          <td class="text-end">
                            {f.status !== 'PAID' ? (
                              <button class="btn btn-sm btn-primary" onClick={() => handlePayFee(f.id)}><i class="bi bi-wallet2 me-1"></i> Pay Now</button>
                            ) : (
                              <span class="text-secondary small">Paid on {f.paymentDate}</span>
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

          {/* HOSTEL TAB */}
          {activeTab === 'hostel' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Hostel Services</h3>
              <div class="card p-4 border-0 shadow-sm">
                {hostel ? (
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Allocated Hostel</label>
                      <h5 class="fw-bold">{hostel.hostelName}</h5>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Room Number</label>
                      <h5 class="fw-bold">{hostel.roomNumber}</h5>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Warden Name</label>
                      <span class="fw-semibold">{hostel.wardenName}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Warden Contact</label>
                      <span class="fw-semibold">{hostel.wardenContact}</span>
                    </div>
                  </div>
                ) : (
                  <div class="text-center py-4 text-secondary">
                    <i class="bi bi-house-door-fill" style={{ fontSize: '48px' }}></i>
                    <p class="mt-2 mb-0">Hostel accommodation not registered or allocated yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TRANSPORT TAB */}
          {activeTab === 'transport' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Transport Details</h3>
              <div class="card p-4 border-0 shadow-sm">
                {transport ? (
                  <div class="row g-3">
                    <div class="col-md-4">
                      <label class="text-secondary small d-block">Bus Route</label>
                      <h5 class="fw-bold">{transport.busRoute}</h5>
                    </div>
                    <div class="col-md-4">
                      <label class="text-secondary small d-block">Boarding Point</label>
                      <h5 class="fw-bold">{transport.boardingPoint}</h5>
                    </div>
                    <div class="col-md-4">
                      <label class="text-secondary small d-block">Vehicle Number</label>
                      <h5 class="fw-bold">{transport.vehicleNumber}</h5>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Driver Name</label>
                      <span class="fw-semibold">{transport.driverName}</span>
                    </div>
                    <div class="col-md-6">
                      <label class="text-secondary small d-block">Driver Contact</label>
                      <span class="fw-semibold">{transport.driverContact}</span>
                    </div>
                  </div>
                ) : (
                  <div class="text-center py-4 text-secondary">
                    <i class="bi bi-bus-front-fill" style={{ fontSize: '48px' }}></i>
                    <p class="mt-2 mb-0">Transport registration not active yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* LIBRARY TAB */}
          {activeTab === 'library' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Library Issued Books</h3>
              <div class="card p-4 border-0 shadow-sm">
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Book Title</th>
                        <th>Author</th>
                        <th>Issue Date</th>
                        <th>Due Date</th>
                        <th>Fine Due</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {library.map(l => (
                        <tr key={l.id}>
                          <td><strong>{l.bookTitle}</strong></td>
                          <td>{l.author}</td>
                          <td>{l.issueDate}</td>
                          <td>{l.dueDate}</td>
                          <td>₹{l.fineAmount || 0.0}</td>
                          <td>
                            <span class={`badge ${l.status === 'ISSUED' ? 'bg-primary' : 'bg-success'}`}>{l.status}</span>
                          </td>
                        </tr>
                      ))}
                      {library.length === 0 && (
                        <tr>
                          <td colspan="6" class="text-center text-secondary py-3">No books currently issued to your account.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
            <div>
              <h3 class="fw-bold mb-4" style={{ fontFamily: 'Outfit' }}>Support / Help Desk</h3>
              <div class="card p-4 border-0 shadow-sm mb-4">
                <h5 class="fw-bold mb-3">Raise Support Ticket</h5>
                <form onSubmit={handleComplaintSubmit} class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label small fw-semibold">Complaint Issue / Title</label>
                    <input type="text" class="form-control" placeholder="e.g. Broken bench, WiFi issues" value={complaintForm.title} onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })} required />
                  </div>
                  <div class="col-md-12">
                    <label class="form-label small fw-semibold">Description</label>
                    <textarea class="form-control" rows="3" placeholder="Describe the issue in detail..." value={complaintForm.description} onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })} required></textarea>
                  </div>
                  <div class="col-12 text-end">
                    <button type="submit" class="btn btn-primary"><i class="bi bi-chat-left-plus-fill me-1"></i> Submit Ticket</button>
                  </div>
                </form>
              </div>

              <div class="card p-4 border-0 shadow-sm">
                <h5 class="fw-bold mb-3">Your Support History</h5>
                <div class="table-responsive">
                  <table class="table table-hover">
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Date Raised</th>
                      </tr>
                    </thead>
                    <tbody>
                      {complaints.map(c => (
                        <tr key={c.id}>
                          <td><strong>{c.title}</strong></td>
                          <td>{c.description}</td>
                          <td>
                            {c.status === 'PENDING' ? (
                              <span class="badge bg-warning text-dark">Pending</span>
                            ) : (
                              <span class="badge bg-success">Resolved</span>
                            )}
                          </td>
                          <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
