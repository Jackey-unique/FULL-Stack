import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
/** Submits an account request for administrator approval. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  template: ` <main class="auth-page">
    <section class="auth-card">
      <div class="brand-mark">BC</div>
      <p class="eyebrow">REQUEST ACCESS</p>
      <h1>Create a researcher account.</h1>
      <p class="muted">New accounts remain inactive until an administrator approves them.</p>
      <form (ngSubmit)="submit()" #form="ngForm">
        <label
          >Username<input name="username" [(ngModel)]="username" required minlength="3" /></label
        ><label>Display name<input name="display" [(ngModel)]="displayName" required /></label
        ><label
          >Password<input
            name="password"
            [(ngModel)]="password"
            required
            minlength="10"
            type="password" /></label
        ><label
          >Confirm password<input name="confirm" [(ngModel)]="confirm" required type="password"
        /></label>
        <p class="form-error" *ngIf="error">{{ error }}</p>
        <p class="success" *ngIf="success">{{ success }}</p>
        <button class="primary wide" [disabled]="form.invalid || loading || password !== confirm">
          {{ loading ? 'Creating…' : 'Create account' }}
        </button>
      </form>
      <p class="auth-footer"><a routerLink="/login">Back to sign in</a></p>
    </section>
    <aside class="auth-aside">
      <span class="badge">Controlled access</span>
      <h2>Good research starts with accountable data.</h2>
      <p>
        Every account has a role, every edit has an author, and every private record respects its
        visibility rules.
      </p>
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
        gap: 14px;
        margin-top: 26px;
      }
      label {
        display: grid;
        gap: 7px;
        font-size: 13px;
        font-weight: 700;
        color: #263c52;
      }
      input {
        font: inherit;
        border: 1px solid #d7e0ea;
        border-radius: 10px;
        padding: 12px 13px;
        color: #17324d;
        background: #fbfdff;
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
      }
      .wide {
        width: 100%;
      }
      .form-error {
        color: #b13d4b;
        font-size: 13px;
        margin: 0;
      }
      .success {
        color: #167a5a;
        font-size: 13px;
      }
      .auth-footer {
        font-size: 13px;
        color: #62748a;
        text-align: center;
        margin: 20px 0 0;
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
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  username = '';
  displayName = '';
  password = '';
  confirm = '';
  error = '';
  success = '';
  loading = false;
  submit() {
    if (this.password !== this.confirm) return;
    this.loading = true;
    this.auth.register(this.username, this.displayName, this.password).subscribe({
      next: () => {
        this.success = 'Account created. An administrator must approve it before you can sign in.';
        this.loading = false;
        setTimeout(() => this.router.navigate(['/login']), 2200);
      },
      error: (e) => {
        this.error = e.error?.error?.message || 'Unable to create account.';
        this.loading = false;
      },
    });
  }
}
