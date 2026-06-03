import { Component, inject } from '@angular/core';
import { MockDataService } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { PerformanceCreateDialog } from './performance-create-dialog';

@Component({
  selector: 'app-performance',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="space-y-6 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Performance Reviews</h1>
          <p class="text-sm text-zinc-500 mt-1">Track and manage employee performance and feedback.</p>
        </div>
        <button (click)="openCreateDialog()" 
                class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
          <mat-icon class="!w-4 !h-4 !text-[18px]">add</mat-icon>
          New Review
        </button>
      </div>

      <!-- Reviews List -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        @for (review of dataService.performanceReviews(); track review.id) {
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between mb-6">
              <div class="flex items-center gap-4">
                <img [src]="'https://picsum.photos/seed/' + review.employeeId + '/60'" 
                     class="w-12 h-12 rounded-full object-cover border border-zinc-100" alt="Avatar">
                <div>
                  <h3 class="text-base font-bold text-zinc-900">{{getEmployeeName(review.employeeId)}}</h3>
                  <p class="text-xs text-zinc-500">{{review.date | date:'MMMM dd, yyyy'}}</p>
                </div>
              </div>
              
              <div class="text-right">
                <div class="text-2xl font-bold text-zinc-900">{{review.score}}/5.0</div>
                <div class="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Overall Score</div>
              </div>
            </div>

            <p class="text-sm text-zinc-600 leading-relaxed italic border-l-4 border-zinc-100 pl-4 mb-6">
              "{{review.feedback}}"
            </p>

            <div class="space-y-3">
              <h4 class="text-xs font-bold text-zinc-900">Key Objectives</h4>
              <div class="flex flex-wrap gap-2">
                @for (goal of review.goals; track goal) {
                  <span class="px-3 py-1 bg-zinc-50 text-zinc-600 rounded-full text-[10px] font-medium border border-zinc-100">
                    {{goal}}
                  </span>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class Performance {
  dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(PerformanceCreateDialog, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.dataService.addPerformanceReview(result);
      }
    });
  }
}
