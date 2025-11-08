from django.core.management.base import BaseCommand
import os
import json
import time
from decimal import Decimal, InvalidOperation
from django.utils.dateparse import parse_datetime
from django.db import transaction as db_transaction
# import requests  # Commented out to avoid import error

try:
    from kafka import KafkaConsumer
except Exception:
    KafkaConsumer = None

from transactions.models import Transaction






class Command(BaseCommand):
    help = "Consume Kafka messages from the transactions topic and store them."

    def handle(self, *args, **options):
        # Use Kafka directly (not REST Proxy for consumer)
        brokers = os.getenv("KAFKA_BROKERS", "kafka:9092")
        topic = os.getenv("KAFKA_TOPIC", "transactions")
        consumer_group = os.getenv("KAFKA_CONSUMER_GROUP", "bcm-consumer")
        
        self.stdout.write(f"Connecting to Kafka brokers: {brokers}")
        self.stdout.write(f"Topic: {topic}")
        self.stdout.write(f"Consumer Group: {consumer_group}")
        
        # Test Kafka REST Proxy connection (for external apps)
        # kafka_rest_url = os.getenv("KAFKA_REST_URL", "http://kafka-rest:8082")
        # try:
        #     test_response = requests.get(f"{kafka_rest_url}/topics", timeout=5)
        #     self.stdout.write(f"Kafka REST Proxy test: {test_response.status_code}")
        # except Exception as e:
        #     self.stdout.write(self.style.WARNING(f"Kafka REST Proxy test failed: {e}"))

        if KafkaConsumer is None:
            self.stdout.write(self.style.WARNING("kafka-python not installed; sleeping..."))
            while True:
                time.sleep(60)

        # Retry loop until brokers are available
        consumer = None
        for attempt in range(30):
            try:
                consumer = KafkaConsumer(
                    topic,
                    bootstrap_servers=brokers,
                    value_deserializer=lambda m: json.loads(m.decode("utf-8")),
                    auto_offset_reset="earliest",
                    enable_auto_commit=True,
                    group_id=consumer_group,
                )
                break
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"Kafka not ready (attempt {attempt + 1}): {e}"))
                time.sleep(5)

        if consumer is None:
            self.stderr.write("Failed to connect to Kafka after retries.")
            return

        self.stdout.write(self.style.SUCCESS(f"Consuming from {topic} @ {brokers}"))

        for msg in consumer:
            data = msg.value
            try:
                # Try new format first (your test JSON)
                transaction_date = data.get("transaction_date")
                if transaction_date:
                    dt = parse_datetime(str(transaction_date))
                    if dt is None:
                        raise ValueError("Invalid 'transaction_date'")

                    try:
                        amount = Decimal(str(data.get("amount", 0)))
                    except (InvalidOperation, TypeError):
                        raise ValueError("Invalid 'amount'")

                    tx_type = str(data.get("transaction_type", "")).upper()
                    status = str(data.get("status", "")).upper()

                    # Prefer sender_id; fallback to description
                    partner = str(data.get("sender_id") or data.get("description", "")).strip()

                    # Prefer transaction_id; fallback to reference_number
                    reference = str(data.get("transaction_id") or data.get("reference_number", "")).strip()
                else:
                    # Fallback to older format
                    dt = parse_datetime(str(data.get("date")))
                    if dt is None:
                        raise ValueError("Invalid or missing 'date'")

                    try:
                        amount = Decimal(str(data.get("amount", 0)))
                    except (InvalidOperation, TypeError):
                        raise ValueError("Invalid 'amount'")

                    tx_type = str(data.get("type") or "").upper()
                    status = str(data.get("status") or "").upper()
                    partner = str(data.get("partner") or "").strip()
                    reference = str(data.get("reference") or "").strip()

                # Use new model fields
                sender = data.get("sender", 1)
                receiver = data.get("receiver", 2)
                code = data.get("code", "")
                currency = data.get("currency", "MRU")
                description = data.get("description", "")

                # Generate a code if missing
                if not code:
                    import uuid
                    code = f"AUTO-{uuid.uuid4().hex[:8].upper()}"

                with db_transaction.atomic():
                    tx = Transaction.objects.create(
                        sender=sender,
                        receiver=receiver,
                        code=code,
                        amount=amount,
                        currency=currency,
                        transaction_type=tx_type,
                        status=status,
                        transaction_date=dt,
                        description=description,
                    )

                self.stdout.write(self.style.SUCCESS(f"Saved transaction id={tx.id} code={tx.code}"))

            except Exception as e:
                self.stderr.write(f"Failed to process message: {data} error={e}")
