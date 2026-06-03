import { Component, inject, computed } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';
import { MockDataService, Notification } from '../services/mock-data';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet, 
    RouterLink, 
    RouterLinkActive, 
    MatIconModule, 
    MatButtonModule, 
    MatTooltipModule, 
    MatMenuModule, 
    MatBadgeModule,
    CommonModule
  ],
  template: `
    <div class="flex h-screen overflow-hidden bg-zinc-50/50">
      <!-- Sidebar -->
      <aside class="w-64 bg-white border-r border-zinc-200 flex flex-col hidden lg:flex relative z-20">
        <div class="p-6">
          <div class="flex items-center gap-3 mb-10 px-2">
            <div class="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <mat-icon class="!w-5 !h-5 !text-[18px]">diversity_3</mat-icon>
            </div>
            <h1 class="text-sm font-bold tracking-tight text-zinc-900">Nexus HR</h1>
          </div>

          <nav class="space-y-1">
            @for (item of filteredNavItems(); track item.path) {
              <a [routerLink]="item.path"
                 routerLinkActive="bg-zinc-100 text-zinc-900 font-semibold"
                 [routerLinkActiveOptions]="{exact: item.exact}"
                 class="flex items-center gap-3 px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 rounded-lg transition-colors group">
                <mat-icon class="!w-5 !h-5 !text-[18px] opacity-60 group-hover:opacity-100">{{item.icon}}</mat-icon>
                <span>{{item.label}}</span>
              </a>
            }
          </nav>
        </div>

        <div class="mt-auto p-4 border-t border-zinc-100">
          <div class="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-50 cursor-pointer transition-colors" [matMenuTriggerFor]="userSwitcher">
            <img [src]="currentUser()?.photoUrl || 'https://picsum.photos/seed/admin/40'" class="w-9 h-9 rounded-full object-cover border border-zinc-200" alt="Admin">
            <div class="flex flex-col min-w-0">
              <span class="text-xs font-semibold text-zinc-900 truncate">{{currentUser()?.firstName}} {{currentUser()?.lastName}}</span>
              <span class="text-[10px] text-zinc-400 truncate">{{currentUser()?.role}}</span>
            </div>
          </div>

          <mat-menu #userSwitcher="matMenu" class="user-switcher-panel">
            <div class="p-4 border-b border-zinc-100 bg-zinc-50/50">
              <p class="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Switch Professional Profile</p>
            </div>
            @for (emp of employees().slice(0, 5); track emp.id) {
              @if (emp.id !== currentUser()?.id) {
                <button mat-menu-item (click)="switchUser(emp.id)" class="!h-14 hover:!bg-zinc-50 transition-colors">
                  <div class="flex items-center gap-3">
                    <img [src]="emp.photoUrl" class="w-8 h-8 rounded-lg object-cover grayscale hover:grayscale-0 transition-all border border-zinc-100" alt="Professional Avatar">
                    <div class="flex flex-col leading-tight">
                      <span class="text-xs font-bold text-zinc-800">{{emp.firstName}} {{emp.lastName}}</span>
                      <span class="text-[9px] uppercase font-black tracking-widest text-zinc-400">{{emp.role}}</span>
                    </div>
                  </div>
                </button>
              }
            }
            <div class="border-t border-zinc-100 my-1"></div>
            <button mat-menu-item (click)="logout()" class="!h-12 hover:!bg-rose-50 transition-colors text-rose-600">
              <div class="flex items-center gap-3">
                <mat-icon class="!w-5 !h-5 !text-[18px]">logout</mat-icon>
                <span class="text-xs font-bold uppercase tracking-widest">Terminate Session</span>
              </div>
            </button>
          </mat-menu>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto">
        <header class="h-16 bg-white sticky top-0 z-30 px-8 flex items-center justify-between border-b border-zinc-100">
          <div class="flex items-center gap-4">
            <div class="hidden md:flex items-center gap-2 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200">
              <mat-icon class="text-zinc-400 !w-4 !h-4 !text-[16px]">search</mat-icon>
              <input type="text" placeholder="Search..." class="bg-transparent border-none outline-none text-xs w-64 font-medium">
            </div>
          </div>
          
          <div class="flex items-center gap-2">
            <button mat-icon-button [matMenuTriggerFor]="notificationMenu" class="text-zinc-400 hover:text-zinc-900 transition-colors relative">
              <mat-icon [matBadge]="unreadCount()" matBadgeColor="warn" [matBadgeHidden]="unreadCount() === 0">notifications</mat-icon>
            </button>
            
            <mat-menu #notificationMenu="matMenu" class="notification-menu-panel">
              <div class="w-80 max-h-[400px] flex flex-col bg-white" (click)="$event.stopPropagation()" role="none">
                <div class="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
                  <span class="text-xs font-semibold text-zinc-900">Notifications</span>
                  <button mat-button class="!text-[10px] !text-indigo-600" (click)="markAllRead()">Mark all as read</button>
                </div>
                
                <div class="overflow-y-auto">
                  @if (notifications().length === 0) {
                    <div class="p-8 text-center text-zinc-400">
                      <p class="text-xs">No notifications</p>
                    </div>
                  } @else {
                    @for (n of notifications(); track n.id) {
                      <div class="px-4 py-3 hover:bg-zinc-50 transition-colors cursor-pointer border-b border-zinc-50 last:border-0"
                           [class.bg-blue-50/20]="!n.isRead"
                           (click)="handleNotificationClick(n)"
                           role="button">
                        <div class="flex gap-3">
                          <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-zinc-100">
                            <mat-icon class="!text-[18px] text-zinc-500">{{ getIcon(n.type) }}</mat-icon>
                          </div>
                          <div class="flex-1 min-w-0">
                            <p class="text-[11px] font-semibold text-zinc-900 leading-tight">{{ n.title }}</p>
                            <p class="text-[10px] text-zinc-500 line-clamp-2 mt-0.5">{{ n.message }}</p>
                            <p class="text-[9px] text-zinc-400 mt-1">{{ n.timestamp | date:'shortTime' }}</p>
                          </div>
                        </div>
                      </div>
                    }
                  }
                </div>
              </div>
            </mat-menu>
            <button mat-icon-button class="text-zinc-400 hover:text-zinc-900 transition-colors">
              <mat-icon>settings</mat-icon>
            </button>
          </div>
        </header>

        <div class="p-8 max-w-6xl mx-auto">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host { display: block; }
    ::ng-deep .notification-menu-panel, ::ng-deep .user-switcher-panel {
      margin-top: 8px;
      border-radius: 16px !important;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
    }
  `]
})
export class Layout {
  private dataService = inject(MockDataService);
  private router = inject(Router);
  
  notifications = this.dataService.notifications;
  employees = this.dataService.employees;
  currentUser = this.dataService.currentUser;
  unreadCount = computed(() => this.notifications().filter(n => !n.isRead).length);

  navItems = [
    { path: '/', label: 'Dashboard', icon: 'dashboard', exact: true, roles: ['admin', 'manager', 'employee'] },
    { path: '/employees', label: 'Employees', icon: 'people', exact: false, roles: ['admin', 'manager'] },
    { path: '/leaves', label: 'Leave Requests', icon: 'event_available', exact: false, roles: ['admin', 'manager', 'employee'] },
    { path: '/payroll', label: 'Payroll', icon: 'payments', exact: false, roles: ['admin'] },
    { path: '/performance', label: 'Performance', icon: 'trending_up', exact: false, roles: ['admin', 'manager'] },
    { path: '/training', label: 'Training', icon: 'school', exact: false, roles: ['admin', 'manager', 'employee'] },
    { path: '/reports', label: 'Reports', icon: 'assessment', exact: false, roles: ['admin'] },
  ];

  filteredNavItems = computed(() => {
    const role = this.currentUser()?.role;
    if (!role) return [];
    return this.navItems.filter(item => item.roles.includes(role));
  });

  getIcon(type: string): string {
    switch (type) {
      case 'leave': return 'event_available';
      case 'performance': return 'trending_up';
      case 'training': return 'school';
      default: return 'info';
    }
  }

  markAllRead() {
    this.dataService.markAllAsRead();
  }

  handleNotificationClick(n: Notification) {
    this.dataService.markNotificationAsRead(n.id);
  }

  logout() {
    this.dataService.logout();
    this.router.navigate(['/login']);
  }

  switchUser(id: string) {
    this.dataService.setCurrentUser(id);
  }
}
