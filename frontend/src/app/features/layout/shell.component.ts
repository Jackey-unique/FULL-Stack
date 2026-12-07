import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf],
  template: ` <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" routerLink="/dashboard"
        ><span>BC</span>
        <div><strong>BrainAge</strong><small>CONNECT</small></div></a
      >
      <nav>
        <a routerLink="/dashboard" routerLinkActive="active"><span>⌂</span> Overview</a
        ><a routerLink="/samples" routerLinkActive="active"><span>◈</span> Samples</a
        ><a routerLink="/analytics" routerLinkActive="active"><span>◌</span> Analytics</a
        ><a *ngIf="auth.hasRole('admin')" routerLink="/admin" routerLinkActive="active"
          ><span>♙</span> Administration</a
        >
      </nav>
      <div class="sidebar-bottom">
        <div class="secure">
          <span class="dot"></span>
          <div><strong>Protected workspace</strong><small>API session active</small></div>
        </div>
        <button class="signout" (click)="signOut()">Sign out</button>
      </div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div class="mobile-title">BrainAge Connect</div>
        <div class="topbar-user">
          <div class="avatar">{{ (auth.user()?.display_name || 'U').charAt(0).toUpperCase() }}</div>
          <div>
            <strong>{{ auth.user()?.display_name }}</strong
            ><small>{{ auth.user()?.role }}</small>
          </div>
        </div>
      </header>
      <section class="content"><router-outlet /></section>
    </main>
  </div>`,
  styles: [
    `
      .app-shell {
        display: flex;
        min-height: 100vh;
        background: #f4f7fb;
        color: #17324d;
      }
      .sidebar {
        width: 250px;
        background: #102a43;
        color: #d9e7f1;
        padding: 25px 16px;
        display: flex;
        flex-direction: column;
        position: fixed;
        inset: 0 auto 0 0;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 4px 12px 30px;
        color: #fff;
        text-decoration: none;
      }
      .brand > span {
        display: grid;
        place-items: center;
        width: 37px;
        height: 37px;
        background: #2f95c9;
        border-radius: 11px;
        font-size: 12px;
        font-weight: 900;
      }
      .brand strong {
        display: block;
        font-size: 16px;
      }
      .brand small {
        display: block;
        letter-spacing: 0.14em;
        color: #82abc2;
        font-size: 8px;
        margin-top: 3px;
      }
      nav {
        display: grid;
        gap: 5px;
      }
      nav a {
        display: flex;
        align-items: center;
        gap: 13px;
        color: #b5cada;
        text-decoration: none;
        padding: 12px 13px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: 700;
      }
      nav a span {
        width: 18px;
        text-align: center;
        font-size: 18px;
      }
      nav a:hover,
      nav a.active {
        color: #fff;
        background: #1c4564;
      }
      .sidebar-bottom {
        margin-top: auto;
      }
      .secure {
        display: flex;
        gap: 9px;
        padding: 13px 10px;
        border-top: 1px solid #284863;
        color: #b8cfdf;
      }
      .secure strong,
      .secure small {
        display: block;
      }
      .secure strong {
        font-size: 11px;
        color: #dceaf2;
      }
      .secure small {
        font-size: 10px;
        margin-top: 3px;
      }
      .dot {
        width: 8px;
        height: 8px;
        background: #44c486;
        border-radius: 50%;
        margin-top: 4px;
      }
      .signout {
        width: 100%;
        border: 1px solid #365773;
        background: transparent;
        color: #b5cada;
        border-radius: 9px;
        padding: 10px;
        cursor: pointer;
        margin-top: 11px;
      }
      .signout:hover {
        color: #fff;
        background: #1c4564;
      }
      .main {
        margin-left: 250px;
        flex: 1;
      }
      .topbar {
        height: 72px;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 0 42px;
        border-bottom: 1px solid #e1e9f0;
        background: rgba(255, 255, 255, 0.85);
      }
      .topbar-user {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .topbar-user strong,
      .topbar-user small {
        display: block;
      }
      .topbar-user strong {
        font-size: 13px;
      }
      .topbar-user small {
        font-size: 11px;
        color: #75899b;
        margin-top: 3px;
        text-transform: capitalize;
      }
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: #d9edf7;
        color: #12668f;
        font-weight: 900;
      }
      .content {
        padding: 38px 42px;
        max-width: 1450px;
        margin: auto;
      }
      .mobile-title {
        display: none;
      }
      @media (max-width: 800px) {
        .sidebar {
          width: 68px;
          padding: 20px 8px;
        }
        .brand {
          padding: 0 8px 30px;
        }
        .brand div,
        nav a:not(.active)::after,
        .secure div,
        .signout {
          display: none;
        }
        .brand > span {
          width: 44px;
          height: 44px;
        }
        .sidebar nav a {
          justify-content: center;
          padding: 12px 8px;
        }
        .sidebar nav a span {
          font-size: 20px;
        }
        .main {
          margin-left: 68px;
        }
        .topbar {
          padding: 0 18px;
          justify-content: space-between;
        }
        .mobile-title {
          display: block;
          font-weight: 900;
        }
        .content {
          padding: 24px 16px;
        }
      }
    `,
  ],
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  signOut() {
    this.auth
      .logout()
      .subscribe({
        complete: () => this.router.navigate(['/login']),
        error: () => this.router.navigate(['/login']),
      });
  }
}
