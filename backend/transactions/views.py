from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_GET
from django.utils.dateparse import parse_datetime
from django.db.models import Q, Count, Avg
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Transaction
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .serializers import TransactionSerializer
import time

# Create your views here.

@require_GET
def health(request):
    return JsonResponse({"status": "ok"})

@require_GET
def transactions_list(request):
    qs = Transaction.objects.all().order_by("-transaction_date")

    # Optional filters: date_from, date_to (ISO), type, status, sender, receiver
    date_from = request.GET.get("date_from")
    date_to = request.GET.get("date_to")
    txn_type = request.GET.get("type")
    status = request.GET.get("status")
    sender = request.GET.get("sender")
    receiver = request.GET.get("receiver")

    if txn_type:
        qs = qs.filter(transaction_type=txn_type)
    if status:
        qs = qs.filter(status=status)
    if sender:
        qs = qs.filter(sender=sender)
    if receiver:
        qs = qs.filter(receiver=receiver)
    if date_from:
        dt = parse_datetime(date_from)
        if dt:
            qs = qs.filter(transaction_date__gte=dt)
    if date_to:
        dt = parse_datetime(date_to)
        if dt:
            qs = qs.filter(transaction_date__lte=dt)

    results = [
        {
            "id": tx.id,
            "sender": tx.sender,
            "receiver": tx.receiver,
            "code": tx.code,
            "amount": float(tx.amount),
            "currency": tx.currency,
            "transaction_type": tx.transaction_type,
            "status": tx.status,
            "transaction_date": tx.transaction_date.isoformat(),
            "description": tx.description,
            "created_at": tx.created_at.isoformat(),
        }
        for tx in qs
    ]
    return JsonResponse({"count": qs.count(), "results": results})

@require_GET
def latest_transaction(request):
    """Get the most recent transaction for real-time updates"""
    try:
        latest = Transaction.objects.order_by('-transaction_date').first()
        if latest:
            transaction_data = {
                "id": latest.id,
                "sender": latest.sender,
                "receiver": latest.receiver,
                "code": latest.code,
                "amount": float(latest.amount),
                "currency": latest.currency,
                "transaction_type": latest.transaction_type,
                "status": latest.status,
                "transaction_date": latest.transaction_date.isoformat(),
                "description": latest.description,
                "created_at": latest.created_at.isoformat(),
            }
            return JsonResponse({"transaction": transaction_data})
        else:
            return JsonResponse({"transaction": None})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

@api_view(['GET'])
def test_websocket(request):
    """Test endpoint to verify backend is accessible"""
    return Response({
        'status': 'success',
        'message': 'Backend is accessible',
        'websocket_url': 'ws://localhost:8000/ws/transactions/',
        'timestamp': timezone.now().isoformat()
    })

@api_view(['GET'])
def performance_metrics(request):
    """Get performance metrics including Tx/Hour"""
    try:
        now = timezone.now()
        one_hour_ago = now - timedelta(hours=1)
        
        # Total transactions
        total_transactions = Transaction.objects.count()
        
        # Transactions in the last hour
        hourly_transactions = Transaction.objects.filter(
            transaction_date__gte=one_hour_ago
        ).count()
        
        # Success rate (completed transactions)
        completed_transactions = Transaction.objects.filter(status='completed').count()
        success_rate = (completed_transactions / total_transactions * 100) if total_transactions > 0 else 0
        
        # Average amount
        avg_amount = Transaction.objects.aggregate(avg_amount=Avg('amount'))['avg_amount'] or 0
        
        metrics = {
            'total': total_transactions,
            'tx_per_hour': hourly_transactions,
            'success_rate': round(success_rate, 1),
            'average_amount': float(avg_amount) if avg_amount else 0,
            'last_updated': now.isoformat()
        }
        
        return Response(metrics)
        
    except Exception as e:
        return Response({
            'status': 'error',
            'message': f'Failed to calculate metrics: {str(e)}'
        }, status=500)

@api_view(['GET'])
def transaction_list(request):
    qs = Transaction.objects.all().order_by("-transaction_date")

    # Optional filters: date_from, date_to (ISO), type, status, sender, receiver
    date_from = request.GET.get("date_from")
    date_to = request.GET.get("date_to")
    txn_type = request.GET.get("type")
    status = request.GET.get("status")
    sender = request.GET.get("sender")
    receiver = request.GET.get("receiver")

    if txn_type:
        qs = qs.filter(transaction_type=txn_type)
    if status:
        qs = qs.filter(status=status)
    if sender:
        qs = qs.filter(sender=sender)
    if receiver:
        qs = qs.filter(receiver=receiver)
    if date_from:
        dt = parse_datetime(date_from)
        if dt:
            qs = qs.filter(transaction_date__gte=dt)
    if date_to:
        dt = parse_datetime(date_to)
        if dt:
            qs = qs.filter(transaction_date__gte=dt)

    results = [
        {
            "id": tx.id,
            "sender": tx.sender,
            "receiver": tx.receiver,
            "code": tx.code,
            "amount": float(tx.amount),
            "currency": tx.currency,
            "transaction_type": tx.transaction_type,
            "status": tx.status,
            "transaction_date": tx.transaction_date.isoformat(),
            "description": tx.description,
            "created_at": tx.created_at.isoformat(),
        }
        for tx in qs
    ]
    return Response({"count": qs.count(), "results": results})

@api_view(['POST'])
def test_kafka_message(request):
    """Test endpoint to manually create a transaction (simulating Kafka message)"""
    try:
        # Simulate the data format that would come from Kafka
        test_data = {
            "transaction_date": request.data.get("transaction_date", timezone.now().isoformat()),
            "amount": request.data.get("amount", 1000.0),
            "transaction_type": request.data.get("transaction_type", "payment"),
            "status": request.data.get("status", "completed"),
            "sender": request.data.get("sender", 1),
            "receiver": request.data.get("receiver", 2),
            "code": request.data.get("code", f"TEST_{int(time.time())}"),
            "currency": request.data.get("currency", "MRU"),
            "description": request.data.get("description", "Test transaction")
        }
        
        # Create the transaction
        from decimal import Decimal
        tx = Transaction.objects.create(
            transaction_date=parse_datetime(test_data["transaction_date"]) or timezone.now(),
            amount=Decimal(str(test_data["amount"])),
            transaction_type=test_data["transaction_type"],
            status=test_data["status"],
            sender=test_data["sender"],
            receiver=receiver,
            code=test_data["code"],
            currency=test_data["currency"],
            description=test_data["description"]
        )
        
        return Response({
            'status': 'success',
            'message': 'Test transaction created successfully',
            'transaction_id': tx.id,
            'data': test_data
        })
        
    except Exception as e:
        return Response({
            'status': 'error',
            'message': f'Failed to create test transaction: {str(e)}'
        }, status=500)


