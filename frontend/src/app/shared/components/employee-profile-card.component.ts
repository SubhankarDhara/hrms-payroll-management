import { Component, computed, input } from '@angular/core';
import { EmployeeRecord } from '../../core/models/hr.model';
import { StatusBadgeComponent } from './status-badge.component';

@Component({
  selector: 'app-employee-profile-card',
  standalone: true,
  imports: [StatusBadgeComponent],
  template: `
    <div class="profile-card">
      <div class="avatar">{{ initials() }}</div>
      <div class="details">
        <div class="top">
          <div>
            <h3>{{ employee().fullName }}</h3>
            <p>{{ employee().designation }} · {{ employee().department }}</p>
          </div>
          <app-status-badge [status]="employee().status" />
        </div>
        <div class="meta">
          <span>ID: <strong>{{ employee().employeeCode }}</strong></span>
          <span>Branch: <strong>{{ employee().branchName }}</strong></span>
          <span>Manager: <strong>{{ employee().reportingManager }}</strong></span>
          <span>Joined: <strong>{{ employee().joiningDate }}</strong></span>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .profile-card {
        display: flex;
        gap: 1rem;
        align-items: center;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 1.15rem;
      }
      .avatar {
        width: 54px;
        height: 54px;
        border-radius: 14px;
        background: linear-gradient(135deg, #2563eb, #4f46e5);
        color: #ffffff;
        display: grid;
        place-items: center;
        font-weight: 700;
        font-size: 1.1rem;
        flex-shrink: 0;
      }
      .details {
        flex: 1;
        min-width: 0;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: start;
        gap: 0.75rem;
      }
      h3 {
        margin: 0;
        font-size: 1.05rem;
      }
      p {
        margin: 0.2rem 0 0;
        color: #64748b;
        font-size: 0.85rem;
      }
      .meta {
        margin-top: 0.7rem;
        display: flex;
        flex-wrap: wrap;
        gap: 0.85rem;
        font-size: 0.8rem;
        color: #475569;
      }
    `,
  ],
})
export class EmployeeProfileCardComponent {
  readonly employee = input.required<EmployeeRecord>();

  readonly initials = computed(() =>
    this.employee()
      .fullName.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join(''),
  );
}
