
import { AuthService } from './../../services/auth.service';
import { Component, HostListener, ElementRef, ViewChild } from '@angular/core';
import { OwlModule } from 'ngx-owl-carousel';
import { SharingService } from 'src/app/services/sharing.service';
ElementRef;
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  constructor(private ElementRef: ElementRef, private SharingService: SharingService, private AuthService: AuthService) { }
  logged: Boolean = false
  messageErr: String = ''
  message: String = ''
  userData: any
  sended: Boolean = false

  posts = [
    { image: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0' },
    { image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874' },
    { image: 'https://images.unsplash.com/photo-1520975916090-3105956dac38' },
    { image: 'https://assets.pinterest.com/ext/embed.html' }
  ];

reviews = [
  {
    name: 'محمد أحمد',
    comment: 'جودة ممتازة جدًا والتصميم فعلاً مختلف، أنصح بيه بشدة.'
  },
  {
    name: 'سارة علي',
    comment: 'التوصيل كان سريع جدًا والمنتج طلع أجمل من الصور.'
  },
  {
    name: 'أحمد خالد',
    comment: 'تجربة رائعة وخدمة عملاء محترمة جدًا.'
  }
];
faqs = [
  {
    q: 'هل المنتجات أصلية؟',
    a: 'نعم، جميع منتجاتنا أصلية ومصنوعة بأعلى جودة.',
    open: false
  },
  {
    q: 'كم مدة التوصيل؟',
    a: 'التوصيل يتم خلال 2-5 أيام عمل حسب المكان.',
    open: false
  },
  {
    q: 'هل يمكن الاسترجاع؟',
    a: 'نعم، يمكنك الاسترجاع خلال 14 يوم.',
    open: false
  }
];

toggle(i: number) {
  this.faqs[i].open = !this.faqs[i].open;
}
  ngOnInit(): void {

    this.SharingService.updateProducts()
    this.SharingService.updateUserData()
    this.SharingService.currentUserData.subscribe((data: any) => {
      this.userData = data
    })
    if (localStorage.getItem("userToken")) {
      this.logged = true
    } else {
      this.logged = false
    }
  }

  isLogged() {
    if (!this.logged) {

      this.messageErr = 'يلزم تسجيل الدخول اولا'
    } else {
      this.messageErr = ''
    }
  }
  sendMessage() {
    let data = {
      message: this.message,
      email: this.userData.email
    }

    this.AuthService.sendMessage(data).subscribe((data: any) => {

      if (data.message == 'sended') {
        this.sended = true
        setTimeout(() => {
          this.sended = false

        }, 3000);
        this.message = ''
      }
    })
  }
}
