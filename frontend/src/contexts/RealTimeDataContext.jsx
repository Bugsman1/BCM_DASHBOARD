import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const RealTimeDataContext = createContext();

export const useRealTimeData = () => {
  const context = useContext(RealTimeDataContext);
  if (!context) {
    throw new Error('useRealTimeData must be used within a RealTimeDataProvider');
  }
  return context;
};

export const RealTimeDataProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [realTimeStats, setRealTimeStats] = useState({
    totalTransactions: 0,
    totalAmount: 0,
    completedCount: 0,
    failedCount: 0,
    pendingCount: 0,
    lastUpdate: null
  });
  const [performanceMetrics, setPerformanceMetrics] = useState({
    txPerHour: 0,
    successRate: 0,
    averageAmount: 0,
    total: 0
  });
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [lastMessage, setLastMessage] = useState(null);
  
  const transactionsRef = useRef(transactions);
  transactionsRef.current = transactions;

  // Load existing transactions from database on mount
  useEffect(() => {
    const loadExistingTransactions = async () => {
      try {
        console.log('🔧 RealTimeDataProvider: Loading existing transactions...');
        const response = await fetch('http://localhost:8000/api/transactions/');
        if (response.ok) {
          const data = await response.json();
          console.log('🔧 RealTimeDataProvider: Loaded existing transactions:', data);
          
          if (data.results && data.results.length > 0) {
            console.log(`🔧 RealTimeDataProvider: Processing ${data.results.length} transactions...`);
            
            const formattedTransactions = data.results.map(tx => ({
              id: tx.id,
              reference: tx.code || tx.reference,
              amount: parseFloat(tx.amount) || 0,
              type: tx.transaction_type || tx.type || 'UNKNOWN',
              status: tx.status || 'PENDING',
              partner: tx.sender || tx.partner || 'Unknown',
              date: tx.transaction_date || tx.date || new Date().toISOString(),
              created_at: tx.created_at || tx.date || new Date().toISOString()
            }));
            
            console.log(`🔧 RealTimeDataProvider: Setting ${formattedTransactions.length} transactions to state`);
            setTransactions(formattedTransactions);
            
            // Calculate initial stats
            const totalAmount = formattedTransactions.reduce((sum, tx) => sum + tx.amount, 0);
            const completedCount = formattedTransactions.filter(tx => tx.status === 'COMPLETED' || tx.status === 'completed').length;
            const failedCount = formattedTransactions.filter(tx => tx.status === 'FAILED' || tx.status === 'failed').length;
            const pendingCount = formattedTransactions.filter(tx => tx.status === 'PENDING' || tx.status === 'pending').length;
            
            console.log(`🔧 RealTimeDataProvider: Setting stats - Total: ${formattedTransactions.length}, Completed: ${completedCount}, Failed: ${failedCount}, Pending: ${pendingCount}`);
            
            setRealTimeStats({
              totalTransactions: formattedTransactions.length,
              totalAmount,
              completedCount,
              failedCount,
              pendingCount,
              lastUpdate: new Date().toISOString()
            });
          }
        }
        
        // Load performance metrics
        const metricsResponse = await fetch('http://localhost:8000/api/metrics/');
        if (metricsResponse.ok) {
          const metricsData = await metricsResponse.json();
          console.log('🔧 RealTimeDataProvider: Loaded performance metrics:', metricsData);
          setPerformanceMetrics({
            txPerHour: metricsData.tx_per_hour || 0,
            successRate: metricsData.success_rate || 0,
            averageAmount: metricsData.average_amount || 0,
            total: metricsData.total || 0
          });
        }
      } catch (error) {
        console.error('🔧 RealTimeDataProvider: Error loading existing data:', error);
      }
    };

    loadExistingTransactions();
  }, []);

  // Polling for real-time updates
  useEffect(() => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch('http://localhost:8000/api/transactions/');
        if (response.ok) {
          const data = await response.json();
          
          if (data.results && data.results.length > 0) {
            const currentCount = transactionsRef.current.length;
            const newCount = data.results.length;
            
            // Always update if we have data (not just new transactions)
            if (newCount > 0) {
              console.log(`🔄 Data loaded: ${newCount} transactions available`);
              
              const formattedTransactions = data.results.map(tx => ({
                id: tx.id,
                reference: tx.code || tx.reference,
                amount: parseFloat(tx.amount) || 0,
                type: tx.transaction_type || tx.type || 'UNKNOWN',
                status: tx.status || 'PENDING',
                partner: tx.sender || tx.partner || 'Unknown',
                date: tx.transaction_date || tx.date || new Date().toISOString(),
                created_at: tx.created_at || tx.date || new Date().toISOString()
              }));
              
              setTransactions(formattedTransactions);
              
              // Calculate updated stats
              const totalAmount = formattedTransactions.reduce((sum, tx) => sum + tx.amount, 0);
              const completedCount = formattedTransactions.filter(tx => tx.status === 'COMPLETED' || tx.status === 'completed').length;
              const failedCount = formattedTransactions.filter(tx => tx.status === 'FAILED' || tx.status === 'failed').length;
              const pendingCount = formattedTransactions.filter(tx => tx.status === 'PENDING' || tx.status === 'pending').length;
              
              setRealTimeStats({
                totalTransactions: formattedTransactions.length,
                totalAmount,
                completedCount,
                failedCount,
                pendingCount,
                lastUpdate: new Date().toISOString()
              });
              
              setIsConnected(true);
              setConnectionStatus('connected');
            }
          }
        }
        
        // Update performance metrics
        const metricsResponse = await fetch('http://localhost:8000/api/metrics/');
        if (metricsResponse.ok) {
          const metricsData = await metricsResponse.json();
          setPerformanceMetrics({
            txPerHour: metricsData.tx_per_hour || 0,
            successRate: metricsData.success_rate || 0,
            averageAmount: metricsData.average_amount || 0,
            total: metricsData.total || 0
          });
        }
      } catch (error) {
        console.error('🔧 RealTimeDataProvider: Polling error:', error);
        setIsConnected(false);
        setConnectionStatus('error');
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(pollInterval);
  }, []);

  // Update real-time statistics when new data arrives
  const updateRealTimeStats = useCallback((transactionData) => {
    setRealTimeStats(prev => {
      const amount = parseFloat(transactionData.amount) || 0;
      const status = transactionData.status || 'PENDING';
      
      const newStats = {
        totalTransactions: prev.totalTransactions + 1,
        totalAmount: prev.totalAmount + amount,
        completedCount: prev.completedCount + (status === 'COMPLETED' || status === 'completed' ? 1 : 0),
        failedCount: prev.failedCount + (status === 'FAILED' || status === 'failed' ? 1 : 0),
        pendingCount: prev.pendingCount + (status === 'PENDING' || status === 'pending' ? 1 : 0),
        lastUpdate: new Date().toISOString()
      };
      
      return newStats;
    });
  }, []);

  // Get transactions by status
  const getTransactionsByStatus = useCallback((status) => {
    return transactionsRef.current.filter(t => t.status === status);
  }, []);

  // Get transactions by type
  const getTransactionsByType = useCallback((type) => {
    return transactionsRef.current.filter(t => t.type === type);
  }, []);

  // Get transactions by partner
  const getTransactionsByPartner = useCallback((partner) => {
    return transactionsRef.current.filter(t => t.partner === partner);
  }, []);

  // Get recent transactions (last N)
  const getRecentTransactions = useCallback((count = 10) => {
    return transactionsRef.current.slice(0, count);
  }, []);

  // Get transactions in date range
  const getTransactionsInRange = useCallback((startDate, endDate) => {
    return transactionsRef.current.filter(t => {
      const txDate = new Date(t.date);
      return txDate >= startDate && txDate <= endDate;
    });
  }, []);

  // Get partner statistics
  const getPartnerStats = useCallback(() => {
    const partnerMap = new Map();
    
    transactionsRef.current.forEach(tx => {
      if (!partnerMap.has(tx.partner)) {
        partnerMap.set(tx.partner, {
          name: tx.partner,
          totalTransactions: 0,
          totalAmount: 0,
          completedCount: 0,
          failedCount: 0
        });
      }
      
      const partner = partnerMap.get(tx.partner);
      partner.totalTransactions += 1;
      partner.totalAmount += tx.amount;
      
      if (tx.status === 'COMPLETED' || tx.status === 'completed') {
        partner.completedCount += 1;
      } else if (tx.status === 'FAILED' || tx.status === 'failed') {
        partner.failedCount += 1;
      }
    });
    
    return Array.from(partnerMap.values()).sort((a, b) => b.totalAmount - a.totalAmount);
  }, []);

  // Get type statistics
  const getTypeStats = useCallback(() => {
    const typeMap = new Map();
    
    transactionsRef.current.forEach(tx => {
      if (!typeMap.has(tx.type)) {
        typeMap.set(tx.type, {
          name: tx.type,
          count: 0,
          totalAmount: 0
        });
      }
      
      const type = typeMap.get(tx.type);
      type.count += 1;
      type.totalAmount += tx.amount;
    });
    
    return Array.from(typeMap.values()).sort((a, b) => b.count - a.count);
  }, []);

  // Clear all data (useful for testing)
  const clearData = useCallback(() => {
    setTransactions([]);
    setRealTimeStats({
      totalTransactions: 0,
      totalAmount: 0,
      completedCount: 0,
      failedCount: 0,
      pendingCount: 0,
      lastUpdate: null
    });
  }, []);

  const value = {
    transactions,
    realTimeTransactions: transactions, // Alias for compatibility
    realTimeStats,
    performanceMetrics,
    isConnected,
    connectionStatus,
    lastMessage,
    updateRealTimeStats,
    getTransactionsByStatus,
    getTransactionsByType,
    getTransactionsByPartner,
    getRecentTransactions,
    getTransactionsInRange,
    getPartnerStats,
    getTypeStats,
    clearData
  };

  return (
    <RealTimeDataContext.Provider value={value}>
      {children}
    </RealTimeDataContext.Provider>
  );
};
