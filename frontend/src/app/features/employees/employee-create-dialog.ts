import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MockDataService, Employee } from '../../services/mock-data';


@Component({
  selector: 'app-employee-create-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    MatDialogModule, 
    MatButtonModule, 
    MatIconModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatSelectModule, 
    MatDatepickerModule, 
    MatNativeDateModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="p-0 overflow-hidden rounded-2xl bg-white shadow-2xl border border-zinc-200">
      <!-- Header -->
      <div class="px-8 py-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
        <div>
          <h2 class="text-xl font-bold text-zinc-900 leading-tight">
            {{ isEditMode ? 'Edit Employee Details' : 'Add New Employee' }}
          </h2>
          <p class="text-zinc-500 text-xs font-medium mt-1">Fill in the information below to register the employee.</p>
        </div>
        <button (click)="dialogRef.close()" class="w-8 h-8 rounded-lg hover:bg-zinc-200 flex items-center justify-center transition-all text-zinc-400">
          <mat-icon class="!text-[20px]">close</mat-icon>
        </button>
      </div>

      <mat-dialog-content class="!p-8 !m-0 !max-h-[75vh]">
        <!-- Avatar Upload -->
        <div class="flex flex-col items-center mb-8">
          <div class="relative group">
            <button type="button" 
                    class="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-xl bg-zinc-100 group-hover:opacity-90 transition-all cursor-pointer p-0 block relative"
                    (click)="fileInput.click()">
              <img [src]="photoPreview() || 'https://via.placeholder.com/200?text=Avatar'" 
                   class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Avatar">
              <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <mat-icon class="text-white">camera_alt</mat-icon>
              </div>
            </button>
            <input #fileInput type="file" class="hidden" accept="image/*" (change)="onFileSelected($event)">
          </div>
          <p class="text-xs font-semibold text-zinc-500 mt-4 tracking-tight">Upload Profile Photo</p>
        </div>

        <form [formGroup]="employeeForm" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">First Name</label>
            <input type="text" formControlName="firstName" placeholder="e.g. John" 
                   class="w-full h-11 px-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none">
          </div>
          
          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">Last Name</label>
            <input type="text" formControlName="lastName" placeholder="e.g. Doe" 
                   class="w-full h-11 px-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none">
          </div>

          <div class="space-y-1 md:col-span-2">
            <label class="text-xs font-bold text-zinc-600 ml-1">Work Email</label>
            <input type="email" formControlName="email" placeholder="john.doe@company.com" 
                   class="w-full h-11 px-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none">
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">Department</label>
            <select formControlName="department"
                    class="w-full h-11 px-3 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none appearance-none cursor-pointer">
              @for (dept of departments; track dept) {
                <option [value]="dept">{{dept}}</option>
              }
            </select>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">Position</label>
            <input type="text" formControlName="position" placeholder="e.g. Project Manager"
                   class="w-full h-11 px-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none">
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">Annual Salary</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-bold">$</span>
              <input type="number" formControlName="salary" placeholder="50000"
                     class="w-full h-11 pl-8 pr-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none">
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">User Role</label>
            <select formControlName="role"
                    class="w-full h-11 px-3 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none appearance-none cursor-pointer capitalize">
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="employee">Standard Employee</option>
            </select>
          </div>

          <div class="space-y-1">
            <label class="text-xs font-bold text-zinc-600 ml-1">Employment Status</label>
            <select formControlName="status"
                    class="w-full h-11 px-3 rounded-lg bg-zinc-50 border border-zinc-200 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-black/5 focus:border-black transition-all outline-none appearance-none cursor-pointer capitalize">
              <option value="active">Active</option>
              <option value="on-leave">On Leave</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>
        </form>
      </mat-dialog-content>

      <div class="px-8 py-6 border-t border-zinc-100 bg-zinc-50/50 flex justify-end gap-3">
        <button (click)="dialogRef.close()" class="px-4 py-2 rounded-lg bg-white border border-zinc-200 text-zinc-600 text-sm font-semibold hover:bg-zinc-50 transition-colors">
          Cancel
        </button>
        <button (click)="save()" [disabled]="employeeForm.invalid" 
                class="px-6 py-2 rounded-lg bg-black text-white text-sm font-semibold hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-black/5 border border-black">
          {{ isEditMode ? 'Save Changes' : 'Create Employee Profile' }}
        </button>
      </div>
    </div>
  `
})
export class EmployeeCreateDialog implements OnInit {
  private fb = inject(FormBuilder);
  public dataService = inject(MockDataService);
  public dialogRef = inject(MatDialogRef<EmployeeCreateDialog>);
  private data = inject<Employee | undefined>(MAT_DIALOG_DATA);

  isEditMode = false;
  photoPreview = signal<string | null>(null);
  departments = ['Engineering', 'HR', 'Design', 'IT', 'Marketing', 'Sales', 'Finance'];

  employeeForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    position: ['', Validators.required],
    department: ['', Validators.required],
    hireDate: [new Date(), Validators.required],
    status: ['active' as Employee['status'], Validators.required],
    role: ['employee' as Employee['role'], Validators.required],
    salary: [50000, [Validators.required, Validators.min(0)]]
  });

  ngOnInit() {
    if (this.data) {
      this.isEditMode = true;
      this.photoPreview.set(this.data.photoUrl || null);
      this.employeeForm.patchValue({
        ...this.data,
        hireDate: new Date(this.data.hireDate)
      });
    }
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.photoPreview.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  save() {
    if (!this.employeeForm.valid) return;

    const val = this.employeeForm.value;
    const employeeData = {
      firstName: val.firstName!,
      lastName: val.lastName!,
      email: val.email!,
      position: val.position!,
      department: val.department!,
      hireDate: val.hireDate!.toISOString().split('T')[0],
      status: val.status!,
      role: val.role!,
      salary: val.salary!,
      photoUrl:
        this.photoPreview() ||
        (this.isEditMode ? (this.data?.photoUrl || '') : `https://picsum.photos/seed/${val.firstName}${val.lastName}/200`)
    };

    // Only close dialog after the backend confirms.
    if (this.isEditMode && this.data) {
      this.dataService
        .updateEmployee(this.data.id, employeeData)
        .then(() => this.dialogRef.close(true))
        .catch((err) => {
          // Keep the dialog open and show a basic message.
          const msg = err?.error?.message || err?.message || 'Failed to update employee';
          alert(msg);
        });
    } else {
      this.dataService
        .addEmployee(employeeData as any)
        .then(() => this.dialogRef.close(true))
        .catch((err) => {
          const msg = err?.error?.message || err?.message || 'Failed to create employee';
          alert(msg);
        });
    }
  }

}
