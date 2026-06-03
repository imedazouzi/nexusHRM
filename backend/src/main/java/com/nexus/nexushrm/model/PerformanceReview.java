package com.nexus.nexushrm.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "performance_reviews")
public class PerformanceReview {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false, length = 32)
    private String employeeId;

    @Column(nullable = false, length = 32)
    private String reviewerId;

    @Column(nullable = false)
    private String date; // yyyy-MM-dd

    @Column(nullable = false)
    private int score; // 1-5

    @Column(nullable = false, length = 2000)
    private String feedback;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "performance_review_goals", joinColumns = @JoinColumn(name = "review_id"))
    @Column(name = "goal", length = 500)
    private List<String> goals = new ArrayList<>();

    public PerformanceReview() {}

    public PerformanceReview(String id, String employeeId, String reviewerId, String date, int score,
                             String feedback, List<String> goals) {
        this.id = id;
        this.employeeId = employeeId;
        this.reviewerId = reviewerId;
        this.date = date;
        this.score = score;
        this.feedback = feedback;
        this.goals = goals != null ? goals : new ArrayList<>();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getReviewerId() { return reviewerId; }
    public void setReviewerId(String reviewerId) { this.reviewerId = reviewerId; }

    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }

    public List<String> getGoals() { return goals; }
    public void setGoals(List<String> goals) { this.goals = goals; }
}
