import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { KanbanStore } from './modules/kanban/stores/kanban.store';
import { dayString, localCivilDay } from './modules/kanban/stores/planned-dates';

const CURRENT_KEY = 'diafragma.kanban.boards.v2';
const PREVIOUS_KEY = 'diafragma.kanban.boards.v1';
const LEGACY_KEY = 'diafragma.kanban.tasks.v1';
const THEME_KEY = 'diafragma.theme';

function submitTask(column: HTMLElement, title: string): void {
  const input = column.querySelector('input') as HTMLInputElement;
  input.value = title;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

function dragTask(source: HTMLElement, target: HTMLElement): void {
  const card = source.querySelector('.task-card') as HTMLElement;
  card.dispatchEvent(new Event('dragstart', { bubbles: true }));
  target.dispatchEvent(new Event('dragover', { bubbles: true, cancelable: true }));
  target.dispatchEvent(new Event('drop', { bubbles: true, cancelable: true }));
}

function submitName(root: HTMLElement, inputId: string, name: string): void {
  const input = root.querySelector('#' + inputId) as HTMLInputElement;
  input.value = name;
  input.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
}

describe('Kanban board', () => {
  beforeEach(async () => {
    localStorage.removeItem(CURRENT_KEY);
    localStorage.removeItem(PREVIOUS_KEY);
    localStorage.removeItem(LEGACY_KEY);
    localStorage.removeItem(THEME_KEY);
    document.documentElement.removeAttribute('data-theme');
    await TestBed.configureTestingModule({ imports: [App], providers: [provideRouter(routes)] }).compileComponents();
    await TestBed.inject(Router).navigateByUrl('/');
  });

  it('switches between light and dark themes and restores the choice', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const toggle = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__theme-toggle',
    )!;

    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(toggle.getAttribute('aria-label')).toBe('Ativar modo escuro');

    toggle.click();
    fixture.detectChanges();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');

    fixture.destroy();
    const restored = TestBed.createComponent(App);
    await restored.whenStable();
    const restoredToggle = (restored.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.app-shell__theme-toggle',
    )!;
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(restoredToggle.getAttribute('aria-label')).toBe('Ativar modo claro');

    restoredToggle.click();
    restored.detectChanges();
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
  });

  it('starts with one board and three columns', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const titles = Array.from(root.querySelectorAll('.kanban-column__title')).map((heading) =>
      heading.textContent?.trim(),
    );

    expect(titles).toEqual(['Novo', 'Em progresso', 'Concluído']);
    expect(root.querySelector('.board-tab.board-tab--active')?.textContent).toContain('Meu quadro');
  });

  it('adds tasks and moves them by dragging', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    submitTask(root.querySelector('[data-status=new]') as HTMLElement, '  Planejar ensaio  ');
    fixture.detectChanges();
    dragTask(
      root.querySelector('[data-status=new]') as HTMLElement,
      root.querySelector('[data-status=inProgress]') as HTMLElement,
    );
    fixture.detectChanges();
    expect(root.querySelector('[data-status=inProgress] .task-card__title')?.textContent).toBe(
      'Planejar ensaio',
    );

    dragTask(
      root.querySelector('[data-status=inProgress]') as HTMLElement,
      root.querySelector('[data-status=done]') as HTMLElement,
    );
    fixture.detectChanges();
    expect(root.querySelector('[data-status=done] .task-card__title')?.textContent).toBe(
      'Planejar ensaio',
    );

    const saved = JSON.parse(localStorage.getItem(CURRENT_KEY) ?? '{}') as {
      tasks: { columnId: string }[];
    };
    expect(saved.tasks[0]?.columnId).toBe('done');
  });

  it('creates boards with separate tasks and restores the selected board', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    submitTask(root.querySelector('[data-status=new]') as HTMLElement, 'Tarefa principal');
    fixture.detectChanges();
    submitName(root, 'new-board-name', 'Projetos pessoais');
    fixture.detectChanges();
    expect(root.querySelector('[data-status=new] .task-card')).toBeNull();

    submitTask(root.querySelector('[data-status=new]') as HTMLElement, 'Tarefa pessoal');
    fixture.detectChanges();
    const tabs = root.querySelectorAll<HTMLButtonElement>('.board-tab');
    tabs[0].click();
    fixture.detectChanges();
    expect(root.querySelector('[data-status=new] .task-card__title')?.textContent).toBe(
      'Tarefa principal',
    );

    tabs[1].click();
    fixture.detectChanges();
    expect(root.querySelector('[data-status=new] .task-card__title')?.textContent).toBe(
      'Tarefa pessoal',
    );
    const restored = new KanbanStore();
    expect(restored.activeBoard().name).toBe('Projetos pessoais');
    expect(restored.tasksFor('new').map((task) => task.title)).toEqual(['Tarefa pessoal']);
  });

  it('adds columns to one board and moves tasks into them', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    root.querySelector<HTMLButtonElement>('.add-column__trigger')?.click();
    fixture.detectChanges();
    submitName(root, 'new-column-name', 'Em revisão');
    fixture.detectChanges();
    const custom = root.querySelectorAll<HTMLElement>('.kanban-column')[3];
    expect(custom.querySelector('h2')?.textContent?.trim()).toBe('Em revisão');
    const customId = custom.dataset['status'] as string;

    submitTask(root.querySelector('[data-status=new]') as HTMLElement, 'Revisar proposta');
    fixture.detectChanges();
    dragTask(root.querySelector('[data-status=new]') as HTMLElement, custom);
    fixture.detectChanges();
    expect(custom.querySelector('.task-card__title')?.textContent).toBe('Revisar proposta');

    submitTask(custom, 'Outra revisão');
    fixture.detectChanges();
    expect(custom.querySelectorAll('.task-card').length).toBe(2);

    submitName(root, 'new-board-name', 'Segundo quadro');
    fixture.detectChanges();
    expect(root.querySelectorAll('.kanban-column').length).toBe(3);
    root.querySelector<HTMLButtonElement>('.board-tab')?.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.kanban-column').length).toBe(4);
    const restored = new KanbanStore();
    expect(restored.activeBoard().columns[3].title).toBe('Em revisão');
    expect(restored.tasksFor(customId).length).toBe(2);
  });

  it('opens and cancels the add column card', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const addCard = root.querySelector('.kanban-grid .add-column') as HTMLElement;

    expect(addCard).toBe(root.querySelector('.kanban-grid')?.lastElementChild);
    addCard.querySelector<HTMLButtonElement>('.add-column__trigger')?.click();
    fixture.detectChanges();
    expect(addCard.querySelector<HTMLInputElement>('#new-column-name')).not.toBeNull();
    expect(addCard.querySelector('.add-column__submit')?.textContent).toContain('Criar coluna');

    addCard.querySelector<HTMLButtonElement>('.add-column__cancel')?.click();
    fixture.detectChanges();
    expect(addCard.querySelector('#new-column-name')).toBeNull();
    expect(addCard.querySelector('.add-column__trigger')).not.toBeNull();
    expect(root.querySelectorAll('.kanban-column').length).toBe(3);
  });

  it('renames a column and saves its title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const column = root.querySelector('[data-status=new]') as HTMLElement;

    column.querySelector<HTMLButtonElement>('.kanban-column__title-button')?.click();
    fixture.detectChanges();
    const input = column.querySelector<HTMLInputElement>('.kanban-column__title-input')!;
    input.value = '  Ideias  ';
    input.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(column.querySelector('.kanban-column__title-button')?.textContent?.trim()).toBe(
      'Ideias',
    );
    expect(new KanbanStore().activeBoard().columns[0].title).toBe('Ideias');

    column.querySelector<HTMLButtonElement>('.kanban-column__title-button')?.click();
    fixture.detectChanges();
    const cancelled = column.querySelector<HTMLInputElement>('.kanban-column__title-input')!;
    cancelled.value = 'Cancelar';
    cancelled.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(column.querySelector('.kanban-column__title-button')?.textContent?.trim()).toBe(
      'Ideias',
    );
  });

  it('removes an initial column and keeps its tasks', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    submitTask(root.querySelector('[data-status=new]') as HTMLElement, 'Planejar entrega');
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('[data-status=new] .kanban-column__remove')?.click();
    fixture.detectChanges();

    expect(root.querySelector('[data-status=new]')).toBeNull();
    expect(root.querySelector('[data-status=inProgress] .task-card__title')?.textContent).toBe(
      'Planejar entrega',
    );
    const restored = new KanbanStore();
    expect(restored.activeBoard().columns.map((column) => column.title)).toEqual([
      'Em progresso',
      'Concluído',
    ]);
    expect(restored.tasksFor('inProgress')[0]?.title).toBe('Planejar entrega');
  });

  it('removes a custom column and keeps one column per board', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    root.querySelector<HTMLButtonElement>('.add-column__trigger')?.click();
    fixture.detectChanges();
    submitName(root, 'new-column-name', 'Em revisão');
    fixture.detectChanges();
    const custom = root.querySelectorAll<HTMLElement>('.kanban-column')[3];
    submitTask(custom, 'Aprovar proposta');
    fixture.detectChanges();
    custom.querySelector<HTMLButtonElement>('.kanban-column__remove')?.click();
    fixture.detectChanges();

    expect(root.querySelectorAll('.kanban-column').length).toBe(3);
    expect(root.querySelector('[data-status=done] .task-card__title')?.textContent).toBe(
      'Aprovar proposta',
    );

    root.querySelector<HTMLButtonElement>('[data-status=new] .kanban-column__remove')?.click();
    fixture.detectChanges();
    root
      .querySelector<HTMLButtonElement>('[data-status=inProgress] .kanban-column__remove')
      ?.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.kanban-column').length).toBe(1);
    expect((root.querySelector('.kanban-column__remove') as HTMLButtonElement).disabled).toBe(true);

    submitName(root, 'new-board-name', 'Novo projeto');
    fixture.detectChanges();
    expect(root.querySelectorAll('.kanban-column').length).toBe(3);
    root.querySelector<HTMLButtonElement>('.board-tab')?.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.kanban-column').length).toBe(1);
  });

  it('keeps tasks from the original single-board version', async () => {
    localStorage.setItem(
      LEGACY_KEY,
      JSON.stringify([{ id: 'old-task', title: 'Tarefa antiga', status: 'new' }]),
    );
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[data-status=new] .task-card__title')?.textContent).toBe(
      'Tarefa antiga',
    );

    root.querySelector<HTMLButtonElement>('.add-column__trigger')?.click();
    fixture.detectChanges();
    submitName(root, 'new-column-name', 'Em revisão');
    fixture.detectChanges();
    const restored = new KanbanStore();
    expect(restored.tasksFor('new')[0]?.title).toBe('Tarefa antiga');
  });

  it('keeps boards and tasks from the previous multi-board version', async () => {
    localStorage.setItem(
      PREVIOUS_KEY,
      JSON.stringify({
        boards: [
          { id: 'principal', name: 'Meu quadro' },
          { id: 'other', name: 'Outro quadro' },
        ],
        activeBoardId: 'other',
        tasks: [{ id: 'old-task', boardId: 'other', title: 'Tarefa anterior', status: 'done' }],
      }),
    );
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.board-tab.board-tab--active')?.textContent).toContain(
      'Outro quadro',
    );
    expect(root.querySelector('[data-status=done] .task-card__title')?.textContent).toBe(
      'Tarefa anterior',
    );

    root.querySelector<HTMLButtonElement>('.add-column__trigger')?.click();
    fixture.detectChanges();
    submitName(root, 'new-column-name', 'Aguardando');
    fixture.detectChanges();
    const restored = new KanbanStore();
    expect(restored.activeBoard().columns.length).toBe(4);
    expect(restored.tasksFor('done')[0]?.title).toBe('Tarefa anterior');
  });

  it('troca de visualização e quadro sem perder tarefas ou a vista Gantt', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    submitTask(root.querySelector('[data-status=done]') as HTMLElement, 'Concluída');
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.view-switch button')[1].click();
    fixture.detectChanges();
    expect(root.querySelector('.gantt__undated-row')?.textContent).toContain('Concluída');
    submitName(root, 'new-board-name', 'Outro');
    fixture.detectChanges();
    expect(root.querySelector('.gantt')).not.toBeNull();
    expect(root.querySelector('.gantt__empty')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('.board-tab')?.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.gantt__undated-row').length).toBe(1);
    expect(root.querySelector('.board-summary__count')?.textContent).toBe('1');
  });

  it('edita datas pelo Kanban e pelo Gantt, corrige erro e preserva cancelamento', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    submitTask(root.querySelector('[data-status=new]') as HTMLElement, 'Marco');
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.task-card__edit')!.click();
    fixture.detectChanges();
    const start = root.querySelector<HTMLInputElement>('#planned-start')!;
    const end = root.querySelector<HTMLInputElement>('#planned-end')!;
    start.value = '2026-02-30'; end.value = '2026-03-01';
    start.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(root.querySelector('#planned-start-error')).not.toBeNull();
    expect(start.value).toBe('2026-02-30');
    start.value = '2026-03-03';
    start.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(root.querySelector('#planned-end-error')?.textContent).toContain('anterior');
    end.value = '2026-03-03';
    start.closest('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(root.querySelector('.task-editor')).toBeNull();
    root.querySelectorAll<HTMLButtonElement>('.view-switch button')[1].click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.gantt__jump').length).toBe(1);
    root.querySelector<HTMLButtonElement>('.gantt__jump')?.click();
    fixture.detectChanges();
    expect(root.querySelectorAll('.gantt__bar').length).toBe(1);
    root.querySelector<HTMLButtonElement>('.gantt__bar')?.click();
    fixture.detectChanges();
    expect(root.querySelector('.task-editor')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('.task-editor__actions button')?.click();
    fixture.detectChanges();
    expect(new KanbanStore().plannedTasks()[0].startDate).toBe('2026-03-03');
  });

  it('desenha fim inclusivo para um e três dias', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const store = TestBed.inject(KanbanStore);
    const today = localCivilDay();
    store.addTask('Um dia', 'new');
    store.addTask('Três dias', 'done');
    const [one, three] = store.activeTasks();
    store.updateTaskDates(one.id, dayString(today), dayString(today));
    store.updateTaskDates(three.id, dayString(today), dayString(today + 2));
    fixture.detectChanges();
    root.querySelectorAll<HTMLButtonElement>('.view-switch button')[1].click();
    fixture.detectChanges();
    const bars = root.querySelectorAll<HTMLElement>('.gantt__bar');
    expect(bars[0].style.width).toBe('52px');
    expect(bars[1].style.width).toBe('156px');
    expect(bars[1].getAttribute('aria-label')).toContain(dayString(today + 2));
  });

  it('atualiza Hoje quando a página atravessa a meia-noite local', () => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-11T02:30:00Z'));
    let fixture: ComponentFixture<App> | undefined;
    try {
      const store = TestBed.inject(KanbanStore);
      store.addTask('Planejar', 'new');
      store.updateTaskDates(store.activeTasks()[0].id, '2026-12-10', '2026-12-11');
      fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const root = fixture.nativeElement as HTMLElement;
      root.querySelectorAll<HTMLButtonElement>('.view-switch button')[1].click();
      fixture.detectChanges();
      expect(root.querySelector('.gantt__day--today')?.getAttribute('title')).toContain('10 de dez.');

      vi.setSystemTime(new Date('2026-12-11T03:00:00Z'));
      root.querySelector<HTMLButtonElement>('.gantt__navigation button:nth-child(2)')?.click();
      fixture.detectChanges();
      expect(root.querySelector('.gantt__day--today')?.getAttribute('title')).toContain('11 de dez.');
    } finally {
      fixture?.destroy();
      vi.useRealTimers();
      vi.unstubAllEnvs();
    }
  });
});
