import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';

interface Player { licenseId: string; name: string; position: string; shirtNumber: number; goals: number; }

@Component({
  selector: 'app-players',
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatInputModule, MatTableModule],
  template: `
    <mat-card>
      <h2>Új játékos</h2>
      <form [formGroup]="form" #f="ngForm" (ngSubmit)="add(f)">
        <div class="grid">
          @for (field of fields; track field.key) {
            <mat-form-field>
              <mat-label>{{ field.label }}</mat-label>
              <input matInput [formControlName]="field.key">
              <mat-error>{{ field.hint }}</mat-error>
            </mat-form-field>
          }
        </div>
        <button mat-flat-button type="submit">Játékos hozzáadása</button>
        <p role="status">{{ message() }}</p>
      </form>
    </mat-card>
    <mat-card>
      <h2>Játékosok ({{ players().length }})</h2>
      <div class="table">
        <table mat-table [dataSource]="players()">
          @for (field of fields; track field.key) {
            <ng-container [matColumnDef]="field.key">
              <th mat-header-cell *matHeaderCellDef>{{ field.label }}</th>
              <td mat-cell *matCellDef="let p">{{ p[field.key] }}</td>
            </ng-container>
          }
          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>
      </div>
      @if (!players().length) { <p>Még nincs játékos. Vidd fel az elsőt a fenti űrlapon.</p> }
    </mat-card>`
})
export class Players implements OnInit {
  private http = inject(HttpClient);
  token = input.required<string>();
  expired = output<void>();
  players = signal<Player[]>([]);
  message = signal('');

  fields = [
    { key: 'licenseId', label: 'Igazolásszám', hint: '3–20 karakter: betű, szám, kötőjel' },
    { key: 'name', label: 'Név', hint: 'Legalább 2 karakter' },
    { key: 'position', label: 'Poszt', hint: 'Kötelező mező' },
    { key: 'shirtNumber', label: 'Mezszám', hint: 'Egész szám 1 és 99 között' },
    { key: 'goals', label: 'Gólok száma', hint: 'Egész számot adj meg (0 vagy több)' }
  ];
  columns = this.fields.map(f => f.key);

  form = inject(FormBuilder).nonNullable.group({
    licenseId: ['', [Validators.required, Validators.pattern(/^\s*[A-Za-z0-9-]{3,20}\s*$/)]],
    name: ['', [Validators.required, Validators.minLength(2)]],
    position: ['', [Validators.required, Validators.pattern(/.*\S.*/)]],
    shirtNumber: ['', [Validators.required, Validators.pattern(/^[1-9]\d?$/)]],
    goals: ['', [Validators.required, Validators.pattern(/^\d+$/)]]
  });

  private get options() { return { headers: { Authorization: `Bearer ${this.token()}` } }; }

  ngOnInit() { this.load(); }

  load() {
    this.http.get<Player[]>('/api/players', this.options)
      .subscribe({ next: p => this.players.set(p), error: e => this.fail(e) });
  }

  add(directive: FormGroupDirective) {
    this.message.set('');
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const player = { ...v, shirtNumber: Number(v.shirtNumber), goals: Number(v.goals) };
    this.http.post('/api/players', player, this.options).subscribe({
      next: () => { directive.resetForm(); this.message.set('Játékos hozzáadva.'); this.load(); },
      error: e => this.fail(e)
    });
  }

  private fail(e: HttpErrorResponse) {
    if (e.status === 401) this.expired.emit();
    else this.message.set(e.error?.message ?? 'A szerver nem elérhető.');
  }
}
