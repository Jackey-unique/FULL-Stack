import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, Note, Analysis, Paginated, Sample, SampleFilters } from '../../models/models';
@Injectable({ providedIn: 'root' })
export class SampleService {
  private readonly api = inject(ApiService);
  list(filters: SampleFilters) {
    return this.api.get<Paginated<Sample>>(
      '/samples',
      this.api.params(filters as Record<string, unknown>),
    );
  }
  get(id: string) {
    return this.api.get<ApiEnvelope<Sample>>(`/samples/${id}`);
  }
  create(payload: Partial<Sample>) {
    return this.api.post<ApiEnvelope<Sample>>('/samples', payload);
  }
  update(id: string, payload: Partial<Sample>) {
    return this.api.patch<ApiEnvelope<Sample>>(`/samples/${id}`, payload);
  }
  remove(id: string) {
    return this.api.delete<void>(`/samples/${id}`);
  }
  notes(id: string) {
    return this.api.get<Paginated<Note>>(
      `/samples/${id}/notes`,
      this.api.params({ page: 1, page_size: 100 }),
    );
  }
  addNote(id: string, payload: Partial<Note>) {
    return this.api.post<ApiEnvelope<Note>>(`/samples/${id}/notes`, payload);
  }
  updateNote(sampleId: string, noteId: string, payload: Partial<Note>) {
    return this.api.patch<ApiEnvelope<Note>>(`/samples/${sampleId}/notes/${noteId}`, payload);
  }
  removeNote(sampleId: string, noteId: string) {
    return this.api.delete<void>(`/samples/${sampleId}/notes/${noteId}`);
  }
  analyses(id: string) {
    return this.api.get<Paginated<Analysis>>(
      `/samples/${id}/analyses`,
      this.api.params({ page: 1, page_size: 100 }),
    );
  }
  addAnalysis(id: string, payload: Partial<Analysis>) {
    return this.api.post<ApiEnvelope<Analysis>>(`/samples/${id}/analyses`, payload);
  }
  updateAnalysis(sampleId: string, analysisId: string, payload: Partial<Analysis>) {
    return this.api.patch<ApiEnvelope<Analysis>>(
      `/samples/${sampleId}/analyses/${analysisId}`,
      payload,
    );
  }
  removeAnalysis(sampleId: string, analysisId: string) {
    return this.api.delete<void>(`/samples/${sampleId}/analyses/${analysisId}`);
  }
}
