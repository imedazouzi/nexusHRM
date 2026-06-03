import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MockDataService } from '../../services/mock-data';

@Component({
  selector: 'app-leave-request-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    MatDialogModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatDatepickerModule, 
    MatNativeDateModule, 
    MatButtonModule, 
    MatIconModule,
    ReactiveFormsModule
  ],
  template: `
    <h2 mat-dialog-title class="!text-2xl !font-black !tracking-tight">Request Leave</h2>
    <mat-dialog-content>
      <form [formGroup]="leaveForm" class="flex flex-col gap-4 py-4">
        <mat-form-field appearance="outline">
          <mat-label>Employee</mat-label>
          <mat-select formControlName="employeeId">
            @for (emp of employees; track emp.id) {
              <mat-option [value]="emp.id">{{emp.firstName}} {{emp.lastName}}</mat-option>
            }
          </mat-select>
          <mat-icon matSuffix class="text-neutral-300">person</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Leave Type</mat-label>
          <mat-select formControlName="type">
            <mat-option value="annual">Annual Leave</mat-option>
            <mat-option value="sick">Sick Leave</mat-option>
            <mat-option value="maternity">Maternity Leave</mat-option>
            <mat-option value="paternity">Paternity Leave</mat-option>
            <mat-option value="unpaid">Unpaid Leave</mat-option>
          </mat-select>
          <mat-icon matSuffix class="text-neutral-300">event</mat-icon>
        </mat-form-field>

        <div class="grid grid-cols-2 gap-4">
          <mat-form-field appearance="outline">
            <mat-label>Start Date</mat-label>
            <input matInput [matDatepicker]="startPicker" formControlName="startDate">
            <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
            <mat-datepicker #startPicker></mat-datepicker>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>End Date</mat-label>
            <input matInput [matDatepicker]="endPicker" formControlName="endDate">
            <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
            <mat-datepicker #endPicker></mat-datepicker>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline">
          <mat-label>Reason</mat-label>
          <textarea matInput formControlName="reason" rows="3" placeholder="Explain the reason for leave..."></textarea>
          <mat-icon matSuffix class="text-neutral-300">chat</mat-icon>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end" class="pb-6 px-6">
      <button mat-button mat-dialog-close class="px-6 rounded-xl">Cancel</button>
      <button mat-flat-button color="primary" class="px-8 rounded-xl bg-indigo-600" 
              [disabled]="leaveForm.invalid" (click)="submit()">
        Submit Request
      </button>
    </mat-dialog-actions>
  `
})
export class LeaveRequestDialog {
  private fb = inject(FormBuilder);
  private dataService = inject(MockDataService);
  private dialogRef = inject(MatDialogRef<LeaveRequestDialog>);

  employees = this.dataService.employees();

  leaveForm = this.fb.group({
    employeeId: ['', Validators.required],
    type: ['annual', Validators.required],
    startDate: [new Date(), Validators.required],
    endDate: [new Date(), Validators.required],
    reason: ['', Validators.required]
  });

  submit() {
    if (this.leaveForm.valid) {
      const val = this.leaveForm.value;
      this.dataService.addLeaveRequest({
        employeeId: val.employeeId!,
        type: val.type as 'annual' | 'sick' | 'maternity' | 'paternity' | 'unpaid',
        startDate: (val.startDate as Date).toISOString().split('T')[0],
        endDate: (val.endDate as Date).toISOString().split('T')[0],
        reason: val.reason!
      });
      this.dialogRef.close(true);
    }
  }
}
