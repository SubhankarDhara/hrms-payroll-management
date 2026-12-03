import { Component, input } from '@angular/core';

export interface TimelineEntry {
  title: string;
  date: string;
  actor: string;
  detail: string;
}

@Component({
  selector: 'app-activity-timeline',
  standalone: true,
  template: `
    <ul class="timeline">
      @for (item of items(); track $index) {
        <li class="timeline-item">
          <div class="dot"></div>
          <div class="body">
            <div class="head">
              <strong>{{ item.title }}</strong>
              <span>{{ item.date }}</span>
            </div>
            <p>{{ item.detail }}</p>
            <small>By {{ item.actor }}</small>
          </div>
        </li>
      }
    </ul>
  `,
  styles: [
    `
      .timeline {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 0.9rem;
      }
      .timeline-item {
        display: grid;
        grid-template-columns: 14px 1fr;
        gap: 0.75rem;
        align-items: start;
      }
      .dot {
        width: 10px;
        height: 10px;
        margin-top: 5px;
        border-radius: 999px;
        background: #2563eb;
      }
      .head {
        display: flex;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.88rem;
      }
      .head span {
        color: #64748b;
        font-size: 0.8rem;
      }
      p {
        margin: 0.2rem 0;
        font-size: 0.85rem;
        color: #334155;
      }
      small {
        color: #64748b;
        font-size: 0.76rem;
      }
    `,
  ],
})
export class ActivityTimelineComponent {
  readonly items = input.required<TimelineEntry[]>();
}
