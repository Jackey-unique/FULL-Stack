import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../models/models';
/** Lists accounts and changes researcher activation. */
@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe, NgFor, NgIf],
  template: ` <div class="page-head">
      <div>
        <p class="eyebrow">ADMINISTRATION</p>
        <h1>Access control</h1>
        <p class="muted">Approve accounts and maintain the research workspace roster.</p>
      </div>
    </div>
    <section class="panel">
      <div class="section-head">
        <div>
          <h2>Users</h2>
          <p>{{ users.length }} accounts on this page</p>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users">
              <td>
                <strong>{{ user.display_name }}</strong
                ><small>{{ user.username }}</small>
              </td>
              <td>
                <span class="role">{{ user.role }}</span>
              </td>
              <td>
                <span class="status" [class.active]="user.active" [class.inactive]="!user.active">{{
                  user.active ? 'Active' : 'Pending / inactive'
                }}</span>
              </td>
              <td>{{ user.created_at | date: 'mediumDate' }}</td>
              <td>
                <button class="outline" [disabled]="user._id === currentId" (click)="toggle(user)">
                  {{ user.active ? 'Deactivate' : 'Activate' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="empty" *ngIf="!users.length">No users available.</p>
    </section>`,
  styles: [
    `
      .page-head {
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
        margin: 8px 0 0;
      }
      .panel {
        background: #fff;
        border: 1px solid #e2eaf1;
        border-radius: 15px;
        padding: 22px;
        box-shadow: 0 5px 18px rgba(24, 53, 78, 0.04);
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
      .table-wrap {
        overflow: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 650px;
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
      td strong,
      td small {
        display: block;
      }
      td small {
        color: #8393a1;
        margin-top: 4px;
        font-size: 10px;
      }
      .role {
        background: #edf6fb;
        color: #277298;
        padding: 5px 8px;
        border-radius: 6px;
        font-size: 10px;
      }
      .status {
        font-size: 10px;
        font-weight: 800;
        padding: 5px 8px;
        border-radius: 99px;
      }
      .status.active {
        background: #e5f6ed;
        color: #187653;
      }
      .status.inactive {
        background: #fff2d8;
        color: #956713;
      }
      .outline {
        border: 1px solid #d7e0ea;
        background: #fff;
        color: #456176;
        border-radius: 8px;
        padding: 8px 10px;
        font: inherit;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
      }
      .outline:disabled {
        opacity: 0.4;
      }
      .empty {
        text-align: center;
        padding: 28px;
        color: #8293a3;
        font-size: 12px;
      }
    `,
  ],
})
export class AdminComponent {
  private readonly service = inject(AdminService);
  private readonly auth = inject(AuthService);
  users: User[] = [];
  get currentId() {
    return this.auth.user()?._id || '';
  }
  ngOnInit() {
    this.service.users().subscribe((r) => (this.users = r.data));
  }
  toggle(user: User) {
    this.service.updateUser(user._id, { active: !user.active }).subscribe((r) => {
      user.active = r.data.active;
    });
  }
}
