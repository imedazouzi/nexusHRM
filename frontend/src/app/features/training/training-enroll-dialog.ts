import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MockDataService } from '../../services/mock-data';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-training-enroll-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatSelectModule, ReactiveFormsModule],
  template: `
    <div class="p-0 overflow-hidden rounded-[2.5rem] bg-white shadow-2xl">
      <div class="px-10 py-8 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
        <div>
          <h2 class="text-3xl font-serif italic text-zinc-900 leading-tight">Enroll Personnel</h2>
          <p class="text-zinc-500 text-[10px] uppercase font-black tracking-widest mt-1">Vector Subscription</p>
        </div>
      </div>

      <mat-dialog-content class="!p-10 !m-0">
        <form [formGroup]="enrollForm" class="space-y-6">
          <div class="space-y-2">
            <span class="text-[9px] font-black uppercase tracking-widest text-zinc-300 ml-4">Subject Selection</span>
            <select formControlName="employeeId"
                    class="w-full h-14 px-6 rounded-2xl bg-zinc-50 border border-zinc-100 text-sm font-bold tracking-tight focus:bg-white focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all outline-none appearance-none">
              <option value="" disabled selected>Select from active roster</option>
              @for (emp of employees; track emp.id) {
                <option [value]="emp.id">{{emp.firstName}} {{emp.lastName}} — {{emp.department}}</option>
              }
            </select>
          </div>
        </form>
      </mat-dialog-content>

      <div class="px-10 py-8 border-t border-zinc-100 bg-zinc-50/50 flex justify-end gap-4">
        <button (click)="dialogRef.close()" class="h-12 px-8 rounded-2xl bg-white border border-zinc-200 text-zinc-500 text-[10px] font-black uppercase tracking-widest hover:bg-zinc-100 transition-all">
          Abort
        </button>
        <button (click)="submit()" [disabled]="enrollForm.invalid" 
                class="h-12 px-8 rounded-2xl bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-30 shadow-xl shadow-zinc-200">
          Subscribe unit
        </button>
      </div>
    </div>
  `
})
export class TrainingEnrollDialog {
  private fb = inject(FormBuilder);
  private dataService = inject(MockDataService);
  public dialogRef = inject(MatDialogRef<TrainingEnrollDialog>);

  employees = this.dataService.employees().filter(e => e.status !== 'terminated');

  enrollForm = this.fb.group({
    employeeId: ['', Validators.required]
  });

  submit() {
    if (this.enrollForm.valid) {
      this.dialogRef.close(this.enrollForm.value.employeeId);
    }
  }
}
