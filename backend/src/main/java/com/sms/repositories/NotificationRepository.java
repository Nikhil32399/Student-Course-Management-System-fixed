package com.sms.repositories;

import com.sms.entities.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByTargetRoleIn(List<String> roles);
}
