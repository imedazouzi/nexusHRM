import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { EmployeeCreateDialog } from '../employees/employee-create-dialog';
import { LeaveRequestDialog } from '../leaves/leave-request-dialog';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="space-y-8 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Dashboard</h1>
          <p class="text-sm text-zinc-500 mt-1">Overview of your team's performance and activity.</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="requestLeave()" 
                  class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
            Request Leave
          </button>
          <button (click)="addEmployee()" 
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <mat-icon class="!w-4 !h-4 !text-[18px]">add</mat-icon>
            Add Employee
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (stat of stats(); track stat.label) {
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <div class="w-10 h-10 rounded-lg flex items-center justify-center bg-zinc-50 border border-zinc-100">
                <mat-icon class="text-zinc-500 !w-5 !h-5 !text-[20px]">{{stat.icon}}</mat-icon>
              </div>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full" 
                    [class]="stat.trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'">
                {{stat.trend > 0 ? '+' : ''}}{{stat.trend}}%
              </span>
            </div>
            <p class="text-sm text-zinc-500 font-medium">{{stat.label}}</p>
            <h3 class="text-2xl font-bold text-zinc-900 mt-1">{{stat.value}}</h3>
          </div>
        }
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Distribution -->
        <div class="lg:col-span-2 p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <div class="flex items-center justify-between mb-8">
            <h3 class="text-lg font-bold text-zinc-900">Department Distribution</h3>
            <button class="text-xs text-indigo-600 font-semibold hover:underline">View Details</button>
          </div>
          
          <div class="space-y-6">
            @for (dept of deptDistribution(); track dept.name) {
              <div class="space-y-2">
                <div class="flex items-center justify-between text-sm">
                  <span class="font-semibold text-zinc-700">{{dept.name}}</span>
                  <span class="text-zinc-500">{{dept.count}} Employees ({{dept.percent}}%)</span>
                </div>
                <div class="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                  <div class="h-full bg-zinc-900 rounded-full transition-all duration-1000" [style.width.%]="dept.percent"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <div class="flex flex-col gap-6">
          <!-- Recent Activity -->
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-zinc-900">Recent Activity</h3>
            </div>
            
            <div class="space-y-6">
              @for (request of recentLeaves(); track request.id) {
                <div class="flex items-start gap-4">
                  <img [src]="'https://picsum.photos/seed/' + request.employeeId + '/40'" 
                       class="w-10 h-10 rounded-full object-cover border border-zinc-100" alt="Avatar">
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-semibold text-zinc-900">{{getEmployeeName(request.employeeId)}}</p>
                    <p class="text-xs text-zinc-500">Requested {{request.type}}</p>
                    <div class="mt-2 text-[10px] uppercase font-bold tracking-wider" [class.text-emerald-600]="request.status === 'approved'" [class.text-amber-600]="request.status === 'pending'">
                      {{request.status}}
                    </div>
                  </div>
                </div>
              }
            </div>
            
            <button class="w-full mt-8 py-2 text-xs font-bold text-zinc-400 uppercase tracking-widest hover:text-zinc-900 transition-colors border-t border-zinc-100 italic">
              Review All Logs
            </button>
          </div>

          <!-- Last Login Widget -->
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-zinc-900">Employee Login Status</h3>
            </div>
            
            <div class="space-y-4">
              @for (emp of lastLogins(); track emp.id) {
                <div class="flex items-center gap-3">
                  <div class="relative">
                    <img [src]="emp.photoUrl || 'https://picsum.photos/seed/' + emp.id + '/32'" 
                         class="w-8 h-8 rounded-full object-cover border border-zinc-100" alt="Avatar">
                    @if (emp.lastLogin && isToday(emp.lastLogin)) {
                      <div class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white bg-emerald-500"></div>
                    }
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-xs font-semibold text-zinc-900 truncate">{{emp.firstName}} {{emp.lastName}}</p>
                    <p class="text-[10px] text-zinc-500">{{emp.lastLogin ? (emp.lastLogin | date:'MMM dd, HH:mm') : 'Never'}}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Dashboard {
  private dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  stats = computed(() => [
    { label: 'Total Employees', value: this.dataService.employees().length, icon: 'people', trend: 12, bgClass: 'bg-indigo-50', iconClass: 'text-indigo-600' },
    { label: 'Active Leaves', value: this.dataService.leaveRequests().filter(r => r.status === 'approved').length, icon: 'event_busy', trend: -5, bgClass: 'bg-amber-50', iconClass: 'text-amber-600' },
    { label: 'Avg Performance', value: '4.2', icon: 'star', trend: 8, bgClass: 'bg-emerald-50', iconClass: 'text-emerald-600' },
    { label: 'Pending Requests', value: this.dataService.leaveRequests().filter(r => r.status === 'pending').length, icon: 'pending_actions', trend: 2, bgClass: 'bg-rose-50', iconClass: 'text-rose-600' },
  ]);

  recentLeaves = computed(() => this.dataService.leaveRequests().slice(0, 3));
  upcomingTrainings = computed(() => this.dataService.trainings().filter(t => t.status === 'upcoming'));
  
  lastLogins = computed(() => {
    return [...this.dataService.employees()]
      .filter(e => e.status === 'active')
      .sort((a, b) => {
        if (!a.lastLogin) return 1;
        if (!b.lastLogin) return -1;
        return new Date(b.lastLogin).getTime() - new Date(a.lastLogin).getTime();
      })
      .slice(0, 5);
  });

  isToday(dateStr: string) {
    const date = new Date(dateStr);
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  turnoverRate = computed(() => {
    const total = this.dataService.employees().length;
    const terminated = this.dataService.employees().filter(e => e.status === 'terminated').length;
    return total > 0 ? Math.round((terminated / total) * 100) : 0;
  });

  avgTenure = computed(() => {
    const activeEmployees = this.dataService.employees().filter(e => e.status !== 'terminated');
    if (activeEmployees.length === 0) return 0;
    
    const now = new Date();
    const totalTenureInMonths = activeEmployees.reduce((acc, emp) => {
      const hireDate = new Date(emp.hireDate);
      const diffTime = Math.abs(now.getTime() - hireDate.getTime());
      const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
      return acc + diffMonths;
    }, 0);
    
    return Number((totalTenureInMonths / activeEmployees.length / 12).toFixed(1));
  });

  deptDistribution = computed(() => {
    const activeEmployees = this.dataService.employees().filter(e => e.status !== 'terminated');
    const departments = [...new Set(activeEmployees.map(e => e.department))];
    const total = activeEmployees.length;
    
    // Mock initial counts for growth visualization
    const initialCounts: Record<string, number> = {
      'Engineering': 2,
      'HR': 1,
      'Design': 1,
      'IT': 1,
      'Marketing': 1,
      'Sales': 1,
      'Finance': 1
    };
    
    return departments.map(name => {
      const count = activeEmployees.filter(e => e.department === name).length;
      const initial = initialCounts[name] || 1;
      const growth = Math.round(((count - initial) / initial) * 100);
      return {
        name,
        count,
        percent: total > 0 ? Math.round((count / total) * 100) : 0,
        growth: growth === 0 ? 5 : growth // Adding a tiny positive mock growth if 0
      };
    }).sort((a, b) => b.count - a.count);
  });

  addEmployee() {
    this.dialog.open(EmployeeCreateDialog, {
      width: '100%',
      maxWidth: '800px'
    });
  }

  requestLeave() {
    this.dialog.open(LeaveRequestDialog, {
      width: '100%',
      maxWidth: '500px'
    });
  }

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'rejected': return 'bg-rose-100 text-rose-700';
      default: return 'bg-neutral-100 text-neutral-700';
    }
  }
}
