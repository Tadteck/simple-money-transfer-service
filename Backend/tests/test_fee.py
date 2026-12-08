import unittest
from decimal import Decimal
from transfers.fee import calculate_fee


class FeeCalculationTests(unittest.TestCase):

    def test_minimum_fee(self):
        self.assertEqual(calculate_fee(10), Decimal("2.00"))

    def test_fee_for_50(self):
        self.assertEqual(calculate_fee(50), Decimal("2.00"))

    def test_fee_for_66_67(self):
        self.assertEqual(calculate_fee(66.67), Decimal("2.00"))

    def test_fee_for_100(self):
        self.assertEqual(calculate_fee(100), Decimal("3.00"))

    def test_fee_for_1000(self):
        self.assertEqual(calculate_fee(1000), Decimal("30.00"))

    def test_reject_amount_below_minimum(self):
        with self.assertRaises(ValueError):
            calculate_fee(5)

    def test_reject_amount_above_maximum(self):
        with self.assertRaises(ValueError):
            calculate_fee(1001)


if __name__ == "__main__":
    unittest.main()
