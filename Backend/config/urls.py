from django.contrib import admin
from django.urls import path

from transfers import views

urlpatterns = [
    path("admin/", admin.site.urls),

    path("health", views.health, name="health"),

    path("transfers", views.create_transfer, name="create_transfer"),
    path("transfers/<int:transfer_id>", views.transfer_detail, name="transfer_detail"),
    path("transfers/<int:transfer_id>/cancel", views.cancel_transfer, name="cancel_transfer"),

    path("customers/<int:customer_id>/transfers", views.customer_transfers, name="customer_transfers"),
    path("customers/me", views.current_customer, name="current_customer"),
    path("recipients", views.create_recipient, name="create_recipient"),

    # Authentication
    path("auth/register", views.register, name="register"),
    path("auth/login", views.login, name="login"),
]