import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { MockDataService } from '../services/mock-data';

export const authGuard: CanActivateFn = () => {
  const dataService = inject(MockDataService);
  const router = inject(Router);

  if (dataService.currentUser()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
