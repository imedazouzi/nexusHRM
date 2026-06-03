import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MockDataService, Employee } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { EmployeeDetailDialog } from './employee-detail-dialog';
import { EmployeeCreateDialog } from './employee-create-dialog';

@Component({
  selector: 'app-employee-list',
  imports: [
    CommonModule,
    MatIconModule, 
    MatTableModule, 
    MatButtonModule, 
    MatInputModule, 
    MatFormFieldModule, 
    MatSelectModule, 
    FormsModule, 
    MatDialogModule
  ],
  template: `
    <div class="space-y-6 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Employees</h1>
          <p class="text-sm text-zinc-500 mt-1">Manage and view all your team members.</p>
        </div>
        @if (isAdmin()) {
          <button (click)="openCreateEmployee()" 
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <mat-icon class="!w-4 !h-4 !text-[18px]">add</mat-icon>
            Add Employee
          </button>
        }

      </div>

      <!-- Filters -->
      <div class="flex flex-col md:flex-row gap-4 p-4 bg-white border border-zinc-200 rounded-xl shadow-sm">
        <div class="flex-1 flex items-center gap-2 px-3 py-2 bg-zinc-50 rounded-lg border border-zinc-100 focus-within:border-zinc-300 transition-colors">
          <mat-icon class="!w-4 !h-4 !text-[18px] text-zinc-400">search</mat-icon>
          <input type="text" [(ngModel)]="searchQuery" placeholder="Search by name or email..." class="bg-transparent border-none outline-none text-xs w-full font-medium">
        </div>

        <select [(ngModel)]="selectedDept" class="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-semibold outline-none focus:border-zinc-400 min-w-[150px]">
          <option value="all">All Departments</option>
          @for (dept of departments(); track dept) {
            <option [value]="dept">{{dept}}</option>
          }
        </select>

        <select [(ngModel)]="selectedStatus" class="px-3 py-2 bg-white border border-zinc-200 rounded-lg text-xs font-semibold outline-none focus:border-zinc-400 min-w-[150px]">
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="on-leave">On Leave</option>
          <option value="terminated">Terminated</option>
        </select>
      </div>

      <!-- Table -->
      <div class="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
        <table mat-table [dataSource]="filteredEmployees()" class="w-full">
          <ng-container matColumnDef="employee">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200">Employee</th>
            <td mat-cell *matCellDef="let emp" class="px-6 py-4 border-b border-zinc-100">
              <div class="flex items-center gap-3">
                <img [src]="emp.photoUrl || 'https://picsum.photos/seed/' + emp.id + '/40'" 
                     class="w-10 h-10 rounded-full object-cover border border-zinc-100" alt="">
                <div class="flex flex-col">
                  <span class="text-sm font-semibold text-zinc-900">{{emp.firstName}} {{emp.lastName}}</span>
                  <span class="text-xs text-zinc-500">{{emp.email}}</span>
                </div>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="position">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Position</th>
            <td mat-cell *matCellDef="let emp" class="px-6 py-4 border-b border-zinc-100 text-center">
              <div class="flex flex-col">
                <span class="text-xs font-medium text-zinc-900">{{emp.position}}</span>
                <span class="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{{emp.department}}</span>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Status</th>
            <td mat-cell *matCellDef="let emp" class="px-6 py-4 border-b border-zinc-100 text-center">
              <span [class]="getStatusClass(emp.status)" class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {{emp.status}}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200"></th>
            <td mat-cell *matCellDef="let emp" class="px-6 py-4 text-right border-b border-zinc-100" (click)="$event.stopPropagation()">
              <div class="flex items-center justify-end gap-1">
                @if (canManageEmployee(emp.id)) {
                  <button mat-icon-button (click)="editEmployee(emp)" class="text-zinc-400 hover:text-zinc-900">
                    <mat-icon class="!text-[18px]">edit</mat-icon>
                  </button>
                  <button mat-icon-button (click)="deleteEmployee(emp.id)" class="text-zinc-400 hover:text-rose-600">
                    <mat-icon class="!text-[18px]">delete</mat-icon>
                  </button>
                }

                <button mat-icon-button (click)="openEmployeeDetail(emp)" class="text-zinc-400 hover:text-zinc-900">
                  <mat-icon class="!text-[18px]">chevron_right</mat-icon>
                </button>
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
              (click)="openEmployeeDetail(row)"
              class="hover:bg-zinc-50 transition-colors cursor-pointer"></tr>
        </table>
      </div>
    </div>
  `
})
export class EmployeeList {
  private dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  canManageEmployee = (id: string) => this.dataService.canManageEmployee(id);
  isAdmin = computed(() => this.dataService.isAdmin());

  searchQuery = signal('');
  selectedDept = signal('all');
  selectedStatus = signal('all');

  displayedColumns = ['employee', 'position', 'status', 'actions'];

  departments = computed(() => {
    const depts = new Set(this.dataService.employees().map(e => e.department));
    return Array.from(depts);
  });

  filteredEmployees = computed(() => {
    return this.dataService.employees().filter(emp => {
      const matchesSearch = (emp.firstName + ' ' + emp.lastName + emp.email).toLowerCase().includes(this.searchQuery().toLowerCase());
      const matchesDept = this.selectedDept() === 'all' || emp.department === this.selectedDept();
      const matchesStatus = this.selectedStatus() === 'all' || emp.status === this.selectedStatus();
      return matchesSearch && matchesDept && matchesStatus;
    });
  });

  getStatusClass(status: string) {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700';
      case 'on-leave': return 'bg-amber-100 text-amber-700';
      case 'terminated': return 'bg-rose-100 text-rose-700';
      default: return 'bg-neutral-100 text-neutral-700';
    }
  }

  openEmployeeDetail(emp: Employee) {
    this.dialog.open(EmployeeDetailDialog, {
      data: emp,
      width: '100%',
      maxWidth: '700px',
      panelClass: 'custom-dialog-container'
    });
  }

  openCreateEmployee() {
    this.dialog.open(EmployeeCreateDialog, {
      width: '100%',
      maxWidth: '800px'
    });
  }

  editEmployee(emp: Employee) {
    if (!this.dataService.canManageEmployee(emp.id)) return;
    this.dialog.open(EmployeeCreateDialog, {
      data: emp,
      width: '100%',
      maxWidth: '800px'
    });
  }

  deleteEmployee(id: string) {
    if (!this.dataService.canManageEmployee(id)) return;
    if (confirm('Are you sure you want to delete this employee?')) {
      this.dataService.deleteEmployee(id);
    }
  }

}
