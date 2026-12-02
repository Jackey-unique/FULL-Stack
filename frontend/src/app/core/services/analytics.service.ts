import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, CohortRow, ComparisonRow, MaturityRow, Overview } from '../../models/models';
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly api = inject(ApiService);
  overview() {
    return this.api.get<ApiEnvelope<Overview>>('/statistics/overview');
  }
  cohorts() {
    return this.api.get<ApiEnvelope<CohortRow[]>>('/statistics/cohorts');
  }
  maturity(filters: Record<string, unknown> = {}) {
    return this.api.get<ApiEnvelope<MaturityRow[]>>(
      '/statistics/maturity',
      this.api.params(filters),
    );
  }
  comparison(filters: Record<string, unknown> = {}) {
    return this.api.get<ApiEnvelope<ComparisonRow[]>>(
      '/statistics/comparison',
      this.api.params(filters),
    );
  }
  exportCsv() {
    return this.api.getBlob('/exports/cohorts', this.api.params({ format: 'csv' }));
  }
}
