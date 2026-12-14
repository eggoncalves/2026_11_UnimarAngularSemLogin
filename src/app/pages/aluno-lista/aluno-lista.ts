import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AlunoService } from '../../services/aluno-service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-aluno-lista',
  styleUrl: './aluno-lista.scss',
  templateUrl: './aluno-lista.html',
})
export class AlunoLista implements OnInit, OnDestroy {
  private readonly alunoService = inject(AlunoService);
  private readonly fb = inject(NonNullableFormBuilder);

  // Opções do <select> de filtro: "valor" vai para o código, "rotulo" aparece na tela
  protected readonly opcoesFiltro = [
    { valor: 'todos', rotulo: 'Todos (ordem A → Z)' },
    { valor: 'nomeComeca', rotulo: 'Nome começa com' },
    { valor: 'nomeIgual', rotulo: 'Nome igual a' },
    { valor: 'nomeDiferente', rotulo: 'Nome diferente de' },
    { valor: 'idadeEntre', rotulo: 'Idade entre' },
    { valor: 'idadeEm', rotulo: 'Idade está na lista' },
    { valor: 'idadeForaDe', rotulo: 'Idade não está na lista' },
    { valor: 'ordemDesc', rotulo: 'Todos (ordem Z → A)' },
    { valor: 'limite', rotulo: 'Primeiros N (ordem A → Z)' },
  ];

  // Campos do formulário de filtro (com os valores iniciais)
  protected readonly formFiltro = this.fb.group({
    tipo: 'todos',
    texto: '',
    idadeMin: 18,
    idadeMax: 25,
    idades: '19, 21',
    limite: 5,
  });

  // signal: quando o valor muda, a tela é atualizada automaticamente
  protected readonly alunos = signal<{ 
    id: string; 
    nome: string; 
    email: string; 
    matricula: string; 
    idade: number 
  }[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal('');

  // Função devolvida pelo onSnapshot; chamá-la desliga o tempo real
  private pararDeOuvir?: () => void;

  // Ao abrir a tela: começa a ouvir os alunos
  ngOnInit() {
    this.aplicarFiltro();
  }

  // Ao sair da tela: para de ouvir (senão a conexão fica aberta)
  ngOnDestroy() {
    this.pararDeOuvir?.();
  }

  protected aplicarFiltro() {
    this.pararDeOuvir?.(); // desliga o ouvinte do filtro anterior
    this.carregando.set(true);
    this.erro.set('');

    try {
      this.pararDeOuvir = this.alunoService.ouvir(
        this.formFiltro.getRawValue(), //Filtro
        // Chamado agora e a cada alteração no banco
        (alunos) => { //aoReceber
          this.alunos.set(alunos);
          this.carregando.set(false);
        },
        // Chamado se a consulta falhar (ex.: regras do Firestore ou índice faltando)
        (erro) => { //aoFalhar
          this.erro.set(erro.message);
          this.carregando.set(false);
        },
      );
    } catch (erro) {
      // Consulta recusada antes de ir ao banco (ex.: mais de 30 idades no "in" ou quantidade 0)
      this.erro.set('Filtro inválido: ' + erro);
      this.carregando.set(false);
    }
  }

  protected limparFiltro() {
    this.formFiltro.reset(); // volta aos valores iniciais
    this.aplicarFiltro();
  }

  protected async excluir(aluno: { id: string; nome: string }) {
    if (!confirm(`Excluir o aluno "${aluno.nome}"?`)) {
      return;
    }
    try {
      await this.alunoService.excluir(aluno.id);
      // Não precisa recarregar a lista: o onSnapshot avisa a exclusão sozinho.
    } catch (erro) {
      this.erro.set('Erro ao excluir: ' + erro);
    }
  }
}