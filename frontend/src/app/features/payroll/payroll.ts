import { Component, inject, computed, signal } from '@angular/core';
import { MockDataService, PayrollRecord } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-payroll',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, MatTableModule],
  template: `
    <div class="space-y-6 pb-12">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-zinc-900">Payroll</h1>
          <p class="text-sm text-zinc-500 mt-1">Manage and track employee compensation and payouts.</p>
        </div>
        <div class="flex items-center gap-3">
          <button (click)="exportCsv()"
                  class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors flex items-center gap-2">
            <mat-icon class="!w-4 !h-4 !text-[18px]">download</mat-icon>
            Export CSV
          </button>
          <button (click)="generateMonthlyPayroll()"
                  class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-2">
            <mat-icon class="!w-4 !h-4 !text-[18px]">sync</mat-icon>
            Run Payroll
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Total Payout ({{currentMonth()}})</p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-2xl font-bold text-zinc-900">{{totalPayout() | currency: 'USD' : 'symbol' : '1.0-0'}}</h3>
            <span class="text-xs text-emerald-600 font-medium">+4.2%</span>
          </div>
        </div>
        <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Average Net Salary</p>
          <h3 class="text-2xl font-bold text-zinc-900">{{avgSalary() | currency: 'USD' : 'symbol' : '1.0-0'}}</h3>
        </div>
        <div class="p-6 bg-black text-white border border-transparent rounded-xl shadow-sm">
          <p class="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Pending Payments</p>
          <h3 class="text-2xl font-bold">{{pendingPayments()}}</h3>
        </div>
      </div>

      <!-- Payroll Table -->
      <div class="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm">
        <table mat-table [dataSource]="dataService.payrollRecords()" class="w-full">
          <ng-container matColumnDef="employee">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200">Employee</th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 border-b border-zinc-100">
              <div class="flex items-center gap-3">
                <img [src]="'https://picsum.photos/seed/' + rec.employeeId + '/40'" class="w-10 h-10 rounded-full object-cover border border-zinc-100" alt="Avatar">
                <div class="flex flex-col">
                  <span class="text-sm font-semibold text-zinc-900">{{getEmployeeName(rec.employeeId)}}</span>
                  <span class="text-[10px] text-zinc-400 font-mono">{{rec.employeeId}}</span>
                </div>
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="month">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200">Period</th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 border-b border-zinc-100 italic text-zinc-600 text-sm">
              {{rec.month}}
            </td>
          </ng-container>

          <ng-container matColumnDef="base">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-right">Base Salary</th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 border-b border-zinc-100 text-right text-sm text-zinc-500 font-medium">
              {{rec.baseSalary | currency: 'USD' : 'symbol' : '1.0-0'}}
            </td>
          </ng-container>

          <ng-container matColumnDef="net">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-right">Net Payout</th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 border-b border-zinc-100 text-right">
              <span class="text-sm font-bold text-zinc-900">{{rec.netSalary | currency: 'USD' : 'symbol' : '1.0-0'}}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200 text-center">Status</th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 border-b border-zinc-100 text-center">
              <span [class]="rec.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'" 
                    class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {{rec.status}}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="px-6 py-4 text-xs font-semibold text-zinc-500 bg-zinc-50 border-b border-zinc-200"></th>
            <td mat-cell *matCellDef="let rec" class="px-6 py-4 text-right border-b border-zinc-100">
              <button mat-icon-button (click)="downloadPayslip(rec)" class="text-zinc-400 hover:text-zinc-900">
                <mat-icon class="!text-[18px]">receipt</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-zinc-50 transition-colors"></tr>
        </table>
      </div>
    </div>
  `
})
export class Payroll {
  dataService = inject(MockDataService);

  displayedColumns = ['employee', 'month', 'base', 'net', 'status', 'actions'];

  currentMonth = signal(new Date().toISOString().substring(0, 7));

  totalPayout = computed(() => {
    const month = this.currentMonth();
    return this.dataService.payrollRecords()
      .filter(r => r.month === month)
      .reduce((acc, rec) => acc + rec.netSalary, 0);
  });

  avgSalary = computed(() => {
    const monthRecords = this.dataService.payrollRecords().filter(r => r.month === this.currentMonth());
    return this.totalPayout() / (monthRecords.length || 1);
  });

  pendingPayments = computed(() => this.dataService.payrollRecords().filter(r => r.status === 'pending' && r.month === this.currentMonth()).length);

  getEmployeeName(id: string) {
    const emp = this.dataService.employees().find(e => e.id === id);
    return emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown';
  }

  generateMonthlyPayroll() {
    const month = this.currentMonth();
    const count = this.dataService.generatePayroll(month);
    if (count > 0) {
      alert(`Payroll generated for ${count} units in period ${month}.`);
    } else {
      alert(`Operational reconciliation for ${month} is already established.`);
    }
  }

  downloadPayslip(record: PayrollRecord) {
    const emp = this.dataService.employees().find(e => e.id === record.employeeId);
    if (!emp) return;
    
    const content = `
--------------------------------------------------
              NEXUS HRM - PAYSLIP
--------------------------------------------------
PERIOD:       ${record.month}
DATE:         ${record.generatedAt}
--------------------------------------------------
EMPLOYEE:     ${emp.firstName} ${emp.lastName}
ID:           ${emp.id}
ROLE:         ${emp.position}
DEPARTMENT:   ${emp.department}
--------------------------------------------------
EARNINGS:
Base Salary:  $${record.baseSalary.toLocaleString()}
Bonuses:      $${record.bonuses.toLocaleString()}
--------------------------------------------------
DEDUCTIONS:
Tax / Social: $${record.deductions.toLocaleString()}
--------------------------------------------------
NET PAYOUT:   $${record.netSalary.toLocaleString()}
STATUS:       ${record.status.toUpperCase()}
--------------------------------------------------
    `;

    this._downloadFile(content, `PAYSLIP_${record.month}_${emp.lastName.toUpperCase()}.txt`, 'text/plain');
  }

  exportCsv() {
    const records = this.dataService.payrollRecords();
    const headers = ['Record ID', 'Employee ID', 'Employee Name', 'Period', 'Base Salary', 'Bonuses', 'Deductions', 'Net Salary', 'Status', 'Generated At'];
    
    const csvContent = [
      headers.join(','),
      ...records.map(r => {
        const empName = this.getEmployeeName(r.employeeId).replace(',', '');
        return [
          r.id,
          r.employeeId,
          empName,
          r.month,
          r.baseSalary,
          r.bonuses,
          r.deductions,
          r.netSalary,
          r.status,
          r.generatedAt
        ].join(',');
      })
    ].join('\n');

    this._downloadFile(csvContent, `NexusHRM_Payroll_Full_Export.csv`, 'text/csv');
  }

  private _downloadFile(content: string, fileName: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}
