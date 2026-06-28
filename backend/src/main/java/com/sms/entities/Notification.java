package com.sms.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "target_role", nullable = false)
    private String targetRole; // 'ALL', 'STUDENT', 'FACULTY'

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
