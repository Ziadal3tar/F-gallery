import { Component, OnDestroy, OnInit } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SharingService } from './services/sharing.service';

@Component({selector:'app-root',templateUrl:'./app.component.html',styleUrls:['./app.component.scss']})
export class AppComponent implements OnInit, OnDestroy {
  private navigation?: Subscription;
  constructor(private store:SharingService,private router:Router,private route:ActivatedRoute,private meta:Meta){}
  ngOnInit(){
    this.store.updateUserData();
    this.store.updateProducts();
    this.navigation=this.router.events.pipe(filter(event=>event instanceof NavigationEnd)).subscribe(()=>{
      const page=this.route.firstChild?.snapshot;
      if(!page)return;
      this.meta.updateTag({name:'description',content:page.data['description']});
      this.meta.updateTag({property:'og:description',content:page.data['description']});
      this.meta.updateTag({property:'og:title',content:page.routeConfig?.title as string});
    });
  }
  ngOnDestroy(){this.navigation?.unsubscribe();}
  skip(event:Event){event.preventDefault();document.getElementById('main-content')?.focus();}
}
