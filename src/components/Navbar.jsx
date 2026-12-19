import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

function Navbar() {
  const { user, logout, isAdmin, isOfficer, isUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">Job Card Management</div>
      <div className="navbar-links">
        {isUser && (
          <>
            <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>My Jobs</Link>
            <Link to="/user/jobs/new" style={{ color: 'white', textDecoration: 'none' }}>New Job</Link>
          </>
        )}
        {isOfficer && (
          <Link to="/officer" style={{ color: 'white', textDecoration: 'none' }}>My Assigned Jobs</Link>
        )}
        {isAdmin && <Link to="/signup">Create account</Link>}
        {isAdmin && (
          <Link to="/admin" style={{ color: 'white', textDecoration: 'none' }}>Admin Dashboard</Link>
        )}
        <span style={{ marginLeft: '1rem' }}>Welcome, {user?.name}</span>
        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;
