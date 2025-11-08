# UML Diagrams - BCM Dashboard System

## 📋 Table des Matières

1. [Vue d'ensemble du Système](#vue-densemble-du-système)
2. [Diagramme de Cas d'Usage](#diagramme-de-cas-dusage)
3. [Diagrammes de Séquence](#diagrammes-de-séquence)
4. [Diagrammes de Classes](#diagrammes-de-classes)
5. [Architecture du Système](#architecture-du-système)

---

## 🎯 Vue d'ensemble du Système

Le **BCM Dashboard** est un système de gestion des données financières en temps réel composé de plusieurs modules interconnectés :

- **Frontend React** : Interface utilisateur moderne avec Ant Design
- **Backend Django** : API REST avec authentification JWT
- **Consumer Kafka** : Traitement des messages en temps réel
- **Base de données PostgreSQL** : Persistance des données
- **Apache Kafka** : Message broker pour le streaming
- **Apache Zookeeper** : Coordination des services distribués

---

## 📊 Diagramme de Cas d'Usage

```mermaid
graph TB
    %% Acteurs
    User[👤 Utilisateur]
    Admin[👨‍💼 Administrateur]
    ExternalApp[📱 Application Externe]
    System[⚙️ Système]

    %% Cas d'usage principaux
    subgraph "Authentification"
        UC1[Se connecter]
        UC2[Se déconnecter]
        UC3[Gérer le profil utilisateur]
    end

    subgraph "Gestion des Transactions"
        UC4[Visualiser les transactions]
        UC5[Filtrer les transactions]
        UC6[Analyser les performances]
        UC7[Exporter les données]
    end

    subgraph "Dashboard et Analyses"
        UC8[Consulter le tableau de bord]
        UC9[Visualiser les KPIs]
        UC10[Analyser les tendances]
        UC11[Consulter les métriques]
    end

    subgraph "Gestion des Partenaires"
        UC12[Consulter les partenaires]
        UC13[Analyser les performances partenaires]
        UC14[Classer les partenaires]
    end

    subgraph "Configuration Système"
        UC15[Configurer les paramètres]
        UC16[Gérer les thèmes]
        UC17[Rafraîchir les données]
    end

    subgraph "Intégration Temps Réel"
        UC18[Recevoir des données Kafka]
        UC19[Traiter les messages]
        UC20[Synchroniser les données]
    end

    %% Relations Utilisateur
    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC11
    User --> UC12
    User --> UC13
    User --> UC14
    User --> UC15
    User --> UC16
    User --> UC17

    %% Relations Administrateur
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17

    %% Relations Application Externe
    ExternalApp --> UC18
    ExternalApp --> UC19

    %% Relations Système
    System --> UC18
    System --> UC19
    System --> UC20

    %% Dépendances
    UC4 --> UC1
    UC5 --> UC4
    UC6 --> UC4
    UC7 --> UC4
    UC8 --> UC1
    UC9 --> UC8
    UC10 --> UC8
    UC11 --> UC8
    UC12 --> UC1
    UC13 --> UC12
    UC14 --> UC12
    UC15 --> UC1
    UC16 --> UC15
    UC17 --> UC15
    UC19 --> UC18
    UC20 --> UC19
```

---

## 🔄 Diagrammes de Séquence

### 1. Authentification Utilisateur

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend React
    participant B as Backend Django
    participant DB as PostgreSQL

    U->>F: Saisit identifiants
    F->>B: POST /api/auth/login/
    Note over F,B: {username, password}
    
    B->>DB: Vérifier utilisateur
    DB-->>B: Données utilisateur
    
    alt Authentification réussie
        B->>B: Générer JWT tokens
        B-->>F: {access_token, refresh_token, user_data}
        F->>F: Stocker tokens localStorage
        F-->>U: Redirection vers dashboard
    else Authentification échouée
        B-->>F: Erreur 401
        F-->>U: Message d'erreur
    end
```

### 2. Réception et Traitement des Données Kafka

```mermaid
sequenceDiagram
    participant EA as Application Externe
    participant K as Apache Kafka
    participant C as Consumer Django
    participant DB as PostgreSQL
    participant B as Backend API
    participant F as Frontend React

    EA->>K: Publie message transaction
    Note over EA,K: {transaction_id, amount, type, status, ...}
    
    K->>C: Consume message
    C->>C: Valider et parser données
    
    alt Données valides
        C->>DB: Créer Transaction
        DB-->>C: Transaction créée
        C->>C: Log succès
    else Données invalides
        C->>C: Log erreur
    end
    
    F->>B: GET /api/transactions/ (polling)
    B->>DB: Récupérer transactions
    DB-->>B: Liste transactions
    B-->>F: Données JSON
    F->>F: Mettre à jour interface
```

### 3. Visualisation des Données en Temps Réel

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend React
    participant RT as RealTimeDataContext
    participant B as Backend API
    participant DB as PostgreSQL

    U->>F: Accède au dashboard
    F->>RT: Initialiser contexte
    
    RT->>B: GET /api/transactions/
    B->>DB: SELECT transactions
    DB-->>B: Données transactions
    B-->>RT: JSON response
    
    RT->>RT: Calculer statistiques
    RT->>RT: Formater données
    RT-->>F: Données formatées
    
    F->>F: Rendu composants
    F-->>U: Affichage dashboard
    
    loop Polling toutes les 5s
        RT->>B: GET /api/transactions/
        B->>DB: SELECT transactions
        DB-->>B: Nouvelles données
        B-->>RT: JSON response
        RT->>RT: Mettre à jour état
        RT-->>F: Nouvelles données
        F->>F: Re-rendu automatique
    end
```

### 4. Analyse et Filtrage des Données

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant F as Frontend React
    participant RT as RealTimeDataContext
    participant C as Composant Charts
    participant B as Backend API

    U->>F: Applique filtres
    Note over U,F: {dateRange, type, status, partner}
    
    F->>RT: Appliquer filtres
    RT->>RT: Filtrer transactions
    
    U->>F: Demande analyse graphique
    F->>C: Rendu Charts
    C->>RT: getPartnerStats()
    RT-->>C: Statistiques partenaires
    C->>RT: getTypeStats()
    RT-->>C: Statistiques types
    
    C->>C: Calculer données graphiques
    C-->>F: Composant graphique rendu
    F-->>U: Affichage analyses
    
    U->>F: Export données
    F->>RT: getTransactionsInRange()
    RT-->>F: Données filtrées
    F->>F: Générer fichier export
    F-->>U: Téléchargement fichier
```

---

## 🏗️ Diagrammes de Classes

### 1. Modèles Backend (Django)

```mermaid
classDiagram
    class User {
        +id: int
        +username: str
        +email: str
        +first_name: str
        +last_name: str
        +is_active: bool
        +date_joined: datetime
        +get_full_name()
        +get_short_name()
    }

    class UserProfile {
        +id: int
        +user: OneToOneField
        +phone: str
        +role: str
        +department: str
        +created_at: datetime
        +updated_at: datetime
        +__str__()
    }

    class Transaction {
        +id: int
        +sender: int
        +receiver: int
        +code: str
        +amount: Decimal
        +currency: str
        +transaction_type: str
        +status: str
        +transaction_date: datetime
        +description: str
        +created_at: datetime
        +__str__()
    }

    class TransactionSerializer {
        +id: int
        +sender: int
        +receiver: int
        +code: str
        +amount: Decimal
        +currency: str
        +transaction_type: str
        +status: str
        +transaction_date: datetime
        +description: str
        +created_at: datetime
    }

    class TransactionViewSet {
        +queryset: QuerySet
        +serializer_class: Serializer
        +list()
        +retrieve()
        +create()
        +update()
        +destroy()
    }

    User ||--|| UserProfile : "has profile"
    Transaction --|> TransactionSerializer : "serializes"
    TransactionViewSet --> Transaction : "manages"
    TransactionViewSet --> TransactionSerializer : "uses"
```

### 2. Composants Frontend (React)

```mermaid
classDiagram
    class App {
        +user: Object
        +loading: boolean
        +isAuthenticated: boolean
        +selectedMenu: string
        +collapsed: boolean
        +settings: Object
        +renderSection()
        +handleMenuClick()
        +handleFilterChange()
        +updateSetting()
        +applyAllSettings()
    }

    class AuthContext {
        +user: Object
        +loading: boolean
        +isAuthenticated: boolean
        +login()
        +register()
        +logout()
        +refreshToken()
    }

    class RealTimeDataContext {
        +transactions: Array
        +realTimeStats: Object
        +performanceMetrics: Object
        +isConnected: boolean
        +getRecentTransactions()
        +getPartnerStats()
        +getTypeStats()
        +getTransactionsByStatus()
        +getTransactionsByType()
        +updateRealTimeStats()
    }

    class Login {
        +username: string
        +password: string
        +loading: boolean
        +handleSubmit()
        +handleInputChange()
    }

    class Charts {
        +data: Array
        +chartType: string
        +renderChart()
        +processData()
    }

    class TransactionsTable {
        +data: Array
        +filters: Object
        +loading: boolean
        +handleFilter()
        +handleSort()
        +renderTable()
    }

    class Filters {
        +filters: Object
        +onFilterChange: Function
        +handleDateChange()
        +handleTypeChange()
        +handleStatusChange()
        +applyFilters()
    }

    App --> AuthContext : "uses"
    App --> RealTimeDataContext : "uses"
    App --> Login : "renders"
    App --> Charts : "renders"
    App --> TransactionsTable : "renders"
    App --> Filters : "renders"
    
    Login --> AuthContext : "calls"
    Charts --> RealTimeDataContext : "uses data"
    TransactionsTable --> RealTimeDataContext : "uses data"
    Filters --> App : "notifies changes"
```

### 3. Architecture des Services Docker

```mermaid
classDiagram
    class DockerCompose {
        +services: Object
        +volumes: Object
        +networks: Object
    }

    class FrontendService {
        +image: string
        +ports: Array
        +volumes: Array
        +environment: Object
        +depends_on: Array
        +build: string
    }

    class BackendService {
        +image: string
        +ports: Array
        +volumes: Array
        +environment: Object
        +depends_on: Array
        +command: string
        +healthcheck: Object
    }

    class ConsumerService {
        +image: string
        +volumes: Array
        +environment: Object
        +depends_on: Array
        +command: string
    }

    class DatabaseService {
        +image: string
        +ports: Array
        +volumes: Array
        +environment: Object
        +healthcheck: Object
    }

    class KafkaService {
        +image: string
        +ports: Array
        +environment: Object
        +depends_on: Array
        +healthcheck: Object
    }

    class ZookeeperService {
        +image: string
        +environment: Object
        +healthcheck: Object
    }

    DockerCompose --> FrontendService : "contains"
    DockerCompose --> BackendService : "contains"
    DockerCompose --> ConsumerService : "contains"
    DockerCompose --> DatabaseService : "contains"
    DockerCompose --> KafkaService : "contains"
    DockerCompose --> ZookeeperService : "contains"
    
    FrontendService --> BackendService : "depends on"
    BackendService --> DatabaseService : "depends on"
    ConsumerService --> DatabaseService : "depends on"
    ConsumerService --> KafkaService : "depends on"
    KafkaService --> ZookeeperService : "depends on"
```

### 4. Gestion des Données et États

```mermaid
classDiagram
    class RealTimeDataProvider {
        +transactions: Array
        +realTimeStats: Object
        +performanceMetrics: Object
        +isConnected: boolean
        +connectionStatus: string
        +lastMessage: Object
        +loadExistingTransactions()
        +pollForUpdates()
        +updateRealTimeStats()
        +getTransactionsByStatus()
        +getTransactionsByType()
        +getTransactionsByPartner()
        +getRecentTransactions()
        +getTransactionsInRange()
        +getPartnerStats()
        +getTypeStats()
        +clearData()
    }

    class TransactionData {
        +id: int
        +reference: string
        +amount: number
        +type: string
        +status: string
        +partner: string
        +date: string
        +created_at: string
    }

    class RealTimeStats {
        +totalTransactions: number
        +totalAmount: number
        +completedCount: number
        +failedCount: number
        +pendingCount: number
        +lastUpdate: string
    }

    class PerformanceMetrics {
        +txPerHour: number
        +successRate: number
        +averageAmount: number
        +total: number
    }

    class PartnerStats {
        +name: string
        +totalTransactions: number
        +totalAmount: number
        +completedCount: number
        +failedCount: number
    }

    class TypeStats {
        +name: string
        +count: number
        +totalAmount: number
    }

    RealTimeDataProvider --> TransactionData : "manages array of"
    RealTimeDataProvider --> RealTimeStats : "calculates"
    RealTimeDataProvider --> PerformanceMetrics : "calculates"
    RealTimeDataProvider --> PartnerStats : "generates"
    RealTimeDataProvider --> TypeStats : "generates"
```

---

## 🏛️ Architecture du Système

### Vue d'ensemble de l'Architecture

```mermaid
graph TB
    subgraph "Couche Présentation"
        UI[Interface Utilisateur React]
        Auth[Authentification]
        Charts[Composants Graphiques]
        Filters[Filtres et Recherche]
    end

    subgraph "Couche Logique Métier"
        API[Django REST API]
        AuthAPI[API Authentification]
        TransAPI[API Transactions]
        MetricsAPI[API Métriques]
    end

    subgraph "Couche Données"
        DB[(PostgreSQL)]
        Kafka[Apache Kafka]
        ZK[Zookeeper]
    end

    subgraph "Couche Intégration"
        Consumer[Consumer Kafka]
        ExternalApps[Applications Externes]
    end

    subgraph "Couche Infrastructure"
        Docker[Docker Containers]
        Network[Réseau Docker]
    end

    %% Connexions principales
    UI --> API
    Auth --> AuthAPI
    Charts --> TransAPI
    Filters --> TransAPI
    
    API --> DB
    AuthAPI --> DB
    TransAPI --> DB
    MetricsAPI --> DB
    
    Consumer --> Kafka
    Consumer --> DB
    ExternalApps --> Kafka
    
    Kafka --> ZK
    
    Docker --> Network

    %% Styles
    classDef frontend fill:#e1f5fe
    classDef backend fill:#f3e5f5
    classDef data fill:#e8f5e8
    classDef integration fill:#fff3e0
    classDef infrastructure fill:#fce4ec

    class UI,Auth,Charts,Filters frontend
    class API,AuthAPI,TransAPI,MetricsAPI backend
    class DB,Kafka,ZK data
    class Consumer,ExternalApps integration
    class Docker,Network infrastructure
```

### Flux de Données Détaillé

```mermaid
flowchart LR
    subgraph "Sources de Données"
        EA[Applications Externes]
        UI[Interface Utilisateur]
    end

    subgraph "Traitement"
        K[Kafka Topic]
        C[Consumer Django]
        API[Django API]
    end

    subgraph "Stockage"
        DB[(PostgreSQL)]
    end

    subgraph "Visualisation"
        RT[RealTime Context]
        CH[Composants Charts]
        DASH[Dashboard]
    end

    EA -->|Messages JSON| K
    K -->|Consume| C
    C -->|INSERT/UPDATE| DB
    
    UI -->|Requêtes HTTP| API
    API -->|SELECT| DB
    API -->|JSON Response| UI
    
    DB -->|Polling| RT
    RT -->|État React| CH
    RT -->|État React| DASH
    
    CH -->|Rendu| UI
    DASH -->|Rendu| UI
```

---

## 📝 Notes Techniques

### Technologies Utilisées

- **Frontend** : React 19.1.1, Vite, Ant Design 5.27.0, Recharts 3.1.2
- **Backend** : Django 5.2.4, Django REST Framework 3.14.0, JWT Authentication
- **Base de données** : PostgreSQL 14
- **Message Broker** : Apache Kafka 7.3.2, Apache Zookeeper 7.3.2
- **Containerisation** : Docker, Docker Compose
- **Authentification** : JWT (JSON Web Tokens)

### Patterns Architecturaux

1. **Microservices** : Services indépendants et scalables
2. **Event-Driven Architecture** : Communication via événements Kafka
3. **RESTful API** : Interface standardisée pour les données
4. **Real-time Updates** : Polling et mise à jour automatique
5. **Component-Based UI** : Architecture modulaire React
6. **Context Pattern** : Gestion d'état globale React

### Points d'Intégration

- **Kafka Integration** : Réception de données externes en temps réel
- **JWT Authentication** : Sécurité des API et sessions utilisateur
- **Real-time Polling** : Synchronisation automatique des données
- **Docker Orchestration** : Déploiement et scaling des services
- **Health Checks** : Monitoring et disponibilité des services

---

*Documentation UML générée pour le projet BCM Dashboard - Système de gestion des données financières en temps réel*






