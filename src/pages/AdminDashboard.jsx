import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('jobs');
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [users, setUsers] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, jobsRes, usersRes, officersRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getAllJobs(),
        adminAPI.getUsers(),
        adminAPI.getOfficers()
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (jobsRes.data.success) setJobs(jobsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data);
      if (officersRes.data.success) setOfficers(officersRes.data.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const updateJob = async (jobId, data) => {
    try {
      await adminAPI.updateJob(jobId, data);
      fetchData();
    } catch (err) {
      setError('Failed to update job');
    }
  };

  const deleteJob = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job?')) return;
    try {
      await adminAPI.deleteJob(jobId);
      fetchData();
    } catch (err) {
      setError('Failed to delete job');
    }
  };

  const deleteUser = async (empId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminAPI.deleteUser(empId);
      fetchData();
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const deleteOfficer = async (id) => {
    if (!confirm('Are you sure you want to delete this officer?')) return;
    try {
      await adminAPI.deleteOfficer(id);
      fetchData();
    } catch (err) {
      setError('Failed to delete officer');
    }
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 style={{ marginBottom: '1.5rem' }}>Admin Dashboard</h1>

        {error && <div className="alert alert-error">{error}</div>}

        {stats && (
          <div className="grid">
            <div className="stat-card">
              <h3>{stats.totalJobs}</h3>
              <p>Total Jobs</p>
            </div>
            <div className="stat-card">
              <h3>{stats.pendingJobs}</h3>
              <p>Pending</p>
            </div>
            <div className="stat-card">
              <h3>{stats.processingJobs}</h3>
              <p>Processing</p>
            </div>
            <div className="stat-card">
              <h3>{stats.completedJobs}</h3>
              <p>Completed</p>
            </div>
            <div className="stat-card">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
            <div className="stat-card">
              <h3>{stats.totalOfficers}</h3>
              <p>Total Officers</p>
            </div>
          </div>
        )}

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
          <button
            className={`btn ${activeTab === 'jobs' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('jobs')}
          >
            Jobs
          </button>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button
            className={`btn ${activeTab === 'officers' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('officers')}
          >
            Officers
          </button>
        </div>

        {activeTab === 'jobs' && (
          <div className="card" style={{ marginTop: '1rem' }}>
            <h2>All Job Requests</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>User</th>
                  <th>Machine</th>
                  <th>Division</th>
                  <th>Assigned To</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.id}</td>
                    <td>{job.userName}</td>
                    <td>{job.machineType}</td>
                    <td>{job.division}</td>
                    <td>{job.assignedTo}</td>
                    <td><span className={getStatusClass(job.status)}>{job.status}</span></td>
                    <td>
                      <select
                        value={job.status}
                        onChange={(e) => updateJob(job.id, { status: e.target.value })}
                        style={{ padding: '0.25rem', marginRight: '0.5rem' }}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                      <select
                        value={job.priority}
                        onChange={(e) => updateJob(job.id, { priority: e.target.value })}
                        style={{ padding: '0.25rem', marginRight: '0.5rem' }}
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                      <button
                        className="btn btn-danger"
                        onClick={() => deleteJob(job.id)}
                        style={{ padding: '0.25rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card" style={{ marginTop: '1rem' }}>
            <h2>All Users</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Division</th>
                  <th>Total Jobs</th>
                  <th>Active Jobs</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.group}</td>
                    <td>{u.totalJobs}</td>
                    <td>{u.activeJobs}</td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => deleteUser(u.id)}
                        style={{ padding: '0.25rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'officers' && (
          <div className="card" style={{ marginTop: '1rem' }}>
            <h2>All Officers</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Group</th>
                  <th>Assigned Jobs</th>
                  <th>Completed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {officers.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.name}</td>
                    <td>{o.emailId}</td>
                    <td>{o.group}</td>
                    <td>{o.assignedJobs}</td>
                    <td>{o.completedJobs}</td>
                    <td>
                      <button
                        className="btn btn-danger"
                        onClick={() => deleteOfficer(o.id)}
                        style={{ padding: '0.25rem 0.5rem' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default AdminDashboard;
