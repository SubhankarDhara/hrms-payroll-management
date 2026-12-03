import { Component, input } from '@angular/core';

@Component({
  selector: 'app-dashboard-stat-card',
  standalone: true,
  template: `
    <div class="stat-card">
      <div class="stat-top">
        <span class="icon-chip" [class]="'chip-' + accent()" aria-hidden="true">
          @switch (accent()) {
            @case ('emerald') { ₹ }
            @case ('amber') { ⏱ }
            @case ('rose') { ! }
            @case ('indigo') { ★ }
            @default { ● }
          }
        </span>
        <span class="stat-label">{{ label() }}</span>
        @if (badge()) {
          <span class="stat-badge">{{ badge() }}</span>
        }
      </div>
      <div class="stat-value">{{ value() }}</div>
      @if (hint()) {
        <div class="stat-hint" [class.trend-down]="trendDown()">{{ hint() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .stat-card {
        background: #ffffff;
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 0.8rem 0.95rem;
        box-shadow: 0 1px 2px rgba(17, 24, 39, 0.03);
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, border-color 0.2s ease;
      }
      .stat-card:hover {
        transform: translateY(-2px);
        border-color: #99f6e4;
        box-shadow: 0 10px 22px rgba(20, 163, 139, 0.08);
      }
      .stat-top {
        display: flex;
        align-items: center;
        gap: 0.45rem;
      }
      .icon-chip {
        width: 26px;
        height: 26px;
        border-radius: 7px;
        display: grid;
        place-items: center;
        font-size: 0.72rem;
        font-weight: 800;
        flex-shrink: 0;
      }
      .chip-blue { background: #eff6ff; color: #0284c7; }
      .chip-emerald { background: #ecfdf5; color: #059669; }
      .chip-amber { background: #fffbeb; color: #d97706; }
      .chip-rose { background: #fff1f2; color: #e11d48; }
      .chip-indigo { background: #eef2ff; color: #4f46e5; }
      .stat-label {
        font-size: 0.72rem;
        font-weight: 600;
        color: #6b7280;
        flex: 1;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .stat-badge {
        font-size: 0.64rem;
        font-weight: 700;
        background: #f0fdfa;
        color: #0f766e;
        padding: 0.1rem 0.42rem;
        border-radius: 999px;
      }
      .stat-value {
        margin-top: 0.42rem;
        font-size: 1.24rem;
        font-weight: 800;
        color: #111827;
        line-height: 1.2;
      }
      .stat-hint {
        margin-top: 0.28rem;
        font-size: 0.7rem;
        font-weight: 600;
        color: #059669;
      }
      .stat-hint.trend-down {
        color: #e11d48;
      }
    `,
  ],
})
export class DashboardStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly hint = input<string>('');
  readonly badge = input<string>('');
  readonly trendDown = input<boolean>(false);
  readonly accent = input<'blue' | 'emerald' | 'amber' | 'rose' | 'indigo'>('emerald');
}
