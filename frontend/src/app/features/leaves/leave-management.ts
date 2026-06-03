import { Component, inject, computed, signal } from '@angular/core';
import { MockDataService } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { LeaveRequestDialog } from './leave-request-dialog';
import { LeaveCalendar } from './leave-calendar';

@Component({
  selector: 'app-leave-management',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatTableModule, MatDialogModule, LeaveCalendar],
  template: `
    <div class="space-y-6 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Leave Management</h1>
          <p class="text-sm text-zinc-500 mt-1">Manage time off requests and employee attendance.</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="bg-zinc-100 p-1 rounded-lg flex border border-zinc-200">
            <button (click)="viewMode.set('table')"
                    [class]="viewMode() === 'table' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500'"
                    class="px-4 py-1.5 rounded-md text-xs font-semibold transition-all">
              List View
            </button>
            <button (click)="viewMode.set('calendar')"
                    [class]="viewMode() === 'calendar' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500'"
                    class="px-4 py-1.5 rounded-md text-xs font-semibold transition-all">
              Calendar
            </button>
          </div>
          <button (click)="openRequestDialog()" 
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <mat-icon class="!w-4 !h-4 !text-[18px]">add</mat-icon>
            Request Leave
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Pending Review</p>
          <h3 class="text-2xl font-bold text-zinc-900">{{pendingCount()}}</h3>
        </div>
        <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Approved</p>
          <h3 class="text-2xl font-bold text-zinc-900">{{approvedCount()}}</h3>
        </div>
        <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Rejected</p>
          <h3 class="text-2xl font-bold text-zinc-900">{{rejectedCount()}}</h3>
        </div>
        <div class="p-6 bg-black text-white border border-transparent rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Total Requests</p>
          <h3 class="text-2xl font-bold">{{dataService.leaveRequests().length}}</h3>
        </div>
      </div>

      @switch (viewMode()) {
        @case ('table') {
          <div class="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
            <table mat-table [dataSource]="displayRequests()" class="w-full">
              <ng-container matColumnDef="employee">
                <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200">Employee</th>
                <td mat-cell *matCellDef="let req" class="px-6 py-4 border-b border-zinc-100">
                  <div class="flex items-center gap-3">
                    <img [src]="'https://picsum.photos/seed/' + req.employeeId + '/40'" class="w-10 h-10 rounded-full object-cover border border-zinc-100" alt="Avatar">
                    <div class="flex flex-col">
                      <span class="text-sm font-semibold text-zinc-900">{{getEmployeeName(req.employeeId)}}</span>
                      <span class="text-xs text-zinc-500">{{req.employeeId}}</span>
                    </div>
                  </div>
                </td>
              </ng-container>

              <ng-container matColumnDef="type">
                <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Type</th>
                <td mat-cell *matCellDef="let req" class="px-6 py-4 border-b border-zinc-100 text-center">
                  <span class="px-3 py-1 bg-zinc-100 rounded-full text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                    {{req.type}}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="dates">
                <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Duration</th>
                <td mat-cell *matCellDef="let req" class="px-6 py-4 border-b border-zinc-100 text-center">
                  <div class="flex flex-col">
                    <span class="text-sm text-zinc-900 font-medium">{{req.startDate | date:'MMM dd'}} - {{req.endDate | date:'MMM dd, yyyy'}}</span>
                    <span class="text-[10px] text-zinc-400">Submitted {{req.submittedAt}}</span>
                  </div>
                </td>
              </ng-container>

              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Status</th>
                <td mat-cell *matCellDef="let req" class="px-6 py-4 border-b border-zinc-100 text-center">
                  <span [class]="getStatusClass(req.status)" class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {{req.status}}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200"></th>
                <td mat-cell *matCellDef="let req" class="px-6 py-4 text-right border-b border-zinc-100">
                  <div class="flex items-center justify-end gap-2 text-xs font-bold">
                    @if (req.status === 'pending' && isManager()) {
                      <button (click)="updateStatus(req.id, 'approved')" 
                              class="text-emerald-600 hover:bg-emerald-50 px-3 py-1 rounded-md transition-colors">
                        Approve
                      </button>
                      <button (click)="updateStatus(req.id, 'rejected')" 
                              class="text-rose-600 hover:bg-rose-50 px-3 py-1 rounded-md transition-colors">
                        Reject
                      </button>
                    }
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-zinc-50 transition-colors cursor-pointer"></tr>
            </table>
          </div>
        }
        @case ('calendar') {
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
            <app-leave-calendar></app-leave-calendar>
          </div>
        }
      }
    </div>
  `
})
export class LeaveManagement {
  dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  isManager = computed(() => this.dataService.isManager());
  viewMode = signal<'table' | 'calendar'>('table');

  displayRequests = computed(() => {
    const user = this.dataService.currentUser();
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'manager') {
       return this.dataService.leaveRequests();
    }
    return this.dataService.leaveRequests().filter(r => r.employeeId === user.id);
  });

  displayedColumns = ['employee', 'type', 'dates', 'status', 'actions'];

  pendingCount = computed(() => this.dataService.leaveRequests().filter(r => r.status === 'pending').length);
  approvedCount = computed(() => this.dataService.leaveRequests().filter(r => r.status === 'approved').length);
  rejectedCount = computed(() => this.dataService.leaveRequests().filter(r => r.status === 'rejected').length);

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-700';
      case 'pending': return 'bg-amber-100 text-amber-700';
      case 'rejected': return 'bg-rose-100 text-rose-700';
      default: return 'bg-zinc-100 text-zinc-700';
    }
  }

  updateStatus(id: string, status: 'approved' | 'rejected') {
    this.dataService.updateLeaveStatus(id, status);
  }

  openRequestDialog() {
    this.dialog.open(LeaveRequestDialog, {
      width: '500px'
    });
  }
}
