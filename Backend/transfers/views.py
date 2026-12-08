from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.contrib.auth import authenticate
from django.db import connection, DatabaseError
from django.shortcuts import get_object_or_404

from .models import Transfer, Customer, Recipient
from .serializers import TransferCreateSerializer, TransferSerializer
from .auth_serializers import RegisterSerializer


@api_view(["GET"])
def health(request):
    try:
        connection.ensure_connection()
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return Response({"status": "ok"})
    except DatabaseError:
        return Response(
            {"status": "error", "message": "Database unavailable"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )


@api_view(["POST"])
def create_transfer(request):
    serializer = TransferCreateSerializer(data=request.data)

    if serializer.is_valid():
        transfer = serializer.save()
        return Response(
            TransferSerializer(transfer).data,
            status=status.HTTP_201_CREATED
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET"])
def transfer_detail(request, transfer_id):
    transfer = get_object_or_404(Transfer, id=transfer_id)
    return Response(TransferSerializer(transfer).data)


@api_view(["PATCH"])
def cancel_transfer(request, transfer_id):
    transfer = get_object_or_404(Transfer, id=transfer_id)

    if transfer.status != Transfer.Status.PENDING:
        return Response(
            {"error": "Only pending transfers can be cancelled."},
            status=status.HTTP_409_CONFLICT
        )

    transfer.status = Transfer.Status.CANCELLED
    Transfer.objects.filter(id=transfer.id).update(status=Transfer.Status.CANCELLED)

    return Response(TransferSerializer(transfer).data)


@api_view(["GET"])
def customer_transfers(request, customer_id):
    customer = get_object_or_404(Customer, id=customer_id)
    transfers = Transfer.objects.filter(customer=customer)

    selected_status = request.query_params.get("status")

    if selected_status:
        valid_statuses = Transfer.Status.values
        if selected_status not in valid_statuses:
            return Response(
                {"error": "Invalid status filter."},
                status=status.HTTP_400_BAD_REQUEST
            )
        transfers = transfers.filter(status=selected_status)

    return Response(TransferSerializer(transfers, many=True).data)

@api_view(["POST"])
def register(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        refresh = RefreshToken.for_user(user)

        return Response({
            "message": "Registration successful",
            "user": {
                "id": user.id,
                "fullName": user.first_name,
                "email": user.email
            },
            "access": str(refresh.access_token),
            "refresh": str(refresh)
        }, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["POST"])
def login(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response(
            {"error": "Email and password are required"},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = authenticate(username=email, password=password)

    if user is None:
        return Response(
            {"error": "Invalid email or password"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    refresh = RefreshToken.for_user(user)

    return Response({
        "message": "Login successful",
        "user": {
            "id": user.id,
            "fullName": user.first_name,
            "email": user.email
        },
        "access": str(refresh.access_token),
        "refresh": str(refresh)
    }, status=status.HTTP_200_OK)


@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def current_customer(request):
    try:
        customer = Customer.objects.get(email=request.user.email)
    except Customer.DoesNotExist:
        return Response({"error": "Customer profile not found."}, status=status.HTTP_404_NOT_FOUND)

    recipients = Recipient.objects.filter(customer=customer).order_by("full_name")
    return Response({
        "id": customer.id,
        "fullName": customer.full_name,
        "email": customer.email,
        "recipients": [
            {
                "id": recipient.id,
                "fullName": recipient.full_name,
                "accountReference": recipient.account_reference,
            }
            for recipient in recipients
        ],
    })


@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def create_recipient(request):
    try:
        customer = Customer.objects.get(email=request.user.email)
    except Customer.DoesNotExist:
        return Response({"error": "Customer profile not found."}, status=status.HTTP_404_NOT_FOUND)

    full_name = request.data.get("fullName", "").strip()
    account_reference = request.data.get("accountReference", "").strip()

    if not full_name or not account_reference:
        return Response(
            {"error": "Recipient name and account reference are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    recipient = Recipient.objects.create(
        customer=customer,
        full_name=full_name,
        account_reference=account_reference,
    )
    return Response({
        "id": recipient.id,
        "fullName": recipient.full_name,
        "accountReference": recipient.account_reference,
    }, status=status.HTTP_201_CREATED)