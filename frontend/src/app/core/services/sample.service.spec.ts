import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { SampleService } from './sample.service';

describe('SampleService', () => {
  let service: SampleService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SampleService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SampleService);
    http = TestBed.inject(HttpTestingController);
  });

  it('serialises search, filters and pagination into the API query', () => {
    service
      .list({ q: 'CC', modality: 'both', status: 'ready', page: 2, page_size: 10 })
      .subscribe();
    const request = http.expectOne((request) => request.url.endsWith('/samples'));
    expect(request.request.method).toBe('GET');
    expect(request.request.params.get('q')).toBe('CC');
    expect(request.request.params.get('modality')).toBe('both');
    expect(request.request.params.get('status')).toBe('ready');
    expect(request.request.params.get('page')).toBe('2');
    expect(request.request.params.get('page_size')).toBe('10');
    request.flush({ data: [], pagination: { page: 2, page_size: 10, pages: 2, total: 0 } });
    http.verify();
  });

  it('uses PATCH for a partial sample edit', () => {
    service.update('sample-id', { status: 'completed' }).subscribe();
    const request = http.expectOne((request) => request.url.endsWith('/samples/sample-id'));
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'completed' });
    request.flush({ data: { _id: 'sample-id', status: 'completed' } });
    http.verify();
  });

  it('uses PATCH for note and analysis edits', () => {
    service.updateNote('sample-id', 'note-id', { text: 'Revised' }).subscribe();
    const noteRequest = http.expectOne((request) =>
      request.url.endsWith('/samples/sample-id/notes/note-id'),
    );
    expect(noteRequest.request.method).toBe('PATCH');
    noteRequest.flush({ data: { _id: 'note-id', text: 'Revised', category: 'research' } });

    service.updateAnalysis('sample-id', 'analysis-id', { estimated_age_weeks: 42 }).subscribe();
    const analysisRequest = http.expectOne((request) =>
      request.url.endsWith('/samples/sample-id/analyses/analysis-id'),
    );
    expect(analysisRequest.request.method).toBe('PATCH');
    analysisRequest.flush({ data: { _id: 'analysis-id', estimated_age_weeks: 42 } });
    http.verify();
  });

  it('uses DELETE to remove a sample by ID', () => {
    service.remove('sample-id').subscribe();
    const request = http.expectOne((request) => request.url.endsWith('/samples/sample-id'));
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
    http.verify();
  });
});
