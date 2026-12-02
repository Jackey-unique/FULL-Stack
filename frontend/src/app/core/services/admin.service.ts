import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, Paginated, User } from '../../models/models';
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);
  users(page = 1) {
    return this.api.get<Paginated<User>>('/users', this.api.params({ page, page_size: 20 }));
  }
  updateUser(id: string, payload: Partial<User>) {
    return this.api.patch<ApiEnvelope<User>>(`/users/${id}`, payload);
  }
  auditLogs(page = 1) {
    return this.api.get<Paginated<Record<string, unknown>>>(
      '/audit-logs',
      this.api.params({ page, page_size: 20 }),
    );
  }
}
