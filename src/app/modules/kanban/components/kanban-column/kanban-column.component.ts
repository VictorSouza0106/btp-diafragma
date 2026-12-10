import { Component, ElementRef, EventEmitter, inject, Input, Output, signal, ViewChild } from '@angular/core';
import { KanbanDragStore } from '../../stores/kanban-drag.store';
import { KanbanColumn, KanbanStore } from '../../stores/kanban.store';

@Component({
  selector: 'app-kanban-column',
  templateUrl: './kanban-column.component.html',
  styleUrl: './kanban-column.component.scss',
})
export class KanbanColumnComponent {
  @Input({ required: true }) column!: KanbanColumn;
  @Output() editTask = new EventEmitter<string>();
  @ViewChild('titleInput') private titleInput?: ElementRef<HTMLInputElement>;

  protected readonly store = inject(KanbanStore);
  protected readonly dragStore = inject(KanbanDragStore);
  protected readonly progressColumnId = 'inProgress';
  protected readonly doneColumnId = 'done';
  protected readonly draft = signal('');
  protected readonly editingTitle = signal(false);

  protected editTitle(): void {
    this.editingTitle.set(true);
    setTimeout(() => {
      this.titleInput?.nativeElement.focus();
      this.titleInput?.nativeElement.select();
    });
  }

  protected saveTitle(input: HTMLInputElement): void {
    if (!this.editingTitle()) {
      return;
    }

    this.store.renameColumn(this.column.id, input.value);
    this.editingTitle.set(false);
  }

  protected cancelTitleEdit(): void {
    this.editingTitle.set(false);
  }

  protected removeColumn(): void {
    this.store.removeColumn(this.column.id);
    this.dragStore.reset();
  }

  protected onDraftInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
  }

  protected addTask(event: Event, input: HTMLInputElement): void {
    event.preventDefault();

    if (this.store.addTask(input.value, this.column.id)) {
      input.value = '';
      this.draft.set('');
      input.focus();
    }
  }

  protected onDragStart(event: DragEvent, taskId: string): void {
    this.dragStore.taskId.set(taskId);
    event.dataTransfer?.setData('text/plain', taskId);

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  protected onDragOver(event: DragEvent): void {
    if (!this.dragStore.taskId()) {
      return;
    }

    event.preventDefault();
    this.dragStore.overColumnId.set(this.column.id);

    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  protected onDragLeave(event: DragEvent): void {
    const column = event.currentTarget as HTMLElement;

    if (
      this.dragStore.overColumnId() === this.column.id &&
      !column.contains(event.relatedTarget as Node | null)
    ) {
      this.dragStore.overColumnId.set(null);
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();

    const taskId = this.dragStore.taskId();

    if (taskId) {
      this.store.moveTask(taskId, this.column.id);
    }

    this.dragStore.reset();
  }

  protected onDragEnd(): void {
    this.dragStore.reset();
  }
}
