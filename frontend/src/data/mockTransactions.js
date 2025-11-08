// Mock data for transactions
export const MOCK_TYPES = ['transfer', 'payment', 'withdrawal', 'deposit'];
export const MOCK_STATUSES = ['completed', 'pending', 'failed', 'cancelled'];
export const MOCK_PARTNERS = ['USR-12345', 'USR-67890', 'USR-11111', 'USR-22222', 'USR-33333'];

// French labels for transaction types
export const TYPE_LABEL_FR = {
  // Lowercase keys (from mock data)
  'transfer': 'Transfert',
  'payment': 'Paiement',
  'withdrawal': 'Retrait',
  'deposit': 'Dépôt',
  // Uppercase keys (from real Kafka data)
  'TRANSFER': 'Transfert',
  'PAYMENT': 'Paiement',
  'WITHDRAWAL': 'Retrait',
  'DEPOSIT': 'Dépôt',
  // Specific keys for testing
  'RETRAITS': 'Retraits',
  'retraits': 'Retraits',
  // Additional common types
  'TRANSACTION': 'Transaction',
  'transaction': 'Transaction',
  'UNKNOWN': 'Inconnu',
  'unknown': 'Inconnu',
  // Handle refund and other types
  'REFUND': 'Remboursement',
  'refund': 'Remboursement',
  // Handle any other types that might come
  'DEFAULT': 'Autre'
};

// French labels for transaction statuses
export const STATUS_LABEL_FR = {
  'completed': 'Complétée',
  'pending': 'En attente',
  'failed': 'Échouée',
  'cancelled': 'Annulée'
};

// Empty transactions array
export const mockTransactions = [];

// Function to generate mock transactions (returns empty array)
export const generateMockTransactions = (count = 50) => {
  // Return empty array for clean dashboard
  return [];
};
