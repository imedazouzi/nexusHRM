package com.nexus.nexushrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "payroll_records")
public class PayrollRecord {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false, length = 32)
    private String employeeId;

    @Column(name = "pay_month", nullable = false, length = 7)
    private String month; // YYYY-MM

    @Column(nullable = false)
    private int baseSalary;

    @Column(nullable = false)
    private int bonuses;

    @Column(nullable = false)
    private int deductions;

    @Column(nullable = false)
    private int netSalary;

    @Column(nullable = false)
    private String status; // paid | pending

    @Column(nullable = false)
    private String generatedAt;

    public PayrollRecord() {}

    public PayrollRecord(String id, String employeeId, String month, int baseSalary, int bonuses,
                         int deductions, int netSalary, String status, String generatedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.month = month;
        this.baseSalary = baseSalary;
        this.bonuses = bonuses;
        this.deductions = deductions;
        this.netSalary = netSalary;
        this.status = status;
        this.generatedAt = generatedAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public int getBaseSalary() { return baseSalary; }
    public void setBaseSalary(int baseSalary) { this.baseSalary = baseSalary; }

    public int getBonuses() { return bonuses; }
    public void setBonuses(int bonuses) { this.bonuses = bonuses; }

    public int getDeductions() { return deductions; }
    public void setDeductions(int deductions) { this.deductions = deductions; }

    public int getNetSalary() { return netSalary; }
    public void setNetSalary(int netSalary) { this.netSalary = netSalary; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(String generatedAt) { this.generatedAt = generatedAt; }
}
