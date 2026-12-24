import { Routes } from '@angular/router';
import { KanbanBoardComponent } from './modules/kanban/components/kanban-board/kanban-board.component';
import { PropostasComponent } from './modules/propostas/propostas.component';

export const routes: Routes = [
  { path: '', component: KanbanBoardComponent, pathMatch: 'full' },
  { path: 'propostas', component: PropostasComponent },
  { path: '**', redirectTo: '' },
];
