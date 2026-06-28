package com.sms.repositories;

import com.sms.entities.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResultRepository extends JpaRepository<Result, Integer> {
    List<Result> findByStudentId(Integer studentId);
    List<Result> findByExamCourseId(Integer courseId);
}
