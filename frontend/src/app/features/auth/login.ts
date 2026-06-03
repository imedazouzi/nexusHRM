import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MockDataService } from '../../services/mock-data';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule, 
    MatIconModule
  ],
  template: `
    <div class="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div class="max-w-md w-full">
        <!-- Logo/Branding -->
        <div class="text-center mb-10">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-black text-white rounded-2xl mb-4 shadow-xl">
            <mat-icon class="!w-8 !h-8 !text-[32px]">hub</mat-icon>
          </div>
          <h1 class="text-3xl font-bold text-zinc-900 tracking-tight">Nexus HRM</h1>
          <p class="text-zinc-500 mt-2">Intelligence-driven workforce management.</p>
        </div>

        <div class="bg-white border border-zinc-200 rounded-2xl shadow-xl p-8">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div>
              <label class="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Corporate Email</label>
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Email Address</mat-label>
                <input matInput formControlName="email" type="email" placeholder="admin@nexus.com">
                <mat-icon matPrefix class="mr-2 text-zinc-400">alternate_email</mat-icon>
                @if (loginForm.get('email')?.hasError('required') && loginForm.get('email')?.touched) {
                  <mat-error>Email is required</mat-error>
                }
              </mat-form-field>
            </div>

            <div>
              <label class="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2">Password</label>
              <mat-form-field appearance="outline" class="w-full">
                <mat-label>Enter your password</mat-label>
                <input matInput formControlName="password" type="password" placeholder="admin123">
                <mat-icon matPrefix class="mr-2 text-zinc-400">lock</mat-icon>
              </mat-form-field>
            </div>


            @if (error()) {
              <div class="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-sm flex items-center gap-2">
                <mat-icon class="!w-4 !h-4 !text-[16px]">error_outline</mat-icon>
                {{ error() }}
              </div>
            }

            <button type="submit" 
                    [disabled]="isLoading() || loginForm.invalid"
                    class="w-full h-12 bg-black text-white rounded-xl font-bold hover:bg-zinc-800 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-3">
              @if (isLoading()) {
                <div class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Authenticating...
              } @else {
                Access Dashboard
                <mat-icon class="!w-4 !h-4 !text-[18px]">east</mat-icon>
              }
            </button>
          </form>

          
        </div>

        <p class="mt-8 text-center text-xs text-zinc-400 font-medium">
          Secure biometric-ready authentication session.
        </p>
      </div>
    </div>
  `
})
export class Login {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dataService = inject(MockDataService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });


  isLoading = signal(false);
  error = signal<string | null>(null);

  async onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.error.set(null);

      const success = await this.dataService.login(
        this.loginForm.value.email!,
        this.loginForm.value.password!
      );

      if (success) {
        this.router.navigate(['/']);
      } else {
        this.error.set('Invalid credentials. Please check your email and password.');
        this.isLoading.set(false);
      }
    }
  }

  async quickLogin(email: string, password: string = 'admin123') {
    this.loginForm.patchValue({ email, password });
    await this.onSubmit();
  }

}
