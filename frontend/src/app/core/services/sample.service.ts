import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, Note, Analysis, Paginated, Sample, SampleFilters } from '../../models/models';
/** Fetches and maintains sample records, research notes and supplied analyses. */
@Injectable({ providedIn: 'root' })
export class SampleService {
  private readonly api = inject(ApiService);
  /**
   * Retrieves a filtered page of visible samples.
   * @param filters Query filters to apply.
   * @returns Observable of the API response.
   */
  list(filters: SampleFilters) {
    return this.api.get<Paginated<Sample>>(
      '/samples',
      this.api.params(filters as Record<string, unknown>),
    );
  }
  /**
   * Retrieves one visible sample by ID.
   * @param id Identifier of the target resource.
   * @returns Observable of the API response.
   */
  get(id: string) {
    return this.api.get<ApiEnvelope<Sample>>(`/samples/${id}`);
  }
  /**
   * Creates a sample from permitted fields.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  create(payload: Partial<Sample>) {
    return this.api.post<ApiEnvelope<Sample>>('/samples', payload);
  }
  /**
   * Applies a partial sample update.
   * @param id Identifier of the target resource.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  update(id: string, payload: Partial<Sample>) {
    return this.api.patch<ApiEnvelope<Sample>>(`/samples/${id}`, payload);
  }
  /**
   * Deletes a sample and its embedded records.
   * @param id Identifier of the target resource.
   * @returns Observable that completes after the operation.
   */
  remove(id: string) {
    return this.api.delete<void>(`/samples/${id}`);
  }
  /**
   * Retrieves notes for a sample.
   * @param id Identifier of the target resource.
   * @returns Observable of the API response.
   */
  notes(id: string) {
    return this.api.get<Paginated<Note>>(
      `/samples/${id}/notes`,
      this.api.params({ page: 1, page_size: 100 }),
    );
  }
  /**
   * Creates a note under a sample.
   * @param id Identifier of the target resource.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  addNote(id: string, payload: Partial<Note>) {
    return this.api.post<ApiEnvelope<Note>>(`/samples/${id}/notes`, payload);
  }
  /**
   * Applies a partial update to a note.
   * @param sampleId Identifier of the parent sample.
   * @param noteId Identifier of the note.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  updateNote(sampleId: string, noteId: string, payload: Partial<Note>) {
    return this.api.patch<ApiEnvelope<Note>>(`/samples/${sampleId}/notes/${noteId}`, payload);
  }
  /**
   * Deletes a note under a sample.
   * @param sampleId Identifier of the parent sample.
   * @param noteId Identifier of the note.
   * @returns Observable that completes after the operation.
   */
  removeNote(sampleId: string, noteId: string) {
    return this.api.delete<void>(`/samples/${sampleId}/notes/${noteId}`);
  }
  /**
   * Retrieves analysis history for a sample.
   * @param id Identifier of the target resource.
   * @returns Observable of the API response.
   */
  analyses(id: string) {
    return this.api.get<Paginated<Analysis>>(
      `/samples/${id}/analyses`,
      this.api.params({ page: 1, page_size: 100 }),
    );
  }
  /**
   * Adds a supplied analysis result.
   * @param id Identifier of the target resource.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  addAnalysis(id: string, payload: Partial<Analysis>) {
    return this.api.post<ApiEnvelope<Analysis>>(`/samples/${id}/analyses`, payload);
  }
  /**
   * Applies a partial update to a supplied analysis.
   * @param sampleId Identifier of the parent sample.
   * @param analysisId Identifier of the analysis.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  updateAnalysis(sampleId: string, analysisId: string, payload: Partial<Analysis>) {
    return this.api.patch<ApiEnvelope<Analysis>>(
      `/samples/${sampleId}/analyses/${analysisId}`,
      payload,
    );
  }
  /**
   * Deletes an analysis under a sample.
   * @param sampleId Identifier of the parent sample.
   * @param analysisId Identifier of the analysis.
   * @returns Observable that completes after the operation.
   */
  removeAnalysis(sampleId: string, analysisId: string) {
    return this.api.delete<void>(`/samples/${sampleId}/analyses/${analysisId}`);
  }
}
