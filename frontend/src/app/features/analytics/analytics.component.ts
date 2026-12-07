import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../core/services/analytics.service';
import { CohortRow, ComparisonRow, MaturityRow } from '../../models/models';
/** Displays descriptive cohort and maturity results and exports CSV. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-analytics',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, DecimalPipe],
  template: ` <div class="page-head">
      <div>
        <p class="eyebrow">ANALYTICS</p>
        <h1>Cohort insights</h1>
        <p class="muted">Explore descriptive summaries of visible samples and supplied analyses.</p>
      </div>
      <button class="primary" (click)="download()">↓ Export CSV</button>
    </div>
    <section class="panel filter-panel">
      <div>
        <label>Maturity method<input [(ngModel)]="method" placeholder="Any method" /></label>
      </div>
      <div>
        <label>Maturity model version<input [(ngModel)]="version" placeholder="Any version" /></label>
      </div>
      <button class="primary" (click)="load()">Apply filters</button>
    </section>
    <div class="analytics-grid">
      <section class="panel">
        <div class="section-head">
          <div>
            <h2>Age cohorts</h2>
            <p>Scan sessions by source and age group</p>
          </div>
        </div>
        <div class="data-table">
          <table>
            <thead>
              <tr>
                <th>Source</th>
                <th>Age group</th>
                <th>Sessions</th>
                <th>Mean scan age</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let row of cohorts">
                <td>{{ row._id.source }}</td>
                <td>{{ row._id.age_group }}</td>
                <td>
                  <strong>{{ row.sample_count }}</strong>
                </td>
                <td>
                  {{
                    row.mean_scan_age_weeks ? (row.mean_scan_age_weeks | number: '1.1-1') : '—'
                  }}
                  weeks
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section class="panel">
        <div class="section-head">
          <div>
            <h2>Paired comparison</h2>
            <p>dMRI minus fMRI, latest matching results</p>
          </div>
        </div>
        <div class="comparison" *ngFor="let row of comparison">
          <strong>{{ row._id.source }}</strong
          ><span>{{ row.paired_sample_count }} paired samples</span
          ><b
            >{{
              row.mean_dmri_minus_fmri_weeks === null
                ? '—'
                : (row.mean_dmri_minus_fmri_weeks! > 0 ? '+' : '') + row.mean_dmri_minus_fmri_weeks
            }}
            weeks</b
          >
        </div>
        <p class="empty" *ngIf="!comparison.length">No paired results available.</p>
      </section>
    </div>
    <section class="panel maturity">
      <div class="section-head">
        <div>
          <h2>Latest result maturity</h2>
          <p>One newest result per sample and modality</p>
        </div>
      </div>
      <div class="data-table">
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>Modality</th>
              <th>Age group</th>
              <th>Samples</th>
              <th>Mean estimate</th>
              <th>Mean difference</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let row of maturity">
              <td>{{ row._id.source }}</td>
              <td>
                <span class="modality">{{ row._id.modality }}</span>
              </td>
              <td>{{ row._id.age_group || 'Overall' }}</td>
              <td>{{ row.sample_count }}</td>
              <td>{{ row.mean_estimated_age_weeks ?? '—' }}</td>
              <td>{{ row.mean_age_difference_weeks ?? '—' }}</td>
            </tr>
          </tbody>
        </table>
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
        margin: 0;
        color: #102a43;
      }
      .muted {
        color: #72869a;
        line-height: 1.55;
        margin: 8px 0 0;
      }
      .primary {
        border: 0;
        background: #1677b7;
        color: #fff;
        border-radius: 9px;
        padding: 11px 15px;
        font: inherit;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 22px;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
      }
      .filter-panel {
        display: flex;
        gap: 16px;
        align-items: end;
        margin-bottom: 18px;
      }
      .filter-panel label {
        display: grid;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        color: #526c80;
      }
      .filter-panel input {
        border: 1px solid #d7e0ea;
        border-radius: 8px;
        padding: 10px;
        font: inherit;
      }
      .analytics-grid {
        display: grid;
        grid-template-columns: 1.25fr 0.75fr;
        gap: 18px;
        margin-bottom: 18px;
      }
      .section-head h2 {
        font-size: 18px;
        margin: 0;
        color: #17324d;
      }
      .section-head p {
        font-size: 11px;
        color: #8192a1;
        margin: 5px 0 20px;
      }
      .data-table {
        overflow: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 560px;
      }
      th {
        text-align: left;
        color: #8293a3;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        padding: 11px;
        border-bottom: 1px solid #e5edf2;
      }
      td {
        padding: 14px 11px;
        border-bottom: 1px solid #edf2f6;
        color: #456176;
        font-size: 12px;
      }
      .modality {
        background: #edf6fb;
        color: #277298;
        padding: 5px 7px;
        border-radius: 6px;
        font-size: 10px;
      }
      .comparison {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 6px;
        padding: 16px 0;
        border-bottom: 1px solid #edf2f6;
      }
      .comparison span {
        grid-column: 1;
        color: #8494a2;
        font-size: 11px;
      }
      .comparison b {
        grid-column: 2;
        grid-row: 1/3;
        color: #187653;
        align-self: center;
      }
      .empty {
        text-align: center;
        padding: 28px;
        color: #8293a3;
        font-size: 12px;
      }
      .maturity {
        margin-bottom: 30px;
      }
      @media (max-width: 900px) {
        .analytics-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 600px) {
        .page-head,
        .filter-panel {
          align-items: start;
          flex-direction: column;
        }
        .filter-panel {
          display: grid;
        }
        .filter-panel > div,
        .filter-panel button {
          width: 100%;
        }
      }
    `,
  ],
})
export class AnalyticsComponent {
  private readonly analytics = inject(AnalyticsService);
  cohorts: CohortRow[] = [];
  maturity: MaturityRow[] = [];
  comparison: ComparisonRow[] = [];
  method = '';
  version = '';
  ngOnInit() {
    this.load();
  }
  load() {
    const filters = {
      method: this.method || undefined,
      model_version: this.version || undefined,
      group_by: 'age_group',
    };
    this.analytics.cohorts().subscribe((r) => (this.cohorts = r.data));
    this.analytics.maturity(filters).subscribe((r) => (this.maturity = r.data));
    this.analytics.comparison({}).subscribe((r) => (this.comparison = r.data));
  }
  download() {
    this.analytics.exportCsv().subscribe((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'brainage-cohorts.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
