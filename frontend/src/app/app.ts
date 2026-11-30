import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap
} from 'rxjs';

interface Material {
  code: string;
  name: string;
}

interface Catalogue {
  materials: Material[];
}

interface Quote {
  deliveryDays: number;
  total: number;
  unitPrice: number;
  breakdown: Record<string, number>;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  private api = 'http://localhost:8000';

  materials: Material[] = [];
  quotes: Record<string, Quote> = {};
  selected = 'standard';
  loading = false;
  error = '';

  form = this.fb.group({
    material: ['', Validators.required],
    length: [50, [Validators.required, Validators.min(0.01), Validators.max(400)]],
    width: [40, [Validators.required, Validators.min(0.01), Validators.max(400)]],
    height: [20, [Validators.required, Validators.min(0.01), Validators.max(150)]],
    quantity: [25, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]]
  });

  ngOnInit(): void {
    this.http.get<Catalogue>(`${this.api}/catalogue`).subscribe({
      next: data => {
        this.materials = data.materials;
        this.form.patchValue({ material: data.materials[0]?.code ?? '' });
      },
      error: () => {
        this.error = 'Could not load catalogue. Check the API.';
      }
    });

    this.form.valueChanges.pipe(
      startWith(this.form.getRawValue()),
      map(() => {
        this.quotes = {};
        this.error = '';
        this.loading = this.form.valid;
        return this.form.getRawValue();
      }),
      debounceTime(350),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      switchMap(value => {
        if (this.form.invalid) {
          this.loading = false;
          return of(null);
        }

        return this.http.post<Record<string, Quote>>(
          `${this.api}/quote`,
          {
            material: value.material,
            quantity: value.quantity,
            dimensionsMm: {
              length: value.length,
              width: value.width,
              height: value.height
            }
          }
        ).pipe(
          catchError(err => {
            this.error = typeof err.error?.detail === 'string'
              ? err.error.detail
              : 'Could not calculate quote.';
            return of(null);
          })
        );
      })
    ).subscribe(result => {
      this.loading = false;
      this.quotes = result ?? {};
    });
  }

  get selectedQuote(): Quote | undefined {
    return this.quotes[this.selected];
  }

  deliveryDate(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString();
  }
}