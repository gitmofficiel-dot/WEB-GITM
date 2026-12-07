import React from 'react';

// Catches render and lazy-chunk errors so a failure shows a recoverable screen instead of a blank white page.
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('GITM render error:', error, info?.componentStack || '');
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        role="alert"
        dir="auto"
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 16,
          padding: 24,
          textAlign: 'center',
          fontFamily: 'system-ui, sans-serif',
          background: '#1E4D3B',
          color: '#FFFDF7',
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>
          حدث خطأ غير متوقع / Something went wrong / Une erreur est survenue
        </h1>
        <p style={{ margin: 0, opacity: 0.85 }}>
          المرجو إعادة تحميل الصفحة. / Please reload the page. / Veuillez recharger la page.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              border: 0,
              background: '#e65c1a',
              color: '#FFFDF7',
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            Reload / إعادة التحميل
          </button>
          <a
            href="/"
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              background: 'transparent',
              border: '1px solid #FFFDF7',
              color: '#FFFDF7',
              fontSize: 16,
              textDecoration: 'none',
            }}
          >
            Home / الرئيسية
          </a>
        </div>
      </div>
    );
  }
}
