import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { KanbanColumnComponent } from '../kanban-column/kanban-column.component';
import { GanttViewComponent } from '../gantt-view/gantt-view.component';
import { KanbanDragStore } from '../../stores/kanban-drag.store';
import { KanbanStore } from '../../stores/kanban.store';
import { dateErrors } from '../../stores/planned-dates';

type Theme = 'light' | 'dark';
const THEME_STORAGE_KEY = 'diafragma.theme';

@Component({
  selector: 'app-kanban-board',
  imports: [KanbanColumnComponent, GanttViewComponent],
  providers: [KanbanDragStore],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.scss',
})
export class KanbanBoardComponent {
  protected readonly store = inject(KanbanStore);
  protected readonly theme = signal<Theme>('light');
  protected readonly isAddingColumn = signal(false);
  protected readonly view = signal<'kanban' | 'gantt'>('kanban');
  protected readonly editingTaskId = signal<string | null>(null);
  protected readonly editingTask = computed(() => this.store.activeTasks().find((task) => task.id === this.editingTaskId()));
  protected readonly fieldErrors = signal<{ start?: string; end?: string }>({});
  protected readonly storageError = signal(false);
  private returnFocus: HTMLElement | null = null;
  private readonly dragStore = inject(KanbanDragStore);
  private readonly document = inject(DOCUMENT);

  constructor() {
    const savedTheme = this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY);
    this.setTheme(savedTheme === 'dark' ? 'dark' : 'light');
  }

  protected toggleTheme(): void {
    this.setTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  private setTheme(theme: Theme): void {
    this.theme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    this.document.defaultView?.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }

  protected createBoard(event: Event, input: HTMLInputElement): void {
    event.preventDefault();

    if (this.store.createBoard(input.value)) {
      input.value = '';
      this.isAddingColumn.set(false);
      this.dragStore.reset();
    }
  }

  protected createColumn(event: Event, input: HTMLInputElement): void {
    event.preventDefault();

    if (this.store.addColumn(input.value)) {
      input.value = '';
      this.isAddingColumn.set(false);
    }
  }

  protected startAddingColumn(): void {
    this.isAddingColumn.set(true);
    setTimeout(() => this.document.getElementById('new-column-name')?.focus());
  }

  protected cancelAddingColumn(): void {
    this.isAddingColumn.set(false);
  }

  protected selectBoard(boardId: string): void {
    if (boardId === this.store.activeBoard().id) {
      return;
    }

    this.store.selectBoard(boardId);
    this.isAddingColumn.set(false);
    this.dragStore.reset();
    this.cancelEdit();
  }

  protected openEdit(id: string): void {
    this.returnFocus = this.document.activeElement as HTMLElement | null;
    this.fieldErrors.set({});
    this.storageError.set(false);
    this.editingTaskId.set(id);
    setTimeout(() => this.document.getElementById('planned-start')?.focus());
  }

  protected cancelEdit(): void {
    this.editingTaskId.set(null);
    setTimeout(() => this.returnFocus?.isConnected && this.returnFocus.focus());
  }

  protected saveDates(event: Event, start: HTMLInputElement, end: HTMLInputElement): void {
    event.preventDefault();
    const errors = dateErrors(start.value.trim(), end.value.trim());
    this.fieldErrors.set(errors);
    if (Object.keys(errors).length) return;
    const result = this.store.updateTaskDates(this.editingTaskId()!, start.value.trim(), end.value.trim());
    if (result === 'saved') this.cancelEdit();
    else this.storageError.set(result === 'storage-error');
  }

  protected trapDialogFocus(event: Event): void {
    const keyEvent = event as KeyboardEvent;
    if (keyEvent.key !== 'Tab') return;
    const dialog = event.currentTarget as HTMLElement;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>('input, button'));
    const first = items[0], last = items[items.length - 1];
    if (keyEvent.shiftKey && this.document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!keyEvent.shiftKey && this.document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
}
