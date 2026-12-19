package com.campushub.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.campushub.backend.dto.AuthResponse;
import com.campushub.backend.dto.LoginRequest;
import com.campushub.backend.dto.RegisterRequest;
import com.campushub.backend.entity.Student;
import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.security.JwtService;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match");
        }
        if (studentRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
        }
        if (studentRepository.existsByUsernameIgnoreCase(request.getUsername().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username is already taken");
        }

        Student student = Student.builder()
                .fullName(request.getFullName().trim())
                .username(request.getUsername().trim())
                .email(request.getEmail().trim().toLowerCase())
                .phoneNumber(request.getPhoneNumber().trim())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        Student saved = studentRepository.save(student);
        return AuthResponse.builder()
                .success(true)
                .message("Registration successful")
                .student(toStudentDetails(saved))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Student student = studentRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), student.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        String token = jwtService.generateToken(student.getEmail());
        return AuthResponse.builder()
                .success(true)
                .message("Login successful")
                .token(token)
                .student(toStudentDetails(student))
                .build();
    }

    public AuthResponse getCurrentUser(String email) {
        Student student = studentRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid or expired session"));
        return AuthResponse.builder()
                .success(true)
                .message("Authenticated")
                .student(toStudentDetails(student))
                .build();
    }

    private AuthResponse.StudentDetails toStudentDetails(Student student) {
        return AuthResponse.StudentDetails.builder()
                .id(student.getId())
                .fullName(student.getFullName())
                .username(student.getUsername())
                .email(student.getEmail())
                .phoneNumber(student.getPhoneNumber())
                .build();
    }
}
