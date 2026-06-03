import { Component, inject } from '@angular/core';
import { MockDataService } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { TrainingEnrollDialog } from './training-enroll-dialog';
import { TrainingCreateDialog } from './training-create-dialog';
import { ConfirmationDialog } from '../../shared/components/confirmation-dialog';

@Component({
  selector: 'app-training',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatDialogModule],
  template: `
    <div class="space-y-6 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Training Programs</h1>
          <p class="text-sm text-zinc-500 mt-1">Enhance your team's skills with our training curriculums.</p>
        </div>
        <button (click)="openCreateDialog()" 
                class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
          <mat-icon class="!w-4 !h-4 !text-[18px]">add</mat-icon>
          Create Training
        </button>
      </div>

      <!-- Training Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (training of dataService.trainings(); track training.id) {
          <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
            <div class="flex items-center justify-between mb-4">
              <span [class]="getStatusClass(training.status)" 
                    class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {{training.status}}
              </span>
              <div class="flex items-center gap-1.5 text-zinc-400">
                <mat-icon class="!text-[14px] !w-3.5 !h-3.5">schedule</mat-icon>
                <span class="text-xs font-medium">{{training.duration}}</span>
              </div>
            </div>

            <div class="flex-1 mb-6">
              <h3 class="text-lg font-bold text-zinc-900 leading-snug">{{training.title}}</h3>
              <p class="text-sm text-zinc-500 mt-2 line-clamp-3 leading-relaxed">{{training.description}}</p>
            </div>

            <div class="pt-6 border-t border-zinc-100 flex flex-col gap-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <div class="flex -space-x-2">
                    @for (empId of training.enrolledEmployees.slice(0, 3); track empId) {
                      <img [src]="'https://picsum.photos/seed/' + empId + '/40'" 
                           class="w-8 h-8 rounded-full border-2 border-white object-cover" 
                           [title]="getEmployeeName(empId)" 
                           alt="Avatar">
                    }
                    @if (training.enrolledEmployees.length > 3) {
                      <div class="w-8 h-8 rounded-full bg-zinc-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-zinc-500">
                        +{{training.enrolledEmployees.length - 3}}
                      </div>
                    }
                  </div>
                  <span class="text-xs font-semibold text-zinc-500">{{training.enrolledEmployees.length}} Enrolled</span>
                </div>
                <div class="text-right">
                  <p class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-none mb-1">Date</p>
                  <p class="text-sm font-bold text-zinc-900">{{training.date | date:'MMM dd'}}</p>
                </div>
              </div>

              @if (training.status === 'upcoming') {
                <button (click)="enroll(training.id)"
                        class="w-full py-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-900 text-xs font-bold hover:bg-black hover:text-white hover:border-black transition-all">
                  Enroll Now
                </button>
              } @else {
                <div class="w-full py-2.5 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-xs font-bold text-zinc-400">
                  {{training.status === 'completed' ? 'Training Finished' : 'In Progress'}}
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class Training {
  dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'upcoming': return 'bg-zinc-100 text-zinc-600 border border-zinc-200';
      case 'ongoing': return 'bg-amber-50 text-amber-600 border border-amber-100';
      case 'completed': return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
      default: return 'bg-zinc-100 text-zinc-500';
    }
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(TrainingCreateDialog, {
      width: '500px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.dataService.addTraining(result);
      }
    });
  }

  enroll(trainingId: string) {
    const training = this.dataService.trainings().find(t => t.id === trainingId);
    if (!training) return;

    const dialogRef = this.dialog.open(TrainingEnrollDialog, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(employeeId => {
      if (employeeId) {
        const employee = this.dataService.employees().find(e => e.id === employeeId);
        if (!employee) return;

        const confirmRef = this.dialog.open(ConfirmationDialog, {
          width: '350px',
          data: {
            title: 'Confirm Enrollment',
            message: `Are you sure you want to enroll ${employee.firstName} ${employee.lastName} in the "${training.title}" session?`,
            confirmText: 'YES, ENROLL',
            cancelText: 'CANCEL'
          }
        });

        confirmRef.afterClosed().subscribe(confirmed => {
          if (confirmed) {
            this.dataService.enrollInTraining(trainingId, employeeId);
          }
        });
      }
    });
  }
}
