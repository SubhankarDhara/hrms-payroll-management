import { Component, input } from '@angular/core';

@Component({
  selector: 'app-workspace-notice',
  standalone: true,
  template: `
    <div class="notice">
      <span class="notice-tag">{{ tag() }}</span>
      <span>{{ message() }}</span>
    </div>
  `,
  styles: [
    `
      .notice {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.6rem;
        padding: 0.65rem 0.95rem;
        border-radius: 10px;
        background: #eff6ff;
        border: 1px solid #bfdbfe;
        color: #1e3a8a;
        font-size: 0.82rem;
        margin-bottom: 1rem;
      }
      .notice-tag {
        background: #2563eb;
        color: #ffffff;
        font-weight: 700;
        font-size: 0.7rem;
        padding: 0.15rem 0.5rem;
        border-radius: 999px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `,
  ],
})
export class WorkspaceNoticeComponent {
  readonly tag = input<string>('Workspace Preview');
  readonly message = input<string>(
    'Interactive client-side workspace data is active while dedicated REST endpoints for this module are implemented on the Spring Boot backend.',
  );
}
