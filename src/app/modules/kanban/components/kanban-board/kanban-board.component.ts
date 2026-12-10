import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { KanbanColumnComponent } from '../kanban-column/kanban-column.component';
import { KanbanDragStore } from '../../stores/kanban-drag.store';
import { KanbanStore } from '../../stores/kanban.store';

type Theme = 'light' | 'dark';
const THEME_STORAGE_KEY = 'diafragma.theme';

@Component({
  selector: 'app-kanban-board',
  imports: [KanbanColumnComponent],
  providers: [KanbanDragStore],
  templateUrl: './kanban-board.component.html',
  styleUrl: './kanban-board.component.scss',
})
export class KanbanBoardComponent {
  protected readonly store = inject(KanbanStore);
  protected readonly theme = signal<Theme>('light');
  protected readonly isAddingColumn = signal(false);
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
  }
}
