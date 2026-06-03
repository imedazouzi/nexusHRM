import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MockDataService, LeaveRequest } from '../../services/mock-data';
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  format, 
  isSameMonth, 
  addMonths, 
  subMonths,
  isToday,
  parseISO
} from 'date-fns';

@Component({
  selector: 'app-leave-calendar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      <!-- Calendar Header -->
      <div class="p-6 border-b border-neutral-100 flex items-center justify-between">
        <h3 class="text-lg font-black text-neutral-900 tracking-tight">{{ currentMonthLabel() }}</h3>
        <div class="flex items-center gap-2">
          <button mat-icon-button (click)="previousMonth()" class="text-neutral-400 hover:text-indigo-600">
            <mat-icon>chevron_left</mat-icon>
          </button>
          <button mat-stroked-button (click)="goToToday()" class="text-xs font-bold px-4 rounded-xl border-neutral-200">Today</button>
          <button mat-icon-button (click)="nextMonth()" class="text-neutral-400 hover:text-indigo-600">
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>
      </div>

      <!-- Calendar Grid -->
      <div class="grid grid-cols-7 border-b border-neutral-100 bg-neutral-50/50">
        @for (day of weekDays; track day) {
          <div class="py-3 text-center text-[10px] font-black text-neutral-400 uppercase tracking-widest">{{ day }}</div>
        }
      </div>

      <div class="grid grid-cols-7 grid-rows-6 h-[600px]">
        @for (day of calendarDays(); track day.getTime()) {
          <div class="border-r border-b border-neutral-100 p-2 relative group hover:bg-neutral-50/30 transition-colors"
               [class.bg-neutral-50]="!isSameMonth(day, currentMonth())"
               [class.last:border-r-0]="($index + 1) % 7 === 0">
            
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-bold" 
                    [class.text-neutral-300]="!isSameMonth(day, currentMonth())"
                    [class.text-indigo-600]="isToday(day)">
                {{ format(day, 'd') }}
              </span>
            </div>

            <div class="space-y-1 overflow-y-auto max-h-[80px] scrollbar-hide">
              @for (leave of getLeavesForDay(day); track leave.id) {
                <div [class]="getLeaveClass(leave.status)" 
                     class="text-[10px] px-1.5 py-0.5 rounded-md truncate cursor-pointer font-bold shadow-sm"
                     [title]="getEmployeeName(leave.employeeId) + ' - ' + leave.type">
                  {{ getEmployeeInitial(leave.employeeId) }}: {{ leave.type }}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .scrollbar-hide::-webkit-scrollbar { display: none; }
    .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class LeaveCalendar {
  private dataService = inject(MockDataService);
  
  currentMonth = signal(new Date());
  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  currentMonthLabel = computed(() => format(this.currentMonth(), 'MMMM yyyy'));
  
  calendarDays = computed(() => {
    const monthStart = startOfMonth(this.currentMonth());
    const monthEnd = endOfMonth(monthStart);
    const start = startOfWeek(monthStart);
    const end = endOfWeek(monthEnd);
    
    return eachDayOfInterval({ start, end });
  });

  isSameMonth = isSameMonth;
  isToday = isToday;
  format = format;

  previousMonth() {
    this.currentMonth.update(d => subMonths(d, 1));
  }

  nextMonth() {
    this.currentMonth.update(d => addMonths(d, 1));
  }

  goToToday() {
    this.currentMonth.set(new Date());
  }

  getLeavesForDay(day: Date): LeaveRequest[] {
    const user = this.dataService.currentUser();
    if (!user) return [];

    return this.dataService.leaveRequests().filter(req => {
      const isOwner = req.employeeId === user.id;
      const isPrivileged = user.role === 'admin' || user.role === 'manager';
      if (!isOwner && !isPrivileged) return false;

      const start = parseISO(req.startDate);
      const end = parseISO(req.endDate);
      return day >= start && day <= end;
    });
  }

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  getEmployeeInitial(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? emp.firstName.charAt(0) + emp.lastName.charAt(0) : '?';
  }

  getLeaveClass(status: string) {
    switch (status) {
      case 'approved': return 'bg-emerald-100/80 text-emerald-700 border border-emerald-200';
      case 'pending': return 'bg-amber-100/80 text-amber-700 border border-amber-200';
      case 'rejected': return 'bg-rose-100/80 text-rose-700 border border-rose-200';
      default: return 'bg-neutral-100 text-neutral-700 border border-neutral-200';
    }
  }
}
