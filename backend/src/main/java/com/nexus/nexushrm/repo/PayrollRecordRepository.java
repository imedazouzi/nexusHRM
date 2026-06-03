package com.nexus.nexushrm.repo;

import com.nexus.nexushrm.model.PayrollRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PayrollRecordRepository extends JpaRepository<PayrollRecord, String> {
    List<PayrollRecord> findByMonth(String month);
    Optional<PayrollRecord> findByEmployeeIdAndMonth(String employeeId, String month);
}
