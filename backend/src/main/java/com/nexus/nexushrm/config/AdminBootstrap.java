package com.nexus.nexushrm.config;

import com.nexus.nexushrm.model.Employee;
import com.nexus.nexushrm.repo.EmployeeRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.UUID;

@Configuration
public class AdminBootstrap {

    /**
     * Seeds demo users in the database on application startup.
     *
     * IMPORTANT: Each seeded employee has their own UNIQUE email and password.
     */
    @Bean
    CommandLineRunner ensureAdmin(EmployeeRepository employeeRepository) {
        return args -> {
            final String adminEmail = "admin@nexus.com";

            if (employeeRepository.findByEmailIgnoreCase(adminEmail).isPresent()) {
                return;
            }

            PasswordEncoder encoder = new BCryptPasswordEncoder();

            // NOTE: employees.id column is varchar(32) in the current DB schema.
            // UUID.randomUUID().toString() is 36 chars, so we must truncate.
            String adminId = UUID.randomUUID().toString().replace("-", "").substring(0, 32);

            Employee admin = new Employee(
                    adminId,
                    "Admin",
                    "User",
                    adminEmail,
                    "System Admin",
                    "Engineering",
                    "2024-01-01",
                    null,
                    "active",
                    100000,
                    null,
                    "admin",
                    null
            );

            admin.setPasswordHash(encoder.encode("admin123"));

            employeeRepository.save(admin);
        };
    }
}

