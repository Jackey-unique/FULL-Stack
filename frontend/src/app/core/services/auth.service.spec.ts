import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  it('stores the access token and user after login', () => {
    service.login('researcher', 'TestingPass!2026').subscribe();
    const request = http.expectOne('http://127.0.0.1:5001/api/v1/auth/login');
    expect(request.request.method).toBe('POST');
    request.flush({
      access_token: 'token',
      token_type: 'Bearer',
      expires_in: 3600,
      user: {
        _id: '1',
        username: 'researcher',
        display_name: 'Researcher',
        role: 'researcher',
        active: true,
      },
    });
    expect(service.token()).toBe('token');
    expect(service.user()?.username).toBe('researcher');
    http.verify();
  });
});
