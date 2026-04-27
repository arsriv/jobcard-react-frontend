import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

function JobForm() {
  const [formData, setFormData] = useState({
    userName: '',
    empId: '',
    division: '',
    email: '',
    location: '',
    projectNo: '',
    machineType: '',
    modelNo: '',
    serialNo: '',
    partNo: '',
    pirNo: '',
    operatingSystem: '',
    services: [],
    otherMachine: '',
    otherOs: '',
    documentType: '',
    networkType: '',
    additionalServices: ''
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const serviceOptions = [
    'Software Installation',
    'Hardware Repair',
    'Network Issues',
    'Virus Removal',
    'Data Recovery',
    'Printer Setup',
    'Email Configuration',
    'VPN Setup',
    'System Formatting',
    'Driver Installation'
  ];

  const machineTypes = [
    'Desktop',
    'Laptop',
    'Printer',
    'Scanner',
    'Server',
    'Network Device',
    'Other'
  ];

  const operatingSystems = [
    'Windows 10',
    'Windows 11',
    'Windows Server',
    'macOS',
    'Linux',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleServiceChange = (service) => {
    const services = formData.services.includes(service)
      ? formData.services.filter((s) => s !== service)
      : [...formData.services, service];
    setFormData({ ...formData, services });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        ...formData,
        userName: user?.name || formData.userName,
        empId: user?.userId || formData.empId,
        email: user?.email || formData.email
      };

      const response = await userAPI.submitJob(payload);
      if (response.data.success) {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <div className="card">
          <h2 style={{ marginBottom: '1.5rem' }}>New Job Request</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label>User Name</label>
                <input
                  type="text"
                  name="userName"
                  value={formData.userName || user?.name || ''}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Employee ID</label>
                <input
                  type="text"
                  name="empId"
                  value={formData.empId || user?.userId || ''}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || user?.email || ''}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Division</label>
                <input
                  type="text"
                  name="division"
                  value={formData.division}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Project No</label>
                <input
                  type="text"
                  name="projectNo"
                  value={formData.projectNo}
                  onChange={handleChange}
                />
              </div>
            </div>

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Machine Details</h3>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="form-group">
                <label>Machine Type</label>
                <select
                  name="machineType"
                  value={formData.machineType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Machine Type</option>
                  {machineTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {formData.machineType === 'Other' && (
                <div className="form-group">
                  <label>Other Machine</label>
                  <input
                    type="text"
                    name="otherMachine"
                    value={formData.otherMachine}
                    onChange={handleChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Model No</label>
                <input
                  type="text"
                  name="modelNo"
                  value={formData.modelNo}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Serial No</label>
                <input
                  type="text"
                  name="serialNo"
                  value={formData.serialNo}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Part No</label>
                <input
                  type="text"
                  name="partNo"
                  value={formData.partNo}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>PIR No</label>
                <input
                  type="text"
                  name="pirNo"
                  value={formData.pirNo}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Operating System</label>
              <select
                name="operatingSystem"
                value={formData.operatingSystem}
                onChange={handleChange}
              >
                <option value="">Select OS</option>
                {operatingSystems.map((os) => (
                  <option key={os} value={os}>{os}</option>
                ))}
              </select>
            </div>

            {formData.operatingSystem === 'Other' && (
              <div className="form-group">
                <label>Other OS</label>
                <input
                  type="text"
                  name="otherOs"
                  value={formData.otherOs}
                  onChange={handleChange}
                />
              </div>
            )}

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Services Required</h3>

            <div className="checkbox-group">
              {serviceOptions.map((service) => (
                <label key={service}>
                  <input
                    type="checkbox"
                    checked={formData.services.includes(service)}
                    onChange={() => handleServiceChange(service)}
                  />
                  {service}
                </label>
              ))}
            </div>

            <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Additional Information</h3>

            <div className="form-group">
              <label>Document Type</label>
              <input
                type="text"
                name="documentType"
                value={formData.documentType}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Network Type</label>
              <input
                type="text"
                name="networkType"
                value={formData.networkType}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Additional Notes</label>
              <textarea
                name="additionalServices"
                value={formData.additionalServices}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Job Request'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default JobForm;
