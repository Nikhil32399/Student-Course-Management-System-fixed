package com.sms.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "transport")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Transport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne
    @JoinColumn(name = "student_id", unique = true)
    private Student student;

    @Column(name = "bus_route", nullable = false)
    private String busRoute;

    @Column(name = "boarding_point", nullable = false)
    private String boardingPoint;

    @Column(name = "driver_name", nullable = false)
    private String driverName;

    @Column(name = "driver_contact", nullable = false)
    private String driverContact;

    @Column(name = "vehicle_number", nullable = false)
    private String vehicleNumber;

    @Column(nullable = false)
    private String status; // 'ACTIVE', 'INACTIVE'
}
