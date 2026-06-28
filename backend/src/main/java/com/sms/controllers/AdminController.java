package com.sms.controllers;

import com.sms.entities.*;
import com.sms.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private ExamRepository examRepository;

    @Autowired
    private FeeRepository feeRepository;

    @Autowired
    private HostelRepository hostelRepository;

    @Autowired
    private TransportRepository transportRepository;

    @Autowired
    private BookIssueRepository bookIssueRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ComplaintRepository complaintRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Get Admin Dashboard Stats
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardStats() {
        long studentCount = studentRepository.count();
        long facultyCount = facultyRepository.count();
        long courseCount = courseRepository.count();
        long examCount = examRepository.count();

        List<Fee> fees = feeRepository.findAll();
        double totalFeesCollected = fees.stream().mapToDouble(Fee::getPaidAmount).sum();
        double totalFeesDue = fees.stream().mapToDouble(f -> f.getTotalAmount() - f.getPaidAmount()).sum();

        long pendingComplaints = complaintRepository.findAll().stream()
                .filter(c -> c.getStatus().equalsIgnoreCase("PENDING")).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("students", studentCount);
        stats.put("faculty", facultyCount);
        stats.put("courses", courseCount);
        stats.put("exams", examCount);
        stats.put("totalCollected", totalFeesCollected);
        stats.put("totalDue", totalFeesDue);
        stats.put("pendingComplaints", pendingComplaints);

        return ResponseEntity.ok(stats);
    }

    // ==========================================
    // STUDENTS CRUD
    // ==========================================
    @GetMapping("/students")
    public ResponseEntity<?> getAllStudents() {
        return ResponseEntity.ok(studentRepository.findAll());
    }

    @PostMapping("/students")
    public ResponseEntity<?> createStudent(@RequestBody Student student) {
        if (studentRepository.findByRollNumber(student.getRollNumber()).isPresent() ||
            studentRepository.findByEmail(student.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Roll Number or Email already exists.");
        }
        // Encrypt default password (or provided password)
        String rawPassword = (student.getPassword() != null && !student.getPassword().isEmpty()) ? student.getPassword() : "password";
        student.setPassword(passwordEncoder.encode(rawPassword));
        studentRepository.save(student);
        return ResponseEntity.ok(student);
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable Integer id, @RequestBody Student details) {
        Optional<Student> studentOpt = studentRepository.findById(id);
        if (studentOpt.isEmpty()) return ResponseEntity.notFound().build();

        Student student = studentOpt.get();
        student.setFullname(details.getFullname());
        student.setEmail(details.getEmail());
        student.setGender(details.getGender());
        student.setDateOfBirth(details.getDateOfBirth());
        student.setBranch(details.getBranch());
        student.setLocation(details.getLocation());
        student.setContact(details.getContact());
        student.setSemester(details.getSemester());
        student.setAcademicYear(details.getAcademicYear());

        studentRepository.save(student);
        return ResponseEntity.ok(student);
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Integer id) {
        if (!studentRepository.existsById(id)) return ResponseEntity.notFound().build();
        studentRepository.deleteById(id);
        return ResponseEntity.ok("Student deleted successfully.");
    }

    // ==========================================
    // FACULTY CRUD
    // ==========================================
    @GetMapping("/faculty")
    public ResponseEntity<?> getAllFaculty() {
        return ResponseEntity.ok(facultyRepository.findAll());
    }

    @PostMapping("/faculty")
    public ResponseEntity<?> createFaculty(@RequestBody Faculty faculty) {
        if (facultyRepository.findByFacultyId(faculty.getFacultyId()).isPresent() ||
            facultyRepository.findByEmail(faculty.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Faculty ID or Email already exists.");
        }
        String rawPassword = (faculty.getPassword() != null && !faculty.getPassword().isEmpty()) ? faculty.getPassword() : "password";
        faculty.setPassword(passwordEncoder.encode(rawPassword));
        facultyRepository.save(faculty);
        return ResponseEntity.ok(faculty);
    }

    @PutMapping("/faculty/{id}")
    public ResponseEntity<?> updateFaculty(@PathVariable Integer id, @RequestBody Faculty details) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(id);
        if (facultyOpt.isEmpty()) return ResponseEntity.notFound().build();

        Faculty faculty = facultyOpt.get();
        faculty.setFullname(details.getFullname());
        faculty.setEmail(details.getEmail());
        faculty.setDepartment(details.getDepartment());
        faculty.setDesignation(details.getDesignation());
        faculty.setContact(details.getContact());

        facultyRepository.save(faculty);
        return ResponseEntity.ok(faculty);
    }

    @DeleteMapping("/faculty/{id}")
    public ResponseEntity<?> deleteFaculty(@PathVariable Integer id) {
        if (!facultyRepository.existsById(id)) return ResponseEntity.notFound().build();
        facultyRepository.deleteById(id);
        return ResponseEntity.ok("Faculty deleted successfully.");
    }

    // ==========================================
    // COURSES CRUD
    // ==========================================
    @GetMapping("/courses")
    public ResponseEntity<?> getAllCourses() {
        return ResponseEntity.ok(courseRepository.findAll());
    }

    @PostMapping("/courses")
    public ResponseEntity<?> createCourse(@RequestBody Course course) {
        if (courseRepository.findByCourseCode(course.getCourseCode()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Course Code already exists.");
        }
        courseRepository.save(course);
        return ResponseEntity.ok(course);
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<?> updateCourse(@PathVariable Integer id, @RequestBody Course details) {
        Optional<Course> courseOpt = courseRepository.findById(id);
        if (courseOpt.isEmpty()) return ResponseEntity.notFound().build();

        Course course = courseOpt.get();
        course.setCourseName(details.getCourseName());
        course.setCredits(details.getCredits());
        course.setDepartment(details.getDepartment());
        if (details.getFaculty() != null && details.getFaculty().getId() != null) {
            facultyRepository.findById(details.getFaculty().getId()).ifPresent(course::setFaculty);
        }

        courseRepository.save(course);
        return ResponseEntity.ok(course);
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Integer id) {
        if (!courseRepository.existsById(id)) return ResponseEntity.notFound().build();
        courseRepository.deleteById(id);
        return ResponseEntity.ok("Course deleted successfully.");
    }

    // ==========================================
    // FEE MANAGEMENT
    // ==========================================
    @GetMapping("/fees")
    public ResponseEntity<?> getAllFees() {
        return ResponseEntity.ok(feeRepository.findAll());
    }

    @PostMapping("/fees")
    public ResponseEntity<?> createFeeRecord(@RequestParam Integer studentId, @RequestBody Fee fee) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");

        fee.setStudent(studentOpt.get());
        fee.setStatus("PENDING");
        fee.setPaidAmount(0.0);
        feeRepository.save(fee);
        return ResponseEntity.ok(fee);
    }

    // ==========================================
    // HOSTEL MANAGEMENT
    // ==========================================
    @GetMapping("/hostel")
    public ResponseEntity<?> getAllHostelAllocations() {
        return ResponseEntity.ok(hostelRepository.findAll());
    }

    @PostMapping("/hostel")
    public ResponseEntity<?> allocateHostel(@RequestParam Integer studentId, @RequestBody Hostel hostel) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");

        hostel.setStudent(studentOpt.get());
        hostel.setStatus("ALLOCATED");
        hostelRepository.save(hostel);
        return ResponseEntity.ok(hostel);
    }

    // ==========================================
    // TRANSPORT MANAGEMENT
    // ==========================================
    @GetMapping("/transport")
    public ResponseEntity<?> getAllTransportAllocations() {
        return ResponseEntity.ok(transportRepository.findAll());
    }

    @PostMapping("/transport")
    public ResponseEntity<?> allocateTransport(@RequestParam Integer studentId, @RequestBody Transport transport) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");

        transport.setStudent(studentOpt.get());
        transport.setStatus("ACTIVE");
        transportRepository.save(transport);
        return ResponseEntity.ok(transport);
    }

    // ==========================================
    // LIBRARY MANAGEMENT
    // ==========================================
    @GetMapping("/library")
    public ResponseEntity<?> getAllLibraryIssues() {
        return ResponseEntity.ok(bookIssueRepository.findAll());
    }

    @PostMapping("/library")
    public ResponseEntity<?> issueBook(@RequestParam Integer studentId, @RequestBody BookIssue bookIssue) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");

        bookIssue.setStudent(studentOpt.get());
        bookIssue.setIssueDate(LocalDate.now());
        bookIssue.setDueDate(LocalDate.now().plusDays(14));
        bookIssue.setStatus("ISSUED");
        bookIssueRepository.save(bookIssue);
        return ResponseEntity.ok(bookIssue);
    }

    // ==========================================
    // NOTIFICATIONS
    // ==========================================
    @PostMapping("/notifications")
    public ResponseEntity<?> sendNotification(@RequestBody Notification notification) {
        notificationRepository.save(notification);
        return ResponseEntity.ok(notification);
    }

    // ==========================================
    // COMPLAINTS
    // ==========================================
    @GetMapping("/complaints")
    public ResponseEntity<?> getAllComplaints() {
        return ResponseEntity.ok(complaintRepository.findAll());
    }

    @PostMapping("/complaints/{id}/resolve")
    public ResponseEntity<?> resolveComplaint(@PathVariable Integer id) {
        Optional<Complaint> complaintOpt = complaintRepository.findById(id);
        if (complaintOpt.isEmpty()) return ResponseEntity.notFound().build();

        Complaint complaint = complaintOpt.get();
        complaint.setStatus("RESOLVED");
        complaint.setResolvedAt(LocalDateTime.now());
        complaintRepository.save(complaint);
        return ResponseEntity.ok(complaint);
    }

    // ==========================================
    // NOTIFICATIONS CRUD (EXTENDED)
    // ==========================================
    @GetMapping("/notifications")
    public ResponseEntity<?> getAllNotifications() {
        return ResponseEntity.ok(notificationRepository.findAll());
    }

    @PutMapping("/notifications/{id}")
    public ResponseEntity<?> updateNotification(@PathVariable Integer id, @RequestBody Notification details) {
        Optional<Notification> notifOpt = notificationRepository.findById(id);
        if (notifOpt.isEmpty()) return ResponseEntity.notFound().build();
        Notification notif = notifOpt.get();
        notif.setTitle(details.getTitle());
        notif.setMessage(details.getMessage());
        notif.setTargetRole(details.getTargetRole());
        notificationRepository.save(notif);
        return ResponseEntity.ok(notif);
    }

    @DeleteMapping("/notifications/{id}")
    public ResponseEntity<?> deleteNotification(@PathVariable Integer id) {
        if (!notificationRepository.existsById(id)) return ResponseEntity.notFound().build();
        notificationRepository.deleteById(id);
        return ResponseEntity.ok("Notification deleted successfully.");
    }

    // ==========================================
    // STUDENT COURSE ENROLLMENTS
    // ==========================================
    @GetMapping("/enrollments")
    public ResponseEntity<?> getAllEnrollments() {
        return ResponseEntity.ok(enrollmentRepository.findAll());
    }

    @PostMapping("/enroll")
    public ResponseEntity<?> enrollStudent(@RequestParam Integer studentId, @RequestParam Integer courseId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (studentOpt.isEmpty() || courseOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student or Course not found.");
        }
        
        // Check if enrollment already exists
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        boolean exists = enrollments.stream().anyMatch(e -> e.getStudent().getId().equals(studentId));
        if (exists) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Student is already enrolled in this course.");
        }

        Enrollment enrollment = Enrollment.builder()
                .student(studentOpt.get())
                .course(courseOpt.get())
                .enrollmentDate(LocalDate.now())
                .build();
        enrollmentRepository.save(enrollment);
        return ResponseEntity.ok(enrollment);
    }

    @DeleteMapping("/enroll/{id}")
    public ResponseEntity<?> deleteEnrollment(@PathVariable Integer id) {
        if (!enrollmentRepository.existsById(id)) return ResponseEntity.notFound().build();
        enrollmentRepository.deleteById(id);
        return ResponseEntity.ok("Enrollment deleted successfully.");
    }

    // ==========================================
    // ADMIN PROFILE CRUD
    // ==========================================
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getAdminProfile(@PathVariable Integer id) {
        return adminRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Admin profile not found."));
    }

    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateAdminProfile(@PathVariable Integer id, @RequestBody Admin details) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) return ResponseEntity.notFound().build();
        
        Admin admin = adminOpt.get();
        admin.setFullname(details.getFullname());
        admin.setEmail(details.getEmail());
        adminRepository.save(admin);
        return ResponseEntity.ok(admin);
    }

    @PostMapping("/profile/change-password/{id}")
    public ResponseEntity<?> changeAdminPassword(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) return ResponseEntity.notFound().build();
        Admin admin = adminOpt.get();

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        if (passwordEncoder.matches(oldPassword, admin.getPassword())) {
            admin.setPassword(passwordEncoder.encode(newPassword));
            adminRepository.save(admin);
            return ResponseEntity.ok("Password changed successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect current password.");
        }
    }
}
