from decimal import Decimal, ROUND_HALF_UP

def calculate_fee(amount):
    amount = Decimal(str(amount))

    if amount < Decimal("10") or amount > Decimal("1000"):
        raise ValueError("Transfer amount must be between $10 and $1000")

    fee = max(amount * Decimal("0.03"), Decimal("2.00"))

    return fee.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
