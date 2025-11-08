BCM Fintech Transactions Dashboard - Overview

1) Stack
- Frontend: React (Vite), Ant Design, Recharts, Dayjs (FR locale, MRU currency)
- Backend: Django + Django REST Framework
- Data: PostgreSQL
- Streaming: Kafka + Zookeeper (Bitnami images), Django consumer (stub with retry)
- Orchestration: Docker Compose

2) Features (Frontend)
- Tableau de bord en français, KPI, graphiques (bar/pie), table paginée (20/pg)
- Filtres: période, type, statut, partenaire; bouton "Appliquer" qui scrolle vers résultats
- Thème moderne (AntD + glassmorphism), favicon/logo BCM

3) API Used (Oui)
- The React app calls the Django REST API (internal API) via VITE_API_BASE
  - GET /api/health → {"status":"ok"}
  - GET /api/transactions?type=...&status=...&partner=...&date_from=ISO&date_to=ISO
    → { count, results: [ { id, date, amount, type, status, partner, reference } ] }
- Docker sets VITE_API_BASE=http://localhost:8000 for the frontend container

4) Architecture
- frontend (Vite dev server on 5173) → fetches JSON from backend (8000)
- backend (Django) → serves /api endpoints, DB via Postgres
- postgres (5432) → stores transactions
- kafka (9092 inside network / 29092 on host) + zookeeper
- consumer (Django mgmt command) → connects to Kafka, logs messages (stub; ready to save to DB)
- Healthchecks ensure backend waits for DB; consumer waits/retries until Kafka is up

5) How to Run (Docker)
- From project root:
  docker compose up -d --build
- Open:
  Frontend: http://localhost:5173
  Backend health: http://localhost:8000/api/health
- View logs:
  docker compose logs backend -f
  docker compose logs consumer -f

6) Kafka: Quick Test
- Create topic (idempotent):
  docker compose exec kafka /opt/bitnami/kafka/bin/kafka-topics.sh --create --if-not-exists --topic transactions --bootstrap-server kafka:9092 --replication-factor 1 --partitions 1
- Produce one test message:
  Write-Output '{"date":"2025-08-12T12:00:00Z","amount":150.5,"type":"PAYMENT","status":"SUCCESS","partner":"BMCI","reference":"REF-TEST-1"}' | docker compose exec -T kafka /opt/bitnami/kafka/bin/kafka-console-producer.sh --bootstrap-server kafka:9092 --topic transactions












