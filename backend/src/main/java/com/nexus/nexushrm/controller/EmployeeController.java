package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.Employee;
import com.nexus.nexushrm.repo.EmployeeRepository;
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
    public Employee create(@RequestBody Employee request) {
        if (request.getEmail() != null && employeeRepository.findByEmailIgnoreCase(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already in use: " + request.getEmail());
        }
        request.setId(nextId());
        if (request.getStatus() == null) request.setStatus("active");
        if (request.getRole() == null) request.setRole("employee");
        return employeeRepository.save(request);
    }

    @PutMapping("/{id}")
    public Employee update(@PathVariable String id, @RequestBody Employee request) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found: " + id));

        if (request.getFirstName() != null) emp.setFirstName(request.getFirstName());
        if (request.getLastName() != null) emp.setLastName(request.getLastName());
        if (request.getEmail() != null) emp.setEmail(request.getEmail());
        if (request.getPosition() != null) emp.setPosition(request.getPosition());
        if (request.getDepartment() != null) emp.setDepartment(request.getDepartment());
        if (request.getHireDate() != null) emp.setHireDate(request.getHireDate());
        emp.setTerminationDate(request.getTerminationDate());
        if (request.getStatus() != null) emp.setStatus(request.getStatus());
        emp.setSalary(request.getSalary());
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
