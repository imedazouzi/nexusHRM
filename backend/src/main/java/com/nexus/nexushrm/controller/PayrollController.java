package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.Employee;
import com.nexus.nexushrm.model.PayrollRecord;
import com.nexus.nexushrm.repo.EmployeeRepository;
import com.nexus.nexushrm.repo.PayrollRecordRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payroll")
public class PayrollController {

    /** Combined tax + social contribution rate applied to the monthly base salary. */
    private static final double TAX_RATE = 0.20;

    private final PayrollRecordRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    public PayrollController(PayrollRecordRepository payrollRepository, EmployeeRepository employeeRepository) {
        this.payrollRepository = payrollRepository;
        this.employeeRepository = employeeRepository;
    }

    @GetMapping
    public List<PayrollRecord> all() {
        return payrollRepository.findAll();
    }

    /**
     * Generates monthly payslips for every active employee that does not yet
     * have a record for the given month. Taxes/social contributions are computed
     * automatically (cahier de charge 3).
     */
    @PostMapping("/generate")
    @ResponseStatus(HttpStatus.CREATED)
    public List<PayrollRecord> generate(@RequestParam String month) {
        List<PayrollRecord> created = new ArrayList<>();
        String generatedAt = LocalDate.now().toString();

        for (Employee emp : employeeRepository.findAll()) {
            if (!"active".equalsIgnoreCase(emp.getStatus())) continue;
            if (payrollRepository.findByEmployeeIdAndMonth(emp.getId(), month).isPresent()) continue;

            int baseSalary = Math.round(emp.getSalary() / 12f);
            int bonuses = 0;
            int deductions = Math.round(baseSalary * (float) TAX_RATE);
            int netSalary = baseSalary + bonuses - deductions;

            PayrollRecord record = new PayrollRecord(
                    "P" + UUID.randomUUID().toString().replace("-", "").substring(0, 8),
                    emp.getId(), month, baseSalary, bonuses, deductions, netSalary, "pending", generatedAt);
            created.add(payrollRepository.save(record));
        }
        return created;
    }

    @PutMapping("/{id}/status")
    public PayrollRecord updateStatus(@PathVariable String id, @RequestParam String status) {
        PayrollRecord record = payrollRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payroll record not found: " + id));

        if (!status.equalsIgnoreCase("paid") && !status.equalsIgnoreCase("pending")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status must be paid|pending");
        }
        record.setStatus(status.toLowerCase());
        return payrollRepository.save(record);
    }
}
