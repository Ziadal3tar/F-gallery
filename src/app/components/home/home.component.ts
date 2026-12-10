import { Component } from '@angular/core';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { SharingService } from '../../services/sharing.service';
import { Member } from '../../services/artwork';
@Component({selector:'app-home',templateUrl:'./home.component.html',styleUrls:['./home.component.scss']})
export class HomeComponent {
  covers=[
    {file:'collage',medium:'كولاج',title:'تمثال كلاسيكي وكوب أحمر'},
    {file:'form',medium:'تكوين رقمي',title:'تمثال وأشكال هندسية ملوّنة'},
    {file:'gesture',medium:'كولاج',title:'يد ملوّنة توازن كرة صفراء'}
  ];
  index=0; message=''; sending=false; feedback=''; failed=false;
  constructor(public store:SharingService,private auth:AuthService){}
  turn(step:number){this.index=(this.index+step+this.covers.length)%this.covers.length;}
  send(user:Member){if(this.sending)return;this.feedback='';this.failed=false;
    if(!this.message.trim()){this.failed=true;this.feedback='اكتب رسالتك أولًا.';return;}
    this.sending=true;this.auth.sendMessage({message:this.message.trim(),email:user.email}).pipe(finalize(()=>this.sending=false)).subscribe({
      next:(r:{message:string})=>{if(r.message==='sended'){this.message='';this.feedback='تم إرسال رسالتك.';}else this.sendError();},error:()=>this.sendError()});
  }
  private sendError(){this.failed=true;this.feedback='تعذّر إرسال الرسالة. يمكنك المحاولة مجددًا.';}
}
