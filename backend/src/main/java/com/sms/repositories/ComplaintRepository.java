package com.sms.repositories;

import com.sms.entities.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Integer> {
    List<Complaint> findByStudentId(Integer studentId);
}
