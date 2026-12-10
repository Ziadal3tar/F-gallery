import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, timeout } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { SharingService } from '../../services/sharing.service';

@Component({selector:'app-login',templateUrl:'./login.component.html',styleUrls:['./login.component.scss']})
export class LoginComponent {
  signup = false;
  revealPassword = false;
  readonly passwordTail = /[a-z0-9]{3}$/;
  busy = false;
  notice = '';
  error = false;
  loginForm = this.fb.nonNullable.group({email:['',[Validators.required,Validators.email]],password:['',[Validators.required, Validators.pattern(this.passwordTail)]]});
  signupForm = this.fb.nonNullable.group({
    userName:['',[Validators.required,Validators.minLength(3),Validators.maxLength(20)]],
    email:['',[Validators.required,Validators.email]],password:['',[Validators.required,Validators.pattern(this.passwordTail)]],
    confirmPassword:['',Validators.required]
  },{validators: form => form.get('password')?.value === form.get('confirmPassword')?.value ? null : {mismatch:true}});
  constructor(private fb: FormBuilder, private api: AuthService, private store: SharingService, private router: Router) {}
  get form() { return this.signup ? this.signupForm : this.loginForm; }
  switchMode(signup: boolean) { this.signup = signup; this.revealPassword = false; this.notice=''; this.error=false; }
  submit() {
    if (this.busy) return;
    this.form.controls.email.setValue(this.form.controls.email.value.trim());
    if (this.signup) this.signupForm.controls.userName.setValue(this.signupForm.controls.userName.value.trim());
    this.form.markAllAsTouched();
    this.error = true;
    if (this.form.invalid) { this.notice='راجع الحقول الموضّحة أدناه.'; return; }
    this.busy=true; this.notice='';
    const request = this.signup ? this.api.signUp(this.signupForm.getRawValue()) : this.api.login(this.loginForm.getRawValue());
    request.pipe(timeout(20000), finalize(() => this.busy=false)).subscribe({
      next: (result: {token?:string;message?:string}) => {
        if (this.signup && result.message==='added successfully') {
          this.loginForm.controls.email.setValue(this.signupForm.controls.email.value);
          this.signupForm.reset(); this.switchMode(false); this.notice='تم إنشاء حسابك. يمكنك تسجيل الدخول الآن.';
        } else if (!this.signup && result.token) {
          localStorage.setItem('userToken',result.token); this.store.updateUserData(); this.router.navigate(['/home']);
        } else this.notice='تعذّر إكمال الطلب. حاول مرة أخرى.';
      },
      error: (err: {status?:number;name?:string;error?:{message?:string;validationArr?:unknown}}) => {
        const messages: Record<string,string> = {'You have to confirm email first':'يحتاج هذا الحساب إلى تفعيل البريد قبل الدخول.','in valid password':'كلمة المرور غير صحيحة.','You have to register first':'أنشئ حسابًا بهذا البريد أولًا.','this email already register':'هذا البريد مسجّل بالفعل.','invalid email':'تحقّق من عنوان بريدك الإلكتروني.'};
        if (err.name === 'TimeoutError' || err.status === 0) this.notice='تعذّر الاتصال بخدمة الحسابات. أعد المحاولة بعد قليل.';
        else if (err.error?.validationArr) this.notice='رفضت الخدمة بيانات النموذج. راجع صيغة البريد وشروط كلمة المرور.';
        else this.notice=messages[err.error?.message || ''] || 'تعذّر إكمال الطلب لدى خدمة الحسابات. حاول مجددًا.';
      }
    });
  }
}
