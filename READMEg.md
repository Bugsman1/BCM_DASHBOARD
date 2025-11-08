# BCM Dashboard - Système de Gestion des Données Financières en Temps Réel

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture du Système](#architecture-du-système)
3. [Technologies Utilisées](#technologies-utilisées)
4. [Fonctionnalités](#fonctionnalités)
5. [Installation et Configuration](#installation-et-configuration)
6. [Utilisation](#utilisation)
7. [API Documentation](#api-documentation)
8. [Intégration Kafka](#intégration-kafka)
9. [Structure du Projet](#structure-du-projet)
10. [Développement](#développement)
11. [Déploiement](#déploiement)
12. [Monitoring et Maintenance](#monitoring-et-maintenance)

## 🎯 Vue d'ensemble

Le **BCM Dashboard** est une application web complète de gestion et d'analyse des données financières en temps réel. Développé dans le cadre d'un projet de stage, ce système permet de visualiser, analyser et surveiller les transactions financières avec des capacités de traitement en temps réel via Apache Kafka.

### Objectifs du Projet

- **Visualisation en temps réel** des données financières
- **Analyse des performances** avec graphiques interactifs
- **Gestion des partenaires** et suivi des transactions
- **Interface moderne** et intuitive en français
- **Architecture scalable** avec Docker et microservices

## 🏗️ Architecture du Système

### Architecture Générale

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Consumer      │
│   (React)       │◄──►│   (Django)      │◄──►│  (Kafka)       │
│   Port: 5173    │    │   Port: 8000    │    │                │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   PostgreSQL    │
                    │   Port: 5433    │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Kafka         │
                    │   Port: 29093   │
                    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Zookeeper     │
                    │   Port: 2181    │
                    └─────────────────┘
```

### Flux de Données

1. **Ingestion** : Les données arrivent via Kafka depuis des applications externes
2. **Traitement** : Le consumer Django traite et valide les messages
3. **Stockage** : Les données sont persistées dans PostgreSQL
4. **Visualisation** : Le frontend React affiche les données en temps réel
5. **Analyse** : Les graphiques et métriques sont calculés dynamiquement

## 🛠️ Technologies Utilisées

### Frontend
- **React 19.1.1** - Framework JavaScript moderne
- **Vite** - Build tool rapide et moderne
- **Ant Design 5.27.0** - Bibliothèque de composants UI
- **Recharts 3.1.2** - Bibliothèque de graphiques
- **Day.js** - Manipulation des dates avec locale française

### Backend
- **Django 5.2.4** - Framework web Python
- **Django REST Framework 3.14.0** - API REST
- **PostgreSQL 14** - Base de données relationnelle
- **JWT Authentication** - Authentification sécurisée
- **CORS Headers** - Gestion des requêtes cross-origin

### Infrastructure
- **Docker & Docker Compose** - Containerisation et orchestration
- **Apache Kafka 7.3.2** - Message broker pour le streaming
- **Apache Zookeeper 7.3.2** - Coordination des services distribués
- **WhiteNoise** - Servir les fichiers statiques

### Outils de Développement
- **ESLint** - Linting du code JavaScript
- **Git** - Contrôle de version
- **Python 3.11** - Langage de programmation backend

## ✨ Fonctionnalités

### 🎛️ Dashboard Principal
- **KPIs en temps réel** : Total des transactions, montants, taux de réussite
- **Graphiques interactifs** : Tendances mensuelles, performance horaire
- **Métriques de performance** : Tx/Hour, volume moyen, taux de succès
- **Interface responsive** : Adaptable à tous les écrans

### 📊 Analyses Avancées
- **Graphiques en secteurs** : Répartition par type de transaction
- **Graphiques en barres** : Tendances temporelles
- **Analyse des volumes** : Statistiques détaillées des montants
- **Métriques de performance** : Indicateurs clés de performance

### 👥 Gestion des Partenaires
- **Top partenaires** : Classement par volume de transactions
- **Performance par type** : Analyse des différents types d'opérations
- **Statistiques détaillées** : Métriques par partenaire

### ⚙️ Paramètres Système
- **Configuration** : Paramètres personnalisables
- **Export de données** : Fonctionnalité d'export des informations système
- **Rafraîchissement** : Mise à jour manuelle des données
- **Thème** : Support des thèmes clair/sombre

### 🔐 Authentification
- **Connexion sécurisée** : Système d'authentification JWT
- **Gestion des sessions** : Tokens d'accès et de rafraîchissement
- **Interface de connexion** : Design moderne et intuitif

## 🚀 Installation et Configuration

### Prérequis

- **Docker** et **Docker Compose** installés
- **Git** pour cloner le repository
- **8GB RAM** minimum recommandé
- **Ports disponibles** : 5173, 8000, 5433, 29093

### Installation Rapide

```bash
# 1. Cloner le repository
git clone <repository-url>
cd BCM_FRONT

# 2. Démarrer tous les services
docker-compose up -d --build

# 3. Vérifier le statut
docker-compose ps

# 4. Accéder à l'application
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000/api/health/
```

### Configuration Détaillée

#### Variables d'Environnement

Le projet utilise les variables d'environnement suivantes (configurées dans `docker-compose.yml`) :

```yaml
# Base de données
POSTGRES_HOST: db
POSTGRES_DB: bcm
POSTGRES_USER: postgres
POSTGRES_PASSWORD: 1234

# API Backend
VITE_API_BASE: http://localhost:8000

# Kafka
KAFKA_BROKERS: kafka:9092
KAFKA_TOPIC: transactions
```

#### Services Docker

1. **Frontend** (`frontend`) : Interface utilisateur React
2. **Backend** (`backend`) : API Django REST
3. **Consumer** (`consumer`) : Traitement des messages Kafka
4. **Database** (`db`) : PostgreSQL pour la persistance
5. **Kafka** (`kafka`) : Message broker
6. **Zookeeper** (`zookeeper`) : Coordination Kafka

## 📖 Utilisation

### Accès à l'Application

1. **Ouvrir le navigateur** et aller sur `http://localhost:5173`
2. **Se connecter** avec les identifiants fournis
3. **Explorer le dashboard** et ses différentes sections

### Navigation

- **Tableau de Bord** : Vue d'ensemble des KPIs et graphiques principaux
- **Analyses** : Graphiques détaillés et analyses avancées
- **Partenaires** : Gestion et suivi des partenaires
- **Paramètres** : Configuration du système

### Fonctionnalités Principales

#### Visualisation des Données
- **KPIs en temps réel** : Métriques mises à jour automatiquement
- **Graphiques interactifs** : Zoom, survol pour plus de détails
- **Filtres avancés** : Par date, type, statut, partenaire

#### Analyse des Performances
- **Tendances temporelles** : Évolution sur plusieurs mois
- **Performance horaire** : Activité par heure de la journée
- **Analyse des volumes** : Statistiques des montants

## 🔌 API Documentation

### Endpoints Principaux

#### Santé du Système
```http
GET /api/health/
```
**Réponse :**
```json
{
  "status": "ok"
}
```

#### Liste des Transactions
```http
GET /api/transactions/
```
**Paramètres de requête :**
- `date_from` : Date de début (ISO format)
- `date_to` : Date de fin (ISO format)
- `type` : Type de transaction
- `status` : Statut de la transaction
- `sender` : ID de l'expéditeur
- `receiver` : ID du destinataire

**Réponse :**
```json
{
  "count": 150,
  "results": [
    {
      "id": 1,
      "sender": 1,
      "receiver": 2,
      "code": "TXN123456",
      "amount": 1000.50,
      "currency": "MRU",
      "transaction_type": "DEPOSIT",
      "status": "COMPLETED",
      "transaction_date": "2024-01-15T10:30:00Z",
      "description": "Deposit transaction",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### Métriques de Performance
```http
GET /api/performance-metrics/
```
**Réponse :**
```json
{
  "total": 150,
  "tx_per_hour": 25,
  "success_rate": 95.5,
  "average_amount": 1250.75,
  "last_updated": "2024-01-15T10:30:00Z"
}
```

#### Test de Transaction Kafka
```http
POST /api/test-kafka-message/
```
**Corps de la requête :**
```json
{
  "amount": 1000.0,
  "transaction_type": "payment",
  "status": "completed",
  "sender": 1,
  "receiver": 2,
  "description": "Test transaction"
}
```

### Authentification

Le système utilise l'authentification JWT avec les endpoints suivants :

```http
POST /api/auth/login/
POST /api/auth/register/
POST /api/auth/refresh/
```

## 📡 Intégration Kafka

### Vue d'ensemble

Le système BCM intègre Apache Kafka pour recevoir des données en temps réel depuis des applications externes.

### Format des Messages

#### Format Standard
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

#### Format Alternatif (Support Legacy)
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

### Configuration Kafka

#### Créer un Topic
```bash
docker-compose exec kafka /opt/bitnami/kafka/bin/kafka-topics.sh \
  --create --if-not-exists \
  --topic transactions \
  --bootstrap-server kafka:9092 \
  --replication-factor 1 \
  --partitions 1
```

#### Envoyer un Message de Test
```bash
echo '{"transaction_id":"TEST123","transaction_date":"2024-01-15T10:30:00Z","amount":1000,"transaction_type":"DEPOSIT","status":"COMPLETED","sender_id":"Test App"}' | \
docker-compose exec -T kafka /opt/bitnami/kafka/bin/kafka-console-producer.sh \
  --bootstrap-server kafka:9092 \
  --topic transactions
```

### Intégration avec Applications Externes

#### Python
```python
from kafka import KafkaProducer
import json

producer = KafkaProducer(
    bootstrap_servers=['localhost:29092'],
    value_serializer=lambda v: json.dumps(v).encode('utf-8')
)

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

#### Node.js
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

## 📁 Structure du Projet

```
BCM_FRONT/
├── backend/                    # Application Django
│   ├── authentication/         # Gestion de l'authentification
│   │   ├── models.py          # Modèles utilisateur
│   │   ├── views.py           # Vues d'authentification
│   │   ├── serializers.py     # Sérialiseurs API
│   │   └── urls.py            # URLs d'authentification
│   ├── transactions/          # Gestion des transactions
│   │   ├── models.py          # Modèle Transaction
│   │   ├── views.py           # Vues API des transactions
│   │   ├── serializers.py    # Sérialiseurs des transactions
│   │   ├── urls.py           # URLs des transactions
│   │   └── management/       # Commandes de gestion
│   │       └── commands/
│   │           └── consume_kafka.py  # Consumer Kafka
│   ├── bcm/                  # Configuration Django
│   │   ├── settings.py       # Paramètres du projet
│   │   ├── urls.py          # URLs principales
│   │   └── wsgi.py          # Configuration WSGI
│   ├── manage.py            # Script de gestion Django
│   ├── requirements.txt     # Dépendances Python
│   └── Dockerfile          # Image Docker backend
├── frontend/               # Application React
│   ├── src/
│   │   ├── components/     # Composants React
│   │   │   ├── Auth/       # Composants d'authentification
│   │   │   ├── Charts.jsx  # Composants de graphiques
│   │   │   ├── Filters.jsx # Composants de filtres
│   │   │   └── TransactionsTable.jsx # Table des transactions
│   │   ├── contexts/       # Contextes React
│   │   │   ├── AuthContext.jsx      # Contexte d'authentification
│   │   │   └── RealTimeDataContext.jsx # Contexte données temps réel
│   │   ├── data/           # Données mock
│   │   ├── utils/          # Utilitaires
│   │   ├── App.jsx         # Composant principal
│   │   └── main.jsx        # Point d'entrée
│   ├── public/             # Fichiers publics
│   ├── package.json        # Dépendances Node.js
│   ├── vite.config.js      # Configuration Vite
│   └── Dockerfile         # Image Docker frontend
├── docker-compose.yml      # Configuration Docker Compose
├── README.md              # Documentation principale
├── README_KAFKA_INTEGRATION.md # Guide d'intégration Kafka
├── DOCKER_EXPLANATION.md   # Guide Docker détaillé
└── test_api.py           # Script de test API
```

### Description des Modules

#### Backend (Django)

- **`authentication/`** : Gestion complète de l'authentification avec JWT
- **`transactions/`** : Modèles et API pour la gestion des transactions
- **`bcm/`** : Configuration principale de Django
- **`management/commands/`** : Commandes personnalisées (consumer Kafka)

#### Frontend (React)

- **`components/`** : Composants réutilisables de l'interface
- **`contexts/`** : Gestion d'état globale avec React Context
- **`data/`** : Données de test et configurations
- **`utils/`** : Fonctions utilitaires

## 🔧 Développement

### Environnement de Développement

#### Démarrage en Mode Développement

```bash
# Démarrer tous les services
docker-compose up -d

# Suivre les logs
docker-compose logs -f

# Redémarrer un service spécifique
docker-compose restart backend
```

#### Commandes Utiles

```bash
# Accéder au shell du backend
docker-compose exec backend bash

# Exécuter des commandes Django
docker-compose exec backend python manage.py shell
docker-compose exec backend python manage.py migrate
docker-compose exec backend python manage.py createsuperuser

# Accéder à la base de données
docker-compose exec db psql -U postgres -d bcm

# Vérifier les topics Kafka
docker-compose exec kafka kafka-topics --list --bootstrap-server localhost:9092
```

### Tests et Debugging

#### Tests API
```bash
# Tester l'API de santé
curl http://localhost:8000/api/health/

# Tester l'API des transactions
curl http://localhost:8000/api/transactions/

# Tester la création d'une transaction
curl -X POST http://localhost:8000/api/test-kafka-message/ \
  -H "Content-Type: application/json" \
  -d '{"amount": 1000, "transaction_type": "test", "status": "completed"}'
```

#### Logs et Monitoring

```bash
# Logs du backend
docker-compose logs -f backend

# Logs du consumer Kafka
docker-compose logs -f consumer

# Logs de Kafka
docker-compose logs -f kafka

# Statut des services
docker-compose ps
```

### Ajout de Nouvelles Fonctionnalités

#### Backend (Django)

1. **Créer un nouveau modèle** dans `transactions/models.py`
2. **Ajouter les sérialiseurs** dans `transactions/serializers.py`
3. **Créer les vues** dans `transactions/views.py`
4. **Configurer les URLs** dans `transactions/urls.py`
5. **Créer et appliquer les migrations**

#### Frontend (React)

1. **Créer le composant** dans `src/components/`
2. **Ajouter le contexte** si nécessaire dans `src/contexts/`
3. **Intégrer dans App.jsx**
4. **Ajouter les styles** dans `src/App.css`

## 🚀 Déploiement

### Déploiement en Production

#### Configuration Production

1. **Variables d'environnement** : Configurer les variables de production
2. **Sécurité** : Activer HTTPS, configurer les CORS
3. **Base de données** : Utiliser une base de données de production
4. **Monitoring** : Ajouter des outils de monitoring

#### Docker Compose Production

```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - "80:5173"
    environment:
      - VITE_API_BASE=https://api.yourdomain.com
  
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DEBUG=False
      - SECRET_KEY=your-production-secret-key
      - POSTGRES_HOST=db
      - POSTGRES_DB=bcm_prod
      - POSTGRES_USER=bcm_user
      - POSTGRES_PASSWORD=secure-password
```

### Scaling et Performance

#### Optimisations Recommandées

1. **Base de données** : Index sur les champs fréquemment utilisés
2. **Cache** : Implémenter Redis pour le cache
3. **CDN** : Utiliser un CDN pour les assets statiques
4. **Load Balancing** : Répartir la charge entre plusieurs instances

## 📊 Monitoring et Maintenance

### Métriques Importantes

- **Performance API** : Temps de réponse des endpoints
- **Throughput Kafka** : Messages traités par seconde
- **Utilisation base de données** : Connexions, requêtes
- **Utilisation mémoire** : RAM des conteneurs
- **Erreurs** : Taux d'erreur par service

### Maintenance Régulière

#### Tâches Quotidiennes
- Vérifier les logs d'erreur
- Surveiller l'utilisation des ressources
- Vérifier la connectivité des services

#### Tâches Hebdomadaires
- Nettoyer les logs anciens
- Vérifier les sauvegardes de base de données
- Analyser les performances

#### Tâches Mensuelles
- Mettre à jour les dépendances
- Réviser les configurations de sécurité
- Analyser les métriques de performance

### Sauvegarde et Récupération

#### Sauvegarde Base de Données
```bash
# Sauvegarde complète
docker-compose exec db pg_dump -U postgres bcm > backup_$(date +%Y%m%d).sql

# Restauration
docker-compose exec -T db psql -U postgres bcm < backup_20240115.sql
```

#### Sauvegarde Volumes Docker
```bash
# Sauvegarde des volumes
docker run --rm -v bcm_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_data.tar.gz -C /data .
```

## 🎓 Conclusion

Le projet BCM Dashboard représente une solution complète de gestion des données financières en temps réel, intégrant les technologies modernes de développement web et de streaming de données. 

### Points Forts du Projet

- **Architecture moderne** : Microservices avec Docker
- **Temps réel** : Intégration Kafka pour le streaming
- **Interface utilisateur** : Design moderne avec React et Ant Design
- **Scalabilité** : Architecture extensible et modulaire
- **Documentation** : Documentation complète et détaillée

### Compétences Développées

- **Développement Full-Stack** : React, Django, PostgreSQL
- **DevOps** : Docker, Docker Compose, orchestration
- **Streaming de données** : Apache Kafka, Zookeeper
- **API REST** : Django REST Framework, JWT
- **Visualisation de données** : Recharts, graphiques interactifs

### Perspectives d'Évolution

- **Machine Learning** : Prédiction des tendances
- **Alertes** : Système de notifications automatiques
- **Mobile** : Application mobile native
- **Analytics** : Analyses plus poussées avec des outils spécialisés

---

**Développé dans le cadre d'un projet de stage** - 2024

Pour toute question ou support, consulter la documentation technique ou contacter l'équipe de développement.









