import { Routes } from '@angular/router';
import { AlunoForm } from './pages/aluno-form/aluno-form';
import { AlunoLista } from './pages/aluno-lista/aluno-lista';

export const routes: Routes = [
  { path: '', redirectTo: 'alunos', pathMatch: 'full' },
  { path: 'alunos', title: 'Alunos', component: AlunoLista },
  { path: 'alunos/novo', title: 'Novo aluno', component: AlunoForm },
  { path: 'alunos/:id/editar', title: 'Editar aluno', component: AlunoForm },
  { path: '**', redirectTo: 'alunos' },
];