import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { Employee, MockDataService } from '../../services/mock-data';
import { EmployeeCreateDialog } from './employee-create-dialog';

@Component({
  selector: 'app-employee-detail-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule, MatCardModule, MatDividerModule],
  template: `
    <div class="p-0 overflow-hidden rounded-[2.5rem] max-w-2xl bg-white shadow-2xl relative">
      <!-- Top Action Bar -->
      <div class="absolute top-8 right-8 z-50 flex gap-3">
        @if (isAdmin()) {
          <button (click)="editEmployee()" 
                  class="w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md border border-zinc-200 text-zinc-900 flex items-center justify-center hover:bg-white transition-all shadow-sm">
            <mat-icon class="!text-[18px]">tune</mat-icon>
          </button>
        }
        <button (click)="dialogRef.close()" 
                class="w-10 h-10 rounded-xl bg-white/80 backdrop-blur-md border border-zinc-200 text-zinc-900 flex items-center justify-center hover:bg-white transition-all shadow-sm">
          <mat-icon class="!text-[18px]">close</mat-icon>
        </button>
      </div>

      <!-- Cover Image -->
      <div class="h-48 bg-zinc-950 relative overflow-hidden group">
        <div class="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-100 via-zinc-900 to-black"></div>
        <div class="absolute inset-0 flex items-center justify-center opacity-10 blur-3xl scale-125">
          <mat-icon class="!w-64 !h-64 !text-[256px] text-white">person</mat-icon>
        </div>
      </div>

      <div class="px-10 pb-12 -mt-20 relative z-10">
        <!-- Identity Section -->
        <div class="flex flex-col md:flex-row items-end gap-8 mb-12">
          <div class="w-40 h-40 rounded-[2.5rem] border-[6px] border-white shadow-2xl overflow-hidden bg-zinc-100 flex-shrink-0">
            <img [src]="employee.photoUrl || 'https://picsum.photos/seed/' + employee.id + '/300'" 
                 class="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" [alt]="employee.firstName">
          </div>
          <div class="flex-1 pb-4">
            <div class="flex flex-col">
              <span class="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Technical Profile / {{employee.id}}</span>
              <h2 class="text-4xl font-serif italic text-zinc-900 leading-none">{{employee.firstName}} {{employee.lastName}}</h2>
            </div>
            <div class="flex flex-wrap items-center gap-4 mt-6">
              <div class="px-3 py-1 rounded-lg bg-zinc-100 border border-zinc-200 text-[10px] font-black uppercase tracking-widest text-zinc-600">
                {{employee.position}}
              </div>
              <div class="w-1.5 h-1.5 rounded-full bg-zinc-300"></div>
              <div class="px-3 py-1 rounded-lg bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest">
                {{employee.department}}
              </div>
            </div>
          </div>
        </div>

        <!-- Grid Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-100 border border-zinc-100 rounded-3xl overflow-hidden">
          <!-- Contact -->
          <div class="p-8 bg-white space-y-6">
            <h3 class="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Communication Matrix</h3>
            <div class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 border border-zinc-100">
                  <mat-icon class="!text-[16px]">alternate_email</mat-icon>
                </div>
                <span class="text-xs font-mono font-bold tracking-tighter text-zinc-600">{{employee.email}}</span>
              </div>
              <div class="flex items-center gap-4">
                <div class="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-zinc-400 border border-zinc-100">
                  <mat-icon class="!text-[16px]">fingerprint</mat-icon>
                </div>
                <span class="text-xs font-mono font-bold tracking-tighter text-zinc-600">AUTH_UUID_{{employee.id}}</span>
              </div>
            </div>
          </div>

          <!-- Ops Details -->
          <div class="p-8 bg-white space-y-6">
            <h3 class="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1.5">Operational Parameters</h3>
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <span class="text-[9px] font-black uppercase tracking-widest text-zinc-300">Commissioned</span>
                <span class="text-xs font-black tracking-tighter">{{employee.hireDate | date:'MMM dd, yyyy'}}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-[9px] font-black uppercase tracking-widest text-zinc-300">Comp Base</span>
                <span class="text-xs font-black tracking-tighter font-mono text-emerald-600">{{employee.salary | currency: 'USD' : 'symbol' : '1.0-0'}}</span>
              </div>
              <div class="flex items-center justify-between">
                <span class="text-[9px] font-black uppercase tracking-widest text-zinc-300">Status Vector</span>
                <span [class]="getStatusClass(employee.status)" class="px-3 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest">
                  {{employee.status}}
                </span>
              </div>
            </div>
          </div>

          <!-- Intelligence / Performance -->
          <div class="p-8 bg-zinc-50 md:col-span-2 flex flex-col md:flex-row items-center justify-between gap-8 border-t border-zinc-100">
            <div class="flex items-center gap-6">
              <div class="w-20 h-20 rounded-full bg-white border border-zinc-200 flex items-center justify-center relative">
                <svg class="w-[85%] h-[85%] -rotate-90">
                  <circle class="text-zinc-100" stroke-width="4" stroke="currentColor" fill="transparent" r="34" cx="37" cy="37"/>
                  <circle class="text-zinc-900" stroke-width="4" [attr.stroke-dasharray]="circumference" [attr.stroke-dashoffset]="circumference * (1 - (review?.score || 0) / 5)" stroke-linecap="round" stroke="currentColor" fill="transparent" r="34" cx="37" cy="37"/>
                </svg>
                <span class="absolute text-xl font-black tracking-tighter">{{review?.score || '--'}}</span>
              </div>
              <div>
                <h4 class="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">Performance Index</h4>
                <p class="text-sm font-bold text-zinc-900 tracking-tight">{{review ? 'Highly Operational' : 'Awaiting Review'}}</p>
              </div>
            </div>
            
            @if (review) {
              <div class="flex-1 max-w-sm">
                <div class="relative">
                  <mat-icon class="absolute -left-6 -top-2 text-zinc-200 !w-8 !h-8 !text-[32px] opacity-50">format_quote</mat-icon>
                  <p class="text-[11px] font-medium italic text-zinc-500 leading-relaxed pl-4 border-l border-zinc-200">
                    {{review.feedback}}
                  </p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>

  `
})
export class EmployeeDetailDialog {
  readonly dialogRef = inject(MatDialogRef<EmployeeDetailDialog>);
  readonly employee = inject<Employee>(MAT_DIALOG_DATA);
  private dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  Math = Math;
  circumference = 2 * Math.PI * 34;

  isAdmin = computed(() => this.dataService.isAdmin());
  review = this.dataService.performanceReviews().find(r => r.employeeId === this.employee.id);

  getStatusClass(status: string) {
    switch (status) {
      case 'active': return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
      case 'on-leave': return 'bg-amber-100 text-amber-700 border border-amber-200';
      case 'terminated': return 'bg-rose-100 text-rose-700 border border-rose-200';
      default: return 'bg-neutral-100 text-neutral-700';
    }
  }

  editEmployee() {
    this.dialogRef.close();
    this.dialog.open(EmployeeCreateDialog, {
      data: this.employee,
      width: '100%',
      maxWidth: '800px'
    });
  }
}
