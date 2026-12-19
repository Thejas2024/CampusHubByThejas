package com.campushub.backend;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import com.campushub.backend.repository.StudentRepository;
import com.campushub.backend.security.JwtService;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BackendApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private StudentRepository studentRepository;

	@Autowired
	private JwtService jwtService;

	@BeforeEach
	void clearStudents() {
		studentRepository.deleteAll();
	}

	@Test
	void contextLoads() {
	}

	@Test
	void registerAndLoginEndpointsWork() throws Exception {
		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{
						  "fullName": "Test Student",
						  "username": "test.student",
						  "email": "test.student@example.com",
						  "phoneNumber": "+1 555 123 4567",
						  "password": "Password123!",
						  "confirmPassword": "Password123!"
						}
						"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.success").value(true))
				.andExpect(jsonPath("$.student.email").value("test.student@example.com"))
				.andExpect(jsonPath("$.student.password").doesNotExist());

		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{
						  "email": "test.student@example.com",
						  "password": "Password123!"
						}
						"""))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.success").value(true))
				.andExpect(jsonPath("$.token").isNotEmpty())
				.andExpect(jsonPath("$.student.password").doesNotExist());
	}

	@Test
	void jwtTokenIsValidAndContainsStudentEmail() throws Exception {
		String token = jwtService.generateToken("student@example.com");

		Assertions.assertTrue(jwtService.isTokenValid(token));
		Assertions.assertEquals("student@example.com", jwtService.extractEmail(token));
		Assertions.assertFalse(jwtService.isTokenValid(token + "tampered"));
	}

	@Test
	void duplicateRegistrationAndWrongPasswordAreRejected() throws Exception {
		String registration = """
				{
				  "fullName": "Duplicate Student",
				  "username": "DuplicateUser",
				  "email": "duplicate@example.com",
				  "phoneNumber": "5551234567",
				  "password": "Password123!",
				  "confirmPassword": "Password123!"
				}
				""";

		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content(registration))
				.andExpect(status().isCreated());

		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content(registration.replace("\"DuplicateUser\"", "\"duplicateuser\"")))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.success").value(false));

		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{
						  "email": "duplicate@example.com",
						  "password": "WrongPassword123!"
						}
						"""))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.success").value(false))
				.andExpect(jsonPath("$.password").doesNotExist())
				.andExpect(jsonPath("$.token").doesNotExist());
	}

	@Test
	void protectedEndpointRequiresJwt() throws Exception {
		mockMvc.perform(post("/api/auth/register")
				.contentType(MediaType.APPLICATION_JSON)
				.content("{}"))
				.andExpect(status().isBadRequest());

		mockMvc.perform(MockMvcRequestBuilders.get("/api/protected-not-found"))
				.andExpect(status().isUnauthorized());
	}

}
