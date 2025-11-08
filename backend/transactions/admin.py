from django.contrib import admin
from .models import Transaction

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['id', 'code', 'sender', 'receiver', 'amount', 'currency', 'transaction_type', 'status', 'transaction_date']
    list_filter = ['status', 'transaction_type', 'currency', 'transaction_date']
    search_fields = ['code', 'description']
    readonly_fields = ['created_at']
    ordering = ['-transaction_date']
