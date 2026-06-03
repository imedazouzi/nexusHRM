package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.dto.EmployeeCreateRequest;
import com.nexus.nexushrm.dto.EmployeeUpdateRequest;
import com.nexus.nexushrm.model.Employee;
import com.nexus.nexushrm.repo.EmployeeRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeRepository employeeRepository;

    public EmployeeController(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<Employee> getEmployees() {
        return employeeRepository.findAll();
    }

    @GetMapping("/{id}")
    public Employee getEmployee(@PathVariable String id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Employee create(@Valid @RequestBody EmployeeCreateRequest request) {
        if (employeeRepository.findByEmailIgnoreCase(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use: " + request.getEmail());
        }

        Employee emp = new Employee();
        emp.setId(nextId());
        emp.setFirstName(request.getFirstName());
        emp.setLastName(request.getLastName());
        emp.setEmail(request.getEmail());
        emp.setPosition(request.getPosition());
        emp.setDepartment(request.getDepartment());
        emp.setHireDate(request.getHireDate());
        emp.setTerminationDate(request.getTerminationDate());
        emp.setStatus(request.getStatus() != null ? request.getStatus() : "active");
        emp.setSalary(request.getSalary());
        // photoUrl column is nullable but can still blow up if client sends long data.
        // Keep a reasonable max to match DB column limitations.
        emp.setPhotoUrl(trimTo(request.getPhotoUrl(), 255));
        emp.setRole(request.getRole() != null ? trimTo(request.getRole(), 255) : "employee");

        // IMPORTANT: Employee entity requires passwordHash (non-nullable in DB/model).
        // If bootstrap/auth creates it, this stays non-null; otherwise we must provide a safe default.
        if (emp.getPasswordHash() == null || emp.getPasswordHash().isEmpty()) {
            emp.setPasswordHash("admin123");
        }

        return employeeRepository.save(emp);

    }

    @PutMapping("/{id}")
    public Employee update(@PathVariable String id, @RequestBody EmployeeUpdateRequest request) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found: " + id));

        if (request.getFirstName() != null) emp.setFirstName(request.getFirstName());
        if (request.getLastName() != null) emp.setLastName(request.getLastName());

        if (request.getEmail() != null) {
            // if email changes, ensure uniqueness
            employeeRepository.findByEmailIgnoreCase(request.getEmail()).ifPresent(existing -> {
                if (!existing.getId().equals(id)) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use: " + request.getEmail());
                }
            });
            emp.setEmail(request.getEmail());
        }

        if (request.getPosition() != null) emp.setPosition(request.getPosition());
        if (request.getDepartment() != null) emp.setDepartment(request.getDepartment());
        if (request.getHireDate() != null) emp.setHireDate(request.getHireDate());

        if (request.getTerminationDate() != null) {
            emp.setTerminationDate(request.getTerminationDate());
        }
        if (request.getStatus() != null) emp.setStatus(request.getStatus());

        if (request.getSalary() != null) {
            emp.setSalary(request.getSalary());
        }

        if (request.getPhotoUrl() != null) emp.setPhotoUrl(request.getPhotoUrl());
        if (request.getRole() != null) emp.setRole(request.getRole());

        return employeeRepository.save(emp);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found: " + id);
        }
        employeeRepository.deleteById(id);
    }

    /** Generate a new sequential numeric id, falling back to UUID if non-numeric ids exist. */
    private String trimTo(String value, int maxLen) {
        if (value == null) return null;
        if (value.length() <= maxLen) return value;
        return value.substring(0, maxLen);
    }

    private String nextId() {

        long max = 0;
        for (Employee e : employeeRepository.findAll()) {
            try {
                max = Math.max(max, Long.parseLong(e.getId()));
            } catch (NumberFormatException ignored) {
                // mixed id scheme; keep scanning
            }
        }
        if (max == 0 && employeeRepository.count() > 0) {
            return "e" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        }
        return String.valueOf(max + 1);
    }
}

