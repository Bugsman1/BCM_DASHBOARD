import React from 'react';
import { Button, Result } from 'antd';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to console
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Update state with error details
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      return (
        <div style={{ 
          padding: '40px', 
          textAlign: 'center',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f5f5'
        }}>
          <Result
            status="error"
            title="Une erreur s'est produite"
            subTitle="Le tableau de bord BCM a rencontré une erreur inattendue. Veuillez rafraîchir la page ou contacter l'équipe technique."
            extra={[
              <Button 
                type="primary" 
                key="refresh"
                onClick={() => window.location.reload()}
                icon={<span>🔄</span>}
              >
                Rafraîchir la page
              </Button>,
              <Button 
                key="retry"
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                icon={<span>🔧</span>}
              >
                Réessayer
              </Button>
            ]}
          />
          
          {/* Technical details for developers */}
          <div style={{ 
            marginTop: '20px',
            textAlign: 'left',
            maxWidth: '800px',
            margin: '20px auto',
            padding: '20px',
            background: 'white',
            borderRadius: '8px',
            border: '1px solid #d9d9d9'
          }}>
            <details style={{ cursor: 'pointer' }}>
              <summary style={{ fontWeight: 'bold', color: '#666' }}>
                ▼ Détails techniques (pour les développeurs)
              </summary>
              <div style={{ marginTop: '10px', fontSize: '12px' }}>
                <p><strong>Error:</strong> {this.state.error?.message}</p>
                <pre style={{ 
                  background: '#f5f5f5', 
                  padding: '10px', 
                  borderRadius: '4px',
                  overflow: 'auto',
                  maxHeight: '200px'
                }}>
                  {this.state.error?.stack}
                </pre>
              </div>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

