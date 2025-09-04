import React from 'react';

const LoginRequiredMessage = () => {
  const styles = {
    panel: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      padding: '40px 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    },
    emojiWrapper: {
      marginBottom: '24px',
    },
    emoji: {
      fontSize: '64px',
      display: 'block',
    },
    mainTitle: {
      fontSize: '28px',
      fontWeight: '600',
      color: '#2d3748',
      margin: '0 0 16px 0',
      textAlign: 'center',
      letterSpacing: '-0.025em',
    },
    subMessage: {
      fontSize: '16px',
      color: '#718096',
      margin: '0 0 32px 0',
      textAlign: 'center',
      lineHeight: '1.5',
    },
    button: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '12px 24px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    },
  };

  const handleButtonHover = (e) => {
    e.target.style.transform = 'translateY(-1px)';
    e.target.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.15)';
  };

  const handleButtonLeave = (e) => {
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
  };

  const handleButtonMouseDown = (e) => {
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
  };

  const handleButtonMouseUp = (e) => {
    e.target.style.transform = 'translateY(-1px)';
    e.target.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.15)';
  };

  return (
    <div style={styles.panel}>
      <div style={styles.emojiWrapper}>
        <span role="img" aria-label="lock" style={styles.emoji}>
          🔐
        </span>
      </div>
      <h2 style={styles.mainTitle}>로그인이 필요합니다</h2>
      <p style={styles.subMessage}>가격 정보를 보려면 로그인이 필요합니다.</p>
      <button
        style={styles.button}
        onClick={() => window.location.href = '/login'}
        onMouseEnter={handleButtonHover}
        onMouseLeave={handleButtonLeave}
        onMouseDown={handleButtonMouseDown}
        onMouseUp={handleButtonMouseUp}
      >
        로그인 페이지로 이동
      </button>
    </div>
  );
};

export default LoginRequiredMessage;