import { Component, inject, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MockDataService, Employee } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { EmployeeCreateDialog } from './employee-create-dialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-profile',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatTabsModule, RouterLink, MatDialogModule],
  template: `
    <div class="space-y-6">
      <!-- Header / Breadcrumbs -->
      <div class="flex items-center gap-2 text-sm text-neutral-500">
        <a routerLink="/employees" class="hover:text-indigo-600 transition-colors">Employees</a>
        <mat-icon class="text-xs h-4 w-4">chevron_right</mat-icon>
        <span class="text-neutral-900 font-medium">{{employee()?.firstName}} {{employee()?.lastName}}</span>
      </div>

      @if (employee(); as emp) {
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Left Column: Profile Card -->
          <div class="space-y-6">
            <mat-card class="p-8 text-center">
              <div class="relative inline-block mb-6">
                <img [src]="emp.photoUrl" class="w-32 h-32 rounded-3xl border-4 border-white shadow-xl mx-auto" [alt]="emp.firstName">
                <div class="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full" title="Active"></div>
              </div>
              <h2 class="text-2xl font-bold tracking-tight mb-1">{{emp.firstName}} {{emp.lastName}}</h2>
              <p class="text-neutral-500 font-medium mb-6">{{emp.position}}</p>
              
              <div class="flex flex-col gap-3">
                <button mat-flat-button color="primary" class="bg-indigo-600 text-white w-full py-2 rounded-xl">
                  <mat-icon>mail</mat-icon>
                  Send Message
                </button>
                <button mat-stroked-button (click)="editProfile(emp)" class="w-full py-2 rounded-xl border-neutral-200">
                  <mat-icon>edit</mat-icon>
                  Edit Profile
                </button>
              </div>
            </mat-card>

            <mat-card class="p-6">
              <h3 class="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-4">Contact Information</h3>
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-500">
                    <mat-icon class="text-sm h-4 w-4">email</mat-icon>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-neutral-400">Email Address</span>
                    <span class="text-sm font-medium truncate">{{emp.email}}</span>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-500">
                    <mat-icon class="text-sm h-4 w-4">phone</mat-icon>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-neutral-400">Phone Number</span>
                    <span class="text-sm font-medium">+1 (555) 000-0000</span>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-500">
                    <mat-icon class="text-sm h-4 w-4">location_on</mat-icon>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span class="text-xs text-neutral-400">Location</span>
                    <span class="text-sm font-medium">San Francisco, CA</span>
                  </div>
                </div>
              </div>
            </mat-card>
          </div>

          <!-- Right Column: Tabs -->
          <div class="lg:col-span-2">
            <mat-card class="h-full">
              <mat-tab-group class="h-full">
                <mat-tab label="Overview">
                  <div class="p-8 space-y-8">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Job Details</h4>
                        <div class="space-y-4">
                          <div class="flex justify-between py-2 border-b border-neutral-50">
                            <span class="text-neutral-500 text-sm">Department</span>
                            <span class="font-semibold text-sm text-indigo-600">{{emp.department}}</span>
                          </div>
                          <div class="flex justify-between py-2 border-b border-neutral-50">
                            <span class="text-neutral-500 text-sm">Hire Date</span>
                            <span class="font-semibold text-sm">{{emp.hireDate}}</span>
                          </div>
                          <div class="flex justify-between py-2 border-b border-neutral-50">
                            <span class="text-neutral-500 text-sm">Employee Type</span>
                            <span class="font-semibold text-sm">Full-time</span>
                          </div>
                          <div class="flex justify-between py-2 border-b border-neutral-50">
                            <span class="text-neutral-500 text-sm">Reports to</span>
                            <span class="font-semibold text-sm">Sarah Connor</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Performance Summary</h4>
                        <div class="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                          <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-bold text-emerald-700 uppercase">Last Rating</span>
                            <div class="flex items-center gap-1 text-emerald-700">
                              <mat-icon class="text-sm h-4 w-4">star</mat-icon>
                              <span class="font-black">4.8</span>
                            </div>
                          </div>
                          <p class="text-xs text-emerald-600 leading-relaxed">
                            Consistently exceeds expectations in technical delivery and team collaboration.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Job History</h4>
                      <div class="space-y-6">
                        <div class="relative pl-8 border-l-2 border-neutral-100">
                          <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-600 border-4 border-white"></div>
                          <div class="flex justify-between items-start mb-1">
                            <h5 class="font-bold text-sm">{{emp.position}}</h5>
                            <span class="text-xs text-neutral-400">Jan 2024 - Present</span>
                          </div>
                          <p class="text-xs text-neutral-500">NexusHRM • Leading the frontend architecture migration.</p>
                        </div>
                        <div class="relative pl-8 border-l-2 border-neutral-100">
                          <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-neutral-200 border-4 border-white"></div>
                          <div class="flex justify-between items-start mb-1">
                            <h5 class="font-bold text-sm">Junior Developer</h5>
                            <span class="text-xs text-neutral-400">Jan 2022 - Dec 2023</span>
                          </div>
                          <p class="text-xs text-neutral-500">NexusHRM • Contributed to core product features.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </mat-tab>

                <mat-tab label="Documents">
                  <div class="p-8">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                      @for (doc of documents; track doc.name) {
                        <div class="flex items-center justify-between p-4 rounded-2xl border border-neutral-100 hover:bg-neutral-50 transition-colors group cursor-pointer">
                          <div class="flex items-center gap-3">
                            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                              <mat-icon>description</mat-icon>
                            </div>
                            <div class="flex flex-col">
                              <span class="text-sm font-semibold group-hover:text-indigo-600 transition-colors">{{doc.name}}</span>
                              <span class="text-xs text-neutral-400">{{doc.size}} • {{doc.date}}</span>
                            </div>
                          </div>
                          <button mat-icon-button class="text-neutral-400">
                            <mat-icon>download</mat-icon>
                          </button>
                        </div>
                      }
                    </div>
                  </div>
                </mat-tab>

                <mat-tab label="Payroll & Benefits">
                  <div class="p-8">
                    <div class="bg-neutral-50 rounded-2xl p-6 border border-neutral-100 mb-8">
                      <div class="flex items-center justify-between mb-6">
                        <h4 class="font-bold">Current Compensation</h4>
                        <span class="text-xs font-bold text-indigo-600 uppercase tracking-widest">Active</span>
                      </div>
                      <div class="grid grid-cols-2 gap-8">
                        <div>
                          <p class="text-xs text-neutral-500 mb-1">Annual Base Salary</p>
                          <p class="text-2xl font-black">{{emp.salary | currency}}</p>
                        </div>
                        <div>
                          <p class="text-xs text-neutral-500 mb-1">Pay Frequency</p>
                          <p class="text-lg font-bold">Monthly</p>
                        </div>
                      </div>
                    </div>

                    <h4 class="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Recent Payslips</h4>
                    <div class="space-y-2">
                      <div class="flex items-center justify-between p-4 rounded-xl hover:bg-neutral-50 transition-colors border border-transparent hover:border-neutral-100">
                        <div class="flex items-center gap-3">
                          <mat-icon class="text-neutral-400">receipt_long</mat-icon>
                          <span class="text-sm font-medium">Payslip - March 2026</span>
                        </div>
                        <button mat-button class="text-indigo-600 text-xs">Download</button>
                      </div>
                      <div class="flex items-center justify-between p-4 rounded-xl hover:bg-neutral-50 transition-colors border border-transparent hover:border-neutral-100">
                        <div class="flex items-center gap-3">
                          <mat-icon class="text-neutral-400">receipt_long</mat-icon>
                          <span class="text-sm font-medium">Payslip - February 2026</span>
                        </div>
                        <button mat-button class="text-indigo-600 text-xs">Download</button>
                      </div>
                    </div>
                  </div>
                </mat-tab>
              </mat-tab-group>
            </mat-card>
          </div>
        </div>
      } @else {
        <mat-card class="p-12 text-center">
          <mat-icon class="text-4xl h-12 w-12 text-neutral-300 mb-4">person_off</mat-icon>
          <h2 class="text-xl font-bold mb-2">Employee Not Found</h2>
          <p class="text-neutral-500 mb-6">The employee you are looking for does not exist or has been removed.</p>
          <button mat-flat-button color="primary" routerLink="/employees" class="bg-indigo-600 text-white px-6 py-2 rounded-xl">
            Back to Employee List
          </button>
        </mat-card>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    ::ng-deep .mat-mdc-tab-body-wrapper { flex: 1; }
  `]
})
export class EmployeeProfile {
  private route = inject(ActivatedRoute);
  private dataService = inject(MockDataService);
  private dialog = inject(MatDialog);

  employeeId = computed(() => this.route.snapshot.paramMap.get('id'));
  
  employee = computed(() => {
    const id = this.employeeId();
    return this.dataService.employees().find(e => e.id === id);
  });

  editProfile(emp: Employee) {
    this.dialog.open(EmployeeCreateDialog, {
      data: emp,
      width: '100%',
      maxWidth: '800px'
    });
  }

  documents = [
    { name: 'Employment_Contract.pdf', size: '1.2 MB', date: 'Jan 15, 2022' },
    { name: 'Performance_Review_2025.pdf', size: '450 KB', date: 'Dec 15, 2025' },
    { name: 'ID_Proof_Passport.pdf', size: '2.1 MB', date: 'Jan 10, 2022' },
    { name: 'Education_Certificates.zip', size: '5.4 MB', date: 'Jan 10, 2022' },
  ];
}
