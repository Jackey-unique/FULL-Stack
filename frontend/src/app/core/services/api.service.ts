import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
/** Wraps Angular HttpClient and applies the configured CW1 API base URL. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  /** API prefix selected by the active Angular build configuration. */
  readonly baseUrl = environment.apiUrl;
  /**
   * Converts populated filter values into immutable Angular query parameters.
   * @param values Filter names and scalar values.
   * @returns Query parameters with blank values omitted.
   */
  params(values: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '')
        params = params.set(key, String(value));
    });
    return params;
  }
  /**
   * Fetches a JSON resource.
   * @param path Resource path relative to the API base.
   * @param params Optional filters, sorting or pagination.
   * @returns Observable of the decoded response.
   */
  get<T>(path: string, params?: HttpParams) {
    return this.http.get<T>(`${this.baseUrl}${path}`, { params });
  }
  /**
   * Fetches an export as binary data.
   * @param path Export resource path.
   * @param params Optional format and filters.
   * @returns Observable of the downloaded Blob.
   */
  getBlob(path: string, params?: HttpParams) {
    return this.http.get(`${this.baseUrl}${path}`, { params, responseType: 'blob' });
  }
  /**
   * Creates a resource or submits an action.
   * @param path Target API resource.
   * @param body JSON payload accepted by the endpoint.
   * @returns Observable of the decoded response.
   */
  post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${this.baseUrl}${path}`, body);
  }
  /**
   * Sends a partial update to a resource.
   * @param path Target API resource.
   * @param body JSON payload accepted by the endpoint.
   * @returns Observable of the decoded response.
   */
  patch<T>(path: string, body: unknown) {
    return this.http.patch<T>(`${this.baseUrl}${path}`, body);
  }
  /**
   * Sends an update to a route that accepts PUT.
   * @param path Target API resource.
   * @param body JSON payload accepted by the endpoint.
   * @returns Observable of the decoded response.
   */
  put<T>(path: string, body: unknown) {
    return this.http.put<T>(`${this.baseUrl}${path}`, body);
  }
  /**
   * Deletes the specified resource.
   * @param path Target API resource.
   * @returns Observable that completes after the API responds.
   */
  delete<T>(path: string) {
    return this.http.delete<T>(`${this.baseUrl}${path}`);
  }
}
