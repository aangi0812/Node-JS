import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import { useAuth } from "../../hooks/useAuth.js";

const Dashboard = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const loadLeaves = async () => {
      try {
        const response = await api.get("/leaves");
        setLeaves(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadLeaves();
  }, []);

  const approved = leaves.filter((leave) => leave.status === "approved").length;
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const rejected = leaves.filter((leave) => leave.status === "rejected").length;

  return (
    <div className="dashboard-page">
      <h2>Welcome back, {user?.name || "HRMS user"}</h2>
      <div className="grid cards-grid">
        <div className="card stat-card">
          <h3>Total leave requests</h3>
          <p>{leaves.length}</p>
        </div>
        <div className="card stat-card">
          <h3>Approved</h3>
          <p>{approved}</p>
        </div>
        <div className="card stat-card">
          <h3>Pending</h3>
          <p>{pending}</p>
        </div>
        <div className="card stat-card">
          <h3>Rejected</h3>
          <p>{rejected}</p>
        </div>
      </div>
      <section className="card">
        <h3>Team summary</h3>
        <p>
          This HRMS dashboard lets employees apply for leave and track leave status, while administrators can manage requests from a single place.
        </p>
      </section>
    </div>
  );
};

export default Dashboard;
