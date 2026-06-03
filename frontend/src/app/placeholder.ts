import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-placeholder',
  standalone: true,
  imports: [MatCardModule, MatIconModule],
  template: `
    <mat-card class="p-12 flex flex-col items-center justify-center text-center space-y-4">
      <div class="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-400">
        <mat-icon class="text-3xl h-8 w-8">construction</mat-icon>
      </div>
      <div>
        <h2 class="text-xl font-bold">Under Construction</h2>
        <p class="text-neutral-500">This module is currently being developed. Stay tuned!</p>
      </div>
    </mat-card>
  `
})
export class Placeholder {}
