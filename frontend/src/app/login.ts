import { Component, inject, output, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatInputModule],
  template: `
    <mat-card class="login">
      <h1>Bejelentkezés</h1>
      <form class="column" [formGroup]="form" (ngSubmit)="submit()">
        <mat-form-field><mat-label>Név</mat-label><input matInput formControlName="username"></mat-form-field>
        <mat-form-field><mat-label>Jelszó</mat-label><input matInput type="password" formControlName="password"></mat-form-field>
        @if (error()) { <p class="error">{{ error() }}</p> }
        <button mat-flat-button type="submit" [disabled]="form.invalid">Bejelentkezés</button>
      </form>
    </mat-card>`
})
export class Login {
  private http = inject(HttpClient);
  loggedIn = output<string>();
  error = signal('');
  form = inject(FormBuilder).nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  submit() {
    this.http.post<{ token: string }>('/api/login', this.form.getRawValue()).subscribe({
      next: r => this.loggedIn.emit(r.token),
      error: e => this.error.set(e.error?.message ?? 'A szerver nem elérhető.')
    });
  }
}
