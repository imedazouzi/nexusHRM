package com.nexus.nexushrm.model;

import jakarta.persistence.*;

@Entity
@Table(name = "leave_requests")
public class LeaveRequest {

    @Id
    @Column(length = 32)
    private String id;

    @Column(nullable = false, length = 32)
    private String employeeId;

    @Column(nullable = false)
    private String type; // annual | sick | maternity | paternity | unpaid

    @Column(nullable = false)
    private String startDate; // yyyy-MM-dd

    @Column(nullable = false)
    private String endDate;

    @Column(nullable = false)
    private String status; // pending | approved | rejected

    @Column(nullable = false, length = 1000)
    private String reason;

    @Column(nullable = false)
    private String submittedAt;

    public LeaveRequest() {}

    public LeaveRequest(String id, String employeeId, String type, String startDate, String endDate, String status, String reason, String submittedAt) {
        this.id = id;
        this.employeeId = employeeId;
        this.type = type;
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.reason = reason;
        this.submittedAt = submittedAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(String submittedAt) { this.submittedAt = submittedAt; }
}
