import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DataTable from "../components/DataTable";
import API from "../api/api";
import "../styles/Pages.css";

function Beds() {
  const navigate = useNavigate();
  const [beds, setBeds] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingWards, setLoadingWards] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingBedId, setEditingBedId] = useState(null);
  const [formData, setFormData] = useState({
    roomNo: "",
    bedType: "",
    bedStatus: "Available",
    wardId: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
      return;
    }
    fetchBeds();
    fetchWards();
  }, [navigate]);

  const fetchWards = async () => {
    try {
      setLoadingWards(true);
      const token = localStorage.getItem("token");
      const res = await API.get("/beds/wards", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.data && res.data.wards) {
        setWards(res.data.wards);
      }
    } catch (error) {
      console.log("Error fetching wards:", error.response?.data || error.message);
    } finally {
      setLoadingWards(false);
    }
  };

  const normalizeStatus = (value) => {
    if (!value) return "";
    const normalized = value.toString().trim().toLowerCase();
    if (normalized === "maintenance") return "Cleaning";
    if (normalized === "available") return "Available";
    if (normalized === "occupied") return "Occupied";
    if (normalized === "cleaning") return "Cleaning";
    return value;
  };

  const getStatusBadgeClass = (status) => {
    const normalized = status?.toString().toLowerCase();
    if (normalized === "available") return "available";
    if (normalized === "occupied") return "occupied";
    if (normalized === "cleaning" || normalized === "maintenance") return "cleaning";
    return "unknown";
  };

  const fetchBeds = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await API.get("/beds/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data && res.data.beds) {
        setBeds(
          res.data.beds.map((bed) => ({
            ...bed,
            bedNumber: bed.roomNo || bed.bedNumber || "",
            status: normalizeStatus(bed.bedStatus || bed.status || ""),
            department: bed.wardName || bed.department || "",
          }))
        );
      }
    } catch (error) {
      console.log("Error fetching beds:", error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({ roomNo: "", bedType: "", bedStatus: "Available", wardId: "" });
    setEditingBedId(null);
  };

  const handleSaveBed = async () => {
    if (!formData.roomNo.toString().trim() || !formData.bedType.trim()) {
      alert("Room number and bed type are required.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const payload = {
        roomNo: formData.roomNo,
        bedType: formData.bedType,
        bedStatus: formData.bedStatus,
        wardId: formData.wardId || null,
      };

      if (editingBedId) {
        await API.put(`/beds/update/${editingBedId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Bed updated successfully!");
      } else {
        await API.post("/beds/add", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Bed added successfully!");
      }

      resetForm();
      setShowForm(false);
      fetchBeds();
    } catch (error) {
      console.log("Save bed error:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Error saving bed");
    }
  };

  const editBed = (bed) => {
    setFormData({
      roomNo: bed.roomNo || bed.bedNumber || "",
      bedType: bed.bedType || "",
      bedStatus: bed.status || bed.bedStatus || "Available",
      wardId: bed.wardId || "",
    });
    setEditingBedId(bed.bedId);
    setShowForm(true);
  };

  const handleDeleteBed = async (bedId) => {
    if (!window.confirm("Delete this bed record?")) return;

    try {
      const token = localStorage.getItem("token");
      await API.delete(`/beds/delete/${bedId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Bed deleted successfully!");
      fetchBeds();
    } catch (error) {
      alert(error.response?.data?.message || "Error deleting bed");
    }
  };

  const filteredBeds = beds.filter((bed) => {
    const term = searchTerm.toLowerCase();
    return (
      bed.bedNumber?.toString().toLowerCase().includes(term) ||
      bed.bedType?.toLowerCase().includes(term) ||
      bed.department?.toLowerCase().includes(term) ||
      bed.status?.toLowerCase().includes(term)
    );
  });

  const columns = [
    { key: "bedId", label: "ID" },
    { key: "bedNumber", label: "Bed Number" },
    { key: "bedType", label: "Type" },
    { key: "department", label: "Ward" },
    {
      key: "status",
      label: "Status",
      render: (status) => (
        <span className={`status-badge ${getStatusBadgeClass(status)}`}>
          {status || "Unknown"}
        </span>
      ),
    },
  ];

  const actions = [
    { label: "Edit", type: "edit", onClick: editBed },
    { label: "Delete", type: "delete", onClick: (row) => handleDeleteBed(row.bedId) },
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
                <i className="bi bi-hospital" /> Beds Management
              </h1>
              <p>Manage hospital beds and availability</p>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => {
                if (showForm) {
                  resetForm();
                  setShowForm(false);
                } else {
                  setShowForm(true);
                }
              }}
            >
              {showForm ? "Cancel" : "+ Add Bed"}
            </button>
          </div>

          {showForm && (
            <div className="form-container">
              <h3>{editingBedId ? "Edit Bed" : "Add New Bed"}</h3>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Room Number"
                  value={formData.roomNo}
                  onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Bed Type (e.g., ICU, General, Emergency)"
                  value={formData.bedType}
                  onChange={(e) => setFormData({ ...formData, bedType: e.target.value })}
                />
                <select
                  value={formData.wardId}
                  onChange={(e) => setFormData({ ...formData, wardId: e.target.value })}
                  disabled={loadingWards}
                >
                  <option value="">{loadingWards ? "Loading wards..." : "Select Ward (optional)"}</option>
                  {wards.map((w) => (
                    <option key={w.wardId} value={w.wardId}>
                      {w.wardName}
                    </option>
                  ))}
                </select>
                <select
                  value={formData.bedStatus}
                  onChange={(e) => setFormData({ ...formData, bedStatus: e.target.value })}
                >
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Cleaning">Cleaning</option>
                </select>
              </div>
              <button className="btn btn-success" onClick={handleSaveBed}>
                {editingBedId ? "Update Bed" : "Add Bed"}
              </button>
            </div>
          )}

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search beds..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {loading ? (
            <div className="loading">Loading beds...</div>
          ) : (
            <DataTable columns={columns} data={filteredBeds} actions={actions} />
          )}
        </div>
      </div>
    </div>
  );
}

export default Beds;
