import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AdminService } from './admin.service';

describe('AdminService', () => {
  it('uses PUT to change account activation', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(AdminService).updateUser('researcher-id', { active: false }).subscribe();

    const request = http.expectOne((request) => request.url.endsWith('/users/researcher-id'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ active: false });
    request.flush({ data: { _id: 'researcher-id', active: false } });
    http.verify();
  });
});
