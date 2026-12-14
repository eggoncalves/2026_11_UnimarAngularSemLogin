import { ApplicationConfig, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { entrarAnonimo } from './firebase';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // withComponentInputBinding: o ":id" da rota chega no input() "id" do componente
    provideRouter(routes, withComponentInputBinding()),

    // Faz o login anônimo no Firebase antes de abrir a primeira tela
    provideAppInitializer(() => entrarAnonimo()),
  ]
};
