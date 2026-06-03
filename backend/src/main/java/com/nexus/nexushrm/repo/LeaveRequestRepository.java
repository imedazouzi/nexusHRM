package com.nexus.nexushrm.repo;

import com.nexus.nexushrm.model.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, String> {
}
