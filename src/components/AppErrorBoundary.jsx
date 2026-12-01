import React from 'react';

// Catches render errors so a bug in one page shows a recoverable screen instead of a blank white page.
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('GITM render error:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div dir="auto" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif', background: '#091d37', color: '#fff' }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>حدث خطأ غير متوقع / Something went wrong</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Please reload the page. / المرجو إعادة تحميل الصفحة.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => window.location.reload()} style={{ padding: '10px 20px', borderRadius: 8, border: 0, background: '#e65c1a', color: '#fff', fontSize: 16, cursor: 'pointer' }}>Reload / إعادة التحميل</button>
          <a href="/" style={{ padding: '10px 20px', borderRadius: 8, background: 'transparent', border: '1px solid #fff', color: '#fff', fontSize: 16, textDecoration: 'none' }}>Home / الرئيسية</a>
        </div>
      </div>
    );
  }
}
