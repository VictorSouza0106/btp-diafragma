import { Injectable, signal } from '@angular/core';

@Injectable()
export class KanbanDragStore {
  readonly taskId = signal<string | null>(null);
  readonly overColumnId = signal<string | null>(null);

  reset(): void {
    this.taskId.set(null);
    this.overColumnId.set(null);
  }
}
