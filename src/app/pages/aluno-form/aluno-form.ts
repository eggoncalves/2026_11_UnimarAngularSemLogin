import { Component, OnInit, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AlunoService } from '../../services/aluno-service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-aluno-form',
  styleUrl: './aluno-form.scss',
  templateUrl: './aluno-form.html',
})
export class AlunoForm implements OnInit {
  private readonly alunoService = inject(AlunoService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  // Vem da rota "alunos/:id/editar". Vazio = cadastro de um aluno novo.
  readonly id = input<string>();

  // Mesmas validações das regras do Firestore
  protected readonly form = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    matricula: ['', [Validators.required, Validators.maxLength(50)]],
    idade: [18, [Validators.required, Validators.min(0), Validators.max(150), Validators.pattern(/^\d+$/)]],
  });

  protected readonly salvando = signal(false);
  protected readonly erro = signal('');

  // Na edição, carrega os dados do aluno no formulário
  async ngOnInit() {
    const id = this.id();
    if (!id) {
      return;
    }
    try {
      const aluno = await this.alunoService.buscar(id);
      if (aluno) {
        this.form.patchValue(aluno);
      } else {
        this.erro.set('Aluno não encontrado.');
      }
    } catch (erro) {
      this.erro.set('Erro ao carregar: ' + erro);
    }
  }

  // true quando o campo foi tocado e está inválido (deixa a borda vermelha)
  protected invalido(campo: string) {
    const controle = this.form.get(campo);
    return !!controle && controle.touched && controle.invalid;
  }

  protected async salvar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // mostra os erros de todos os campos
      return;
    }

    const aluno = this.form.getRawValue();
    console.log('Salvando aluno:', aluno);
    
    const id = this.id();

    this.erro.set('');
    this.salvando.set(true);
    try {
      if (id) {
        await this.alunoService.atualizar(id, aluno);
      } else {
        await this.alunoService.adicionar(aluno);
      }
      // Não precisa avisar a lista: ela se atualiza sozinha pelo onSnapshot.
      await this.router.navigate(['/alunos']);
    } catch (erro) {
      this.erro.set('Erro ao salvar: ' + erro);
    } finally {
      this.salvando.set(false);
    }
  }
}