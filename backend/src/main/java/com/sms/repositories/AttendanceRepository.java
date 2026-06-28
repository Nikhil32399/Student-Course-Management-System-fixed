package com.sms.repositories;

import com.sms.entities.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceRepository extends JpaRepository<Attendance, Integer> {
    List<Attendance> findByStudentId(Integer studentId);
    List<Attendance> findByStudentIdAndCourseId(Integer studentId, Integer courseId);
    List<Attendance> findByCourseId(Integer courseId);
}
