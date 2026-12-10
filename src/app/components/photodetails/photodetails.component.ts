import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild } from '@angular/core';
import { Observable, Subject, finalize, takeUntil } from 'rxjs';
import { Artwork, imageAtWidth, Member } from '../../services/artwork';
import { ProductsService } from '../../services/products.service';
import { SharingService } from '../../services/sharing.service';

@Component({selector:'app-photodetails',templateUrl:'./photodetails.component.html',styleUrls:['./photodetails.component.scss']})
export class PhotodetailsComponent implements AfterViewInit, OnDestroy {
  @Input() data!: Artwork;
  @Output() Close = new EventEmitter<void>();
  @ViewChild('viewer') viewer!: ElementRef<HTMLDialogElement>;
  readonly image = imageAtWidth;
  private readonly stopped = new Subject<void>();
  private opener?: HTMLElement;
  private previousOverflow = '';
  member: Member | null = null;
  index = 0;
  expanded = false;
  broken = false;
  editing = false;
  busy = false;
  error = '';
  name = '';
  description = '';
  files: File[] = [];
  removed = new Set<number>();
  comment = '';
  reply = '';
  replying = '';
  constructor(private products: ProductsService, private store: SharingService) {
    this.store.currentUserData.pipe(takeUntil(this.stopped)).subscribe(member => this.member = member);
  }
  ngAfterViewInit() {
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.viewer.nativeElement.showModal();
  }
  ngOnDestroy() {
    this.viewer?.nativeElement.close();
    document.body.style.overflow = this.previousOverflow;
    this.opener?.focus({preventScroll:true});
    this.stopped.next();
    this.stopped.complete();
  }
  get visibleComments() {
    return (this.data.comments || []).filter(comment => !comment.hide || this.member?.role === 'Admin');
  }
  showImage(index: number) {
    this.index = index;
    this.broken = false;
  }
  close() { this.Close.emit(); }
  turn(step: number) {
    const count = this.data.images.length;
    this.index = (this.index + step + count) % count;
    this.broken = false;
  }
  act(request: Observable<object>, messages: string[], done: () => void) {
    if (this.busy) return;
    this.busy = true;
    this.error = '';
    request.pipe(takeUntil(this.stopped),finalize(() => this.busy = false)).subscribe({
      next: (result: {message?: string}) => {
        if (messages.includes(result.message || '')) done();
        else this.error = 'لم يكتمل الطلب. حاول مرة أخرى.';
      },
      error: () => this.error = 'تعذّر الاتصال بالمعرض. حاول مرة أخرى.'
    });
  }
  private reload() {
    this.store.updateProducts();
    this.products.getProduct(this.data._id).pipe(takeUntil(this.stopped)).subscribe({
      next: (result: {product?: Artwork}) => { if (result.product) this.data = result.product; },
      error: () => this.error = 'تم حفظ التغيير، وتعذّر تحديث العرض. أعد فتح العمل.'
    });
  }
  like() {
    if (!this.member) return;
    this.act(this.products.like({productId:this.data._id,userId:this.member._id}),['like','unLike'],() => {
      this.store.updateUserData();
      this.reload();
    });
  }
  post(commentId?: string) {
    if (!this.member) return;
    const text = (commentId ? this.reply : this.comment).trim();
    if (!text) return;
    const author = { productId:this.data._id, userId:this.member._id };
    const request = commentId ? this.products.addReply({...author,commentId,reply:text}) : this.products.addComment({...author,comment:text});
    this.act(request,[commentId?'Added reply':'Added comment'],() => {
      if (commentId) { this.reply = ''; this.replying = ''; } else this.comment = '';
      this.reload();
    });
  }
  moderate(commentId: string, hide: boolean) {
    if (!hide && !window.confirm('هل تريد حذف هذا التعليق؟')) return;
    const payload = {productId:this.data._id, commentId};
    this.act(hide ? this.products.hideComment(payload) : this.products.deleteComment(payload),[hide?'Hide comment':'Deleted comment'],() => this.reload());
  }
  beginEdit() {
    this.name = this.data.name;
    this.description = this.data.description;
    this.removed.clear(); this.files = []; this.editing = true; this.error = '';
  }
  private finish() { this.store.updateProducts(); this.close(); }
  visibility() { this.act(this.products.hideProd({id:this.data._id}),['hide'],() => this.finish()); }
  removeWork() {
    if (window.confirm('هل تريد حذف العمل وصوره نهائيًا؟')) this.act(this.products.deleteProduct(this.data._id),['deleted'],() => this.finish());
  }
  pick(event: Event) { this.files = Array.from((event.target as HTMLInputElement).files || []); }
  save() {
    if (!this.name.trim() || !this.description.trim() || this.data.images.length - this.removed.size + this.files.length < 1) {
      this.error = 'أدخل الاسم والوصف، واحتفظ بصورة واحدة على الأقل.'; return;
    }
    const form = new FormData();
    this.files.forEach(file => form.append('image',file));
    const indexes = Array.from(this.removed);
    form.append('deleteUrl',indexes.map(i => this.data.images[i]).join(','));
    form.append('deleteId',indexes.map(i => this.data.publicImagesIds?.[i] || '').join(','));
    form.append('productId',this.data._id);
    form.append('name',this.name.trim()); form.append('description',this.description.trim());
    this.act(this.products.update(form),['updated'],() => this.finish());
  }
}
