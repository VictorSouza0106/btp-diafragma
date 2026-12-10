import { KanbanStore } from './kanban.store';

const KEY = 'diafragma.kanban.boards.v2';

describe('datas de tarefas', () => {
  beforeEach(() => localStorage.clear());

  it('salva, altera e limpa datas sem mudar título ou coluna', () => {
    const store = new KanbanStore();
    store.addTask('Planejar', 'done');
    const task = store.tasksFor('done')[0];
    expect(store.updateTaskDates(task.id, '2026-02-01', '2026-02-03')).toBe('saved');
    expect(store.plannedTasks().length).toBe(1);
    expect(store.updateTaskDates(task.id, '2026-02-01', '2026-01-31')).toBe('invalid');
    expect(store.plannedTasks()[0].endDate).toBe('2026-02-03');
    expect(store.updateTaskDates(task.id, '', '2026-02-03')).toBe('saved');
    const restored = new KanbanStore().tasksFor('done')[0];
    expect(restored).toMatchObject({ title: 'Planejar', columnId: 'done', endDate: '2026-02-03' });
    expect(store.undatedTasks().length).toBe(1);
  });

  it('mantém tarefas legadas e datas inválidas em Sem datas', () => {
    localStorage.setItem(KEY, JSON.stringify({ boards: [{ id: 'a', name: 'A', columns: [{ id: 'custom', title: 'Revisão', emptyMessage: '' }] }], activeBoardId: 'a', tasks: [
      { id: 'bad', boardId: 'a', title: 'Antiga', columnId: 'custom', startDate: '2026-02-30', endDate: '2026-03-02' },
      { id: 'partial', boardId: 'a', title: 'Parcial', columnId: 'custom', startDate: '2026-03-01' },
    ] }));
    const store = new KanbanStore();
    expect(store.activeTasks().length).toBe(2);
    expect(store.plannedTasks().length).toBe(0);
    expect(store.undatedTasks().length).toBe(2);
    expect(store.columnTitle('custom')).toBe('Revisão');
  });

  it('ordena por início e preserva a ordem em empate, incluindo virada de mês', () => {
    const store = new KanbanStore();
    store.addTask('Tarde', 'new'); store.addTask('Empate A', 'done'); store.addTask('Empate B', 'new');
    const [late, first, second] = store.activeTasks();
    store.updateTaskDates(late.id, '2026-03-02', '2026-03-03');
    store.updateTaskDates(first.id, '2026-02-28', '2026-03-01');
    store.updateTaskDates(second.id, '2026-02-28', '2026-02-28');
    expect(store.plannedTasks().map((task) => task.title)).toEqual(['Empate A', 'Empate B', 'Tarde']);
    expect(store.plannedTasks().length + store.undatedTasks().length).toBe(store.taskCount());
  });

  it('avisa sobre escrita recusada e mantém a tarefa utilizável na sessão', () => {
    const store = new KanbanStore();
    store.addTask('Local', 'new');
    const task = store.tasksFor('new')[0];
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Sem espaço'); });
    try {
      expect(store.updateTaskDates(task.id, '2026-02-01', '2026-02-01')).toBe('storage-error');
      expect(store.plannedTasks()[0].title).toBe('Local');
    } finally { write.mockRestore(); }
  });
});
