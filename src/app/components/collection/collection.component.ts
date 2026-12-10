import { Component, Input } from '@angular/core';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { SharingService } from '../../services/sharing.service';
import { Artwork, imageAtWidth } from '../../services/artwork';
@Component({selector:'app-collection',templateUrl:'./collection.component.html',styleUrls:['./collection.component.scss']})
export class CollectionComponent {
  @Input() preview=false;
  @Input() discussed=false;
  selected?:Artwork;
  listView = false;
  readonly query=new BehaviorSubject('');
  readonly view=combineLatest([this.store.visibleWorks,this.store.status,this.query]).pipe(map(([works,status,term])=>{
    const text=term.trim().toLocaleLowerCase();
    const filtered=works.filter(a=>(a.name+' '+a.description).toLocaleLowerCase().includes(text));
    const seen=new Set<string>();
    if (this.discussed) {
      const ranked = filtered.map(work => ({
        work, count: (work.comments || []).filter(comment => !comment.hide).length
      })).filter(item => item.count > 0).sort((a,b) => b.count - a.count);
      return {pieces: ranked.slice(0,3).map(item => item.work), status, total: ranked.length};
    }
    const pieces=this.preview?filtered.filter(a=>{const image=a.images?.[0];if(!image||seen.has(image))return false;seen.add(image);return true;}).slice(0,3):filtered;
    return {pieces,status,total:works.length};
  }));
  readonly image=imageAtWidth;
  readonly broken=new Set<string>();
  constructor(public store:SharingService){}
  track(_:number,a:Artwork){return a._id;}
  retry(){this.broken.clear();this.store.updateProducts();}
}
