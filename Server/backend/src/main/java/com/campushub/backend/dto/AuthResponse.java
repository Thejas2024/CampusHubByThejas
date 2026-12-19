package com.campushub.backend.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {
    private boolean success;
    private String message;
    private String token;
    private StudentDetails student;

    @Getter
    @Builder
    public static class StudentDetails {
        private Long id;
        private String fullName;
        private String username;
        private String email;
        private String phoneNumber;
    }
}
