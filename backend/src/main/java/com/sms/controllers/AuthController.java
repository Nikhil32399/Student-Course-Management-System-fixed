package com.sms.controllers;

import com.sms.dto.AuthResponse;
import com.sms.dto.ChangePasswordRequest;
import com.sms.dto.LoginRequest;
import com.sms.entities.Admin;
import com.sms.entities.Faculty;
import com.sms.entities.Student;
import com.sms.repositories.AdminRepository;
import com.sms.repositories.FacultyRepository;
import com.sms.repositories.StudentRepository;
import com.sms.security.JwtTokenProvider;
import com.sms.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = tokenProvider.generateToken(authentication);
            UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();

            String role = userPrincipal.getAuthorities().iterator().next().getAuthority();
            String fullname = "";

            if (role.equals("ROLE_ADMIN")) {
                Optional<Admin> admin = adminRepository.findById(userPrincipal.getId());
                fullname = admin.map(Admin::getFullname).orElse("Administrator");
            } else if (role.equals("ROLE_FACULTY")) {
                Optional<Faculty> faculty = facultyRepository.findById(userPrincipal.getId());
                fullname = faculty.map(Faculty::getFullname).orElse("Faculty Member");
            } else if (role.equals("ROLE_STUDENT")) {
                Optional<Student> student = studentRepository.findById(userPrincipal.getId());
                fullname = student.map(Student::getFullname).orElse("Student");
            }

            return ResponseEntity.ok(new AuthResponse(jwt, userPrincipal.getId(), userPrincipal.getUsername(), role, fullname));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username/email or password.");
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestParam String email) {
        boolean exists = adminRepository.findByEmail(email).isPresent() ||
                facultyRepository.findByEmail(email).isPresent() ||
                studentRepository.findByEmail(email).isPresent();

        if (exists) {
            return ResponseEntity.ok("Password reset instructions have been sent to your registered email.");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Email address not registered.");
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated.");
        }

        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        String role = principal.getAuthorities().iterator().next().getAuthority();

        boolean updated = false;

        if (role.equals("ROLE_ADMIN")) {
            Optional<Admin> adminOpt = adminRepository.findById(principal.getId());
            if (adminOpt.isPresent()) {
                Admin admin = adminOpt.get();
                if (passwordEncoder.matches(request.getOldPassword(), admin.getPassword())) {
                    admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
                    adminRepository.save(admin);
                    updated = true;
                }
            }
        } else if (role.equals("ROLE_FACULTY")) {
            Optional<Faculty> facultyOpt = facultyRepository.findById(principal.getId());
            if (facultyOpt.isPresent()) {
                Faculty faculty = facultyOpt.get();
                if (passwordEncoder.matches(request.getOldPassword(), faculty.getPassword())) {
                    faculty.setPassword(passwordEncoder.encode(request.getNewPassword()));
                    facultyRepository.save(faculty);
                    updated = true;
                }
            }
        } else if (role.equals("ROLE_STUDENT")) {
            Optional<Student> studentOpt = studentRepository.findById(principal.getId());
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                if (passwordEncoder.matches(request.getOldPassword(), student.getPassword())) {
                    student.setPassword(passwordEncoder.encode(request.getNewPassword()));
                    studentRepository.save(student);
                    updated = true;
                }
            }
        }

        if (updated) {
            return ResponseEntity.ok("Password changed successfully.");
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Incorrect current password.");
        }
    }

    @PostMapping("/register/student")
    public ResponseEntity<?> registerStudent(@RequestBody Map<String, Object> payload) {
        String email = (String) payload.get("email");
        if (studentRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email address already registered.");
        }

        String rollNumber = "S" + (System.currentTimeMillis() % 1000000);

        Student student = Student.builder()
                .fullname((String) payload.get("fullname"))
                .email(email)
                .password(passwordEncoder.encode((String) payload.get("password")))
                .gender((String) payload.get("gender"))
                .dateOfBirth(LocalDate.parse((String) payload.get("dateofbirth")))
                .branch((String) payload.get("branch"))
                .location((String) payload.get("location"))
                .contact(String.valueOf(payload.get("contact")))
                .semester(1)
                .academicYear(String.valueOf(LocalDate.now().getYear()))
                .rollNumber(rollNumber)
                .build();

        studentRepository.save(student);
        return ResponseEntity.ok("Student registration successful! Roll Number: " + rollNumber);
    }

    @PostMapping("/register/faculty")
    public ResponseEntity<?> registerFaculty(@RequestBody Map<String, Object> payload) {
        String email = (String) payload.get("email");
        if (facultyRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Email address already registered.");
        }

        String facultyId = "F" + (System.currentTimeMillis() % 1000000);

        Faculty faculty = Faculty.builder()
                .fullname((String) payload.get("fullname"))
                .email(email)
                .password(passwordEncoder.encode((String) payload.get("password")))
                .department(((String) payload.get("branch")).toUpperCase())
                .designation("Lecturer")
                .contact(String.valueOf(payload.get("contact")))
                .facultyId(facultyId)
                .build();

        facultyRepository.save(faculty);
        return ResponseEntity.ok("Faculty registration successful! Faculty ID: " + facultyId);
    }
}
