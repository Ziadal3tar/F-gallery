import { AppModule } from '../../app.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhotodetailsComponent } from './photodetails.component';

describe('PhotodetailsComponent', () => {
  let component: PhotodetailsComponent;
  let fixture: ComponentFixture<PhotodetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppModule,HttpClientTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhotodetailsComponent);
    component = fixture.componentInstance;
    component.data = {_id:'test',name:'عمل',description:'وصف',images:[]};
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
