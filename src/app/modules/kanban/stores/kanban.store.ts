import { computed, Injectable, signal } from '@angular/core';
import { civilDay, dateErrors } from './planned-dates';

export interface KanbanColumn {
  id: string;
  title: string;
  emptyMessage: string;
}

export interface KanbanBoard {
  id: string;
  name: string;
  columns: KanbanColumn[];
}

export interface KanbanTask {
  id: string;
  boardId: string;
  title: string;
  columnId: string;
  startDate?: string;
  endDate?: string;
}

export type DateSaveResult = 'saved' | 'storage-error' | 'invalid' | 'not-found';

interface KanbanState {
  boards: KanbanBoard[];
  activeBoardId: string;
  tasks: KanbanTask[];
}

const STORAGE_KEY = 'diafragma.kanban.boards.v2';
const PREVIOUS_BOARDS_KEY = 'diafragma.kanban.boards.v1';
const LEGACY_TASKS_KEY = 'diafragma.kanban.tasks.v1';
const DEFAULT_BOARD_ID = 'principal';

const DEFAULT_COLUMNS: KanbanColumn[] = [
  {
    id: 'new',
    title: 'Novo',
    emptyMessage: 'Adicione uma ideia ou tarefa para começar.',
  },
  {
    id: 'inProgress',
    title: 'Em progresso',
    emptyMessage: 'Mova uma tarefa para cá quando começar.',
  },
  {
    id: 'done',
    title: 'Concluído',
    emptyMessage: 'As tarefas finalizadas aparecem aqui.',
  },
];

function defaultColumns(): KanbanColumn[] {
  return DEFAULT_COLUMNS.map((column) => ({ ...column }));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isOldStatus(value: unknown): value is string {
  return value === 'new' || value === 'inProgress' || value === 'done';
}

function isColumn(value: unknown): value is KanbanColumn {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof value['emptyMessage'] === 'string'
  );
}

function isBoard(value: unknown): value is KanbanBoard {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    Array.isArray(value['columns']) &&
    value['columns'].every(isColumn) &&
    value['columns'].length > 0
  );
}

function isTask(value: unknown): value is KanbanTask {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['boardId'] === 'string' &&
    typeof value['title'] === 'string' &&
    typeof value['columnId'] === 'string'
  );
}

@Injectable({ providedIn: 'root' })
export class KanbanStore {
  private readonly state = signal<KanbanState>(this.loadState());

  readonly boards = computed(() => this.state().boards);
  readonly activeBoard = computed(() => {
    const state = this.state();
    return state.boards.find((board) => board.id === state.activeBoardId) ?? state.boards[0];
  });
  readonly taskCount = computed(() => {
    const state = this.state();
    return state.tasks.filter((task) => task.boardId === state.activeBoardId).length;
  });
  readonly activeTasks = computed(() => {
    const state = this.state();
    return state.tasks.filter((task) => task.boardId === state.activeBoardId);
  });
  readonly plannedTasks = computed(() => this.activeTasks()
    .map((task, index) => ({ task, index }))
    .filter(({ task }) => {
      const start = civilDay(task.startDate ?? '');
      const end = civilDay(task.endDate ?? '');
      return start !== null && end !== null && end >= start;
    })
    .sort((a, b) => (a.task.startDate ?? '').localeCompare(b.task.startDate ?? '') || a.index - b.index)
    .map(({ task }) => task));
  readonly undatedTasks = computed(() => {
    const plannedIds = new Set(this.plannedTasks().map((task) => task.id));
    return this.activeTasks().filter((task) => !plannedIds.has(task.id));
  });

  columnTitle(columnId: string): string {
    return this.activeBoard().columns.find((column) => column.id === columnId)?.title ?? 'Coluna desconhecida';
  }

  updateTaskDates(id: string, startDate: string, endDate: string): DateSaveResult {
    if (Object.keys(dateErrors(startDate, endDate)).length) return 'invalid';
    const state = this.state();
    if (!state.tasks.some((task) => task.id === id && task.boardId === state.activeBoardId)) return 'not-found';
    const next = {
      ...state,
      tasks: state.tasks.map((task) => task.id === id && task.boardId === state.activeBoardId
        ? { ...task, startDate: startDate || undefined, endDate: endDate || undefined }
        : task),
    };
    return this.saveState(next) ? 'saved' : 'storage-error';
  }

  tasksFor(columnId: string): KanbanTask[] {
    const state = this.state();
    return state.tasks.filter(
      (task) => task.boardId === state.activeBoardId && task.columnId === columnId,
    );
  }

  createBoard(name: string): boolean {
    const cleanName = name.trim().slice(0, 60);

    if (!cleanName) {
      return false;
    }

    const board: KanbanBoard = {
      id: crypto.randomUUID(),
      name: cleanName,
      columns: defaultColumns(),
    };
    const state = this.state();
    this.saveState({
      boards: [...state.boards, board],
      activeBoardId: board.id,
      tasks: state.tasks,
    });
    return true;
  }

  selectBoard(boardId: string): void {
    const state = this.state();

    if (boardId === state.activeBoardId || !state.boards.some((board) => board.id === boardId)) {
      return;
    }

    this.saveState({ ...state, activeBoardId: boardId });
  }

  addColumn(title: string): boolean {
    const cleanTitle = title.trim().slice(0, 60);

    if (!cleanTitle) {
      return false;
    }

    const state = this.state();
    const column: KanbanColumn = {
      id: crypto.randomUUID(),
      title: cleanTitle,
      emptyMessage: 'Adicione ou mova tarefas para esta coluna.',
    };

    this.saveState({
      ...state,
      boards: state.boards.map((board) =>
        board.id === state.activeBoardId
          ? { ...board, columns: [...board.columns, column] }
          : board,
      ),
    });
    return true;
  }

  renameColumn(columnId: string, title: string): boolean {
    const cleanTitle = title.trim().slice(0, 60);
    const state = this.state();
    const board = state.boards.find((item) => item.id === state.activeBoardId);

    if (!cleanTitle || !board?.columns.some((column) => column.id === columnId)) {
      return false;
    }

    if (board.columns.find((column) => column.id === columnId)?.title === cleanTitle) {
      return true;
    }

    this.saveState({
      ...state,
      boards: state.boards.map((item) =>
        item.id === board.id
          ? {
              ...item,
              columns: item.columns.map((column) =>
                column.id === columnId ? { ...column, title: cleanTitle } : column,
              ),
            }
          : item,
      ),
    });
    return true;
  }

  removeColumn(columnId: string): boolean {
    const state = this.state();
    const board = state.boards.find((item) => item.id === state.activeBoardId);

    if (!board || board.columns.length <= 1) {
      return false;
    }

    const index = board.columns.findIndex((column) => column.id === columnId);

    if (index < 0) {
      return false;
    }

    const columns = board.columns.filter((column) => column.id !== columnId);
    const destinationId = (board.columns[index - 1] ?? board.columns[index + 1]).id;

    this.saveState({
      ...state,
      boards: state.boards.map((item) => (item.id === board.id ? { ...item, columns } : item)),
      tasks: state.tasks.map((task) =>
        task.boardId === board.id && task.columnId === columnId
          ? { ...task, columnId: destinationId }
          : task,
      ),
    });
    return true;
  }

  addTask(title: string, columnId: string): boolean {
    const cleanTitle = title.trim();
    const state = this.state();
    const activeBoard = state.boards.find((board) => board.id === state.activeBoardId);

    if (!cleanTitle || !activeBoard?.columns.some((column) => column.id === columnId)) {
      return false;
    }

    this.saveState({
      ...state,
      tasks: [
        ...state.tasks,
        { id: crypto.randomUUID(), boardId: state.activeBoardId, title: cleanTitle, columnId },
      ],
    });
    return true;
  }

  moveTask(id: string, columnId: string): void {
    const state = this.state();
    const activeBoard = state.boards.find((board) => board.id === state.activeBoardId);

    if (
      !activeBoard?.columns.some((column) => column.id === columnId) ||
      !state.tasks.some(
        (task) =>
          task.id === id && task.boardId === state.activeBoardId && task.columnId !== columnId,
      )
    ) {
      return;
    }

    this.saveState({
      ...state,
      tasks: state.tasks.map((task) => (task.id === id ? { ...task, columnId } : task)),
    });
  }

  private loadState(): KanbanState {
    return (
      this.readCurrentState(this.readJson(STORAGE_KEY)) ??
      this.readPreviousState(this.readJson(PREVIOUS_BOARDS_KEY)) ??
      this.defaultState()
    );
  }

  private readCurrentState(value: unknown): KanbanState | null {
    if (!isRecord(value) || !Array.isArray(value['boards']) || !Array.isArray(value['tasks'])) {
      return null;
    }

    const boards = value['boards'].filter(isBoard);

    if (boards.length === 0) {
      return null;
    }

    const validColumns = new Set(
      boards.flatMap((board) => board.columns.map((column) => board.id + ':' + column.id)),
    );
    const tasks = value['tasks']
      .filter(isTask)
      .filter((task) => validColumns.has(task.boardId + ':' + task.columnId))
      .map((task) => ({
        ...task,
        startDate: typeof task.startDate === 'string' ? task.startDate : undefined,
        endDate: typeof task.endDate === 'string' ? task.endDate : undefined,
      }));
    const activeBoardId = boards.some((board) => board.id === value['activeBoardId'])
      ? (value['activeBoardId'] as string)
      : boards[0].id;

    return { boards, activeBoardId, tasks };
  }

  private readPreviousState(value: unknown): KanbanState | null {
    if (!isRecord(value) || !Array.isArray(value['boards']) || !Array.isArray(value['tasks'])) {
      return null;
    }

    const oldBoards = value['boards'].filter(
      (board) =>
        isRecord(board) && typeof board['id'] === 'string' && typeof board['name'] === 'string',
    );

    if (oldBoards.length === 0) {
      return null;
    }

    const boards: KanbanBoard[] = oldBoards.map((board) => ({
      id: board['id'] as string,
      name: board['name'] as string,
      columns: defaultColumns(),
    }));
    const boardIds = new Set(boards.map((board) => board.id));
    const tasks: KanbanTask[] = value['tasks']
      .filter(
        (task) =>
          isRecord(task) &&
          typeof task['id'] === 'string' &&
          typeof task['boardId'] === 'string' &&
          typeof task['title'] === 'string' &&
          isOldStatus(task['status']) &&
          boardIds.has(task['boardId'] as string),
      )
      .map((task) => ({
        id: task['id'] as string,
        boardId: task['boardId'] as string,
        title: task['title'] as string,
        columnId: task['status'] as string,
      }));
    const activeBoardId = boardIds.has(value['activeBoardId'] as string)
      ? (value['activeBoardId'] as string)
      : boards[0].id;

    return { boards, activeBoardId, tasks };
  }

  private defaultState(): KanbanState {
    const board: KanbanBoard = {
      id: DEFAULT_BOARD_ID,
      name: 'Meu quadro',
      columns: defaultColumns(),
    };
    const legacy = this.readJson(LEGACY_TASKS_KEY);
    const tasks: KanbanTask[] = Array.isArray(legacy)
      ? legacy
          .filter(
            (task) =>
              isRecord(task) &&
              typeof task['id'] === 'string' &&
              typeof task['title'] === 'string' &&
              isOldStatus(task['status']),
          )
          .map((task) => ({
            id: task['id'] as string,
            boardId: board.id,
            title: task['title'] as string,
            columnId: task['status'] as string,
          }))
      : [];

    return { boards: [board], activeBoardId: board.id, tasks };
  }

  private readJson(key: string): unknown {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') as unknown;
    } catch {
      return null;
    }
  }

  private saveState(state: KanbanState): boolean {
    this.state.set(state);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      // The board still works in memory when browser storage is unavailable.
      return false;
    }
  }
}
