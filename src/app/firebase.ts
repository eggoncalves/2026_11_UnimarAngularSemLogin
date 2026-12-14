import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../environments/environment';

// Conecta o app ao projeto do Firebase (dados copiados do console)
const app = initializeApp(environment.firebase);

const auth = getAuth(app);

// Banco de dados Cloud Firestore
export const db = getFirestore(app);

// As regras do Firestore só liberam acesso para usuários autenticados.
// O login anônimo cria um usuário sem pedir e-mail nem senha.
// Esta função roda UMA vez, quando o app inicia (veja app.config.ts).
export async function entrarAnonimo() {
  try {
    await auth.authStateReady(); // espera o Firebase verificar se já existe um login salvo
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
  } catch (erro) {
    alert('Não foi possível entrar no Firebase: ' + erro);
  }
}