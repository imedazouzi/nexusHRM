package com.nexus.nexushrm.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "trainings")
public class Training {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(nullable = false)
    private String date; // yyyy-MM-dd

    @Column(nullable = false)
    private String duration;

    @Column(nullable = false)
    private String status; // upcoming | ongoing | completed

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "training_enrollments", joinColumns = @JoinColumn(name = "training_id"))
    @Column(name = "employee_id", length = 32)
    private List<String> enrolledEmployees = new ArrayList<>();

    public Training() {}

    public Training(String id, String title, String description, String date, String duration,
                    String status, List<String> enrolledEmployees) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.date = date;
        this.duration = duration;
        this.status = status;
        this.enrolledEmployees = enrolledEmployees != null ? enrolledEmployees : new ArrayList<>();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public List<String> getEnrolledEmployees() { return enrolledEmployees; }
    public void setEnrolledEmployees(List<String> enrolledEmployees) { this.enrolledEmployees = enrolledEmployees; }
}
