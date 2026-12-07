import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../core/services/analytics.service';
import { AuthService } from '../../core/services/auth.service';
import { Overview, CohortRow } from '../../models/models';
/** Displays aggregate sample and imaging modality counts. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  template: ` <div class="page-head">
      <div>
        <p class="eyebrow">OVERVIEW</p>
        <h1>Good morning, {{ name }}.</h1>
        <p class="muted">A concise view of your research workspace.</p>
      </div>
      <a class="primary" routerLink="/samples/new">＋ New sample</a>
    </div>
    <div class="metric-grid">
      <article class="metric">
        <span class="metric-icon blue">◈</span>
        <div>
          <small>Total samples</small><strong>{{ overview?.total ?? '—' }}</strong
          ><span class="metric-note">Visible to your account</span>
        </div>
      </article>
      <article class="metric">
        <span class="metric-icon green">✓</span>
        <div>
          <small>Ready for review</small><strong>{{ status('ready') }}</strong
          ><span class="metric-note">Across all sources</span>
        </div>
      </article>
      <article class="metric">
        <span class="metric-icon amber">◌</span>
        <div>
          <small>Completed analyses</small><strong>{{ status('completed') }}</strong
          ><span class="metric-note">Processing status</span>
        </div>
      </article>
      <article class="metric">
        <span class="metric-icon purple">⌁</span>
        <div>
          <small>Modalities</small><strong>{{ modality('dmri') + modality('fmri') }}</strong
          ><span class="metric-note">dMRI + fMRI records</span>
        </div>
      </article>
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-head">
          <div>
            <h2>Age cohorts</h2>
            <p>Sessions grouped by postmenstrual age</p>
          </div>
          <a routerLink="/analytics">View analytics →</a>
        </div>
        <div class="cohort-list">
          <div class="cohort" *ngFor="let row of cohorts">
            <div>
              <strong>{{ row._id.age_group }}</strong
              ><small>{{ row._id.source }}</small>
            </div>
            <div class="bar"><span [style.width.%]="bar(row.sample_count)"></span></div>
            <strong class="cohort-count">{{ row.sample_count }}</strong>
          </div>
          <p class="muted" *ngIf="!cohorts.length">No cohort data available.</p>
        </div>
      </section>
      <section class="panel accent-panel">
        <span class="panel-kicker">RESEARCH WORKSPACE</span>
        <h2>Keep every observation connected.</h2>
        <p>
          Open a sample to review provenance, add a note, or compare precomputed analyses across
          imaging modalities.
        </p>
        <a class="light-button" routerLink="/samples">Browse samples</a>
      </section>
    </div>`,
  styles: [
    `
      .page-head {
        display: flex;
        align-items: end;
        justify-content: space-between;
        margin-bottom: 30px;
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
      .metric-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
      }
      .metric {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 20px;
        display: flex;
        gap: 14px;
        align-items: flex-start;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
      }
      .metric-icon {
        width: 37px;
        height: 37px;
        border-radius: 10px;
        display: grid;
        place-items: center;
        font-weight: 900;
      }
      .blue {
        background: #e4f2fb;
        color: #1977a7;
      }
      .green {
        background: #e3f6ed;
        color: #197a56;
      }
      .amber {
        background: #fff2d7;
        color: #a67310;
      }
      .purple {
        background: #eee8fb;
        color: #7350ac;
      }
      .metric small,
      .metric-note {
        display: block;
        color: #72869a;
        font-size: 11px;
      }
      .metric strong {
        display: block;
        font-size: 28px;
        color: #17324d;
        margin: 6px 0;
      }
      .metric-note {
        font-size: 10px;
      }
      .dashboard-grid {
        display: grid;
        grid-template-columns: 1.4fr 0.8fr;
        gap: 18px;
        margin-top: 20px;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 25px;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
      }
      .panel-head {
        display: flex;
        justify-content: space-between;
        align-items: start;
      }
      .panel h2 {
        font-size: 18px;
        margin: 0;
        color: #17324d;
      }
      .panel-head p {
        font-size: 12px;
        color: #8192a1;
        margin: 5px 0 0;
      }
      .panel-head a {
        font-size: 12px;
        color: #1677b7;
        text-decoration: none;
        font-weight: 800;
      }
      .cohort-list {
        margin-top: 24px;
      }
      .cohort {
        display: grid;
        grid-template-columns: 140px 1fr 45px;
        gap: 16px;
        align-items: center;
        margin: 18px 0;
      }
      .cohort strong {
        display: block;
        font-size: 12px;
      }
      .cohort small {
        display: block;
        color: #8a9aaa;
        font-size: 10px;
        margin-top: 4px;
      }
      .bar {
        height: 8px;
        background: #edf2f6;
        border-radius: 99px;
        overflow: hidden;
      }
      .bar span {
        display: block;
        height: 100%;
        background: #4b9bca;
        border-radius: 99px;
      }
      .cohort-count {
        text-align: right;
      }
      .accent-panel {
        background: #12638d;
        color: #fff;
        min-height: 210px;
      }
      .accent-panel h2 {
        font-size: 25px;
        line-height: 1.1;
        color: #fff;
        margin: 12px 0;
      }
      .accent-panel p {
        color: #cae4ee;
        font-size: 13px;
        line-height: 1.6;
      }
      .panel-kicker {
        font-size: 10px;
        letter-spacing: 0.14em;
        color: #9bd1e5;
        font-weight: 900;
      }
      .light-button {
        display: inline-block;
        margin-top: 22px;
        padding: 10px 13px;
        background: #fff;
        color: #12638d;
        border-radius: 9px;
        text-decoration: none;
        font-size: 12px;
        font-weight: 900;
      }
      @media (max-width: 1000px) {
        .metric-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .dashboard-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 600px) {
        .page-head {
          align-items: start;
          gap: 18px;
          flex-direction: column;
        }
        .metric-grid {
          grid-template-columns: 1fr;
        }
        .cohort {
          grid-template-columns: 120px 1fr 35px;
        }
      }
    `,
  ],
})
export class DashboardComponent {
  private readonly analytics = inject(AnalyticsService);
  private readonly auth = inject(AuthService);
  overview: Overview | null = null;
  cohorts: CohortRow[] = [];
  get name() {
    return this.auth.user()?.display_name?.split(' ')[0] || 'researcher';
  }
  ngOnInit() {
    this.analytics.overview().subscribe({ next: (r) => (this.overview = r.data) });
    this.analytics.cohorts().subscribe({ next: (r) => (this.cohorts = r.data) });
  }
  status(key: string) {
    return this.overview?.by_status?.[key] ?? 0;
  }
  modality(key: string) {
    return this.overview?.by_modality?.[key] ?? 0;
  }
  bar(v: number) {
    return Math.min(
      100,
      Math.max(8, (v / Math.max(...this.cohorts.map((x) => x.sample_count), 1)) * 100),
    );
  }
}
