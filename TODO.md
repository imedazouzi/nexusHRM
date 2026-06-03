# TODO - Fix Employee CRUD

- [x] Backend: Introduce DTOs for create/update to prevent null overwrites and enforce required fields.
- [x] Backend: Refactor `EmployeeController` to use DTOs and handle optional fields safely.

- [x] Backend: Fix 500 caused by DB varchar(255) overflow via trimming/safe defaults.

- [x] Frontend: Improve `EmployeeCreateDialog` to handle backend errors and only close dialog on success.

- [x] Frontend: Update employee list edit/delete visibility and actions using `canManageEmployee()`.

- [x] Frontend: Prevent unauthorized edit/delete actions.

- [ ] Testing: Backend compile/test (Maven wrapper execution issue in this runner).

- [ ] Testing: Frontend build.
- [ ] Manual verification checklist: add/edit/delete employees + manager permissions.

