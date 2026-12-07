import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SampleService } from '../../core/services/sample.service';
import { Sample, SampleFilters } from '../../models/models';
/** Manages sample search, filters, pagination and fetch states. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sample-list',
  standalone: true,
  imports: [FormsModule, RouterLink, NgFor, NgIf],
  template: ` <div class="page-head">
      <div>
        <p class="eyebrow">SAMPLE REGISTRY</p>
        <h1>Sample records</h1>
        <p class="muted">Search and review the records available to your account.</p>
      </div>
      <a class="primary" routerLink="/samples/new">＋ New sample</a>
    </div>
    <section class="panel filters">
      <div class="search">
        <span>⌕</span
        ><input
          [(ngModel)]="filters.q"
          (keyup.enter)="applyFilters()"
          placeholder="Search by sample code…"
        />
      </div>
      <select aria-label="Modality" [(ngModel)]="filters.modality" (change)="applyFilters()">
        <option value="">All modalities</option>
        <option value="dmri">dMRI</option>
        <option value="fmri">fMRI</option>
        <option value="both">Both</option></select
      ><select aria-label="Status" [(ngModel)]="filters.status" (change)="applyFilters()">
        <option value="">All statuses</option>
        <option value="registered">Registered</option>
        <option value="ready">Ready</option>
        <option value="processing">Processing</option>
        <option value="completed">Completed</option>
        <option value="failed">Failed</option></select
      ><button class="text-button" (click)="clear()">Clear</button>
    </section>
    <section class="panel table-panel">
      <div class="table-head">
        <div>
          <h2>All samples</h2>
          <span class="count">{{ total }} records</span>
        </div>
        <button class="outline" (click)="load()">↻ Refresh</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sample</th>
              <th>Scan age</th>
              <th>Modality</th>
              <th>Status</th>
              <th>Source</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let sample of samples">
              <td>
                <a class="sample-link" [routerLink]="['/samples', sample._id]">{{
                  sample.sample_code
                }}</a
                ><small>{{ sample.sex || 'Sex unknown' }}</small>
              </td>
              <td>
                {{ sample.age_at_scan_weeks ?? '—' }}
                <small *ngIf="sample.age_at_scan_weeks">weeks</small>
              </td>
              <td>
                <span class="modality" *ngIf="sample.has_dmri">dMRI</span
                ><span class="modality" *ngIf="sample.has_fmri">fMRI</span>
              </td>
              <td>
                <span class="status" [class]="sample.status">{{ sample.status }}</span>
              </td>
              <td>{{ sample.source }}</td>
              <td><a class="view-link" [routerLink]="['/samples', sample._id]">Open →</a></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="empty" role="alert" *ngIf="error">{{ error }}</p>
      <div class="empty" *ngIf="!loading && !error && !samples.length">No samples match these filters.</div>
      <div class="loading" *ngIf="loading">Loading samples…</div>
      <div class="pager">
        <button class="outline" [disabled]="page <= 1" (click)="page--;load()">← Previous</button
        ><span>Page {{ page }} of {{ pages || 1 }}</span
        ><button class="outline" [disabled]="page >= pages" (click)="page++;load()">Next →</button>
      </div>
    </section>`,
  styles: [
    `
      .page-head {
        display: flex;
        align-items: end;
        justify-content: space-between;
        margin-bottom: 28px;
      }
      .eyebrow {
        font-size: 11px;
        letter-spacing: 0.16em;
        font-weight: 900;
        color: #5f7d96;
        margin: 0 0 8px;
      }
      .page-head h1 {
        font-size: 34px;
        letter-spacing: -0.04em;
        margin: 0;
        color: #102a43;
      }
      .muted {
        color: #72869a;
        line-height: 1.55;
        margin: 8px 0 0;
      }
      .primary {
        background: #1677b7;
        color: #fff;
        text-decoration: none;
        border-radius: 10px;
        padding: 12px 17px;
        font-size: 13px;
        font-weight: 800;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 20px;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
      }
      .filters {
        display: flex;
        gap: 12px;
        align-items: center;
        margin-bottom: 18px;
      }
      .search {
        display: flex;
        align-items: center;
        gap: 9px;
        border: 1px solid #d7e0ea;
        border-radius: 9px;
        padding: 0 12px;
        flex: 1;
      }
      .search input {
        border: 0;
        outline: 0;
        width: 100%;
        padding: 12px 0;
      }
      .filters select {
        min-width: 145px;
      }
      .filters select,
      .outline,
      .text-button {
        font: inherit;
        border: 1px solid #d7e0ea;
        border-radius: 9px;
        padding: 11px 12px;
        background: #fff;
        color: #456176;
        cursor: pointer;
      }
      .text-button {
        border: 0;
        color: #1677b7;
        font-size: 12px;
        font-weight: 800;
      }
      .table-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;
      }
      .table-head h2 {
        margin: 0;
        font-size: 18px;
      }
      .count {
        display: block;
        color: #8091a0;
        font-size: 11px;
        margin-top: 4px;
      }
      .table-wrap {
        overflow: auto;
      }
      table {
        border-collapse: collapse;
        width: 100%;
        min-width: 720px;
      }
      th {
        text-align: left;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #8293a3;
        padding: 12px;
        border-bottom: 1px solid #e8eef3;
      }
      td {
        padding: 15px 12px;
        border-bottom: 1px solid #edf2f6;
        font-size: 13px;
        color: #365269;
      }
      td small {
        display: block;
        color: #91a0ad;
        font-size: 10px;
        margin-top: 4px;
      }
      .sample-link {
        color: #1677b7;
        font-weight: 900;
        text-decoration: none;
      }
      .modality {
        display: inline-block;
        background: #edf6fb;
        color: #277298;
        padding: 5px 7px;
        border-radius: 6px;
        font-size: 10px;
        margin-right: 4px;
      }
      .status {
        display: inline-block;
        padding: 5px 8px;
        border-radius: 99px;
        font-size: 10px;
        font-weight: 800;
        text-transform: capitalize;
      }
      .status.ready,
      .status.completed {
        background: #e5f6ed;
        color: #187653;
      }
      .status.processing {
        background: #fff2d8;
        color: #956713;
      }
      .status.failed {
        background: #fbe7e9;
        color: #a8444f;
      }
      .status.registered {
        background: #eaf0f5;
        color: #5e7487;
      }
      .view-link {
        color: #1677b7;
        text-decoration: none;
        font-weight: 800;
        font-size: 12px;
      }
      .empty,
      .loading {
        text-align: center;
        padding: 45px;
        color: #7b8c9b;
        font-size: 13px;
      }
      .pager {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 18px;
        padding-top: 18px;
        color: #72869a;
        font-size: 12px;
      }
      .outline:disabled {
        opacity: 0.45;
        cursor: default;
      }
      @media (max-width: 760px) {
        .filters {
          flex-wrap: wrap;
        }
        .search {
          flex-basis: 100%;
        }
        .page-head {
          align-items: start;
          gap: 18px;
          flex-direction: column;
        }
      }
    `,
  ],
})
export class SampleListComponent {
  private readonly service = inject(SampleService);
  samples: Sample[] = [];
  filters: SampleFilters = { page: 1, page_size: 10, sort: 'sample_code', order: 'asc' };
  page = 1;
  pages = 0;
  total = 0;
  loading = false;
  error = '';
  ngOnInit() {
    this.load();
  }
  load() {
    this.loading = true;
    this.error = '';
    this.filters.page = this.page;
    this.service.list(this.filters).subscribe({
      next: (r) => {
        this.samples = r.data;
        this.pages = r.pagination.pages;
        this.total = r.pagination.total;
        this.loading = false;
      },
      error: () => {
        this.samples = [];
        this.pages = 0;
        this.total = 0;
        this.loading = false;
        this.error = 'Could not load samples. Try refreshing the list.';
      },
    });
  }
  applyFilters() {
    this.page = 1;
    this.load();
  }
  clear() {
    this.filters = { page: 1, page_size: 10, sort: 'sample_code', order: 'asc' };
    this.applyFilters();
  }
}
