package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.PerformanceReview;
import com.nexus.nexushrm.repo.PerformanceReviewRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/performance-reviews")
public class PerformanceReviewController {

    private final PerformanceReviewRepository reviewRepository;

    public PerformanceReviewController(PerformanceReviewRepository reviewRepository) {
        this.reviewRepository = reviewRepository;
    }

    @GetMapping
    public List<PerformanceReview> all() {
        return reviewRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PerformanceReview create(@RequestBody PerformanceReview request) {
        request.setId("R" + UUID.randomUUID().toString().replace("-", "").substring(0, 8));
        if (request.getDate() == null || request.getDate().isBlank()) {
            request.setDate(LocalDate.now().toString());
        }
        return reviewRepository.save(request);
    }
}
