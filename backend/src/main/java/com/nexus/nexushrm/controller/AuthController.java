package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.dto.AuthResponse;
import com.nexus.nexushrm.dto.LoginRequest;
import com.nexus.nexushrm.service.AuthService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody(required = false) LoginRequest request, HttpSession session) {
        return authService.login(request, session);
    }

    @PostMapping("/logout")
    public void logout(HttpSession session) {
        authService.logout(session);
    }

    @GetMapping("/me")
    public AuthResponse me(HttpSession session) {
        return authService.me(session);
    }
}
