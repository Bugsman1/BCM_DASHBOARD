from rest_framework import serializers
from .models import Transaction

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ['id', 'sender', 'receiver', 'code', 'amount', 'currency', 'transaction_type', 'status', 'transaction_date', 'description', 'created_at']

