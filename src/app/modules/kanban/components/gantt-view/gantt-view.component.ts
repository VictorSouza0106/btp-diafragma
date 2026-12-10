import { Component, computed, ElementRef, EventEmitter, inject, Output, signal, ViewChild } from '@angular/core';
import { KanbanStore, KanbanTask } from '../../stores/kanban.store';
import { civilDay, localCivilDay } from '../../stores/planned-dates';

const DAY_WIDTH = 52;
const VISIBLE_DAYS = 28;

@Component({
  selector: 'app-gantt-view',
  templateUrl: './gantt-view.component.html',
  styleUrl: './gantt-view.component.scss',
})
export class GanttViewComponent {
  @ViewChild('timelineScroll') private timelineScroll?: ElementRef<HTMLDivElement>;
  @Output() editTask = new EventEmitter<string>();
  @Output() showKanban = new EventEmitter<void>();
  protected readonly store = inject(KanbanStore);
  protected readonly today = signal(localCivilDay());
  protected readonly firstDay = signal(this.weekStart(this.today()));
  protected readonly days = computed(() => Array.from({ length: VISIBLE_DAYS }, (_, i) => {
    const day = this.firstDay() + i;
    const date = new Date(day * 86400000);
    return { day, label: new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'short', day: '2-digit' }).format(date), month: `${new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'short' }).format(date)} ${String(date.getUTCFullYear()).slice(-2)}`, full: this.format(day) };
  }));
  protected readonly rangeLabel = computed(() => `${this.format(this.firstDay())} a ${this.format(this.firstDay() + VISIBLE_DAYS - 1)}`);
  protected readonly trackWidth = VISIBLE_DAYS * DAY_WIDTH;
  protected readonly todayPosition = computed(() => (this.today() - this.firstDay()) * DAY_WIDTH);

  protected offset(task: KanbanTask): number {
    return Math.max(0, (civilDay(task.startDate ?? '')! - this.firstDay()) * DAY_WIDTH);
  }

  protected width(task: KanbanTask): number {
    const start = Math.max(civilDay(task.startDate ?? '')!, this.firstDay());
    const end = Math.min(civilDay(task.endDate ?? '')!, this.firstDay() + VISIBLE_DAYS - 1);
    return Math.max(0, (end - start + 1) * DAY_WIDTH);
  }

  protected visible(task: KanbanTask): boolean {
    return this.width(task) > 0;
  }

  protected jump(task: KanbanTask): void {
    this.firstDay.set(this.weekStart(civilDay(task.startDate ?? '')!));
    this.revealStart();
  }

  protected shift(weeks: number): void { this.firstDay.update((day) => day + weeks * 7); this.revealStart(); }
  protected goToday(): void {
    const today = localCivilDay();
    this.today.set(today);
    this.firstDay.set(this.weekStart(today));
    this.revealStart();
  }
  protected format(day: number): string { return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(day * 86400000)); }
  protected missing(task: KanbanTask): string {
    if (!task.startDate && !task.endDate) return 'Definir datas';
    if (!task.startDate || civilDay(task.startDate) === null) return 'Definir início';
    if (!task.endDate || civilDay(task.endDate) === null) return 'Definir fim';
    return 'Corrigir período';
  }
  protected existingDate(task: KanbanTask): string {
    const parts = [task.startDate && `Início: ${task.startDate}`, task.endDate && `Fim: ${task.endDate}`].filter(Boolean);
    return parts.join(' · ');
  }
  private weekStart(day: number): number { return day - (new Date(day * 86400000).getUTCDay() + 6) % 7; }
  private revealStart(): void { if (this.timelineScroll) this.timelineScroll.nativeElement.scrollLeft = 0; }
}
