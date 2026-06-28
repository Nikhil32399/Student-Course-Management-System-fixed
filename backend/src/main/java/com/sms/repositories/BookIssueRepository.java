package com.sms.repositories;

import com.sms.entities.BookIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookIssueRepository extends JpaRepository<BookIssue, Integer> {
    List<BookIssue> findByStudentId(Integer studentId);
}
