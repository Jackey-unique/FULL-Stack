import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, Paginated, User } from '../../models/models';
/** Accesses administrator operations for accounts and audit history. */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);
  /**
   * Fetches a page of user accounts for the administration view.
   * @param page One-based page number.
   * @returns Observable of the API response.
   */
  users(page = 1) {
    return this.api.get<Paginated<User>>('/users', this.api.params({ page, page_size: 20 }));
  }
  /**
   * Updates an account through the existing CW1 PUT endpoint.
   * @param id Identifier of the target resource.
   * @param payload Fields to send to the API.
   * @returns Observable of the API response.
   */
  updateUser(id: string, payload: Partial<User>) {
    return this.api.put<ApiEnvelope<User>>(`/users/${id}`, payload);
  }
  /**
   * Fetches one page of administrator audit records.
   * @param page One-based page number.
   * @returns Observable of the API response.
   */
  auditLogs(page = 1) {
    return this.api.get<Paginated<Record<string, unknown>>>(
      '/audit-logs',
      this.api.params({ page, page_size: 20 }),
    );
  }
}
