import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  template: `
    <div class="p-6 bg-white rounded-xl shadow-xl border border-zinc-200">
      <h2 class="text-xl font-bold text-zinc-900 mb-2">{{data.title || 'Confirm Action'}}</h2>
      <p class="text-sm text-zinc-600 mb-8">{{data.message || 'Are you sure you want to proceed?'}}</p>
      
      <div class="flex justify-end gap-3">
        <button (click)="dialogRef.close(false)" 
                class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors">
          {{data.cancelText || 'Cancel'}}
        </button>
        <button (click)="dialogRef.close(true)" 
                class="px-4 py-2 text-sm font-semibold text-white bg-black rounded-lg hover:bg-zinc-800 transition-colors">
          {{data.confirmText || 'Confirm'}}
        </button>
      </div>
    </div>
  `
})
export class ConfirmationDialog {
  public dialogRef = inject(MatDialogRef<ConfirmationDialog>);
  public data = inject(MAT_DIALOG_DATA);
}
