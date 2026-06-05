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
    CommandLineRunner seedDemoUsers(EmployeeRepository employeeRepository) {
        return args -> {
            PasswordEncoder encoder = new BCryptPasswordEncoder();

            // NOTE: employees.id column is varchar(32) in the current DB schema.
            // UUID.randomUUID().toString() is 36 chars, so we must truncate.
            java.util.function.Supplier<String> nextId = () -> UUID.randomUUID().toString().replace("-", "").substring(0, 32);

            // Creates users only if their email doesn't exist.
            java.util.function.BiConsumer<String, Employee> upsertByEmailIfMissing = (email, employee) -> {
                if (employeeRepository.findByEmailIgnoreCase(email).isPresent()) {
                    return;
                }
                employeeRepository.save(employee);
            };

            // --- Admins (2) ---
            String admin1Email = "imed@nexus.com";
            Employee admin1 = new Employee(
                    nextId.get(),
                    "Imed",
                    "Azouzi",
                    admin1Email,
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
            admin1.setPasswordHash(encoder.encode("123456"));
            upsertByEmailIfMissing.accept(admin1Email, admin1);

            String admin2Email = "yassine@nexus.com";
            Employee admin2 = new Employee(
                    nextId.get(),
                    "Yassine",
                    "Ao",
                    admin2Email,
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
            admin2.setPasswordHash(encoder.encode("123456"));
            upsertByEmailIfMissing.accept(admin2Email, admin2);

            // --- Managers (2) ---
            String manager1Email = "2manager@nexus.com";
            Employee manager1 = new Employee(
                    nextId.get(),
                    "Manager",
                    "User1",
                    manager1Email,
                    "Manager",
                    "Management",
                    "2024-01-01",
                    null,
                    "active",
                    80000,
                    null,
                    "manager",
                    null
            );
            manager1.setPasswordHash(encoder.encode("2manager"));
            upsertByEmailIfMissing.accept(manager1Email, manager1);

            String manager2Email = "2manager2@nexus.com";
            Employee manager2 = new Employee(
                    nextId.get(),
                    "Manager",
                    "User2",
                    manager2Email,
                    "Manager",
                    "Management",
                    "2024-01-01",
                    null,
                    "active",
                    80000,
                    null,
                    "manager",
                    null
            );
            manager2.setPasswordHash(encoder.encode("2manager2"));
            upsertByEmailIfMissing.accept(manager2Email, manager2);

            // --- Employees (4) ---
            for (int i = 1; i <= 4; i++) {
                String email = "employee" + i + "@nexus.com";
                if (employeeRepository.findByEmailIgnoreCase(email).isPresent()) {
                    continue;
                }

                Employee employee = new Employee(
                        nextId.get(),
                        "Employee",
                        "User" + i,
                        email,
                        "Employee",
                        "Operations",
                        "2024-01-01",
                        null,
                        "active",
                        50000,
                        null,
                        "employee",
                        null
                );

                employee.setPasswordHash(encoder.encode("employee" + i));
                employeeRepository.save(employee);
            }
        };
    }
}

