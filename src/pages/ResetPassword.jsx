import { useState } from 'react';
import { Link } from 'react-router-dom';

function ResetPassword() {
  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Reset Password</h2>
        <p>Use the forgot password flow to reset your password.</p>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to="/forgot-password">Go to Forgot Password</Link>
        </p>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;
