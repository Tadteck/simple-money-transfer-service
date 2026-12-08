from django.contrib.auth.models import User
from django.db import transaction
from rest_framework import serializers
from .models import Customer


class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")

        if Customer.objects.filter(email=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")

        return value

    @transaction.atomic
    def create(self, validated_data):
        email = validated_data["email"]

        user = User.objects.create_user(
            username=email,
            email=email,
            password=validated_data["password"],
            first_name=validated_data["fullName"]
        )

        Customer.objects.create(
            full_name=validated_data["fullName"],
            email=email
        )

        return user