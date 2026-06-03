import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DataTable from "../components/DataTable";
import API from "../api/api";
import "../styles/Pages.css";
import "../styles/Queue.css";

const normalizeStatus = (value) => {
  const status = String(value || "").trim();
  if (/^in.*progress$/i.test(status)) return "InProgress";
  if (/^done$/i.test(status)) return "Done";
  if (/^waiting$/i.test(status)) return "Waiting";
  if (/^completed$/i.test(status)) return "Done";
  return status || "Waiting";
};

const normalizePriority = (value) => {
  const priority = String(value || "").trim().toLowerCase();
  if (priority === "emergency") return "Emergency";
  if (priority === "urgent") return "Urgent";
  return "Normal";
};

function Queue() {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({
    waitingCount: 0,
    inProgressCount: 0,
    completedCount: 0,
    emergencyCount: 0,
  });
  const [currentPatient, setCurrentPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    patientId: "",
    priority: "normal",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchQueueData();
    fetchPatients();

    const refreshInterval = setInterval(fetchQueueData, 10000);
    return () => clearInterval(refreshInterval);
  }, [navigate]);

  const fetchQueueData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      // Fetch queue first. If stats/current fail, treat them as non-fatal.
      const queueRes = await API.get("/tokens/queue", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Process queue data
      if (queueRes.data && queueRes.data.queue) {
        const processedQueue = queueRes.data.queue
          .filter(item => normalizeStatus(item.status || item.queueStatus) !== "Done")
          .map((item, index) => ({
            ...item,
            tokenId: item.tokenId,
            displayToken: item.tokenNumber,
            patientName: item.patientName || item.name || "Unknown",
            priority: normalizePriority(item.priority || item.queuePriority),
            status: normalizeStatus(item.status || item.queueStatus),
            createdAt: item.createdAt || item.timestamp || item.time || "",
            waitingMinutes: item.waitingMinutes || 0,
            estimatedWait: calculateEstimatedWait(index, item.priority),
          }))
          .sort((a, b) => {
            const order = { Emergency: 1, Urgent: 2, Normal: 3 };
            if (order[a.priority] !== order[b.priority]) {
              return order[a.priority] - order[b.priority];
            }
            return Number(a.tokenId) - Number(b.tokenId);
          });

        setQueue(processedQueue);
      }

      // Fetch stats and current patient separately (non-fatal)
      try {
        const statsRes = await API.get("/tokens/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (statsRes.data && statsRes.data.stats) {
          setStats({
            waitingCount: statsRes.data.stats.waitingCount || 0,
            inProgressCount: statsRes.data.stats.inProgressCount || 0,
            completedCount: statsRes.data.stats.completedCount || 0,
            emergencyCount: statsRes.data.stats.emergencyCount || 0,
          });
        }
      } catch (e) {
        console.warn('Warning: failed to fetch stats', e?.response?.data || e.message || e);
      }

      try {
        const currentRes = await API.get("/tokens/current", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (currentRes.data && currentRes.data.currentPatient) {
          setCurrentPatient({
            ...currentRes.data.currentPatient,
            displayToken: currentRes.data.currentPatient.tokenNumber,
            priority: normalizePriority(currentRes.data.currentPatient.priority),
            status: "InProgress",
          });
        } else {
          setCurrentPatient(null);
        }
      } catch (e) {
        console.warn('Warning: failed to fetch current patient', e?.response?.data || e.message || e);
      }

      setError("");
    } catch (error) {
      console.log("Error fetching queue data:", error);
      setError("Failed to fetch queue data");
    } finally {
      setLoading(false);
    }
  };

  const calculateEstimatedWait = (index, priority) => {
    // Emergency patients = immediate
    if (priority === "Emergency") return "Immediate";
    // First patient = immediate
    if (index === 0) return "Immediate";
    // Each subsequent patient = 5 minutes per position
    return `${(index - 1) * 5 + 5} mins`;
  };

  const fetchPatients = async () => {
    try {
      setLoadingPatients(true);
      const token = localStorage.getItem("token");
      const res = await API.get("/patients/all", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data && res.data.patients) {
        setPatients(
          res.data.patients.map((patient) => ({
            ...patient,
            patientId: patient.patientId || patient.id,
            patientName: patient.name || patient.patientName || "Unknown",
            phone: patient.phoneNumber || patient.phone || "",
            age: patient.age || "",
            gender: patient.gender || "",
            symptoms: patient.symptoms || "",
          }))
        );
      }
    } catch (error) {
      console.log("Error fetching patients:", error.response?.data || error.message);
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleGenerateToken = async () => {
    if (!formData.patientId) {
      setError("Please select a patient before generating a token.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await API.post(
        "/tokens/generate",
        {
          patientId: parseInt(formData.patientId, 10),
          priority: formData.priority,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      setError("");
      setFormData({ patientId: "", priority: "normal" });
      setShowForm(false);
      await fetchQueueData();
    } catch (error) {
      setError(error.response?.data?.message || "Error generating token");
    }
  };

  const handleCallNext = async () => {
    if (!window.confirm("Call the next patient in queue?")) return;
    try {
      const token = localStorage.getItem("token");
      await API.put(
        "/tokens/next",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setError("");
      await fetchQueueData();
    } catch (error) {
      setError(error.response?.data?.message || "Error calling next patient");
    }
  };

  const handleCompleteToken = async (row) => {
    if (!window.confirm("Mark this token as completed?")) return;
    try {
      const token = localStorage.getItem("token");
      await API.put(`/tokens/complete/${row.tokenId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      setError("");
      await fetchQueueData();
    } catch (error) {
      setError(error.response?.data?.message || "Error completing token");
    }
  };

  const renderStatusBadge = (status) => {
    const statusClass = String(status || "waiting").toLowerCase();
    const displayStatus = status === "InProgress" ? "In Progress" : status;
    return <span className={`badge badge-${statusClass}`}>{displayStatus}</span>;
  };

  const renderPriorityBadge = (priority) => {
    const priorityClass = String(priority || "normal").toLowerCase();
    return <span className={`badge badge-priority-${priorityClass}`}>{priority}</span>;
  };

  const filteredQueue = queue.filter((item) => {
    const term = searchTerm.toLowerCase();
    return (
      item.patientName?.toLowerCase().includes(term) ||
      item.priority?.toLowerCase().includes(term) ||
      item.status?.toLowerCase().includes(term) ||
      item.displayToken?.toString().includes(term)
    );
  });

  const columns = [
    { key: "displayToken", label: "Token #", width: "80px" },
    { key: "patientName", label: "Patient Name" },
    { key: "priority", label: "Priority", render: (value) => renderPriorityBadge(value) },
    {
      key: "status",
      label: "Status",
      render: (value) => renderStatusBadge(value),
    },
    { key: "createdAt", label: "Generated" },
    { key: "estimatedWait", label: "Est. Wait", width: "100px" },
  ];

  const actions = [
    {
      label: "Complete",
      type: "success",
      onClick: handleCompleteToken,
      disabled: (row) => row.status === "Done",
    },
  ];

  return (
    <div className="dashboard-wrapper">
      <Navbar />
      <div className="dashboard-container">
        <Sidebar />
        <div className="main-content">
          <div className="page-header">
            <div>
              <h1>
                <i className="bi bi-ticket-perforated" /> OPD Queue Management
              </h1>
              <p>Manage patient token queue and priorities</p>
            </div>
            <div className="page-header-actions">
              <button 
                className="btn btn-secondary" 
                onClick={handleCallNext}
                disabled={stats.waitingCount === 0}
                title={stats.waitingCount === 0 ? "No waiting patients" : "Call next patient"}
              >
                📢 Call Next Patient
              </button>
              <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                {showForm ? "✕ Cancel" : "+ Generate Token"}
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alert-error">
              <i className="bi bi-exclamation-circle" /> {error}
            </div>
          )}

          {/* Queue Statistics */}
          <div className="stats-container">
            <div className="stat-card stat-waiting">
              <div className="stat-value">{stats.waitingCount}</div>
              <div className="stat-label">Waiting</div>
            </div>
            <div className="stat-card stat-inprogress">
              <div className="stat-value">{stats.inProgressCount}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card stat-completed">
              <div className="stat-value">{stats.completedCount}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat-card stat-emergency">
              <div className="stat-value">{stats.emergencyCount}</div>
              <div className="stat-label">Emergency</div>
            </div>
          </div>

          {/* Current Patient Being Served */}
          {currentPatient && (
            <div className="current-patient-container">
              <h3>🎯 Currently Being Served</h3>
              <div className="current-patient-card">
                <div className="current-token">
                  <div className="token-number">{currentPatient.displayToken}</div>
                </div>
                <div className="current-patient-info">
                  <div className="info-row">
                    <span className="label">Name:</span>
                    <span className="value">{currentPatient.patientName}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Priority:</span>
                    <span className="value">{renderPriorityBadge(currentPatient.priority)}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Contact:</span>
                    <span className="value">{currentPatient.phoneNumber || "N/A"}</span>
                  </div>
                  <div className="info-row">
                    <span className="label">Symptoms:</span>
                    <span className="value">{currentPatient.symptoms || "N/A"}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Generate Token Form */}
          {showForm && (
            <div className="form-container">
              <h3>Generate New Token</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Select Patient</label>
                  <select
                    value={formData.patientId}
                    onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                    disabled={loadingPatients}
                    className="form-control"
                  >
                    <option value="">{loadingPatients ? "Loading patients..." : "Select Patient"}</option>
                    {patients.map((p) => (
                      <option key={p.patientId} value={p.patientId}>
                        {p.patientName} - {p.phone} (Age: {p.age})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority Level</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="form-control"
                  >
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
              </div>

              {formData.patientId && (
                <div style={{ marginTop: "20px" }}>
                  <h4>Selected Patient Details</h4>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Phone</th>
                        <th>Age</th>
                        <th>Gender</th>
                        <th>Symptoms</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {(() => {
                          const selected = patients.find(p => p.patientId == formData.patientId);
                          return selected ? (
                            <>
                              <td>{selected.phone}</td>
                              <td>{selected.age}</td>
                              <td>{selected.gender}</td>
                              <td>{selected.symptoms}</td>
                            </>
                          ) : null;
                        })()}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              <button 
                className="btn btn-success" 
                onClick={handleGenerateToken} 
                style={{ marginTop: "15px" }}
              >
                ✓ Generate Token
              </button>
            </div>
          )}

          {/* Registered Patients List */}
          {showForm && patients.length > 0 && (
            <div className="table-container" style={{ marginTop: "20px" }}>
              <h4 style={{ padding: "15px 20px", margin: 0, color: "#2c3e50" }}>Registered Patients</h4>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>Symptoms</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.patientId}>
                      <td>{p.patientId}</td>
                      <td>{p.patientName}</td>
                      <td>{p.phone}</td>
                      <td>{p.age}</td>
                      <td>{p.gender}</td>
                      <td>{p.symptoms}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Queue Search */}
          <div className="search-bar">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search queue by token, patient name, priority, or status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Queue Table */}
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              Loading queue...
            </div>
          ) : filteredQueue.length === 0 ? (
            <div className="no-data">
              <i className="bi bi-inbox" />
              <p>No patients in queue</p>
            </div>
          ) : (
            <div className="table-container">
              <h3>Waiting Queue</h3>
              <DataTable columns={columns} data={filteredQueue} actions={actions} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Queue;
