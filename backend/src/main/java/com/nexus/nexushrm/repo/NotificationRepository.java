package com.nexus.nexushrm.repo;

import com.nexus.nexushrm.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findAllByOrderByTimestampDesc();
}
