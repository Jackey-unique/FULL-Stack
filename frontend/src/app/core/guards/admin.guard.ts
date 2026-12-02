import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).hasRole('admin') ? true : inject(Router).createUrlTree(['/dashboard']);
