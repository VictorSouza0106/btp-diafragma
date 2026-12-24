import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class BoardViewService {
  readonly view = signal<'kanban' | 'gantt'>('kanban');
}
