from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.pricing import MATERIALS, LEAD_TIMES, calculate_quote


app = FastAPI(title="Marketplace Quote API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Dimensions(BaseModel):
    length: float = Field(gt=0, le=400)
    width: float = Field(gt=0, le=400)
    height: float = Field(gt=0, le=150)


class QuoteRequest(BaseModel):
    material: str
    quantity: int = Field(ge=1)
    dimensionsMm: Dimensions


@app.get("/catalogue")
def catalogue():
    return {
        "materials": [
            {"code": code, "name": data["name"]}
            for code, data in MATERIALS.items()
        ],
        "leadTimes": {
            code: {"deliveryDays": data["days"]}
            for code, data in LEAD_TIMES.items()
        },
        "maxSizeMm": {
            "length": 400,
            "width": 400,
            "height": 150,
        },
    }


@app.post("/quote")
def quote(request: QuoteRequest):
    try:
        return calculate_quote(
            request.material,
            request.quantity,
            request.dimensionsMm.length,
            request.dimensionsMm.width,
            request.dimensionsMm.height,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        )