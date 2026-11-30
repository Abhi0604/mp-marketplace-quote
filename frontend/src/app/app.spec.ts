import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';

import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let app: App;
  let http: HttpTestingController;

  const catalogue = {
    materials: [
      { code: 'aluminium-6061', name: 'Aluminium 6061' }
    ]
  };

  const quotes = {
    standard: {
      deliveryDays: 5,
      total: 338,
      unitPrice: 13.52,
      breakdown: {
        volumeCm3: 40,
        partsCost: 320,
        discount: 32,
        setupFee: 50,
        leadTimeMultiplier: 1
      }
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    app = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();

    http.expectOne('http://localhost:8000/catalogue')
      .flush(catalogue);
  });

  afterEach(() => {
    http.verify();
  });

  it('loads the catalogue and selects the first material', () => {
    expect(app.materials.length).toBe(1);
    expect(app.form.get('material')?.value)
      .toBe('aluminium-6061');
  });

  it('requests a quote after the form debounce', async () => {
    await new Promise(resolve => setTimeout(resolve, 450));

    const request = http.expectOne(
      'http://localhost:8000/quote'
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body.quantity).toBe(25);

    request.flush(quotes);

    expect(app.quotes['standard'].total).toBe(338);
    expect(app.loading).toBe(false);
  });

  it('rejects invalid quantities', () => {
    app.form.get('quantity')?.setValue(0);

    expect(app.form.invalid).toBe(true);
    expect(app.form.get('quantity')?.invalid).toBe(true);
  });

  it('shows an API error when quoting fails', async () => {
    await new Promise(resolve => setTimeout(resolve, 450));

    const request = http.expectOne(
      'http://localhost:8000/quote'
    );

    request.flush(
      { detail: 'Quote unavailable' },
      { status: 422, statusText: 'Unprocessable Entity' }
    );

    expect(app.error).toBe('Quote unavailable');
    expect(app.quotes).toEqual({});
  });
});