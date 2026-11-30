from decimal import Decimal, ROUND_HALF_UP

D = Decimal
CENT = D("0.01")

MATERIALS = {
    "aluminium-6061": {
        "name": "Aluminium 6061",
        "cost": D("0.12"),
    },
    "stainless-304": {
        "name": "Stainless Steel 304",
        "cost": D("0.30"),
    },
    "brass-c360": {
        "name": "Brass C360",
        "cost": D("0.25"),
    },
    "pom": {
        "name": "POM (Delrin)",
        "cost": D("0.06"),
    },
}

LEAD_TIMES = {
    "economy": {"days": 10, "multiplier": D("0.9")},
    "standard": {"days": 5, "multiplier": D("1.0")},
    "expedited": {"days": 2, "multiplier": D("1.5")},
}


def money(value):
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def calculate_quote(material, quantity, length, width, height):
    if material not in MATERIALS:
        raise ValueError("Unknown material")

    if quantity < 1:
        raise ValueError("Quantity must be at least 1")

    if min(length, width, height) <= 0:
        raise ValueError("Dimensions must be greater than zero")

    if length > 400 or width > 400 or height > 150:
        raise ValueError("Maximum size is 400 x 400 x 150 mm")

    volume = (
        D(str(length))
        * D(str(width))
        * D(str(height))
        / D("1000")
    )

    material_cost = volume * MATERIALS[material]["cost"]
    part_cost = material_cost + D("8.00")
    parts = part_cost * quantity

    if quantity >= 100:
        discount_rate = D("0.20")
    elif quantity >= 10:
        discount_rate = D("0.10")
    else:
        discount_rate = D("0")

    discount = parts * discount_rate
    subtotal = parts - discount + D("50.00")

    quotes = {}

    for option, details in LEAD_TIMES.items():
        total = money(subtotal * details["multiplier"])

        quotes[option] = {
            "deliveryDays": details["days"],
            "total": float(total),
            "unitPrice": float(money(total / quantity)),
            "breakdown": {
                "volumeCm3": float(volume),
                "materialCostPerPart": float(money(material_cost)),
                "machiningCostPerPart": 8.00,
                "partsCost": float(money(parts)),
                "discountRate": float(discount_rate),
                "discount": float(money(discount)),
                "setupFee": 50.00,
                "leadTimeMultiplier": float(
                    details["multiplier"]
                ),
            },
        }

    return quotes