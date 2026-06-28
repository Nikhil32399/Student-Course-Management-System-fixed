package com.sms.controllers;

import com.sms.entities.*;
import com.sms.repositories.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasRole('STUDENT') or hasRole('ADMIN')")
public class StudentController {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private ExamRepository examRepository;

    @Autowired
    private ResultRepository resultRepository;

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

    // Get Student Dashboard Details
    @GetMapping("/dashboard/{studentId}")
    public ResponseEntity<?> getDashboard(@PathVariable Integer studentId) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");
        }
        Student student = studentOpt.get();

        // Calculate Overall Attendance Percentage
        List<Attendance> attendances = attendanceRepository.findByStudentId(studentId);
        double attendancePercentage = 0.0;
        if (!attendances.isEmpty()) {
            long presentCount = attendances.stream().filter(a -> a.getStatus().equalsIgnoreCase("PRESENT")).count();
            attendancePercentage = ((double) presentCount / attendances.size()) * 100;
        }

        // Calculate Fee Status
        List<Fee> fees = feeRepository.findByStudentId(studentId);
        double pendingFees = fees.stream().filter(f -> !f.getStatus().equalsIgnoreCase("PAID"))
                .mapToDouble(f -> f.getTotalAmount() - f.getPaidAmount()).sum();

        // Get notifications
        List<Notification> notifications = notificationRepository.findByTargetRoleIn(Arrays.asList("ALL", "STUDENT"));

        // Get Upcoming Exams
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<Exam> upcomingExams = new ArrayList<>();
        for (Enrollment enrollment : enrollments) {
            List<Exam> courseExams = examRepository.findByCourseId(enrollment.getCourse().getId());
            upcomingExams.addAll(courseExams.stream()
                    .filter(e -> e.getExamDate().isAfter(LocalDate.now()))
                    .collect(Collectors.toList()));
        }

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("student", student);
        dashboard.put("attendancePercentage", Math.round(attendancePercentage * 100.0) / 100.0);
        dashboard.put("pendingFees", pendingFees);
        dashboard.put("upcomingExams", upcomingExams);
        dashboard.put("notifications", notifications);

        return ResponseEntity.ok(dashboard);
    }

    // Get Student Profile
    @GetMapping("/profile/{studentId}")
    public ResponseEntity<?> getProfile(@PathVariable Integer studentId) {
        return studentRepository.findById(studentId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found."));
    }

    // Edit Profile
    @PutMapping("/profile/{studentId}")
    public ResponseEntity<?> updateProfile(@PathVariable Integer studentId, @RequestBody Student studentDetails) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");
        }
        Student student = studentOpt.get();
        student.setFullname(studentDetails.getFullname());
        student.setGender(studentDetails.getGender());
        student.setDateOfBirth(studentDetails.getDateOfBirth());
        student.setLocation(studentDetails.getLocation());
        student.setContact(studentDetails.getContact());
        if (studentDetails.getPhotoUrl() != null) {
            student.setPhotoUrl(studentDetails.getPhotoUrl());
        }

        studentRepository.save(student);
        return ResponseEntity.ok(student);
    }

    // Upload photo (mock url update)
    @PostMapping("/profile/photo/{studentId}")
    public ResponseEntity<?> updatePhoto(@PathVariable Integer studentId, @RequestBody Map<String, String> body) {
        Optional<Student> studentOpt = studentRepository.findById(studentId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");
        }
        Student student = studentOpt.get();
        student.setPhotoUrl(body.get("photoUrl"));
        studentRepository.save(student);
        return ResponseEntity.ok("Photo updated successfully.");
    }

    // Get Subject-wise Attendance
    @GetMapping("/attendance/{studentId}")
    public ResponseEntity<?> getAttendance(@PathVariable Integer studentId) {
        List<Attendance> attendances = attendanceRepository.findByStudentId(studentId);

        // Group by course code
        Map<String, Map<String, Object>> courseAttendance = new HashMap<>();
        for (Attendance attendance : attendances) {
            String courseName = attendance.getCourse().getCourseName();
            courseAttendance.putIfAbsent(courseName, new HashMap<>());
            Map<String, Object> stats = courseAttendance.get(courseName);

            stats.putIfAbsent("total", 0);
            stats.putIfAbsent("present", 0);

            stats.put("total", (int) stats.get("total") + 1);
            if (attendance.getStatus().equalsIgnoreCase("PRESENT")) {
                stats.put("present", (int) stats.get("present") + 1);
            }
        }

        // Calculate percentage for each course
        List<Map<String, Object>> subjectWise = new ArrayList<>();
        for (Map.Entry<String, Map<String, Object>> entry : courseAttendance.entrySet()) {
            Map<String, Object> stats = entry.getValue();
            int total = (int) stats.get("total");
            int present = (int) stats.get("present");
            double percentage = ((double) present / total) * 100;

            Map<String, Object> item = new HashMap<>();
            item.put("courseName", entry.getKey());
            item.put("totalClasses", total);
            item.put("presentClasses", present);
            item.put("percentage", Math.round(percentage * 100.0) / 100.0);
            subjectWise.add(item);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("records", attendances);
        response.put("subjectWise", subjectWise);

        return ResponseEntity.ok(response);
    }

    // Get Registered Courses
    @GetMapping("/courses/{studentId}")
    public ResponseEntity<?> getCourses(@PathVariable Integer studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<Course> courses = enrollments.stream().map(Enrollment::getCourse).collect(Collectors.toList());
        return ResponseEntity.ok(courses);
    }

    // Get Exams, Marks & GPA
    @GetMapping("/exams/{studentId}")
    public ResponseEntity<?> getExamsAndResults(@PathVariable Integer studentId) {
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(studentId);
        List<Exam> exams = new ArrayList<>();
        for (Enrollment enrollment : enrollments) {
            exams.addAll(examRepository.findByCourseId(enrollment.getCourse().getId()));
        }

        List<Result> results = resultRepository.findByStudentId(studentId);

        // Calculate GPA
        double totalGradePoints = 0.0;
        int totalCredits = 0;
        for (Result result : results) {
            int credits = result.getExam().getCourse().getCredits();
            int gradePoint = getGradePoints(result.getGrade());
            totalGradePoints += (gradePoint * credits);
            totalCredits += credits;
        }

        double gpa = (totalCredits > 0) ? (totalGradePoints / totalCredits) : 0.0;

        Map<String, Object> response = new HashMap<>();
        response.put("exams", exams);
        response.put("results", results);
        response.put("gpa", Math.round(gpa * 100.0) / 100.0);

        return ResponseEntity.ok(response);
    }

    private int getGradePoints(String grade) {
        switch (grade.toUpperCase()) {
            case "O": return 10;
            case "A+": return 9;
            case "A": return 8;
            case "B+": return 7;
            case "B": return 6;
            case "C": return 5;
            default: return 0;
        }
    }

    // Get Fee Details
    @GetMapping("/fees/{studentId}")
    public ResponseEntity<?> getFees(@PathVariable Integer studentId) {
        List<Fee> fees = feeRepository.findByStudentId(studentId);
        return ResponseEntity.ok(fees);
    }

    // Pay Fee (mock update)
    @PostMapping("/fees/pay/{feeId}")
    public ResponseEntity<?> payFee(@PathVariable Integer feeId) {
        Optional<Fee> feeOpt = feeRepository.findById(feeId);
        if (feeOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Fee record not found.");
        }
        Fee fee = feeOpt.get();
        fee.setStatus("PAID");
        fee.setPaidAmount(fee.getTotalAmount());
        fee.setPaymentDate(LocalDate.now());
        fee.setReceiptNumber("REC" + System.currentTimeMillis());
        feeRepository.save(fee);
        return ResponseEntity.ok(fee);
    }

    // Get Hostel Details
    @GetMapping("/hostel/{studentId}")
    public ResponseEntity<?> getHostel(@PathVariable Integer studentId) {
        return hostelRepository.findByStudentId(studentId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Hostel not allocated yet."));
    }

    // Get Transport Details
    @GetMapping("/transport/{studentId}")
    public ResponseEntity<?> getTransport(@PathVariable Integer studentId) {
        return transportRepository.findByStudentId(studentId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Transport facility not registered."));
    }

    // Get Library Issued Books
    @GetMapping("/library/{studentId}")
    public ResponseEntity<?> getLibraryDetails(@PathVariable Integer studentId) {
        List<BookIssue> issuedBooks = bookIssueRepository.findByStudentId(studentId);
        return ResponseEntity.ok(issuedBooks);
    }

    // Get Complaints Raised
    @GetMapping("/complaints/{studentId}")
    public ResponseEntity<?> getComplaints(@PathVariable Integer studentId) {
        List<Complaint> complaints = complaintRepository.findByStudentId(studentId);
        return ResponseEntity.ok(complaints);
    }

    // Raise Complaint
    @PostMapping("/complaints")
    public ResponseEntity<?> raiseComplaint(@RequestParam Integer studentId, @RequestParam String title, @RequestParam String description) {
        Optional<Student> student = studentRepository.findById(studentId);
        if (student.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Student not found.");
        }

        Complaint complaint = Complaint.builder()
                .student(student.get())
                .title(title)
                .description(description)
                .status("PENDING")
                .build();

        complaintRepository.save(complaint);
        return ResponseEntity.ok(complaint);
    }
}
