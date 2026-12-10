import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({selector:'app-refresh-token',templateUrl:'./refresh-token.component.html',styleUrls:['./refresh-token.component.scss']})
export class RefreshTokenComponent implements OnInit, OnDestroy {
  seconds=10;
  private timer?:ReturnType<typeof setInterval>;
  constructor(private router:Router){}
  ngOnInit(){this.timer=setInterval(()=>{if(--this.seconds===0){clearInterval(this.timer);this.router.navigate(['/register']);}},1000);}
  ngOnDestroy(){clearInterval(this.timer);}
}
