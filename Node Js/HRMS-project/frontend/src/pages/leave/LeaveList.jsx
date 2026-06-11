import { useEffect, useState } from "react";
import api from "../../api/axios.js";

const LeaveList = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLeaves = async () => {
      try {
        const response = await api.get("/leaves");
        setLeaves(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load leave requests.");
      } finally {
        setLoading(false);
      }
    };
    fetchLeaves();
  }, []);

  if (loading) {
    return <div className="page-card">Loading leave requests...</div>;
  }

  return (
    <div className="page-card">
      <h2>Leave Requests</h2>
      {error && <span className="error">{error}</span>}
      <div className="leave-list">
        {leaves.length === 0 ? (
          <p>No leave requests found.</p>
        ) : (
          leaves.map((leave) => (
            <div key={leave._id} className="card leave-card">
              <div className="leave-row">
                <strong>{leave.userName || "Unknown"}</strong>
                <span className={`status ${leave.status}`}>{leave.status}</span>
              </div>
              <div className="leave-row">
                <span>{leave.type}</span>
                <span>{leave.startDate} → {leave.endDate}</span>
              </div>
              <p>{leave.reason}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LeaveList;
