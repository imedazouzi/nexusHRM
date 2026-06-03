import { Routes } from '@angular/router';
import { Layout } from './layout';
import { Dashboard } from '../features/dashboard/dashboard';
import { EmployeeList } from '../features/employees/employee-list';
import { LeaveManagement } from '../features/leaves/leave-management';
import { Payroll } from '../features/payroll/payroll';
import { Performance } from '../features/performance/performance';
import { Training } from '../features/training/training';
import { Reports } from '../features/reports/reports';
import { EmployeeProfile } from '../features/employees/employee-profile';
import { Login } from '../features/auth/login';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', component: Dashboard },
      { path: 'employees', component: EmployeeList },
      { path: 'employees/:id', component: EmployeeProfile },
      { path: 'leaves', component: LeaveManagement },
      { path: 'payroll', component: Payroll },
      { path: 'performance', component: Performance },
      { path: 'training', component: Training },
      { path: 'reports', component: Reports },
    ]
  },
  { path: '**', redirectTo: '' }
];
