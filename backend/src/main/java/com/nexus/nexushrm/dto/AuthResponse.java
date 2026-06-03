package com.nexus.nexushrm.dto;

import com.nexus.nexushrm.model.Employee;

public class AuthResponse {
    private Employee currentUser;

    public AuthResponse() {}

    public AuthResponse(Employee currentUser) {
        this.currentUser = currentUser;
    }

    public Employee getCurrentUser() {
        return currentUser;
    }

    public void setCurrentUser(Employee currentUser) {
        this.currentUser = currentUser;
    }
}
