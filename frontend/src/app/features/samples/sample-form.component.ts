import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SampleService } from '../../core/services/sample.service';
import { Sample } from '../../models/models';
/** Creates or edits the permitted fields of a sample. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sample-form',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  template: ` <div class="page-head">
      <div>
        <p class="eyebrow">SAMPLE REGISTRY</p>
        <h1>{{ editingId ? 'Edit sample' : 'Create a sample' }}</h1>
        <p class="muted">Add a manual research metadata record.</p>
      </div>
      <a class="back" routerLink="/samples">← Back to samples</a>
    </div>
    <section class="form-panel">
      <form (ngSubmit)="submit()" #form="ngForm">
        <div class="form-grid">
          <label
            >Sample code<input
              name="code"
              [(ngModel)]="model.sample_code"
              [disabled]="model.source === 'dhcp_local'"
              required
              placeholder="e.g. RESEARCH-001" /></label
          ><label
            >Sex<select name="sex" [(ngModel)]="model.sex">
              <option value="Unknown">Unknown</option>
              <option>Female</option>
              <option>Male</option>
            </select></label
          ><label
            >Scan age (weeks)<input
              name="age"
              type="number"
              min="20"
              max="80"
              [(ngModel)]="model.age_at_scan_weeks"
              required /></label
          ><label
            >Birth age (weeks)<input
              name="birth"
              type="number"
              min="20"
              max="45"
              [(ngModel)]="model.birth_age_weeks" /></label
          ><label
            >Status<select name="status" [(ngModel)]="model.status">
              <option>registered</option>
              <option>ready</option>
              <option>processing</option>
              <option>completed</option>
              <option>failed</option>
            </select></label
          ><label
            >Visibility<select name="visibility" [(ngModel)]="model.visibility">
              <option value="private">Private</option>
              <option value="shared">Shared</option>
            </select></label
          >
        </div>
        <fieldset>
          <legend>Available imaging</legend>
          <label class="check"
            ><input
              type="checkbox"
              name="dmri"
              [(ngModel)]="model.has_dmri"
              [disabled]="model.source === 'dhcp_local'"
            />
            dMRI</label
          ><label class="check"
            ><input
              type="checkbox"
              name="fmri"
              [(ngModel)]="model.has_fmri"
              [disabled]="model.source === 'dhcp_local'"
            />
            fMRI</label
          >
        </fieldset>
        <label
          >Description<textarea
            name="description"
            rows="4"
            maxlength="2000"
            [(ngModel)]="model.description"
            placeholder="Context, collection notes or provenance"
          ></textarea>
        </label>
        <p class="form-error" *ngIf="error">{{ error }}</p>
        <div class="actions">
          <a class="outline" routerLink="/samples">Cancel</a
          ><button class="primary" [disabled]="form.invalid || loading">
            {{ loading ? 'Saving…' : editingId ? 'Save changes' : 'Save sample' }}
          </button>
        </div>
      </form>
    </section>`,
  styles: [
    `
      .page-head {
        display: flex;
        justify-content: space-between;
        align-items: end;
        margin-bottom: 26px;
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
        margin: 8px 0 0;
      }
      .back {
        color: #1677b7;
        text-decoration: none;
        font-size: 13px;
        font-weight: 800;
      }
      .form-panel {
        max-width: 850px;
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 28px;
      }
      .form-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 18px;
      }
      label {
        display: grid;
        gap: 7px;
        color: #263c52;
        font-size: 13px;
        font-weight: 800;
      }
      input,
      select,
      textarea {
        font: inherit;
        border: 1px solid #d7e0ea;
        border-radius: 9px;
        padding: 11px 12px;
        background: #fbfdff;
        color: #17324d;
      }
      fieldset {
        border: 1px solid #e2eaf1;
        border-radius: 10px;
        margin: 22px 0;
        padding: 16px;
        display: flex;
        gap: 25px;
      }
      legend {
        font-size: 11px;
        color: #72869a;
      }
      .check {
        display: flex;
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
      }
      .check input {
        width: 16px;
        height: 16px;
      }
      .form-panel > form > label {
        margin-top: 18px;
      }
      .form-error {
        color: #b13d4b;
        font-size: 13px;
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        margin-top: 24px;
      }
      .primary,
      .outline {
        border-radius: 9px;
        padding: 11px 16px;
        font: inherit;
        font-size: 13px;
        font-weight: 800;
        cursor: pointer;
        text-decoration: none;
      }
      .primary {
        border: 0;
        background: #1677b7;
        color: #fff;
      }
      .outline {
        border: 1px solid #d7e0ea;
        background: #fff;
        color: #456176;
      }
      .primary:disabled {
        opacity: 0.55;
      }
      @media (max-width: 650px) {
        .form-grid {
          grid-template-columns: 1fr;
        }
        .page-head {
          align-items: start;
          flex-direction: column;
          gap: 18px;
        }
      }
    `,
  ],
})
export class SampleFormComponent {
  private readonly service = inject(SampleService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  editingId: string | null = null;
  model: Partial<Sample> = {
    sex: 'Unknown',
    status: 'registered',
    visibility: 'private',
    has_dmri: false,
    has_fmri: false,
  };
  error = '';
  loading = false;
  ngOnInit() {
    this.editingId = this.route.snapshot.paramMap.get('id');
    if (this.editingId) {
      this.loading = true;
      this.service.get(this.editingId).subscribe({
        next: (r) => {
          this.model = { ...r.data };
          this.loading = false;
        },
        error: (e) => {
          this.error = e.error?.error?.message || 'Unable to load sample.';
          this.loading = false;
        },
      });
    }
  }
  private payload(): Partial<Sample> {
    const value: Partial<Sample> = {
      age_at_scan_weeks: this.model.age_at_scan_weeks,
      birth_age_weeks: this.model.birth_age_weeks ?? null,
      sex: this.model.sex,
      status: this.model.status,
      visibility: this.model.visibility,
      description: this.model.description ?? '',
    };
    if (!this.editingId || this.model.source !== 'dhcp_local') {
      value.sample_code = this.model.sample_code;
      value.has_dmri = Boolean(this.model.has_dmri);
      value.has_fmri = Boolean(this.model.has_fmri);
    }
    return value;
  }
  submit() {
    this.loading = true;
    const request = this.editingId
      ? this.service.update(this.editingId, this.payload())
      : this.service.create(this.payload());
    request.subscribe({
      next: (r) => this.router.navigate(['/samples', r.data._id]),
      error: (e) => {
        this.error = e.error?.error?.message || 'Unable to save sample.';
        this.loading = false;
      },
    });
  }
}
