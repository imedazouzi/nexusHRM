import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, firstValueFrom, of } from 'rxjs';

export type UserRole = 'admin' | 'manager' | 'employee';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  position: string;
  department: string;
  hireDate: string;
  terminationDate?: string;
  status: 'active' | 'on-leave' | 'terminated';
  salary: number;
  photoUrl?: string;
  role: UserRole;
  lastLogin?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'annual' | 'sick' | 'maternity' | 'paternity' | 'unpaid';
  startDate: string;
  endDate: string;
  status: 'pending' | 'approved' | 'rejected';
  reason: string;
  submittedAt: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  baseSalary: number;
  bonuses: number;
  deductions: number;
  netSalary: number;
  status: 'paid' | 'pending';
  generatedAt: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewerId: string;
  date: string;
  score: number; // 1-5
  feedback: string;
  goals: string[];
}

export interface Training {
  id: string;
  title: string;
  description: string;
  date: string;
  duration: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  enrolledEmployees: string[];
}

export interface Notification {
  id: string;
  type: 'leave' | 'performance' | 'training' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  link?: string;
}

export interface LeaveBalance {
  employeeId: string;
  entitlement: number;
  used: number;
  remaining: number;
}

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  // Base URL for backend REST API
  private apiBase = 'http://localhost:8080';

  private _employees = signal<Employee[]>([]);
  private _currentUser = signal<Employee | null>(null);

  private _leaveRequests = signal<LeaveRequest[]>([]);
  private _payrollRecords = signal<PayrollRecord[]>([]);
  private _performanceReviews = signal<PerformanceReview[]>([]);
  private _trainings = signal<Training[]>([]);
  private _notifications = signal<Notification[]>([]);

  // Read-only signals
  employees = this._employees.asReadonly();
  currentUser = this._currentUser.asReadonly();
  leaveRequests = this._leaveRequests.asReadonly();
  payrollRecords = this._payrollRecords.asReadonly();
  performanceReviews = this._performanceReviews.asReadonly();
  trainings = this._trainings.asReadonly();
  notifications = this._notifications.asReadonly();

  constructor(private http: HttpClient) {
    // Load session + initial data
    void this.hydrate();
  }

  private async hydrate() {
    await Promise.allSettled([
      this.refreshEmployees(),
      this.refreshMe(),
      this.refreshLeaveRequests(),
      this.refreshPayroll(),
      this.refreshPerformanceReviews(),
      this.refreshTrainings(),
      this.refreshNotifications()
    ]);
  }

  private get withCreds() {
    // HttpClient uses "withCredentials" to send cookies/session
    return { withCredentials: true as const };
  }

  // ===== Data loaders =====

  private async refreshEmployees() {
    const employees = await firstValueFrom(
      this.http.get<Employee[]>(`${this.apiBase}/api/employees`, this.withCreds).pipe(
        catchError(() => of([] as Employee[]))
      )
    );
    this._employees.set(employees);
  }

  private async refreshMe() {
    const res = await firstValueFrom(
      this.http.get<{ currentUser: Employee | null }>(`${this.apiBase}/api/auth/me`, this.withCreds).pipe(
        catchError(() => of({ currentUser: null as Employee | null }))
      )
    );
    // Backend returns { currentUser: Employee|null }
    this._currentUser.set(res?.currentUser ?? null);
  }

  private async refreshLeaveRequests() {
    const data = await firstValueFrom(
      this.http.get<LeaveRequest[]>(`${this.apiBase}/api/leave-requests`, this.withCreds).pipe(
        catchError(() => of([] as LeaveRequest[]))
      )
    );
    this._leaveRequests.set(data);
  }

  private async refreshPayroll() {
    const data = await firstValueFrom(
      this.http.get<PayrollRecord[]>(`${this.apiBase}/api/payroll`, this.withCreds).pipe(
        catchError(() => of([] as PayrollRecord[]))
      )
    );
    this._payrollRecords.set(data);
  }

  private async refreshPerformanceReviews() {
    const data = await firstValueFrom(
      this.http.get<PerformanceReview[]>(`${this.apiBase}/api/performance-reviews`, this.withCreds).pipe(
        catchError(() => of([] as PerformanceReview[]))
      )
    );
    this._performanceReviews.set(data);
  }

  private async refreshTrainings() {
    const data = await firstValueFrom(
      this.http.get<Training[]>(`${this.apiBase}/api/trainings`, this.withCreds).pipe(
        catchError(() => of([] as Training[]))
      )
    );
    this._trainings.set(data);
  }

  private async refreshNotifications() {
    const data = await firstValueFrom(
      this.http.get<Notification[]>(`${this.apiBase}/api/notifications`, this.withCreds).pipe(
        catchError(() => of([] as Notification[]))
      )
    );
    this._notifications.set(data);
  }

  // ===== Auth =====

  async login(email: string, password: string): Promise<boolean> {

    if (!email || email.trim().length === 0) return false;
    try {
      const res = await firstValueFrom(
        this.http.post<{ currentUser: Employee | null }>(
          `${this.apiBase}/api/auth/login`,
          { email, password },
          this.withCreds
        ).pipe(

          catchError(() => of({ currentUser: null as Employee | null }))
        )
      );
      if (res?.currentUser) {
        this._currentUser.set(res.currentUser);
        await this.hydrate();
        return true;
      }
      this._currentUser.set(null);
      return false;
    } catch {
      this._currentUser.set(null);
      return false;
    }
  }

  logout() {
    void firstValueFrom(this.http.post(`${this.apiBase}/api/auth/logout`, {}, this.withCreds).pipe(
      catchError(() => of(null))
    )).then(() => {
      this._currentUser.set(null);
    });
  }

  // If UI switches user from menu, emulate by calling login with that employee's email.
  // Switch-user UI passes an employee id; we can map it to email locally from employees list.
  async setCurrentUser(id: string) {
    const emp = this._employees().find(e => e.id === id);
    if (!emp) return;
    // Mock switch-user: backend auth still requires a password.
    // Use the default mock password that matches the login form.
    await this.login(emp.email, 'admin123');
  }

  isAdmin() {
    return this._currentUser()?.role === 'admin';
  }

  isManager() {
    const role = this._currentUser()?.role;
    return role === 'admin' || role === 'manager';
  }

  canManageEmployee(empId: string) {
    const user = this._currentUser();
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'manager' && user.id === empId) return true; // Self
    return false;
  }

  // ===== Employee mutations =====

  addEmployee(employee: Omit<Employee, 'id'>) {
    // optimistic
    const tempId = `tmp-${Date.now()}`;
    this._employees.update(list => [...list, { ...employee, id: tempId } as Employee]);

    return firstValueFrom(
      this.http.post<Employee>(`${this.apiBase}/api/employees`, employee, this.withCreds).pipe(
        catchError((err) => {
          // revert optimistic UI
          this._employees.update(list => list.filter(e => e.id !== tempId));
          throw err;
        })
      )
    ).then((created) => {
      void this.refreshEmployees();
      return created;
    });
  }

  updateEmployee(id: string, patch: Partial<Employee>) {
    const current = this._employees().find(e => e.id === id);
    if (!current) return Promise.resolve(null);

    // IMPORTANT: send only fields that exist on the form patch.
    // This prevents overwriting optional fields with null/undefined.
    const merged = { ...current, ...patch, id } as Employee;

    this._employees.update(list => list.map(e => (e.id === id ? merged : e)));
    if (this._currentUser()?.id === id) {
      this._currentUser.set(merged);
    }

    const payload: Partial<Employee> = {
      firstName: patch.firstName ?? merged.firstName,
      lastName: patch.lastName ?? merged.lastName,
      email: patch.email ?? merged.email,
      position: patch.position ?? merged.position,
      department: patch.department ?? merged.department,
      hireDate: patch.hireDate ?? merged.hireDate,
      terminationDate: patch.terminationDate ?? undefined,
      status: patch.status ?? merged.status,
      salary: patch.salary ?? merged.salary,
      photoUrl: patch.photoUrl ?? undefined,
      role: patch.role ?? merged.role,
    };

    return firstValueFrom(
      this.http.put<Employee>(`${this.apiBase}/api/employees/${id}`, payload, this.withCreds).pipe(
        catchError((err) => {
          // refresh from source of truth
          void this.refreshEmployees();
          throw err;
        })
      )
    ).then((updated) => {
      void this.refreshEmployees();
      return updated;
    });
  }

  deleteEmployee(id: string) {
    this._employees.update(list => list.filter(e => e.id !== id));
    return firstValueFrom(
      this.http.delete(`${this.apiBase}/api/employees/${id}`, this.withCreds).pipe(
        catchError((err) => {
          void this.refreshEmployees();
          throw err;
        })
      )
    ).then(() => {
      void this.refreshEmployees();
    });
  }


  // ===== Leave mutations =====

  addLeaveRequest(req: Omit<LeaveRequest, 'id' | 'submittedAt' | 'status'>) {
    const tempId = `tmp-${Date.now()}`;
    const optimistic: LeaveRequest = {
      ...req,
      id: tempId,
      status: 'pending',
      submittedAt: new Date().toISOString().split('T')[0]
    };
    this._leaveRequests.update(list => [optimistic, ...list]);
    void firstValueFrom(
      this.http.post<LeaveRequest>(`${this.apiBase}/api/leave-requests`, req, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshLeaveRequests());
  }

  updateLeaveStatus(id: string, status: 'approved' | 'rejected') {
    this._leaveRequests.update(list => list.map(r => (r.id === id ? { ...r, status } : r)));
    void firstValueFrom(
      this.http.put<LeaveRequest>(
        `${this.apiBase}/api/leave-requests/${id}/status?status=${status}`, {}, this.withCreds
      ).pipe(catchError(() => of(null)))
    ).then(() => this.refreshLeaveRequests());
  }

  /** Fetches the automatically computed remaining leave balance for an employee. */
  async getLeaveBalance(employeeId: string): Promise<LeaveBalance | null> {
    return firstValueFrom(
      this.http.get<LeaveBalance>(`${this.apiBase}/api/leave-requests/balance/${employeeId}`, this.withCreds).pipe(
        catchError(() => of(null as LeaveBalance | null))
      )
    );
  }

  // ===== Training mutations =====

  addTraining(training: Omit<Training, 'id'>) {
    const tempId = `tmp-${Date.now()}`;
    this._trainings.update(list => [...list, { ...training, id: tempId } as Training]);
    void firstValueFrom(
      this.http.post<Training>(`${this.apiBase}/api/trainings`, training, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshTrainings());
  }

  enrollInTraining(trainingId: string, employeeId: string) {
    this._trainings.update(list => list.map(t =>
      t.id === trainingId && !t.enrolledEmployees.includes(employeeId)
        ? { ...t, enrolledEmployees: [...t.enrolledEmployees, employeeId] }
        : t
    ));
    void firstValueFrom(
      this.http.post<Training>(
        `${this.apiBase}/api/trainings/${trainingId}/enroll?employeeId=${employeeId}`, {}, this.withCreds
      ).pipe(catchError(() => of(null)))
    ).then(() => this.refreshTrainings());
  }

  // ===== Performance mutations =====

  addPerformanceReview(review: Omit<PerformanceReview, 'id'>) {
    const tempId = `tmp-${Date.now()}`;
    this._performanceReviews.update(list => [...list, { ...review, id: tempId } as PerformanceReview]);
    void firstValueFrom(
      this.http.post<PerformanceReview>(`${this.apiBase}/api/performance-reviews`, review, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshPerformanceReviews());
  }

  // ===== Notification mutations =====

  addNotification(n: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) {
    const optimistic: Notification = {
      ...n,
      id: `tmp-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    this._notifications.update(list => [optimistic, ...list]);
    void firstValueFrom(
      this.http.post<Notification>(`${this.apiBase}/api/notifications`, n, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshNotifications());
  }

  markNotificationAsRead(id: string) {
    this._notifications.update(list => list.map(n => (n.id === id ? { ...n, isRead: true } : n)));
    void firstValueFrom(
      this.http.put<Notification>(`${this.apiBase}/api/notifications/${id}/read`, {}, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshNotifications());
  }

  markAllAsRead() {
    this._notifications.update(list => list.map(n => ({ ...n, isRead: true })));
    void firstValueFrom(
      this.http.put<Notification[]>(`${this.apiBase}/api/notifications/read-all`, {}, this.withCreds).pipe(
        catchError(() => of(null))
      )
    ).then(() => this.refreshNotifications());
  }

  // ===== Payroll mutations =====

  /**
   * Generates payroll records for the given month for every active employee that
   * does not already have one. Returns the number of newly generated records.
   * Persisted to the backend, which mirrors the same tax/social computation.
   */
  generatePayroll(month: string): number {
    const existing = new Set(
      this._payrollRecords().filter(r => r.month === month).map(r => r.employeeId)
    );
    const toGenerate = this._employees().filter(e => e.status === 'active' && !existing.has(e.id));
    if (toGenerate.length === 0) return 0;

    const generatedAt = new Date().toISOString().split('T')[0];
    const newRecords: PayrollRecord[] = toGenerate.map(emp => {
      const baseSalary = Math.round(emp.salary / 12);
      const bonuses = 0;
      const deductions = Math.round(baseSalary * 0.20);
      const netSalary = baseSalary + bonuses - deductions;
      return {
        id: `tmp-${emp.id}-${month}`,
        employeeId: emp.id,
        month,
        baseSalary,
        bonuses,
        deductions,
        netSalary,
        status: 'pending' as const,
        generatedAt
      };
    });
    this._payrollRecords.update(list => [...list, ...newRecords]);

    void firstValueFrom(
      this.http.post<PayrollRecord[]>(
        `${this.apiBase}/api/payroll/generate?month=${month}`, {}, this.withCreds
      ).pipe(catchError(() => of(null)))
    ).then(() => this.refreshPayroll());

    return newRecords.length;
  }

  updatePayrollStatus(id: string, status: 'paid' | 'pending') {
    this._payrollRecords.update(list => list.map(r => (r.id === id ? { ...r, status } : r)));
    void firstValueFrom(
      this.http.put<PayrollRecord>(
        `${this.apiBase}/api/payroll/${id}/status?status=${status}`, {}, this.withCreds
      ).pipe(catchError(() => of(null)))
    ).then(() => this.refreshPayroll());
  }
}
