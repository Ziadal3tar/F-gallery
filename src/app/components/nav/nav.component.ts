import { Component, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { SharingService } from '../../services/sharing.service';
@Component({selector:'app-nav',templateUrl:'./nav.component.html',styleUrls:['./nav.component.scss']})
export class NavComponent {
  open=false;
  constructor(public store:SharingService,private router:Router){}
  @HostListener('document:keydown.escape') escape(){if(this.open){this.open=false;document.getElementById('menu-toggle')?.focus();}}
  logout(){localStorage.removeItem('userToken');this.store.clearData();this.open=false;this.router.navigate(['/register']);}
}
