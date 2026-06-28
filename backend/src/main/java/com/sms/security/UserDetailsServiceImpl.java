package com.sms.security;

import com.sms.entities.Admin;
import com.sms.entities.Faculty;
import com.sms.entities.Student;
import com.sms.repositories.AdminRepository;
import com.sms.repositories.FacultyRepository;
import com.sms.repositories.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private FacultyRepository facultyRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // 1. Try to find in Admin table (username or email)
        Admin admin = adminRepository.findByUsername(username)
                .orElseGet(() -> adminRepository.findByEmail(username).orElse(null));
        if (admin != null) {
            return new UserPrincipal(admin.getId(), admin.getUsername(), admin.getPassword(), "ROLE_ADMIN");
        }

        // 2. Try to find in Faculty table (facultyId or email)
        Faculty faculty = facultyRepository.findByFacultyId(username)
                .orElseGet(() -> facultyRepository.findByEmail(username).orElse(null));
        if (faculty != null) {
            return new UserPrincipal(faculty.getId(), faculty.getEmail(), faculty.getPassword(), "ROLE_FACULTY");
        }

        // 3. Try to find in Student table (rollNumber or email)
        Student student = studentRepository.findByRollNumber(username)
                .orElseGet(() -> studentRepository.findByEmail(username).orElse(null));
        if (student != null) {
            return new UserPrincipal(student.getId(), student.getEmail(), student.getPassword(), "ROLE_STUDENT");
        }

        throw new UsernameNotFoundException("User not found with username or email: " + username);
    }
}
