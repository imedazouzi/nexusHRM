package com.nexus.nexushrm.service;

import com.nexus.nexushrm.dto.AuthResponse;
import com.nexus.nexushrm.dto.LoginRequest;
import com.nexus.nexushrm.model.Employee;
import com.nexus.nexushrm.repo.EmployeeRepository;
import org.springframework.stereotype.Service;

import jakarta.servlet.http.HttpSession;

@Service
public class AuthService {

    private static final String SESSION_USER_ID = "nexus_user_id";

    private final EmployeeRepository employeeRepository;

    public AuthService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    public AuthResponse login(LoginRequest request, HttpSession session) {
        if (request == null || request.getEmail() == null || request.getEmail().isBlank() || request.getPassword() == null) {
            return new AuthResponse(null);
        }

        return employeeRepository.findByEmailIgnoreCase(request.getEmail())
                .filter(emp -> {
                    // If passwordHash is missing (old rows), deny login
                    if (emp.getPasswordHash() == null || emp.getPasswordHash().isBlank()) return false;
                    return new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder()
                            .matches(request.getPassword(), emp.getPasswordHash());
                })
                .map(emp -> {
                    session.setAttribute(SESSION_USER_ID, emp.getId());
                    return new AuthResponse(emp);
                })
                .orElseGet(() -> new AuthResponse(null));

    }

    public void logout(HttpSession session) {
        session.removeAttribute(SESSION_USER_ID);
    }

    public AuthResponse me(HttpSession session) {
        Object userId = session.getAttribute(SESSION_USER_ID);
        if (userId == null) {
            return new AuthResponse(null);
        }
        return employeeRepository.findById(String.valueOf(userId))
                .map(AuthResponse::new)
                .orElseGet(() -> new AuthResponse(null));
    }
}
