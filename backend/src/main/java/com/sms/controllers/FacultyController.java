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
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/faculty")
@PreAuthorize("hasRole('FACULTY') or hasRole('ADMIN')")
public class FacultyController {

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ExamRepository examRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Faculty Dashboard statistics
    @GetMapping("/dashboard/{facultyId}")
    public ResponseEntity<?> getDashboard(@PathVariable Integer facultyId) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(facultyId);
        if (facultyOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Faculty not found.");
        }
        Faculty faculty = facultyOpt.get();

        List<Course> courses = courseRepository.findByFacultyId(facultyId);

        // Count total unique students across all their courses
        Set<Integer> studentIds = new HashSet<>();
        for (Course course : courses) {
            List<Enrollment> enrollments = enrollmentRepository.findByCourseId(course.getId());
            enrollments.forEach(e -> studentIds.add(e.getStudent().getId()));
        }

        // Get notifications
        List<Notification> notifications = notificationRepository.findByTargetRoleIn(Arrays.asList("ALL", "FACULTY"));

        Map<String, Object> dashboard = new HashMap<>();
        dashboard.put("faculty", faculty);
        dashboard.put("courses", courses);
        dashboard.put("totalStudents", studentIds.size());
        dashboard.put("notifications", notifications);

        return ResponseEntity.ok(dashboard);
    }

    // Get Assigned Courses
    @GetMapping("/courses/{facultyId}")
    public ResponseEntity<?> getCourses(@PathVariable Integer facultyId) {
        List<Course> courses = courseRepository.findByFacultyId(facultyId);
        return ResponseEntity.ok(courses);
    }

    // Get Enrolled Students for a Course
    @GetMapping("/courses/{courseId}/students")
    public ResponseEntity<?> getStudentsEnrolled(@PathVariable Integer courseId) {
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(courseId);
        List<Student> students = enrollments.stream().map(Enrollment::getStudent).collect(Collectors.toList());
        return ResponseEntity.ok(students);
    }

    // Record Attendance
    @PostMapping("/attendance")
    public ResponseEntity<?> recordAttendance(@RequestParam Integer courseId,
                                             @RequestParam String date,
                                             @RequestBody List<Map<String, Object>> attendanceData) {
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found.");
        }
        Course course = courseOpt.get();
        LocalDate localDate = LocalDate.parse(date);

        List<Attendance> savedRecord = new ArrayList<>();
        for (Map<String, Object> record : attendanceData) {
            Integer studentId = (Integer) record.get("studentId");
            String status = (String) record.get("status"); // 'PRESENT' or 'ABSENT'

            Optional<Student> studentOpt = studentRepository.findById(studentId);
            if (studentOpt.isPresent()) {
                Attendance attendance = Attendance.builder()
                        .course(course)
                        .student(studentOpt.get())
                        .date(localDate)
                        .status(status)
                        .build();
                savedRecord.add(attendanceRepository.save(attendance));
            }
        }

        return ResponseEntity.ok("Attendance recorded successfully for " + savedRecord.size() + " students.");
    }

    // List Exams for Assigned Courses
    @GetMapping("/exams/{facultyId}")
    public ResponseEntity<?> getExamsForFaculty(@PathVariable Integer facultyId) {
        List<Course> courses = courseRepository.findByFacultyId(facultyId);
        List<Exam> exams = new ArrayList<>();
        for (Course course : courses) {
            exams.addAll(examRepository.findByCourseId(course.getId()));
        }
        return ResponseEntity.ok(exams);
    }

    // Create a new exam
    @PostMapping("/exams")
    public ResponseEntity<?> createExam(@RequestParam Integer courseId,
                                        @RequestParam String examName,
                                        @RequestParam String examDate,
                                        @RequestParam Integer totalMarks,
                                        @RequestParam String examType) {
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found.");
        }

        Exam exam = Exam.builder()
                .course(courseOpt.get())
                .examName(examName)
                .examDate(LocalDate.parse(examDate))
                .totalMarks(totalMarks)
                .examType(examType)
                .build();

        examRepository.save(exam);
        return ResponseEntity.ok(exam);
    }

    // Upload Marks / Result for an Exam
    @PostMapping("/results")
    public ResponseEntity<?> uploadResults(@RequestParam Integer examId,
                                           @RequestBody List<Map<String, Object>> resultsData) {
        Optional<Exam> examOpt = examRepository.findById(examId);
        if (examOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Exam not found.");
        }
        Exam exam = examOpt.get();

        List<Result> savedResults = new ArrayList<>();
        for (Map<String, Object> data : resultsData) {
            Integer studentId = (Integer) data.get("studentId");
            Integer marksObtained = (Integer) data.get("marksObtained");
            String grade = (String) data.get("grade");

            Optional<Student> studentOpt = studentRepository.findById(studentId);
            if (studentOpt.isPresent()) {
                Result result = Result.builder()
                        .exam(exam)
                        .student(studentOpt.get())
                        .marksObtained(marksObtained)
                        .grade(grade)
                        .build();
                savedResults.add(resultRepository.save(result));
            }
        }

        return ResponseEntity.ok("Marks uploaded successfully for " + savedResults.size() + " students.");
    }

    // Mock Uploading Study Materials
    @PostMapping("/study-materials")
    public ResponseEntity<?> uploadStudyMaterials(@RequestParam Integer courseId,
                                                  @RequestParam String title,
                                                  @RequestParam String materialUrl) {
        Map<String, Object> response = new HashMap<>();
        response.put("courseId", courseId);
        response.put("title", title);
        response.put("materialUrl", materialUrl);
        response.put("status", "SUCCESS");
        response.put("uploadedAt", LocalDate.now().toString());

        return ResponseEntity.ok(response);
    }

    // Performance Report for Faculty Courses
    @GetMapping("/reports/performance/{facultyId}")
    public ResponseEntity<?> getPerformanceReport(@PathVariable Integer facultyId) {
        List<Course> courses = courseRepository.findByFacultyId(facultyId);
        List<Map<String, Object>> reports = new ArrayList<>();

        for (Course course : courses) {
            List<Exam> exams = examRepository.findByCourseId(course.getId());
            for (Exam exam : exams) {
                List<Result> results = resultRepository.findByExamCourseId(course.getId());
                List<Result> examResults = results.stream().filter(r -> r.getExam().getId().equals(exam.getId())).collect(Collectors.toList());

                double average = 0.0;
                int passCount = 0;
                if (!examResults.isEmpty()) {
                    average = examResults.stream().mapToInt(Result::getMarksObtained).average().orElse(0.0);
                    passCount = (int) examResults.stream().filter(r -> !r.getGrade().equalsIgnoreCase("F")).count();
                }

                Map<String, Object> report = new HashMap<>();
                report.put("courseName", course.getCourseName());
                report.put("examName", exam.getExamName());
                report.put("totalStudents", examResults.size());
                report.put("averageMarks", Math.round(average * 100.0) / 100.0);
                report.put("passPercentage", examResults.isEmpty() ? 0.0 : Math.round(((double) passCount / examResults.size() * 100.0) * 100.0) / 100.0);
                reports.add(report);
            }
        }

        return ResponseEntity.ok(reports);
    }

    // Attendance History for a Course
    @GetMapping("/attendance/history/{courseId}")
    public ResponseEntity<?> getAttendanceHistory(@PathVariable Integer courseId) {
        return ResponseEntity.ok(attendanceRepository.findByCourseId(courseId));
    }

    // Update Attendance in bulk for a specific date
    @PutMapping("/attendance")
    public ResponseEntity<?> updateAttendance(@RequestParam Integer courseId,
                                             @RequestParam String date,
                                             @RequestBody List<Map<String, Object>> attendanceData) {
        Optional<Course> courseOpt = courseRepository.findById(courseId);
        if (courseOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Course not found.");
        }
        LocalDate localDate = LocalDate.parse(date);
        List<Attendance> existing = attendanceRepository.findByCourseId(courseId);

        List<Attendance> updated = new ArrayList<>();
        for (Map<String, Object> record : attendanceData) {
            Integer studentId = (Integer) record.get("studentId");
            String status = (String) record.get("status");

            Optional<Attendance> attOpt = existing.stream()
                    .filter(e -> e.getStudent().getId().equals(studentId) && e.getDate().equals(localDate))
                    .findFirst();

            if (attOpt.isPresent()) {
                Attendance att = attOpt.get();
                att.setStatus(status);
                updated.add(attendanceRepository.save(att));
            } else {
                Optional<Student> studentOpt = studentRepository.findById(studentId);
                if (studentOpt.isPresent()) {
                    Attendance att = Attendance.builder()
                            .course(courseOpt.get())
                            .student(studentOpt.get())
                            .date(localDate)
                            .status(status)
                            .build();
                    updated.add(attendanceRepository.save(att));
                }
            }
        }
        return ResponseEntity.ok(updated);
    }

    // Get results for a specific exam
    @GetMapping("/results/{examId}")
    public ResponseEntity<?> getResultsByExam(@PathVariable Integer examId) {
        List<Result> results = resultRepository.findAll().stream()
                .filter(r -> r.getExam().getId().equals(examId))
                .collect(Collectors.toList());
        return ResponseEntity.ok(results);
    }

    // Update results for a specific exam in bulk
    @PutMapping("/results/{examId}")
    public ResponseEntity<?> updateResults(@PathVariable Integer examId,
                                           @RequestBody List<Map<String, Object>> resultsData) {
        Optional<Exam> examOpt = examRepository.findById(examId);
        if (examOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Exam not found.");
        }
        List<Result> existing = resultRepository.findAll().stream()
                .filter(r -> r.getExam().getId().equals(examId))
                .collect(Collectors.toList());

        List<Result> updated = new ArrayList<>();
        for (Map<String, Object> data : resultsData) {
            Integer studentId = (Integer) data.get("studentId");
            Integer marksObtained = (Integer) data.get("marksObtained");
            String grade = (String) data.get("grade");

            Optional<Result> resOpt = existing.stream()
                    .filter(r -> r.getStudent().getId().equals(studentId))
                    .findFirst();

            if (resOpt.isPresent()) {
                Result res = resOpt.get();
                res.setMarksObtained(marksObtained);
                res.setGrade(grade);
                updated.add(resultRepository.save(res));
            } else {
                Optional<Student> studentOpt = studentRepository.findById(studentId);
                if (studentOpt.isPresent()) {
                    Result res = Result.builder()
                            .exam(examOpt.get())
                            .student(studentOpt.get())
                            .marksObtained(marksObtained)
                            .grade(grade)
                            .build();
                    updated.add(resultRepository.save(res));
                }
            }
        }
        return ResponseEntity.ok(updated);
    }

    // Faculty Profile CRUD
    @GetMapping("/profile/{id}")
    public ResponseEntity<?> getFacultyProfile(@PathVariable Integer id) {
        return facultyRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).body("Faculty profile not found."));
    }

    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateFacultyProfile(@PathVariable Integer id, @RequestBody Faculty details) {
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

    @PostMapping("/profile/change-password/{id}")
    public ResponseEntity<?> changeFacultyPassword(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        Optional<Faculty> facultyOpt = facultyRepository.findById(id);
        if (facultyOpt.isEmpty()) return ResponseEntity.notFound().build();
        Faculty faculty = facultyOpt.get();

        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");

        if (passwordEncoder.matches(oldPassword, faculty.getPassword())) {
            faculty.setPassword(passwordEncoder.encode(newPassword));
            facultyRepository.save(faculty);
            return ResponseEntity.ok("Password changed successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect current password.");
        }
    }
}
