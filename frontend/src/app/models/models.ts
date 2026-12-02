export type Role = 'admin' | 'researcher';
export type SampleStatus = 'registered' | 'ready' | 'processing' | 'completed' | 'failed';
export type Sex = 'Female' | 'Male' | 'Unknown';
export type Modality = 'dmri' | 'fmri' | 'combined';
export interface User {
  _id: string;
  username: string;
  display_name: string;
  role: Role;
  active: boolean;
  created_at?: string;
}
export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}
export interface ApiEnvelope<T> {
  data: T;
}
export interface Pagination {
  page: number;
  page_size: number;
  pages: number;
  total: number;
}
export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}
export interface Sample {
  _id: string;
  sample_code: string;
  age_at_scan_weeks: number | null;
  birth_age_weeks?: number | null;
  sex?: Sex;
  has_dmri: boolean;
  has_fmri: boolean;
  status: SampleStatus;
  visibility: 'private' | 'shared';
  source: 'dhcp_local' | 'manual' | 'synthetic';
  description?: string;
  owner_id?: string;
  notes?: Note[];
  analyses?: Analysis[];
  files?: FileReference[];
  created_at?: string;
  updated_at?: string;
  version?: number;
}
export interface Note {
  _id: string;
  text: string;
  category: 'research' | 'quality' | 'review';
  author_id?: string;
  created_at?: string;
  updated_at?: string;
}
export interface Analysis {
  _id: string;
  modality: Modality;
  estimated_age_weeks: number;
  age_difference_weeks: number | null;
  method: string;
  model_version: string;
  provenance: string;
  quality_score?: number | null;
  created_at?: string;
  updated_at?: string;
}
export interface FileReference {
  modality?: string;
  relative_path?: string;
  exists?: boolean;
  size_bytes?: number;
}
export interface SampleFilters {
  q?: string;
  age_min?: number | null;
  age_max?: number | null;
  modality?: string;
  status?: string;
  source?: string;
  sex?: string;
  page?: number;
  page_size?: number;
  sort?: string;
  order?: string;
}
export interface CohortRow {
  _id: { source: string; age_group: string };
  sample_count: number;
  mean_scan_age_weeks?: number | null;
}
export interface Overview {
  total: number;
  by_status: Record<string, number>;
  by_source: Record<string, number>;
  by_modality: Record<string, number>;
}
export interface MaturityRow {
  _id: { source: string; modality: string; age_group?: string };
  sample_count: number;
  mean_estimated_age_weeks?: number | null;
  mean_age_difference_weeks?: number | null;
  difference_count?: number;
}
export interface ComparisonRow {
  _id: { source: string };
  paired_sample_count: number;
  mean_dmri_minus_fmri_weeks?: number | null;
}
