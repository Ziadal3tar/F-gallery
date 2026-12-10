import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { ProductsService } from './products.service';
import { AuthService } from './auth.service';
import { Artwork, Member } from './artwork';

@Injectable({ providedIn: 'root' })
export class SharingService {
  private readonly member = new BehaviorSubject<Member | null>(null);
  get signedIn(): boolean { return !!this.member.value; }
  readonly currentUserData = this.member.asObservable();
  private readonly works = new BehaviorSubject<Artwork[]>([]);
  readonly currentProducts = this.works.asObservable();
  readonly visibleWorks = combineLatest([this.works,this.member]).pipe(map(([works,user]) => works.filter(work => !work.hide || user?.role === 'Admin')));
  readonly status = new BehaviorSubject<'loading'|'ready'|'error'>('loading');
  private request = 0;
  constructor(private auth:AuthService, private router:Router, private products:ProductsService) {}
  updateUserData(): void {
    const token=localStorage.getItem('userToken');
    if (!token) { this.clearData(); return; }
    this.auth.getUserData(token).subscribe({next:(r:{userData:Member})=>{
      if (localStorage.getItem('userToken')===token) this.member.next(r.userData);
    },error:(e:any)=>{
      if (localStorage.getItem('userToken')===token && ['jwt expired','jwt malformed'].includes(e.error?.message)) {
        localStorage.removeItem('userToken'); this.clearData(); this.router.navigate(['/register']);
      }
    }});
  }
  updateProducts(): void {
    const request=++this.request;
    if (!this.works.value.length) this.status.next('loading');
    this.products.getProducts().subscribe({next:(r:{products:Artwork[]})=>{
      if(request!==this.request) return;
      if(!Array.isArray(r.products)){this.status.next('error');return;}
      this.works.next(r.products); this.status.next('ready');
    },error:()=>{ if(request===this.request) this.status.next('error'); }});
  }
  clearData(): void { this.member.next(null); }
}
