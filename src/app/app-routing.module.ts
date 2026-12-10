import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { GalleryComponent } from './components/gallery/gallery.component';
import { LoginComponent } from './components/login/login.component';
import { RefreshTokenComponent } from './components/refresh-token/refresh-token.component';
import { LogoutGuard } from './services/logout.guard';
import { AdminComponent } from './components/admin/admin.component';

const routes: Routes = [
  {path:'',redirectTo:"home",pathMatch:'full'},
  {path:'home',component:HomeComponent,title:"معرض الفنون الرقمية | F-Gallery",data:{description:"اكتشف مختارات من الصور والكولاج والأعمال الفنية، وتواصل مع المعرض."}},
  {path:'Admin',component:AdminComponent,title:"إضافة عمل | F-Gallery",data:{description:"أضف صور العمل الفني واسمه ووصفه إلى مجموعة المعرض."}},

  {path:'gallery',component:GalleryComponent,title:"الأعمال الفنية | F-Gallery",data:{description:"تصفّح مجموعة المعرض، وابحث بالاسم والوصف، وافتح كل عمل لمشاهدة صوره ونقاشه."}},
  {path:'register',canActivate:[LogoutGuard],component:LoginComponent,title:"حساب المعرض | F-Gallery",data:{description:"سجّل الدخول أو أنشئ حسابًا للمشاركة في نقاش الأعمال الفنية."}},
  {path:'refreshToken',canActivate:[LogoutGuard],component:RefreshTokenComponent,title:"انتهاء صلاحية الرسالة | F-Gallery",data:{description:"عُد إلى بريدك الإلكتروني وأعد طلب رسالة التفعيل."}},

  {path:'**',redirectTo:"home",pathMatch:'full'},
];
@NgModule({
  imports: [RouterModule.forRoot(routes,{useHash:true,anchorScrolling:"enabled",scrollPositionRestoration:"enabled"})],
  exports: [RouterModule]
})
export class AppRoutingModule { }
