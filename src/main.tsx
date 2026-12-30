import { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Clear potentially corrupted saved state on crash recovery
  }

  handleReset = () => {
    try {
      localStorage.removeItem('suddais_cart_v1');
      localStorage.removeItem('suddais_last_order_v1');
    } catch {
      // Ignore storage error
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', background: '#faf9f6', color: '#141413', fontFamily: 'sans-serif', textAlign: 'center' }}>
          <div style={{ maxWidth: '380px' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>Suddais Collection</h1>
            <p style={{ fontSize: '14px', color: '#5d5952', marginBottom: '20px' }}>
              Something went wrong while loading the store. Click below to refresh cleanly.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              style={{ background: '#141413', color: '#fff', border: 'none', padding: '12px 24px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
            >
              Reload Store
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
