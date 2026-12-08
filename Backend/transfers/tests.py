from unittest.mock import patch, Mock
from django.test import SimpleTestCase
from rest_framework.test import APIClient


class TransferAPITests(SimpleTestCase):
    def setUp(self):
        self.client = APIClient()

    @patch("transfers.serializers.Customer.objects.get")
    @patch("transfers.serializers.Recipient.objects.get")
    def test_rejects_amount_below_minimum(self, mock_recipient, mock_customer):
        mock_customer.return_value = Mock()
        mock_recipient.return_value = Mock()

        response = self.client.post(
            "/transfers",
            {"customerId": 1, "recipientId": 1, "amount": "5.00"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("amount", response.data)

    @patch("transfers.views.get_object_or_404")
    @patch("transfers.views.Transfer.objects.filter")
    def test_lists_customer_transfers(self, mock_filter, mock_get_object):
        mock_get_object.return_value = Mock()
        mock_filter.return_value = []

        response = self.client.get("/customers/1/transfers")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, [])