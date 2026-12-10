import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AppComponent } from './app.component';
import { AppModule } from './app.module';
describe('Gallery shell',()=>{
  beforeEach(()=>TestBed.configureTestingModule({imports:[AppModule,HttpClientTestingModule]}));
  it('provides a main landmark that the skip link can focus',()=>{
    const fixture=TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const main=fixture.nativeElement.querySelector('main');
    fixture.nativeElement.querySelector('.skip').click();
    expect(document.activeElement).toBe(main);
  });
});
