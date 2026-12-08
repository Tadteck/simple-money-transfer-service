from django.contrib import admin
from django.urls import path
from transfers import views

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health", views.health),
    path("transfers", views.create_transfer),
    path("transfers/<int:transfer_id>", views.transfer_detail),
    path("transfers/<int:transfer_id>/cancel", views.cancel_transfer),
    path("customers/<int:customer_id>/transfers", views.customer_transfers),
]