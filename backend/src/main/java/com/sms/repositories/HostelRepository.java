package com.sms.repositories;

import com.sms.entities.Hostel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface HostelRepository extends JpaRepository<Hostel, Integer> {
    Optional<Hostel> findByStudentId(Integer studentId);
}
