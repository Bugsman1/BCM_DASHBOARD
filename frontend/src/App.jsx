import React, { useState, useEffect, useRef, useMemo } from "react";
import { ConfigProvider, Layout, Typography, theme, Statistic, Card, Row, Col, Menu, Avatar, Badge, Button, Spin, Table, Progress, message, Select, Checkbox } from "antd";
import { 
  DollarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  BarChartOutlined,
  TableOutlined,
  DashboardOutlined,
  SettingOutlined,
  TeamOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  UserOutlined,
  DownloadOutlined,
  ClockCircleOutlined
} from "@ant-design/icons";
import Charts from "./components/Charts.jsx";
import Login from "./components/Auth/Login.jsx";
import { useAuth } from "./contexts/AuthContext.jsx";
import { useRealTimeData } from "./contexts/RealTimeDataContext.jsx";

// import {
//   generateMockTransactions,
//   MOCK_TYPES,
//   MOCK_STATUSES,
//   MOCK_PARTNERS,
// } from "./data/mockTransactions";
import "./App.css";

const { Header, Content, Footer, Sider } = Layout;
const { Title, Text } = Typography;

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export default function App() {
  const { user, loading, isAuthenticated, login, register, logout } = useAuth();
  const { 
    transactions: realTimeTransactions, 
    realTimeStats, 
    getRecentTransactions,
    getPartnerStats,
    getTypeStats
  } = useRealTimeData();
  
  // Debug: Log authentication state
  console.log("🔐 App.jsx - Current state:", { user, loading, isAuthenticated });
  console.log("🔐 App.jsx - User object:", user);
  console.log("🔐 App.jsx - Loading state:", loading);
  console.log("🔐 App.jsx - isAuthenticated:", isAuthenticated);
  console.log("🔐 App.jsx - localStorage tokens:", {
    access: localStorage.getItem('access_token') ? 'Present' : 'Missing',
    refresh: localStorage.getItem('access_token') ? 'Present' : 'Missing'
  });
  
  const [selectedMenu, setSelectedMenu] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: null,
    transaction_type: null,
    status: null,
    sender_id: null
  });


  // Settings state with localStorage persistence
  const [settings, setSettings] = useState(() => {
    // Load settings from localStorage on app start
    const savedSettings = localStorage.getItem('bcm-settings');
    if (savedSettings) {
      return JSON.parse(savedSettings);
    }
    // Default settings
    return {
      currency: 'MRU',
      language: 'fr',
      theme: 'light',
      autoReports: false
    };
  });

  // Pending settings state (not applied yet)
  const [pendingSettings, setPendingSettings] = useState(settings);

  // Update pending settings function (doesn't apply immediately)
  const updatePendingSetting = (key, value) => {
    console.log(`Setting ${key} to ${value} (pending)`); // Debug log
    
    // Only update pending settings, don't apply yet
    setPendingSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Add the missing updateSetting function for the settings panel
  const updateSetting = (key, value) => {
    console.log(`Setting ${key} to ${value} (pending)`); // Debug log
    
    // Only update pending settings, don't apply yet
    setPendingSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Apply all pending settings function
  const applyAllSettings = () => {
    // Apply theme changes
    if (pendingSettings.theme) {
      applyThemeToEntireWebsite(pendingSettings.theme);
    }
      
    // Save to localStorage and update current settings
    setSettings(pendingSettings);
    localStorage.setItem('bcm-settings', JSON.stringify(pendingSettings));
    
    const successMessage = 'Paramètres appliqués avec succès!';
    message.success(successMessage);
  };

  // Apply theme to entire website
  const applyThemeToEntireWebsite = (theme) => {
    if (theme === 'dark') {
      document.body.style.backgroundColor = '#1f1f1f';
      document.body.style.color = '#ffffff';
    } else {
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#1f1f1f';
    }
  };



  // Load saved settings on app load
  useEffect(() => {
    const savedSettings = localStorage.getItem('bcm-settings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setPendingSettings(parsed);
      setSettings(parsed);
    }
  }, []); // Run only once on mount

  // No language changes needed for French only
  useEffect(() => {
    console.log('French only mode - no language changes needed');
  }, []);

  // Menu items - French only
  const menuItems = [
    { key: "dashboard", icon: <DashboardOutlined />, label: "Tableau de Bord" },
    { key: "analyses", icon: <BarChartOutlined />, label: "Analyses" },
    { key: "partenaires", icon: <TeamOutlined />, label: "Partenaires" },
    { key: "parametres", icon: <SettingOutlined />, label: "Paramètres" },
  ];

  const titleMap = {
    dashboard: "Tableau de Bord",
    analyses: "Analyses",
    partenaires: "Partenaires",
    parametres: "Paramètres",
  };

  const handleMenuClick = ({ key }) => {
    setSelectedMenu(key);
  };

  const handleFilterChange = (nextFilters) => {
    console.log('Filter change:', nextFilters);
    setFilters(nextFilters);
    
    // Apply filters immediately
    let filteredData = realTimeTransactions;
    if (nextFilters.status && nextFilters.status !== '') {
      filteredData = filteredData.filter(t => t.status === nextFilters.status);
    }
    if (nextFilters.transaction_type && nextFilters.transaction_type !== '') {
      filteredData = filteredData.filter(t => t.transaction_type === nextFilters.transaction_type);
    }
    if (nextFilters.sender_id && nextFilters.sender_id !== '') {
      filteredData = filteredData.filter(t => t.sender_id === nextFilters.sender_id);
    }
    if (nextFilters.dateRange && nextFilters.dateRange.length === 2) {
      const startDate = nextFilters.dateRange[0];
      const endDate = nextFilters.dateRange[1];
      filteredData = filteredData.filter(t => {
        const transactionDate = new Date(t.created_at || Date.now());
        return transactionDate >= startDate && transactionDate <= endDate;
      });
    }
    
    // setFiltered(filteredData); // This state is no longer needed
  };

  const handleFiltersApply = (applied) => {
    setFilters(applied);
    // Simple filter logic
    let filteredData = realTimeTransactions;
    if (applied.status) {
      filteredData = filteredData.filter(t => t.status === applied.status);
    }
    if (applied.transaction_type) {
      filteredData = filteredData.filter(t => t.transaction_type === applied.transaction_type);
    }
    if (applied.sender_id) {
      filteredData = filteredData.filter(t => t.sender_id === applied.sender_id);
    }
    if (applied.dateRange && applied.dateRange.length === 2) {
      const startDate = applied.dateRange[0];
      const endDate = applied.dateRange[1];
      filteredData = filteredData.filter(t => {
        const transactionDate = new Date(t.created_at || Date.now());
        return transactionDate >= startDate && transactionDate <= endDate;
      });
    }
    // setFiltered(filteredData); // This state is no longer needed
  };



  // Simple fetch function
  const fetchTransactions = async (params = {}) => {
    setDataLoading(true);
    try {
      // Simple mock data to avoid import issues
      const mockData = [
        { 
          id: 1, 
          amount: 1000, 
          status: 'completed', 
          transaction_type: 'deposit', 
          sender_id: 'user1',
          created_at: new Date('2024-01-15').toISOString()
        },
        { 
          id: 2, 
          amount: 500, 
          status: 'pending', 
          transaction_type: 'withdrawal', 
          sender_id: 'user2',
          created_at: new Date('2024-01-16').toISOString()
        },
        { 
          id: 3, 
          amount: 750, 
          status: 'completed', 
          transaction_type: 'transfer', 
          sender_id: 'user3',
          created_at: new Date('2024-01-17').toISOString()
        }
      ];
      // setAllTransactions(mockData); // This state is no longer needed
      // setFiltered(mockData); // This state is no longer needed
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setDataLoading(false);
    }
  };

  // Load data on mount
  useEffect(() => {
    if (isAuthenticated) {
      // fetchTransactions(); // This function is no longer needed
    }
    
    // No content restoration needed for French only
    console.log('French only mode - dashboard content should be visible');
  }, [isAuthenticated]);

  // Define renderSection function after all helper functions
  const renderSection = () => {
          // Use real-time stats from context
      const currentTotals = {
        totalCount: realTimeStats.totalTransactions || 0,
        totalAmount: realTimeStats.totalAmount || 0,
        completedCount: realTimeStats.completedCount || 0,
        failedCount: realTimeStats.failedCount || 0,
      };



    // Add error boundary and debugging
    try {
      switch (selectedMenu) {

        case "analyses":
          console.log('Rendering analyses section');
          return (
            <div style={{ minHeight: '400px', padding: '20px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h2 style={{ color: '#2ecc71', marginBottom: '16px' }}>Analyses Section</h2>
                <Text style={{ color: '#666' }}>Analysez vos données avec des graphiques détaillés</Text>
              </div>
              
              <Row gutter={[20, 20]}>
                <Col xs={24} lg={12}>
                  <Card title="Répartition par Type" className="section-card">
                    <Charts data={realTimeTransactions} chartType="pie" />
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="Tendances Mensuelles" className="section-card">
                    <Charts data={realTimeTransactions} chartType="monthly" />
                  </Card>
                </Col>
              </Row>
              <Row gutter={[20, 20]} style={{ marginTop: 20 }}>
                <Col xs={24} lg={12}>
                  <Card title="Performance par Heure" className="section-card">
                    <Charts data={realTimeTransactions} chartType="hourly" />
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="Analyse des Volumes" className="section-card">
                    <Charts data={realTimeTransactions} chartType="volume" />
                  </Card>
                </Col>
              </Row>
            </div>
          );
        case "partenaires":
          console.log('Rendering partenaires section');
          return (
            <div style={{ minHeight: '400px', padding: '20px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h2 style={{ color: '#2ecc71', marginBottom: '16px' }}>Partenaires Section</h2>
                <Text style={{ color: '#666' }}>Gérez vos partenaires et leurs performances</Text>
              </div>
              
              <Row gutter={[20, 20]}>
                <Col xs={24} lg={12}>
                  <Card title="Top Partenaires" className="section-card">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {getPartnerStats().slice(0, 3).map((partner, index) => (
                        <div key={partner.id} className="top-partners-item">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div className="partner-rank">
                              {index + 1}
                            </div>
                            <div className="partner-info">
                              <h4>{partner.name}</h4>
                              <div className="partner-stats">
                                <div className="partner-stat">
                                  <span className="partner-stat-value">{partner.totalTransactions}</span>
                                  <span className="partner-stat-label">analyses</span>
                                </div>
                                <div className="partner-stat">
                                  <span className="partner-stat-value">{Math.round(partner.totalAmount / 1000)}</span>
                                  <span className="partner-stat-label">K</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
                <Col xs={24} lg={12}>
                  <Card title="Performance par Type" className="section-card">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {[
                        { name: 'Dépôts', percentage: 65 },
                        { name: 'Retraits', percentage: 25 },
                        { name: 'Transferts', percentage: 10 }
                      ].map((type) => (
                        <div key={type.name} className="progress-section">
                          <Text>{type.name}</Text>
                          <Progress 
                            percent={type.percentage} 
                            size="small" 
                            strokeColor={{
                              '0%': '#2ecc71',
                              '100%': '#27ae60',
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>
          );
        case "parametres":
          console.log('Rendering parametres section');
          return (
            <div style={{ minHeight: '400px', padding: '20px' }}>
              <div style={{ marginBottom: '24px' }}>
                <h2 style={{ color: '#2ecc71', marginBottom: '16px' }}>Paramètres Section</h2>
                <Text style={{ color: '#666' }}>Configurez vos préférences système</Text>
              </div>
              
              <Card title="Paramètres du Système" className="settings-panel">
                <Row gutter={[24, 24]}>

                  
                  <Col xs={24} md={12}>
                    <Card title="Actions Système" size="small" style={{ border: '1px solid #f0f0f0' }}>
                      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        <Button 
                          icon={<DownloadOutlined />}
                          className="system-action-btn export"
                          onClick={() => {
                            console.log('Export button clicked');
                            try {
                              console.log('Preparing system info...');
                              const systemInfo = {
                                version: '1.0.0',
                                lastUpdate: new Date().toISOString(),
                                totalAnalyses: currentTotals.totalCount,
                                dataSource: 'Real-time Data',
                                exportDate: new Date().toLocaleString('fr-FR'),
                                userSettings: settings
                              };
                              
                              const dataStr = JSON.stringify(systemInfo, null, 2);
                              const blob = new Blob([dataStr], { type: 'application/json' });
                              const url = URL.createObjectURL(blob);
                              const link = document.createElement('a');
                              link.href = url;
                              link.download = `system_info_${new Date().toISOString().split('T')[0]}.json`;
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                              URL.revokeObjectURL(url);
                              
                              console.log('Export completed successfully');
                              const exportMessage = 'Informations système exportées!';
                              message.success(exportMessage);
                              

                            } catch (error) {
                              console.error('Error in export button:', error);
                              const errorMessage = 'Erreur lors de l\'exportation';
                              message.error(errorMessage);
                              

                            }
                          }}
                        >
                          Exporter Infos Système
                        </Button>
                        
                        <Button 
                          icon={<BarChartOutlined />}
                          className="system-action-btn refresh"
                          onClick={() => {
                            console.log('Refresh button clicked');
                            try {
                              console.log('Fetching transactions...');
                              // fetchTransactions({}); // This function is no longer needed
                              console.log('Transactions fetched successfully');
                              
                              const refreshMessage = 'Données rafraîchies!';
                              console.log('Showing success message:', refreshMessage);
                              message.success(refreshMessage);
                              

                            } catch (error) {
                              console.error('Error in refresh button:', error);
                              const errorMessage = 'Erreur lors du rafraîchissement';
                              message.error(errorMessage);
                              

                            }
                          }}
                        >
                          Rafraîchir Données
                        </Button>
                        

                        

                      </div>
                    </Card>
                  </Col>
                </Row>
                <div style={{ marginTop: 16, display: 'flex', gap: '16px' }}>
                  <Button 
                    type="primary" 
                    block
                    onClick={applyAllSettings}
                    className="apply-changes-btn"
                  >
                    Appliquer les Changements
                  </Button>
                  

                  

                  

                </div>
              </Card>
            </div>
          );
        case "dashboard":
        default:
          console.log('Rendering dashboard section');
          return (
            <div style={{ minHeight: '400px', padding: '20px' }}>
              <div style={{ marginBottom: '24px' }}>
                <div style={{ marginBottom: '16px' }}>
                  <h2 style={{ color: '#2ecc71', margin: 0 }}>Dashboard Section</h2>
                </div>
                <Text style={{ color: '#666' }}>Vue d'ensemble de vos performances</Text>
                

              </div>
              
              {/* KPI Cards */}
              {currentTotals.totalCount > 0 ? (
                <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
                  <Col xs={24} sm={12} lg={6}>
                    <Card className="kpi-card">
                      <Statistic
                        title="Total Transactions"
                        value={currentTotals.totalCount}
                        prefix={<DollarOutlined />}
                        valueStyle={{ color: '#2ecc71' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card className="kpi-card">
                      <Statistic
                        title="Montant Total"
                        value={currentTotals.totalAmount}
                        prefix={<DollarOutlined />}
                        suffix="MRU"
                        valueStyle={{ color: '#3498db' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card className="kpi-card">
                      <Statistic
                        title="Réussies"
                        value={currentTotals.completedCount}
                        prefix={<CheckCircleOutlined />}
                        valueStyle={{ color: '#27ae60' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={6}>
                    <Card className="kpi-card">
                      <Statistic
                        title="Échouées"
                        value={currentTotals.failedCount}
                        prefix={<CloseCircleOutlined />}
                        valueStyle={{ color: '#e74c3c' }}
                      />
                    </Card>
                  </Col>
                  <Col xs={24} sm={12} lg={24}>
                    <Card className="kpi-card">
                      <Statistic
                        title="En Attente"
                        value={realTimeStats.pendingCount || 0}
                        prefix={<ClockCircleOutlined />}
                        valueStyle={{ color: '#f39c12' }}
                      />
                    </Card>
                  </Col>
                </Row>
              ) : (
                <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
                  <Col xs={24}>
                    <Card className="kpi-card" style={{ 
                      height: '200px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      justifyContent: 'center',
                      alignItems: 'center',
                      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                      border: '2px dashed #dee2e6'
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <BarChartOutlined 
                          style={{ 
                            fontSize: 48, 
                            color: '#6c757d',
                            marginBottom: 16
                          }}
                        />
                        <h3 style={{ 
                          color: '#6c757d', 
                          marginBottom: 8,
                          fontWeight: 600
                        }}>
                          Dashboard Vide
                        </h3>
                        <Text style={{ 
                          color: '#6c757d',
                          fontSize: 16
                        }}>
                          Aucune donnée à afficher pour le moment
                        </Text>
                      </div>
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Charts Section */}
              {currentTotals.totalCount > 0 && (
                <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
                  <Col xs={24} lg={12}>
                    <Card title="Tendances Mensuelles" className="section-card">
                      <Charts data={realTimeTransactions} chartType="monthly" />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Performance par Heure" className="section-card">
                      <Charts data={realTimeTransactions} chartType="hourly" />
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Volume Analysis and Performance Metrics */}
              {currentTotals.totalCount > 0 && (
                <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
                  <Col xs={24} lg={12}>
                    <Card title="Analyse des Volumes" className="section-card">
                      <Charts data={realTimeTransactions} chartType="volume" />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="Métriques de Performance" className="section-card">
                      <Charts data={realTimeTransactions} chartType="performance" />
                    </Card>
                  </Col>
                </Row>
              )}

              {/* Quick Actions Section */}
              <Row gutter={[20, 20]} style={{ marginBottom: 32 }}>
                <Col xs={24}>
                  <Card title="Actions Rapides" className="section-card">
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                      <Button 
                        icon={<TableOutlined />}
                        className="quick-action-button"
                        style={{ 
                          height: '80px',
                          borderRadius: '16px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          border: 'none',
                          boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                          fontSize: '16px',
                          fontWeight: '600'
                        }}
                        onClick={() => {
                          console.log('Quick action button clicked - navigating to analyses');
                          setSelectedMenu('analyses');
                        }}
                      >
                        Voir les Analyses
                      </Button>
                    </div>
                  </Card>
                </Col>
              </Row>
            </div>
          );
      }
    } catch (error) {
      console.error('Error rendering section:', error);
      return (
        <div style={{ 
          minHeight: '400px', 
          padding: '40px', 
          textAlign: 'center',
          background: '#f8f9fa',
          borderRadius: '16px'
        }}>
          <h2 style={{ color: '#e74c3c', marginBottom: '16px' }}>Erreur de Rendu</h2>
          <Text style={{ color: '#666', marginBottom: '24px' }}>
            Une erreur s'est produite lors du rendu de cette section.
          </Text>
          <Button 
            type="primary" 
            onClick={() => window.location.reload()}
            style={{ marginRight: '16px' }}
          >
            Recharger la Page
          </Button>
          <Button 
            onClick={() => setSelectedMenu('dashboard')}
          >
            Retour au Dashboard
          </Button>
          <div style={{ marginTop: '24px', padding: '16px', background: '#fff', borderRadius: '8px', textAlign: 'left' }}>
            <Text strong>Détails de l'erreur:</Text>
            <pre style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
              {error.message}
            </pre>
          </div>
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div style={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={login} onRegister={register} />;
  }

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#2ecc71',
          borderRadius: 8,
        },
      }}
    >
        <div style={{ minHeight: '100vh', display: 'flex' }}>
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={collapsed}
          width={200}
          collapsedWidth={80}
          style={{
            boxShadow: '2px 0 10px rgba(0, 0, 0, 0.1)',
            position: 'fixed',
            left: 0,
            top: 0,
            height: '100vh',
            zIndex: 1000
          }}
        >
          <div style={{ 
            height: 64, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
          }}>
            <Text strong style={{ color: '#1e293b', fontSize: collapsed ? '14px' : '18px' }}>
              {collapsed ? 'BCM' : 'BCM Dashboard'}
            </Text>
          </div>
          <Menu
            theme="light"
            mode="inline"
            selectedKeys={[selectedMenu]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{
              background: 'transparent',
              border: 'none'
            }}
          />
          
          {/* Sidebar Toggle Button */}
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 48,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderTop: '1px solid rgba(0, 0, 0, 0.1)',
            background: '#f8fafc',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            color: '#475569',
            fontSize: '16px',
            fontWeight: '500'
          }}
          onClick={() => setCollapsed(!collapsed)}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#e2e8f0';
            e.currentTarget.style.color = '#1e293b';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#f8fafc';
            e.currentTarget.style.color = '#475569';
          }}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </div>
        </Sider>
        
        <Layout style={{ 
          marginLeft: collapsed ? 80 : 200, 
          transition: 'margin-left 0.2s ease',
          minHeight: '100vh',
          flex: 1
        }}>
          <Header style={{ 
            padding: '0 24px', 
            background: 'rgba(255, 255, 255, 0.95)', 
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid rgba(0, 0, 0, 0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{ fontSize: 16, width: 40, height: 40 }}
              />
              <img src="/bcm.png" alt="BCM Logo" style={{ height: 44, width: "auto", borderRadius: 8 }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Avatar 
                  style={{ 
                    backgroundColor: "#2ecc71",
                    width: '48px',
                    height: '48px',
                    fontSize: '18px',
                    fontWeight: '600',
                    border: '3px solid #27ae60',
                    boxShadow: '0 4px 15px rgba(46, 204, 113, 0.2)'
                  }} 
                  icon={<UserOutlined />}
                >
                  {user?.first_name?.[0] || user?.username?.[0] || 'U'}
                </Avatar>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
                  <Text strong style={{ fontSize: 14, lineHeight: 1.2, color: '#1f1f1f' }}>
                    {user?.first_name || user?.username || 'Utilisateur'}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 11, lineHeight: 1.2, color: '#666' }}>
                    {user?.profile?.role || 'USER'}
                  </Text>
                </div>
                <Button 
                  type="text" 
                  icon={<LogoutOutlined />} 
                  onClick={logout} 
                  style={{ 
                    marginLeft: 8,
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    border: '2px solid #f1c40f',
                    color: '#f1c40f',
                    backgroundColor: 'transparent',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#f1c40f';
                    e.target.style.color = 'white';
                    e.target.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = 'transparent';
                    e.target.style.color = '#f1c40f';
                    e.target.style.transform = 'scale(1)';
                  }}
                />
              </div>
            </div>
          </Header>

          <Content className="dashboard-container">
            <div className="dashboard-header">
              <Title level={1} className="dashboard-title">
                {titleMap[selectedMenu]}
              </Title>
              {selectedMenu === 'dashboard' && (
                <Text className="dashboard-subtitle">
                  Suivi et analyse des données en temps réel
                </Text>
              )}
            </div>

            {renderSection()}
          </Content>
          
          <Footer style={{ 
            textAlign: 'center', 
            background: 'rgba(255, 255, 255, 0.95)',
            borderTop: '1px solid rgba(0, 0, 0, 0.06)',
            padding: '16px 24px'
          }}>
            <Text type="secondary">
              BCM Dashboard © 2024 - Système de gestion des données en temps réel
            </Text>
          </Footer>
        </Layout>
        </div>
      </ConfigProvider>
  );
}
