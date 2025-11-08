# BCM Dashboard - Kafka Integration Guide

## Overview

The BCM Dashboard is now fully configured to receive real-time data from external applications via Apache Kafka. This system provides:

- **Real-time data ingestion** from external apps
- **WebSocket notifications** for instant updates
- **Live dashboard updates** with incoming data
- **Scalable architecture** using Docker containers

## Architecture

```
External App → Kafka → BCM Consumer → Database → WebSocket → Frontend Dashboard
```

### Components

1. **Kafka & Zookeeper**: Message broker infrastructure
2. **BCM Consumer**: Django management command that consumes Kafka messages
3. **WebSocket**: Real-time communication to frontend
4. **Frontend Dashboard**: React app displaying real-time data

## Quick Start

### 1. Start the Infrastructure

```bash
# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f
```

### 2. Verify Services

```bash
# Check Kafka is running
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# Check consumer is running
docker-compose logs consumer

# Check backend is accessible
curl http://localhost:8000/api/health/
```

### 3. Test Data Flow

```bash
# Install Python dependencies
pip install kafka-python

# Run the test producer
python test_kafka_producer.py
```

## Configuration

### Environment Variables

The system uses these environment variables (already configured in docker-compose.yml):

```yaml
# Kafka
KAFKA_BROKERS: kafka:9092
KAFKA_TOPIC: transactions

# Database
POSTGRES_HOST: db
POSTGRES_DB: bcm
POSTGRES_USER: postgres
POSTGRES_PASSWORD: 1234

# Redis
REDIS_URL: redis://redis:6379
```

### Kafka Topic Configuration

The default topic is `transactions`. You can change this by setting the `KAFKA_TOPIC` environment variable.

## Data Format

### Expected Transaction Format

Your external app should send JSON messages in this format:

```json
{
  "transaction_id": "TX123456789",
  "transaction_date": "2024-01-15T10:30:00Z",
  "amount": 1500.50,
  "transaction_type": "DEPOSIT",
  "status": "COMPLETED",
  "sender_id": "Bank A",
  "description": "Deposit transaction via Bank A",
  "currency": "MRU",
  "reference_number": "REF123456"
}
```

### Alternative Format (Legacy Support)

```json
{
  "id": "TX123456789",
  "date": "2024-01-15T10:30:00Z",
  "amount": 1500.50,
  "type": "DEPOSIT",
  "status": "COMPLETED",
  "partner": "Bank A",
  "reference": "REF123456"
}
```

### Field Descriptions

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| `transaction_id` | String | Unique transaction identifier | Yes |
| `transaction_date` | ISO DateTime | Transaction timestamp | Yes |
| `amount` | Number | Transaction amount | Yes |
| `transaction_type` | String | Type of transaction | Yes |
| `status` | String | Transaction status | Yes |
| `sender_id` | String | Partner/App identifier | Yes |
| `description` | String | Transaction description | No |
| `currency` | String | Currency code | No |
| `reference_number` | String | Reference number | No |

## Integration Steps for External Apps

### 1. Add Kafka Dependencies

**Python:**
```bash
pip install kafka-python
```

**Node.js:**
```bash
npm install kafka-node
```

**Java:**
```xml
<dependency>
    <groupId>org.apache.kafka</groupId>
    <artifactId>kafka-clients</artifactId>
    <version>3.5.1</version>
</dependency>
```

### 2. Configure Kafka Producer

**Python Example:**
```python
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers=['localhost:29092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

# Send transaction
transaction = {
    "transaction_id": "TX123",
    "transaction_date": "2024-01-15T10:30:00Z",
    "amount": 1000.00,
    "transaction_type": "DEPOSIT",
    "status": "COMPLETED",
    "sender_id": "Your App Name"
}

producer.send('transactions', transaction)
producer.flush()
```

**Node.js Example:**
```javascript
const kafka = require('kafka-node');
const Producer = kafka.Producer;
const client = new kafka.KafkaClient({ kafkaHost: 'localhost:29092' });
const producer = new Producer(client);

const transaction = {
    transaction_id: "TX123",
    transaction_date: new Date().toISOString(),
    amount: 1000.00,
    transaction_type: "DEPOSIT",
    status: "COMPLETED",
    sender_id: "Your App Name"
};

producer.send([{
    topic: 'transactions',
    messages: JSON.stringify(transaction)
}], (err, data) => {
    if (err) console.error('Error:', err);
    else console.log('Sent:', data);
});
```

### 3. Send Data

Send your transaction data to the `transactions` topic. The BCM consumer will automatically:

1. Receive the message
2. Parse and validate the data
3. Store it in the database
4. Send WebSocket notifications
5. Update the dashboard in real-time

## Monitoring & Debugging

### Check Consumer Logs

```bash
# View consumer logs
docker-compose logs -f consumer

# Check for errors
docker-compose logs consumer | grep ERROR
```

### Check Kafka Messages

```bash
# List topics
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092

# View messages in topic
docker-compose exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic transactions --from-beginning
```

### Check WebSocket Connection

Open your browser's Developer Tools and look for WebSocket connection logs in the Console.

### Check Database

```bash
# Connect to database
docker-compose exec db psql -U postgres -d bcm

# View transactions
SELECT * FROM transactions_transaction ORDER BY created_at DESC LIMIT 10;
```

## Troubleshooting

### Common Issues

1. **Kafka Connection Failed**
   - Ensure Docker containers are running: `docker-compose ps`
   - Check Kafka health: `docker-compose logs kafka`
   - Verify port mapping: `netstat -an | grep 29092`

2. **Consumer Not Processing Messages**
   - Check consumer logs: `docker-compose logs consumer`
   - Verify topic exists: `docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092`
   - Check database connection

3. **WebSocket Not Connecting**
   - Check backend logs: `docker-compose logs backend`
   - Verify ASGI configuration
   - Check browser console for errors

4. **Data Not Appearing in Dashboard**
   - Check if transactions are in database
   - Verify WebSocket connection status
   - Check browser console for errors

### Performance Tuning

1. **Kafka Performance**
   - Adjust `KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR` for production
   - Configure appropriate partition counts
   - Set retention policies

2. **Consumer Performance**
   - Adjust batch sizes
   - Configure appropriate consumer group settings
   - Monitor consumer lag

3. **WebSocket Performance**
   - Implement connection pooling
   - Add rate limiting if needed
   - Monitor memory usage

## Production Considerations

### Security

1. **Kafka Security**
   - Enable SASL authentication
   - Use SSL/TLS encryption
   - Implement ACLs for topic access

2. **Network Security**
   - Use VPN or private network
   - Restrict port access
   - Implement firewall rules

### Scalability

1. **Kafka Scaling**
   - Add more Kafka brokers
   - Increase partition counts
   - Configure replication

2. **Consumer Scaling**
   - Run multiple consumer instances
   - Use different consumer groups
   - Implement load balancing

3. **Database Scaling**
   - Use read replicas
   - Implement connection pooling
   - Consider database sharding

### Monitoring

1. **Metrics to Track**
   - Message throughput
   - Consumer lag
   - WebSocket connection count
   - Database performance

2. **Alerting**
   - Consumer failures
   - High latency
   - Connection drops
   - Error rates

## Support

For issues or questions:

1. Check the logs: `docker-compose logs [service-name]`
2. Verify configuration in `docker-compose.yml`
3. Check network connectivity between services
4. Review this documentation

## Testing

Use the provided `test_kafka_producer.py` script to test the integration:

```bash
# Install dependencies
pip install kafka-python

# Run test producer
python test_kafka_producer.py

# Stop with Ctrl+C
```

This will send sample transactions to Kafka, allowing you to verify the entire data flow from Kafka → Consumer → Database → WebSocket → Frontend.

