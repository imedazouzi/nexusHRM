package com.nexus.nexushrm.repo;

import com.nexus.nexushrm.model.PerformanceReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PerformanceReviewRepository extends JpaRepository<PerformanceReview, String> {
    List<PerformanceReview> findByEmployeeId(String employeeId);
}
