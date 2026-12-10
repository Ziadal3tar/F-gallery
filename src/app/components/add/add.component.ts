import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { finalize } from 'rxjs';
import { ProductsService } from '../../services/products.service';
import { SharingService } from '../../services/sharing.service';

@Component({selector:'app-add',templateUrl:'./add.component.html',styleUrls:['./add.component.scss']})
export class AddComponent implements OnDestroy {
  @Output() Close = new EventEmitter<boolean>();
  name=''; description=''; notice=''; busy=false; success=false;
  photos: {file:File;url:string}[]=[];
  constructor(private api:ProductsService,private store:SharingService){}
  private resetPhotos(){this.photos.forEach(photo=>URL.revokeObjectURL(photo.url));this.photos=[];}
  ngOnDestroy(){this.resetPhotos();}
  pick(input:HTMLInputElement){
    this.resetPhotos(); this.notice='';
    this.photos=Array.from(input.files || []).map(file=>({file,url:URL.createObjectURL(file)}));
  }
  add(input:HTMLInputElement){
    if(this.busy)return;
    this.success=false;
    if(!this.name.trim() || !this.description.trim() || !this.photos.length){this.notice='أضف اسم العمل ووصفه وصورة واحدة على الأقل.';return;}
    const form=new FormData();
    this.photos.forEach(photo=>form.append('image',photo.file));
    form.append('name',this.name.trim()); form.append('description',this.description.trim());
    this.busy=true; this.notice='';
    this.api.add(form).pipe(finalize(()=>this.busy=false)).subscribe({
      next:(r:{message?:string})=>{
        if(r.message!=='Created'){this.notice='تعذّرت إضافة العمل. حاول مرة أخرى.';return;}
        this.success=true;this.notice='تمت إضافة العمل إلى المعرض.';this.name='';this.description='';input.value='';
        this.resetPhotos();this.store.updateProducts();this.Close.emit(false);
      },error:()=>this.notice='تعذّرت إضافة العمل. تحقّق من الاتصال ثم أعد المحاولة.'
    });
  }
}
