from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health, name='health'),
    path('test-kafka/', views.test_kafka_message, name='test_kafka_message'),
    path('transactions/', views.transactions_list, name='transactions_list'),
    path('transactions/latest/', views.latest_transaction, name='latest_transaction'),
    path('metrics/', views.performance_metrics, name='performance_metrics'),
]