import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    empId: '',
    email: '',
    group: '',
    password: ''
  });
  const { signup, isAdmin } = useAuth();
  const [signupType, setSignupType] = useState(isAdmin ? 'officer' : 'user');
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signup({ ...formData, email: formData.email.trim() }, signupType, key);
      if (result.success) {
        navigate(isAdmin ? '/admin' : '/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Sign Up</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-group">
          <label>Signup Type</label>
          <select value={signupType} onChange={(e) => { setSignupType(e.target.value); setKey(''); setError(''); }}>
            {!isAdmin && <option value="user">User</option>}
            <option value="admin">Admin</option>
            <option value="officer">Officer</option>
          </select>
        </div>

        {!isAdmin && signupType !== 'user' && (
          <div className="form-group">
            <label htmlFor="signup-key">{signupType === 'admin' ? 'Admin' : 'Officer'} signup key</label>
            <input id="signup-key" type="password" autoComplete="off" required
              value={key} onChange={e => setKey(e.target.value)} />
            <small>Ask your administrator for a signup key or an account.</small>
          </div>
        )}

        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Employee ID</label>
          <input
            type="text"
            name="empId"
            value={formData.empId}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Division/Group</label>
          <input
            type="text"
            name="group"
            value={formData.group}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>

        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
