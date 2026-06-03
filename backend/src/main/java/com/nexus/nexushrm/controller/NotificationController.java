package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.Notification;
import com.nexus.nexushrm.repo.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public List<Notification> all() {
        return notificationRepository.findAllByOrderByTimestampDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Notification create(@RequestBody Notification request) {
        request.setId("N" + UUID.randomUUID().toString().replace("-", "").substring(0, 8));
        request.setTimestamp(Instant.now().toString());
        request.setRead(false);
        return notificationRepository.save(request);
    }

    @PutMapping("/{id}/read")
    public Notification markRead(@PathVariable String id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found: " + id));
        n.setRead(true);
        return notificationRepository.save(n);
    }

    @PutMapping("/read-all")
    public List<Notification> markAllRead() {
        List<Notification> all = notificationRepository.findAll();
        all.forEach(n -> n.setRead(true));
        return notificationRepository.saveAll(all);
    }
}
