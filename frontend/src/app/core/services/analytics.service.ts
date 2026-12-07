import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { ApiEnvelope, CohortRow, ComparisonRow, MaturityRow, Overview } from '../../models/models';
/** Provides the dashboard, descriptive statistics and cohort exports. */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly api = inject(ApiService);
  /**
   * Retrieves total, status, source and modality counts.
   * @returns Observable of the API response.
   */
  overview() {
    return this.api.get<ApiEnvelope<Overview>>('/statistics/overview');
  }
  /**
   * Retrieves visible-sample summaries by age cohort.
   * @returns Observable of the API response.
   */
  cohorts() {
    return this.api.get<ApiEnvelope<CohortRow[]>>('/statistics/cohorts');
  }
  /**
   * Retrieves descriptive maturity summaries with optional model filters.
   * @param filters Query filters to apply.
   * @param unknown undefined
   * @returns Observable of the API response.
   */
  maturity(filters: Record<string, unknown> = {}) {
    return this.api.get<ApiEnvelope<MaturityRow[]>>(
      '/statistics/maturity',
      this.api.params(filters),
    );
  }
  /**
   * Retrieves paired dMRI and fMRI summaries.
   * @param filters Query filters to apply.
   * @param unknown undefined
   * @returns Observable of the API response.
   */
  comparison(filters: Record<string, unknown> = {}) {
    return this.api.get<ApiEnvelope<ComparisonRow[]>>(
      '/statistics/comparison',
      this.api.params(filters),
    );
  }
  /**
   * Downloads the cohort table as CSV.
   * @returns Observable of the CSV Blob.
   */
  exportCsv() {
    return this.api.getBlob('/exports/cohorts', this.api.params({ format: 'csv' }));
  }
}
