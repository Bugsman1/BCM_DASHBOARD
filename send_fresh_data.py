#!/usr/bin/env python3
import json
import random
from datetime import datetime, timedelta
from kafka import KafkaProducer
import time

# Kafka configuration
KAFKA_BROKERS = ['localhost:29093']
TOPIC = 'transactions'

# Transaction types and their French labels
TRANSACTION_TYPES = ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'PAYMENT', 'REFUND']
STATUSES = ['COMPLETED', 'FAILED', 'PENDING']
PARTNERS = ['Bank A', 'Bank B', 'Bank C', 'Mobile Money', 'ATM Network']

def create_sample_transaction():
    """Create a sample transaction with realistic data"""
    
    # Random date within last 30 days
    days_ago = random.randint(0, 30)
    transaction_date = datetime.now() - timedelta(days=days_ago)
    
    # Random hour between 8 AM and 8 PM
    hour = random.randint(8, 20)
    transaction_date = transaction_date.replace(hour=hour, minute=random.randint(0, 59))
    
    transaction = {
        'transaction_date': transaction_date.isoformat(),
        'transaction_id': f'TXN{random.randint(100000, 999999)}',
        'sender_id': f'USER{random.randint(1000, 9999)}',
        'amount': round(random.uniform(100, 5000), 2),
        'type': random.choice(TRANSACTION_TYPES),
        'status': random.choice(STATUSES),
        'partner': random.choice(PARTNERS),
        'reference': f'REF{random.randint(10000, 99999)}'
    }
    
    return transaction

def send_transactions(num_transactions=50):
    """Send multiple transactions to Kafka"""
    
    # Create Kafka producer
    producer = KafkaProducer(
        bootstrap_servers=KAFKA_BROKERS,
        value_serializer=lambda v: json.dumps(v).encode('utf-8'),
        key_serializer=lambda k: k.encode('utf-8') if k else None
    )
    
    print(f"🚀 Sending {num_transactions} fresh transactions to Kafka...")
    
    for i in range(num_transactions):
        transaction = create_sample_transaction()
        
        # Send to Kafka
        producer.send(
            TOPIC,
            key=transaction['transaction_id'],
            value=transaction
        )
        
        print(f"📤 Transaction {i+1}/{num_transactions}: {transaction['type']} - {transaction['amount']} MRU - {transaction['status']}")
        
        # Small delay between messages
        time.sleep(0.1)
    
    # Wait for all messages to be sent
    producer.flush()
    producer.close()
    
    print(f"✅ Successfully sent {num_transactions} transactions to Kafka!")
    print("🔄 The consumer should now process these and add them to the database")
    print("📊 Check your dashboard to see the real-time updates!")

if __name__ == "__main__":
    try:
        send_transactions(50)  # Send 50 fresh transactions
    except Exception as e:
        print(f"❌ Error: {e}")
        print("💡 Make sure Kafka is running and accessible on localhost:29093")












