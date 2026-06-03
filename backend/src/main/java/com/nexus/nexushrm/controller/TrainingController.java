package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.Training;
import com.nexus.nexushrm.repo.TrainingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/trainings")
public class TrainingController {

    private final TrainingRepository trainingRepository;

    public TrainingController(TrainingRepository trainingRepository) {
        this.trainingRepository = trainingRepository;
    }

    @GetMapping
    public List<Training> all() {
        return trainingRepository.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Training create(@RequestBody Training request) {
        request.setId("T" + UUID.randomUUID().toString().replace("-", "").substring(0, 8));
        if (request.getStatus() == null) request.setStatus("upcoming");
        return trainingRepository.save(request);
    }

    @PostMapping("/{id}/enroll")
    public Training enroll(@PathVariable String id, @RequestParam String employeeId) {
        Training training = trainingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Training not found: " + id));

        if (!training.getEnrolledEmployees().contains(employeeId)) {
            training.getEnrolledEmployees().add(employeeId);
            trainingRepository.save(training);
        }
        return training;
    }
}
