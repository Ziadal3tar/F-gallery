import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { SharingService } from './sharing.service';

@Injectable({ providedIn: 'root' })
export class LogoutGuard implements CanActivate {
  constructor(private router: Router, private store: SharingService) {}

  canActivate(): boolean | UrlTree {
    return this.store.signedIn ? this.router.createUrlTree(['/home']) : true;
  }
}
