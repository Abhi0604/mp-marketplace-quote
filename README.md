# MP Marketplace Quote

An instant CNC part quotation application built with FastAPI and Angular.

## Features

- Material, dimension, and quantity configuration
- Live quotes for Economy, Standard, and Expedited delivery
- Total price, unit price, delivery date, and selected quote breakdown
- Backend validation and quantity discounts

## Prerequisites

- Python 3.8+
- Node.js and npm
- Git

## Run the backend

From the project root:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API: http://localhost:8000

API documentation: http://localhost:8000/docs

## Run the frontend

In a separate terminal, from the project root:

```bash
cd frontend
npm install
npm start
```

Open http://localhost:4200.

## Run tests

Backend:

```bash
cd backend
source .venv/bin/activate
python -m pytest -v
```

Frontend:

```bash
cd frontend
npm test
```

## API

- `GET /catalogue` — available materials, size limits, and lead times.
- `POST /quote` — returns all lead-time quotes for a configuration.

Example request:

```json
{
  "material": "aluminium-6061",
  "quantity": 25,
  "dimensionsMm": {
    "length": 50,
    "width": 40,
    "height": 20
  }
}
```

Expected Standard total: $338.00  
Expected Standard unit price: $13.52

## Design decisions

- The backend is the source of truth for pricing and validation.
- The fixed catalogue is stored in `backend/app/pricing.py`.
- Python Decimal is used for monetary calculations.
- Final totals and unit prices are rounded to cents using ROUND_HALF_UP.
- The frontend uses reactive forms, debouncing, and switchMap for live quotes.
- Delivery dates are calculated using calendar days from the current date.
- No database or authentication is required for this exercise.

## Trade-offs and future improvements

- The catalogue is in code rather than a database.
- The API URL is currently configured for local development.
- Additional frontend integration tests and deployment configuration would be added with more time.