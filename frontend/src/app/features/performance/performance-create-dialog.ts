import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormArray } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MockDataService } from '../../services/mock-data';

@Component({
  selector: 'app-performance-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule
  ],
  template: `
    <div class="p-6 bg-white rounded-xl shadow-xl border border-zinc-200 min-w-[450px]">
      <h2 class="text-xl font-bold text-zinc-900 mb-6 font-sans">Strategic Performance Review</h2>
      
      <form [formGroup]="reviewForm" (ngSubmit)="onSubmit()" class="space-y-4">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Subject / Employee</mat-label>
          <mat-select formControlName="employeeId">
            @for (emp of employees(); track emp.id) {
              <mat-option [value]="emp.id">{{emp.firstName}} {{emp.lastName}}</mat-option>
            }
          </mat-select>
          @if (reviewForm.get('employeeId')?.hasError('required') && reviewForm.get('employeeId')?.touched) {
            <mat-error>Employee selection is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Intelligence Score (1.0 - 5.0)</mat-label>
          <input matInput type="number" step="0.1" min="1" max="5" formControlName="score" placeholder="e.g. 4.5">
          @if (reviewForm.get('score')?.hasError('required') && reviewForm.get('score')?.touched) {
            <mat-error>Score is required</mat-error>
          }
           @if ((reviewForm.get('score')?.hasError('min') || reviewForm.get('score')?.hasError('max')) && reviewForm.get('score')?.touched) {
            <mat-error>Score must be between 1.0 and 5.0</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Qualitative Feedback</mat-label>
          <textarea matInput formControlName="feedback" rows="3" placeholder="Provide strategic observations..."></textarea>
          @if (reviewForm.get('feedback')?.hasError('required') && reviewForm.get('feedback')?.touched) {
            <mat-error>Feedback is required</mat-error>
          }
        </mat-form-field>

        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="text-xs font-black uppercase tracking-widest text-zinc-400">Target Objectives</h3>
            <button type="button" (click)="addGoal()" class="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
              <mat-icon class="!w-3.5 !h-3.5 !text-[14px]">add</mat-icon>
              Define Goal
            </button>
          </div>
          
          <div formArrayName="goals" class="space-y-2">
            @for (goal of goals.controls; track i; let i = $index) {
              <div class="flex gap-2">
                <mat-form-field appearance="outline" class="w-full">
                  <input matInput [formControlName]="i" placeholder="Define objective...">
                </mat-form-field>
                <button type="button" (click)="removeGoal(i)" class="mt-2 text-zinc-400 hover:text-rose-600">
                  <mat-icon class="!w-5 !h-5 !text-[20px]">remove_circle_outline</mat-icon>
                </button>
              </div>
            }
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-6 border-t border-zinc-100 mt-6">
          <button type="button" (click)="dialogRef.close()" 
                  class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
            Discard
          </button>
          <button type="submit" [disabled]="reviewForm.invalid"
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            Submit Audit
          </button>
        </div>
      </form>
    </div>
  `
})
export class PerformanceCreateDialog {
  private fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<PerformanceCreateDialog>);
  private dataService = inject(MockDataService);

  employees = this.dataService.employees;

  reviewForm = this.fb.group({
    employeeId: ['', Validators.required],
    score: [null as number | null, [Validators.required, Validators.min(1), Validators.max(5)]],
    feedback: ['', Validators.required],
    goals: this.fb.array([
      this.fb.control('', Validators.required)
    ])
  });

  get goals() {
    return this.reviewForm.get('goals') as FormArray;
  }

  addGoal() {
    this.goals.push(this.fb.control('', Validators.required));
  }

  removeGoal(index: number) {
    if (this.goals.length > 1) {
      this.goals.removeAt(index);
    }
  }

  onSubmit() {
    if (this.reviewForm.valid) {
      const formValue = this.reviewForm.value;
      this.dialogRef.close({
        ...formValue,
        reviewerId: this.dataService.currentUser()?.id || 'sys',
        date: new Date().toISOString().split('T')[0]
      });
    }
  }
}
