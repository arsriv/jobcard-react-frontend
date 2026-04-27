import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { officerAPI } from '../services/api';

function OfficerDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingJob, setUpdatingJob] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await officerAPI.getJobs();
      if (response.data.success) {
        setJobs(response.data.data);
      }
    } catch (err) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const updateJobStatus = async (jobId, status) => {
    setUpdatingJob(jobId);
    try {
      await officerAPI.updateJob(jobId, { status });
      fetchJobs();
    } catch (err) {
      setError('Failed to update job');
    } finally {
      setUpdatingJob(null);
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
          <h1>Assigned Job Requests</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center' }}>No assigned jobs.</p>
          </div>
        ) : (
          <div className="card">
            <table className="table">
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>User</th>
                  <th>Machine Type</th>
                  <th>Division</th>
                  <th>Status</th>
                  <th>Priority</th>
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
                    <td><span className={getStatusClass(job.status)}>{job.status}</span></td>
                    <td className={`priority-${job.priority.toLowerCase()}`}>{job.priority}</td>
                    <td>
                      <select
                        value={job.status}
                        onChange={(e) => updateJobStatus(job.id, e.target.value)}
                        disabled={updatingJob === job.id}
                        className="form-group"
                        style={{ width: 'auto', padding: '0.5rem' }}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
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

export default OfficerDashboard;
