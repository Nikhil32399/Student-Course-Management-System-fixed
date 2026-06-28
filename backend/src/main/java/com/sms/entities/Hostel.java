package com.sms.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "hostel")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Hostel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "student_id", unique = true)
    private Student student;

    @Column(name = "hostel_name", nullable = false)
    private String hostelName;

    @Column(name = "room_number", nullable = false)
    private String roomNumber;

    @Column(name = "warden_name", nullable = false)
    private String wardenName;

    @Column(name = "warden_contact", nullable = false)
    private String wardenContact;

    @Column(nullable = false)
    private String status; // 'ALLOCATED', 'VACATED'
}
