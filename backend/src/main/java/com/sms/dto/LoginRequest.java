package com.sms.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String username; // can be username, email, rollNumber, or facultyId
    private String password;
}
