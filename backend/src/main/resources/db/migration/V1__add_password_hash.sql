-- Adds password hashing support for authentication.
-- Required by com.nexus.nexushrm.model.Employee.passwordHash

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

