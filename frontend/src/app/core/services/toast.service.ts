import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { ApiResponse, FieldErrorDetail } from '../models/api.model';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  detail?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  show(type: ToastMessage['type'], title: string, detail?: string, durationMs = 4500): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, type, title, detail }]);
    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }

  success(title: string, detail?: string): void {
    this.show('success', title, detail);
  }

  error(title: string, detail?: string): void {
    this.show('error', title, detail, 6500);
  }

  info(title: string, detail?: string): void {
    this.show('info', title, detail);
  }

  warning(title: string, detail?: string): void {
    this.show('warning', title, detail);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}

export function extractApiError(err: unknown): {
  message: string;
  fieldErrors: FieldErrorDetail[];
} {
  if (err instanceof HttpErrorResponse) {
    const body = err.error as Partial<ApiResponse<unknown>> | null;
    if (body && typeof body === 'object' && typeof body.message === 'string') {
      return {
        message: body.message,
        fieldErrors: Array.isArray(body.errors) ? body.errors : [],
      };
    }
    if (err.status === 0) {
      return {
        message: 'Unable to reach the backend server. Ensure Spring Boot is running on port 8010.',
        fieldErrors: [],
      };
    }
    return {
      message: err.message || `Request failed with status ${err.status}`,
      fieldErrors: [],
    };
  }
  if (err instanceof Error) {
    return { message: err.message, fieldErrors: [] };
  }
  return { message: 'An unexpected error occurred', fieldErrors: [] };
}
