import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SampleService } from '../../core/services/sample.service';
import { Analysis, Note, Sample } from '../../models/models';
/** Displays sample metadata, research notes and supplied analyses. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-sample-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, NgFor, NgIf],
  template: ` <div *ngIf="sample as s">
    <div class="page-head">
      <div>
        <a class="back" routerLink="/samples">← Samples</a>
        <h1>{{ s.sample_code }}</h1>
        <p class="muted">{{ s.description || 'No description has been added.' }}</p>
      </div>
      <div class="actions">
        <button class="outline" (click)="removeSample()">Delete</button
        ><a class="primary" [routerLink]="['/samples', s._id, 'edit']">Edit record</a>
      </div>
    </div>
    <div class="detail-grid">
      <section class="panel">
        <div class="section-title">
          <div>
            <span class="eyebrow">SAMPLE METADATA</span>
            <h2>Record overview</h2>
          </div>
          <span class="status" [class]="s.status">{{ s.status }}</span>
        </div>
        <div class="meta-grid">
          <div>
            <small>Scan age</small
            ><strong
              >{{ s.age_at_scan_weeks ?? '—' }} <em *ngIf="s.age_at_scan_weeks">weeks</em></strong
            >
          </div>
          <div>
            <small>Birth age</small
            ><strong
              >{{ s.birth_age_weeks ?? '—' }} <em *ngIf="s.birth_age_weeks">weeks</em></strong
            >
          </div>
          <div>
            <small>Sex</small><strong>{{ s.sex || 'Unknown' }}</strong>
          </div>
          <div>
            <small>Source</small><strong>{{ s.source }}</strong>
          </div>
        </div>
        <div class="chips">
          <span *ngIf="s.has_dmri">dMRI available</span
          ><span *ngIf="s.has_fmri">fMRI available</span><span>{{ s.visibility }} record</span>
        </div>
      </section>
      <section class="panel">
        <div class="section-title">
          <div>
            <span class="eyebrow">ANALYSIS HISTORY</span>
            <h2>Precomputed results</h2>
          </div>
          <button class="mini-primary" (click)="showAnalysis = !showAnalysis">＋ Add result</button>
        </div>
        <form class="inline-form" *ngIf="showAnalysis" (ngSubmit)="addAnalysis()">
          <select name="modality" [(ngModel)]="newAnalysis.modality">
            <option value="dmri">dMRI</option>
            <option value="fmri">fMRI</option>
            <option value="combined">Combined</option></select
          ><input
            name="estimate"
            type="number"
            step=".1"
            placeholder="Estimated age"
            [(ngModel)]="newAnalysis.estimated_age_weeks"
            required
          /><input
            name="method"
            placeholder="Method"
            [(ngModel)]="newAnalysis.method"
            required
          /><input
            name="version"
            placeholder="Model version"
            [(ngModel)]="newAnalysis.model_version"
            required
          /><input
            name="provenance"
            placeholder="Provenance"
            [(ngModel)]="newAnalysis.provenance"
            required
          /><button class="mini-primary">Save</button>
        </form>
        <div class="analysis" *ngFor="let item of analyses">
          <div>
            <span class="modality">{{ item.modality }}</span
            ><strong>{{ item.estimated_age_weeks }} weeks</strong
            ><small>{{ item.method }} · {{ item.model_version }}</small>
          </div>
          <span class="difference" [class.positive]="(item.age_difference_weeks || 0) >= 0"
            >{{
              item.age_difference_weeks === null
                ? '—'
                : (item.age_difference_weeks! > 0 ? '+' : '') + item.age_difference_weeks
            }}
            weeks</span
          >
          <div class="child-actions">
            <button class="edit-link" (click)="startEditAnalysis(item)">Edit</button
            ><button class="delete-icon" (click)="removeAnalysis(item)">×</button>
          </div>
          <form
            class="inline-form child-edit"
            *ngIf="editingAnalysisId === item._id"
            (ngSubmit)="saveAnalysis()"
          >
            <select name="editModality" [(ngModel)]="editAnalysis.modality">
              <option value="dmri">dMRI</option>
              <option value="fmri">fMRI</option>
              <option value="combined">Combined</option></select
            ><input
              name="editEstimate"
              type="number"
              step=".1"
              [(ngModel)]="editAnalysis.estimated_age_weeks"
              required
            /><input name="editMethod" [(ngModel)]="editAnalysis.method" required /><input
              name="editVersion"
              [(ngModel)]="editAnalysis.model_version"
              required
            /><input name="editProvenance" [(ngModel)]="editAnalysis.provenance" required /><button
              class="mini-primary"
            >
              Save changes</button
            ><button type="button" class="outline" (click)="editingAnalysisId = null">
              Cancel
            </button>
          </form>
        </div>
        <p class="empty" *ngIf="!analyses.length">No analysis results recorded.</p>
      </section>
    </div>
    <section class="panel notes-panel">
      <div class="section-title">
        <div>
          <span class="eyebrow">RESEARCH NOTES</span>
          <h2>Observations and review notes</h2>
        </div>
        <button class="mini-primary" (click)="showNote = !showNote">＋ Add note</button>
      </div>
      <form class="note-form" *ngIf="showNote" (ngSubmit)="addNote()">
        <select name="category" [(ngModel)]="newNote.category">
          <option value="research">Research</option>
          <option value="quality">Quality</option>
          <option value="review">Review</option></select
        ><textarea
          name="text"
          [(ngModel)]="newNote.text"
          required
          rows="2"
          placeholder="Write an observation…"
        ></textarea
        ><button class="mini-primary">Save note</button>
      </form>
      <div class="note" *ngFor="let note of notes">
        <div class="note-avatar">{{ note.category.charAt(0).toUpperCase() }}</div>
        <div *ngIf="editingNoteId !== note._id">
          <strong>{{ note.category }}</strong>
          <p>{{ note.text }}</p>
          <small>{{ note.created_at | date: 'medium' }}</small>
        </div>
        <form
          class="note-form note-edit"
          *ngIf="editingNoteId === note._id"
          (ngSubmit)="saveNote()"
        >
          <select name="editCategory" [(ngModel)]="editNote.category">
            <option value="research">Research</option>
            <option value="quality">Quality</option>
            <option value="review">Review</option></select
          ><textarea name="editText" [(ngModel)]="editNote.text" required rows="2"></textarea
          ><button class="mini-primary">Save changes</button
          ><button type="button" class="outline" (click)="editingNoteId = null">Cancel</button>
        </form>
        <div class="child-actions">
          <button class="edit-link" (click)="startEditNote(note)">Edit</button
          ><button class="delete-icon" (click)="removeNote(note)">×</button>
        </div>
      </div>
      <p class="empty" *ngIf="!notes.length">No notes have been added.</p>
    </section>
  </div>`,
  styles: [
    `
      .page-head {
        display: flex;
        justify-content: space-between;
        align-items: end;
        margin-bottom: 26px;
      }
      .back {
        color: #1677b7;
        text-decoration: none;
        font-size: 13px;
        font-weight: 800;
      }
      .page-head h1 {
        font-size: 34px;
        color: #102a43;
        margin: 15px 0 0;
      }
      .muted {
        color: #72869a;
        margin: 7px 0 0;
      }
      .actions {
        display: flex;
        gap: 9px;
      }
      .primary,
      .outline,
      .mini-primary {
        border-radius: 9px;
        padding: 11px 15px;
        font: inherit;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
        cursor: pointer;
      }
      .primary,
      .mini-primary {
        border: 0;
        background: #1677b7;
        color: #fff;
      }
      .outline {
        border: 1px solid #d7e0ea;
        background: #fff;
        color: #a8444f;
      }
      .detail-grid {
        display: grid;
        grid-template-columns: 0.9fr 1.1fr;
        gap: 18px;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 23px;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
      }
      .section-title {
        display: flex;
        justify-content: space-between;
        align-items: start;
        margin-bottom: 20px;
      }
      .eyebrow {
        font-size: 10px;
        letter-spacing: 0.14em;
        font-weight: 900;
        color: #5f7d96;
      }
      .section-title h2 {
        font-size: 18px;
        margin: 7px 0 0;
        color: #17324d;
      }
      .status {
        padding: 6px 9px;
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
      .meta-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 22px;
      }
      .meta-grid small {
        display: block;
        color: #8293a3;
        font-size: 11px;
      }
      .meta-grid strong {
        display: block;
        color: #17324d;
        font-size: 16px;
        margin-top: 6px;
      }
      .meta-grid em {
        font-style: normal;
        font-size: 10px;
        color: #8293a3;
        font-weight: 500;
      }
      .chips {
        display: flex;
        gap: 7px;
        flex-wrap: wrap;
        margin-top: 25px;
      }
      .chips span,
      .modality {
        font-size: 10px;
        background: #edf6fb;
        color: #277298;
        padding: 6px 8px;
        border-radius: 6px;
      }
      .analysis {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid #edf2f6;
        padding: 14px 0;
      }
      .analysis strong,
      .analysis small {
        display: block;
        margin-top: 6px;
      }
      .analysis small {
        font-size: 10px;
        color: #8494a2;
      }
      .difference {
        font-size: 12px;
        font-weight: 900;
        color: #657a8d;
      }
      .difference.positive {
        color: #187653;
      }
      .inline-form,
      .note-form {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 8px;
        padding: 12px;
        background: #f6f9fb;
        border-radius: 9px;
        margin-bottom: 15px;
      }
      .inline-form input,
      .inline-form select,
      .note-form textarea,
      .note-form select {
        font: inherit;
        border: 1px solid #d7e0ea;
        border-radius: 7px;
        padding: 8px;
        background: #fff;
      }
      .inline-form button,
      .note-form button {
        grid-column: span 2;
      }
      .notes-panel {
        margin-top: 18px;
      }
      .note {
        display: flex;
        gap: 12px;
        padding: 15px 0;
        border-top: 1px solid #edf2f6;
        position: relative;
      }
      .note-avatar {
        width: 30px;
        height: 30px;
        background: #e6f2f7;
        color: #237d9c;
        border-radius: 9px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 900;
      }
      .note strong {
        font-size: 12px;
        text-transform: capitalize;
      }
      .note p {
        font-size: 13px;
        color: #4c6579;
        margin: 7px 0;
      }
      .note small {
        color: #8b9ba8;
        font-size: 10px;
      }
      .child-actions {
        display: flex;
        gap: 6px;
        align-items: center;
        margin-left: auto;
      }
      .edit-link {
        border: 0;
        background: transparent;
        color: #1677b7;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .delete-icon {
        margin-left: auto;
        border: 0;
        background: transparent;
        color: #a8444f;
        font-size: 20px;
        cursor: pointer;
      }
      .empty {
        text-align: center;
        padding: 24px;
        color: #8293a3;
        font-size: 12px;
      }
      @media (max-width: 900px) {
        .detail-grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 600px) {
        .page-head {
          align-items: start;
          gap: 18px;
          flex-direction: column;
        }
        .inline-form {
          grid-template-columns: 1fr;
        }
        .inline-form button {
          grid-column: span 1;
        }
      }
    `,
  ],
})
export class SampleDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(SampleService);
  private readonly router = inject(Router);
  sample: Sample | null = null;
  notes: Note[] = [];
  analyses: Analysis[] = [];
  showNote = false;
  showAnalysis = false;
  editingNoteId: string | null = null;
  editingAnalysisId: string | null = null;
  newNote: Partial<Note> = { category: 'research', text: '' };
  editNote: Partial<Note> = {};
  newAnalysis: Partial<Analysis> = {
    modality: 'dmri',
    estimated_age_weeks: undefined,
    method: '',
    model_version: '',
    provenance: '',
  };
  editAnalysis: Partial<Analysis> = {};
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.service.get(id).subscribe((r) => {
      this.sample = r.data;
      this.notes = r.data.notes || [];
      this.analyses = r.data.analyses || [];
    });
  }
  addNote() {
    this.service.addNote(this.sample!._id, this.newNote).subscribe((r) => {
      this.notes = [...this.notes, r.data];
      this.newNote = { category: 'research', text: '' };
      this.showNote = false;
    });
  }
  startEditNote(note: Note) {
    this.editingNoteId = note._id;
    this.editNote = { text: note.text, category: note.category };
  }
  saveNote() {
    this.service.updateNote(this.sample!._id, this.editingNoteId!, this.editNote).subscribe((r) => {
      this.notes = this.notes.map((x) => (x._id === this.editingNoteId ? r.data : x));
      this.editingNoteId = null;
    });
  }
  removeNote(note: Note) {
    if (confirm('Delete this note?'))
      this.service
        .removeNote(this.sample!._id, note._id)
        .subscribe(() => (this.notes = this.notes.filter((x) => x._id !== note._id)));
  }
  addAnalysis() {
    this.service.addAnalysis(this.sample!._id, this.newAnalysis).subscribe((r) => {
      this.analyses = [...this.analyses, r.data];
      this.newAnalysis = { modality: 'dmri' };
      this.showAnalysis = false;
    });
  }
  startEditAnalysis(item: Analysis) {
    this.editingAnalysisId = item._id;
    this.editAnalysis = {
      modality: item.modality,
      estimated_age_weeks: item.estimated_age_weeks,
      method: item.method,
      model_version: item.model_version,
      provenance: item.provenance,
      quality_score: item.quality_score,
    };
  }
  saveAnalysis() {
    this.service
      .updateAnalysis(this.sample!._id, this.editingAnalysisId!, this.editAnalysis)
      .subscribe((r) => {
        this.analyses = this.analyses.map((x) => (x._id === this.editingAnalysisId ? r.data : x));
        this.editingAnalysisId = null;
      });
  }
  removeAnalysis(item: Analysis) {
    if (confirm('Delete this analysis result?'))
      this.service
        .removeAnalysis(this.sample!._id, item._id)
        .subscribe(() => (this.analyses = this.analyses.filter((x) => x._id !== item._id)));
  }
  removeSample() {
    if (confirm('Delete this sample and its embedded notes and analyses?'))
      this.service.remove(this.sample!._id).subscribe(() => this.router.navigate(['/samples']));
  }
}
