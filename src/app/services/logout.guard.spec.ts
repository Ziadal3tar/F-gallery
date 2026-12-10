import { TestBed } from '@angular/core/testing';

import { SharingService } from './sharing.service';
import { LogoutGuard } from './logout.guard';

describe('LogoutGuard', () => {
  let guard: LogoutGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({providers:[{provide:SharingService,useValue:{signedIn:false}}]});
    guard = TestBed.inject(LogoutGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
