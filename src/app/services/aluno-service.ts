import { Service } from '@angular/core';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';

import { db } from '../firebase';

// Coleção "Alunos" no Firestore (o mesmo nome usado pela API .NET)
const colecaoAlunos = collection(db, 'Alunos');

@Service()
export class AlunoService {
  // ===================== CRUD =====================

  // CREATE: cria um documento com ID gerado pelo Firestore
  async adicionar(aluno: 
    { 
        nome: string; 
        email: string; 
        matricula: string; 
        idade: number 
    }) {
    await addDoc(colecaoAlunos, {
      ...aluno,
      criadoEm: serverTimestamp(), // data/hora definida pelo servidor do Firebase
    });
  }    

  // UPDATE: altera os campos do aluno
  async atualizar(id: string, aluno: 
    { 
        nome: string; 
        email: string; 
        matricula: string; 
        idade: number 
    }) {
    await updateDoc(doc(colecaoAlunos, id), aluno);
  }  

  // DELETE: apaga o aluno
  async excluir(id: string) {
    await deleteDoc(doc(colecaoAlunos, id));
  }  

  // READ: busca um aluno pelo ID (usado na tela de edição)
  async buscar(id: string) {
    const documento = await getDoc(doc(colecaoAlunos, id));
    return documento.data(); // undefined se o aluno não existir
  }  

  // ============ LISTAGEM EM TEMPO REAL ============

  // onSnapshot abre um "ouvinte": chama aoReceber agora e DE NOVO
  // sempre que um aluno for criado, alterado ou excluído no banco.
  // Devolve uma função que, quando chamada, para de ouvir.
  ouvir(
    filtro: { 
      tipo: string; 
      texto: string; 
      idadeMin: number; 
      idadeMax: number; 
      idades: string; 
      limite: number 
    },
    aoReceber: (alunos: { 
        id: string; 
        nome: string; 
        email: string; 
        matricula: string; 
        idade: number 
    }[]) => void,
    aoFalhar: (erro: Error) => void,
  ) {
    const consulta = this.montarConsulta(filtro);

    return onSnapshot(
      consulta,
      (resultado) => {
        const alunos = resultado.docs.map((documento) => ({
          id: documento.id,
          nome: documento.data()['nome'],
          email: documento.data()['email'],
          matricula: documento.data()['matricula'],
          idade: documento.data()['idade'],
        }));
        aoReceber(alunos);
      },
      aoFalhar,
    );
  }

  // Transforma o filtro escolhido na tela em uma consulta do Firestore.
  // O comentário de cada caso mostra o equivalente em SQL.
  private montarConsulta(filtro: { 
    tipo: string; 
    texto: string; 
    idadeMin: number; 
    idadeMax: number; 
    idades: string; 
    limite: number 
  }) {
    console.log('Montando consulta com filtro:', filtro);



    // "19, 21" -> [19, 21]
    const idades = filtro.idades.split(',').map((idade) => Number(idade));

    switch (filtro.tipo) {
      case 'nomeComeca': // WHERE nome LIKE 'texto%'
        return query(colecaoAlunos, where('nome', '>=', filtro.texto), where('nome', '<=', filtro.texto + ''));
      case 'nomeIgual': // WHERE nome = texto
        return query(colecaoAlunos, where('nome', '==', filtro.texto));
      case 'nomeDiferente': // WHERE nome <> texto
        return query(colecaoAlunos, where('nome', '!=', filtro.texto));
      case 'idadeEntre': // WHERE idade > min AND idade <= max
        return query(colecaoAlunos, where('idade', '>', filtro.idadeMin), where('idade', '<=', filtro.idadeMax));
      case 'idadeEm': // WHERE idade IN (...)
        return query(colecaoAlunos, where('idade', 'in', idades));
      case 'idadeForaDe': // WHERE idade NOT IN (...)
        return query(colecaoAlunos, where('idade', 'not-in', idades));
      case 'ordemDesc': // ORDER BY nome DESC
        return query(colecaoAlunos, orderBy('nome', 'desc'));
      case 'limite': // ORDER BY nome LIMIT n
        return query(colecaoAlunos, orderBy('nome'), limit(filtro.limite));
      default: // 'todos': ORDER BY nome
        return query(colecaoAlunos, orderBy('nome'));
    }
  }









}
