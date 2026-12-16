import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Login } from './login';
import { Players } from './players';

@Component({
  selector: 'app-root',
  imports: [MatButtonModule, Login, Players],
  template: `
    @if (token()) {
      <header><strong>Focista-nyilvántartó</strong><button mat-button (click)="logout()">Kijelentkezés</button></header>
      <main><app-players [token]="token()" (expired)="logout()" /></main>
    } @else {
      <app-login (loggedIn)="login($event)" />
    }`
})
export class App {
  token = signal(sessionStorage.getItem('token') ?? '');
  login(t: string) { sessionStorage.setItem('token', t); this.token.set(t); }
  logout() { sessionStorage.removeItem('token'); this.token.set(''); }
}
