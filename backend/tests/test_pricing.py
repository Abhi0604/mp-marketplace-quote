import pytest

from app.pricing import calculate_quote


def test_worked_example():
    quotes = calculate_quote(
        "aluminium-6061", 25, 50, 40, 20
    )

    assert quotes["standard"]["total"] == 338.00
    assert quotes["standard"]["unitPrice"] == 13.52
    assert quotes["standard"]["breakdown"]["volumeCm3"] == 40.0


def test_lead_times():
    quotes = calculate_quote(
        "aluminium-6061", 25, 50, 40, 20
    )

    assert quotes["economy"]["total"] == 304.20
    assert quotes["expedited"]["total"] == 507.00


@pytest.mark.parametrize(
    "quantity, expected_discount",
    [(1, 0), (9, 0), (10, 0.10), (99, 0.10), (100, 0.20)],
)
def test_quantity_discounts(quantity, expected_discount):
    quotes = calculate_quote(
        "aluminium-6061", quantity, 50, 40, 20
    )

    assert (
        quotes["standard"]["breakdown"]["discountRate"]
        == expected_discount
    )


def test_unknown_material():
    with pytest.raises(ValueError):
        calculate_quote("unknown", 1, 50, 40, 20)


def test_zero_dimension():
    with pytest.raises(ValueError):
        calculate_quote("pom", 1, 0, 40, 20)


def test_oversized_part():
    with pytest.raises(ValueError):
        calculate_quote("pom", 1, 401, 40, 20)