import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

function UserDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await userAPI.getJobs();
      if (response.data.success) {
        setJobs(response.data.data);
      }
    } catch (err) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    return `status-badge status-${status.toLowerCase()}`;
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>My Job Requests</h1>
          <Link to="/user/jobs/new" className="btn btn-primary">+ New Job Request</Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center' }}>No job requests yet.</p>
          </div>
        ) : (
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Machine Type</th>
                  <th>Division</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>{job.id}</td>
                    <td>{job.machineType}</td>
                    <td>{job.division}</td>
                    <td><span className={getStatusClass(job.status)}>{job.status}</span></td>
                    <td className={`priority-${job.priority.toLowerCase()}`}>{job.priority}</td>
                    <td>{new Date(job.submissionDate).toLocaleDateString()}</td>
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

export default UserDashboard;
