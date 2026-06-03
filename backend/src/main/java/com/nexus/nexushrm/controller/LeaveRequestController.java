package com.nexus.nexushrm.controller;

import com.nexus.nexushrm.model.LeaveRequest;
import com.nexus.nexushrm.repo.LeaveRequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
public class LeaveRequestController {

    private final LeaveRequestRepository leaveRequestRepository;

    public LeaveRequestController(LeaveRequestRepository leaveRequestRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
    }

    /** Default annual leave entitlement in days. */
    private static final int ANNUAL_ENTITLEMENT = 25;

    @GetMapping
    public List<LeaveRequest> all() {
        return leaveRequestRepository.findAll();
    }

    /**
     * Automatically computes the remaining leave balance for an employee
     * (cahier de charge 2: "calculer automatiquement le nombre de jours de congé restants").
     */
    @GetMapping("/balance/{employeeId}")
    public LeaveBalance balance(@PathVariable String employeeId) {
        int currentYear = LocalDate.now().getYear();
        int used = leaveRequestRepository.findAll().stream()
                .filter(r -> r.getEmployeeId().equals(employeeId))
                .filter(r -> "approved".equalsIgnoreCase(r.getStatus()))
                .filter(r -> "annual".equalsIgnoreCase(r.getType()))
                .filter(r -> {
                    try {
                        return LocalDate.parse(r.getStartDate()).getYear() == currentYear;
                    } catch (Exception e) {
                        return false;
                    }
                })
                .mapToInt(this::daysBetweenInclusive)
                .sum();
        return new LeaveBalance(employeeId, ANNUAL_ENTITLEMENT, used, Math.max(0, ANNUAL_ENTITLEMENT - used));
    }

    private int daysBetweenInclusive(LeaveRequest r) {
        try {
            LocalDate start = LocalDate.parse(r.getStartDate());
            LocalDate end = LocalDate.parse(r.getEndDate());
            return (int) (end.toEpochDay() - start.toEpochDay()) + 1;
        } catch (Exception e) {
            return 0;
        }
    }

    public record LeaveBalance(String employeeId, int entitlement, int used, int remaining) {}

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LeaveRequest create(@RequestBody LeaveRequestCreateRequest request) {
        LeaveRequest lr = new LeaveRequest();
        lr.setId("L" + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 6));
        lr.setEmployeeId(request.employeeId());
        lr.setType(request.type());
        lr.setStartDate(request.startDate());
        lr.setEndDate(request.endDate());
        lr.setStatus("pending");
        lr.setReason(request.reason());
        lr.setSubmittedAt(LocalDate.now().toString());

        return leaveRequestRepository.save(lr);
    }

    @PutMapping("/{id}/status")
    public LeaveRequest updateStatus(@PathVariable String id, @RequestParam String status) {
        LeaveRequest lr = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("LeaveRequest not found: " + id));

        if (!status.equalsIgnoreCase("approved") && !status.equalsIgnoreCase("rejected")) {
            throw new IllegalArgumentException("status must be approved|rejected");
        }

        lr.setStatus(status.toLowerCase());
        return leaveRequestRepository.save(lr);
    }

    public record LeaveRequestCreateRequest(
            String employeeId,
            String type, // annual | sick | maternity | paternity | unpaid
            String startDate, // yyyy-MM-dd
            String endDate,   // yyyy-MM-dd
            String reason
    ) {}
}
