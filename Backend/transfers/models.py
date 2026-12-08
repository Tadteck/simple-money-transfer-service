from django.db import models
from django.utils import timezone


class Customer(models.Model):
    id = models.BigAutoField(primary_key=True)
    full_name = models.CharField(max_length=100)
    email = models.EmailField(max_length=150, unique=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        managed = False
        db_table = "customers"

    def __str__(self):
        return self.full_name


class Recipient(models.Model):
    id = models.BigAutoField(primary_key=True)
    customer = models.ForeignKey(
        Customer,
        on_delete=models.DO_NOTHING,
        db_column="customer_id",
        related_name="recipients"
    )
    full_name = models.CharField(max_length=100)
    account_reference = models.CharField(max_length=50)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        managed = False
        db_table = "recipients"

    def __str__(self):
        return self.full_name


class Transfer(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PAID = "PAID", "Paid"
        FAILED = "FAILED", "Failed"
        CANCELLED = "CANCELLED", "Cancelled"

    id = models.BigAutoField(primary_key=True)
    customer = models.ForeignKey(
        Customer,
        on_delete=models.DO_NOTHING,
        db_column="customer_id",
        related_name="transfers"
    )
    recipient = models.ForeignKey(
        Recipient,
        on_delete=models.DO_NOTHING,
        db_column="recipient_id",
        related_name="transfers"
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    fee = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        managed = False
        db_table = "transfers"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Transfer {self.id} - {self.status}"