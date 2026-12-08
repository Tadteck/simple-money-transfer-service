from rest_framework import serializers
from .models import Transfer, Customer, Recipient
from .fee import calculate_fee


class TransferCreateSerializer(serializers.Serializer):
    customerId = serializers.IntegerField()
    recipientId = serializers.IntegerField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)

    def validate(self, data):
        try:
            customer = Customer.objects.get(id=data["customerId"])
        except Customer.DoesNotExist:
            raise serializers.ValidationError({"customerId": "Customer does not exist."})

        try:
            recipient = Recipient.objects.get(
                id=data["recipientId"],
                customer=customer
            )
        except Recipient.DoesNotExist:
            raise serializers.ValidationError({
                "recipientId": "Recipient does not belong to this customer or does not exist."
            })

        try:
            fee = calculate_fee(data["amount"])
        except ValueError as error:
            raise serializers.ValidationError({"amount": str(error)})

        data["customer"] = customer
        data["recipient"] = recipient
        data["fee"] = fee
        data["total"] = data["amount"] + fee
        return data

    def create(self, validated_data):
        validated_data.pop("customerId")
        validated_data.pop("recipientId")

        return Transfer.objects.create(
            customer=validated_data["customer"],
            recipient=validated_data["recipient"],
            amount=validated_data["amount"],
            fee=validated_data["fee"],
            total=validated_data["total"],
            status=Transfer.Status.PENDING,
        )


class TransferSerializer(serializers.ModelSerializer):
    customerName = serializers.CharField(source="customer.full_name", read_only=True)
    recipientName = serializers.CharField(source="recipient.full_name", read_only=True)

    class Meta:
        model = Transfer
        fields = [
            "id", "customer", "customerName", "recipient",
            "recipientName", "amount", "fee", "total",
            "status", "created_at"
        ]