import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
/** Authenticates a user and opens the protected workspace. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  template: ` <main class="auth-page">
    <section class="auth-card">
      <div class="brand-mark">BC</div>
      <p class="eyebrow">BRAINAGE CONNECT</p>
      <h1>Research intelligence, clearly organised.</h1>
      <p class="muted">
        Securely review neonatal imaging metadata, analysis histories and cohort insights.
      </p>
      <form (ngSubmit)="submit()" #form="ngForm">
        <label
          >Username<input
            name="username"
            [(ngModel)]="username"
            required
            autocomplete="username" /></label
        ><label
          >Password<input
            name="password"
            [(ngModel)]="password"
            required
            type="password"
            autocomplete="current-password"
        /></label>
        <p class="form-error" *ngIf="error">{{ error }}</p>
        <button class="primary wide" [disabled]="form.invalid || loading">
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
      <p class="auth-footer">Need an account? <a routerLink="/register">Request access</a></p>
    </section>
    <aside class="auth-aside">
      <span class="badge">Research workspace</span>
      <h2>From sample records to defensible insight.</h2>
      <p>
        Use one calm workspace for sample discovery, quality notes and precomputed brain-age
        analyses.
      </p>
      <div class="aside-stat">
        <strong>558</strong><span>indexed scan sessions in the CW1 dataset</span>
      </div>
    </aside>
  </main>`,
  styles: [
    `
      .auth-page {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1.05fr 0.95fr;
        background: #f4f7fb;
      }
      .auth-card {
        margin: auto;
        width: min(440px, calc(100% - 48px));
        background: #fff;
        padding: 48px;
        border-radius: 24px;
        box-shadow: 0 24px 70px rgba(16, 37, 63, 0.12);
      }
      .brand-mark {
        display: grid;
        place-items: center;
        width: 44px;
        height: 44px;
        background: #102a43;
        color: #fff;
        border-radius: 13px;
        font-weight: 800;
      }
      .eyebrow {
        letter-spacing: 0.16em;
        font-size: 11px;
        font-weight: 800;
        color: #59728d;
        margin: 25px 0 12px;
      }
      .auth-card h1 {
        font-size: 32px;
        line-height: 1.08;
        margin: 0 0 14px;
        color: #102a43;
      }
      .muted {
        color: #62748a;
        line-height: 1.6;
      }
      .auth-card form {
        display: grid;
        gap: 17px;
        margin-top: 28px;
      }
      label {
        display: grid;
        gap: 7px;
        font-size: 13px;
        font-weight: 700;
        color: #263c52;
      }
      input,
      select,
      textarea {
        font: inherit;
        border: 1px solid #d7e0ea;
        border-radius: 10px;
        padding: 12px 13px;
        color: #17324d;
        background: #fbfdff;
      }
      input:focus,
      select:focus,
      textarea:focus {
        outline: 3px solid #d7ecff;
        border-color: #4f9bd5;
      }
      .primary {
        border: 0;
        background: #1677b7;
        color: #fff;
        border-radius: 10px;
        padding: 13px 18px;
        font-weight: 800;
        cursor: pointer;
      }
      .primary:disabled {
        opacity: 0.55;
        cursor: wait;
      }
      .wide {
        width: 100%;
      }
      .form-error {
        color: #b13d4b;
        font-size: 13px;
        margin: 0;
      }
      .auth-footer {
        font-size: 13px;
        color: #62748a;
        text-align: center;
        margin: 22px 0 0;
      }
      .auth-footer a {
        color: #1677b7;
        font-weight: 800;
      }
      .auth-aside {
        padding: 12%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        background: #102a43;
        color: #fff;
      }
      .badge {
        align-self: flex-start;
        background: #214a69;
        border: 1px solid #3c6c8d;
        border-radius: 999px;
        padding: 8px 12px;
        font-size: 12px;
        font-weight: 700;
      }
      .auth-aside h2 {
        font-size: clamp(34px, 4vw, 62px);
        line-height: 1.02;
        max-width: 620px;
        margin: 24px 0;
      }
      .auth-aside p {
        max-width: 520px;
        color: #bdd0df;
        line-height: 1.7;
      }
      .aside-stat {
        border-top: 1px solid #3b5c76;
        margin-top: 70px;
        padding-top: 20px;
        display: flex;
        gap: 15px;
        align-items: baseline;
      }
      .aside-stat strong {
        font-size: 42px;
      }
      .aside-stat span {
        color: #bdd0df;
      }
      @media (max-width: 800px) {
        .auth-page {
          grid-template-columns: 1fr;
        }
        .auth-aside {
          display: none;
        }
      }
    `,
  ],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  username = '';
  password = '';
  error = '';
  loading = false;
  submit() {
    this.loading = true;
    this.error = '';
    this.auth.login(this.username, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => {
        this.error = e.error?.error?.message || 'Sign in failed. Check your credentials.';
        this.loading = false;
      },
    });
  }
}
