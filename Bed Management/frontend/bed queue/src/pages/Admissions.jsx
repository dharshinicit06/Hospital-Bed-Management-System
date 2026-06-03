import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DataTable from "../components/DataTable";
import API from "../api/api";
import "../styles/Pages.css";

function Admissions() {
  const navigate = useNavigate();
  const [admissions, setAdmissions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [beds, setBeds] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    patientId: "",
    bedType: "ICU",
    doctorId: "",
    admissionDate: "",
    reason: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const [admissionsRes, patientsRes, bedsRes, doctorsRes] = await Promise.all([
        API.get("/admissions/all", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/patients/all", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/beds/all", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/doctors/all", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (admissionsRes.data && admissionsRes.data.admissions) {
        setAdmissions(
          admissionsRes.data.admissions.map((admission) => ({
            ...admission,
            patientName: admission.patientName || admission.name || "",
            bedNumber: admission.roomNo || admission.bedNumber || "",
            bedType: admission.bedType || "",
            doctorName: admission.doctorName || "",
          }))
        );
      }
      if (patientsRes.data && patientsRes.data.patients) {
        setPatients(
          patientsRes.data.patients.map((patient) => ({
            ...patient,
            patientName: patient.name || patient.patientName || "",
          }))
        );
      }
      if (bedsRes.data && bedsRes.data.beds) {
        setBeds(
          bedsRes.data.beds.map((bed) => ({
            ...bed,
            bedNumber: bed.roomNo || bed.bedNumber || "",
            bedType: bed.bedType || "",
          }))
        );
      }
      if (doctorsRes.data && doctorsRes.data.doctors) {
        setDoctors(
          doctorsRes.data.doctors.map((doctor) => ({
            ...doctor,
            doctorName: doctor.doctorName || "",
          }))
        );
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdmitPatient = async () => {
    if (!formData.patientId || !formData.doctorId || !formData.bedType) {
      alert("Please select a patient, doctor, and bed type before admitting.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await API.post(
        "/admissions/assign",
        {
          patientId: formData.patientId,
          doctorId: formData.doctorId,
          bedType: formData.bedType,
          admissionDate: formData.admissionDate,
          reason: formData.reason,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Patient admitted successfully!");
      setFormData({ patientId: "", bedType: "ICU", doctorId: "", admissionDate: "", reason: "" });
      setShowForm(false);
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Error admitting patient");
    }
  };

  const handleDischarge = async (admissionId) => {
    if (!window.confirm("Discharge this patient?")) return;
    try {
      const token = localStorage.getItem("token");
      await API.put(`/admissions/discharge/${admissionId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Patient discharged successfully!");
      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Error discharging patient");
    }
  };

  const renderStatusBadge = (status) => {
    const statusKey = String(status || "Admitted").toLowerCase();
    return <span className={`badge status-${statusKey}`}>{status}</span>;
  };

  const filteredAdmissions = admissions.filter((admission) => {
    const term = searchTerm.toLowerCase();
    return (
      admission.patientName?.toLowerCase().includes(term) ||
      admission.doctorName?.toLowerCase().includes(term) ||
      admission.bedType?.toLowerCase().includes(term) ||
      admission.bedNumber?.toString().toLowerCase().includes(term)
    );
  });

  const displayedAdmissions = filteredAdmissions.filter(
    (admission) => showHistory || admission.admissionStatus === "Admitted"
  );

  const columns = [
    { key: "admissionId", label: "ID" },
    { key: "patientName", label: "Patient" },
    { key: "bedType", label: "Bed Type" },
    { key: "bedNumber", label: "Room" },
    { key: "doctorName", label: "Doctor" },
    { key: "admissionDate", label: "Admission Date" },
    { key: "admissionStatus", label: "Status", render: (value) => renderStatusBadge(value) },
  ];

  const actions = [
    {
      label: "Discharge",
      type: "discharge",
      onClick: (row) => handleDischarge(row.admissionId),
      disabled: (row) => row.admissionStatus !== "Admitted",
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
                <i className="bi bi-journal-medical" /> Admissions & Discharges
              </h1>
              <p>Manage patient admissions and discharges</p>
            </div>
            <div className="page-header-actions">
              <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                {showForm ? "Cancel" : "+ Admit Patient"}
              </button>
              <button className="btn btn-secondary" onClick={() => setShowHistory((prev) => !prev)}>
                {showHistory ? "Hide History" : "Show Active Only"}
              </button>
            </div>
          </div>

          {showForm && (
            <div className="form-container">
              <h3>Admit New Patient</h3>
              <div className="form-grid">
                <select
                  value={formData.patientId}
                  onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                >
                  <option value="">Select Patient</option>
                  {patients.map((p) => (
                    <option key={p.patientId} value={p.patientId}>
                      {p.patientName}
                    </option>
                  ))}
                </select>
                <select
                  value={formData.bedType}
                  onChange={(e) => setFormData({ ...formData, bedType: e.target.value })}
                >
                  <option value="ICU">ICU</option>
                  <option value="General">General</option>
                  <option value="Emergency">Emergency</option>
                </select>
                <select
                  value={formData.doctorId}
                  onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((d) => (
                    <option key={d.doctorId} value={d.doctorId}>
                      {d.doctorName}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={formData.admissionDate}
                  onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Reason for Admission"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                />
              </div>
              <button className="btn btn-success" onClick={handleAdmitPatient}>
                Admit Patient
              </button>
            </div>
          )}

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search admissions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {loading ? (
            <div className="loading">Loading admissions...</div>
          ) : (
            <DataTable columns={columns} data={displayedAdmissions} actions={actions} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Admissions;
