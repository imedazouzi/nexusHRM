import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';

@Component({
  selector: 'app-training-create-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule
  ],
  template: `
    <div class="p-6 bg-white rounded-xl shadow-xl border border-zinc-200 min-w-[400px]">
      <h2 class="text-xl font-bold text-zinc-900 mb-6 font-sans">Create New Training</h2>
      
      <form [formGroup]="trainingForm" (ngSubmit)="onSubmit()" class="space-y-4">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Module Title</mat-label>
          <input matInput formControlName="title" placeholder="e.g. Advanced AI Integration">
          @if (trainingForm.get('title')?.hasError('required') && trainingForm.get('title')?.touched) {
            <mat-error>Title is required</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="3" placeholder="Briefly describe the curriculum objective..."></textarea>
          @if (trainingForm.get('description')?.hasError('required') && trainingForm.get('description')?.touched) {
            <mat-error>Description is required</mat-error>
          }
        </mat-form-field>

        <div class="grid grid-cols-2 gap-4">
          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Session Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="date">
            <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
            @if (trainingForm.get('date')?.hasError('required') && trainingForm.get('date')?.touched) {
              <mat-error>Date is required</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="w-full">
            <mat-label>Duration</mat-label>
            <input matInput formControlName="duration" placeholder="e.g. 2 hours / 1 day">
            @if (trainingForm.get('duration')?.hasError('required') && trainingForm.get('duration')?.touched) {
              <mat-error>Duration is required</mat-error>
            }
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Initial Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="upcoming">Upcoming</mat-option>
            <mat-option value="ongoing">In Progress</mat-option>
            <mat-option value="completed">Completed</mat-option>
          </mat-select>
        </mat-form-field>

        <div class="flex justify-end gap-3 pt-4">
          <button type="button" (click)="dialogRef.close()" 
                  class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
            Discard
          </button>
          <button type="submit" [disabled]="trainingForm.invalid"
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            Establish Session
          </button>
        </div>
      </form>
    </div>
  `
})
export class TrainingCreateDialog {
  private fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<TrainingCreateDialog>);

  trainingForm = this.fb.group({
    title: ['', Validators.required],
    description: ['', Validators.required],
    date: ['', Validators.required],
    duration: ['', Validators.required],
    status: ['upcoming', Validators.required]
  });

  onSubmit() {
    if (this.trainingForm.valid) {
      const formValue = this.trainingForm.value;
      const date = formValue.date ? new Date(formValue.date).toISOString().split('T')[0] : '';
      
      this.dialogRef.close({
        ...formValue,
        date,
        enrolledEmployees: []
      });
    }
  }
}
