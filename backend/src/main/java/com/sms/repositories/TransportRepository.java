package com.sms.repositories;

import com.sms.entities.Transport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TransportRepository extends JpaRepository<Transport, Integer> {
    Optional<Transport> findByStudentId(Integer studentId);
}
