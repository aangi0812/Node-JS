import { useState } from "react";
import api from "../../api/axios.js";
import Button from "../../components/common/Button.jsx";
import Input from "../../components/common/Input.jsx";

const ApplyLeave = () => {
  const [form, setForm] = useState({ startDate: "", endDate: "", type: "Vacation", reason: "" });
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post("/leaves", form);
      setMessage("Leave request submitted successfully.");
      setForm({ startDate: "", endDate: "", type: "Vacation", reason: "" });
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to submit leave request.");
    }
  };

  return (
    <div className="page-card">
      <h2>Apply for Leave</h2>
      <form className="card form-card" onSubmit={handleSubmit}>
        <Input
          label="Start Date"
          type="date"
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          required
        />
        <Input
          label="End Date"
          type="date"
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          required
        />
        <label className="input-group">
          <span>Leave Type</span>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="Vacation">Vacation</option>
            <option value="Sick">Sick</option>
            <option value="Personal">Personal</option>
            <option value="Other">Other</option>
          </select>
        </label>
        <label className="input-group">
          <span>Reason</span>
          <textarea
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            rows="4"
            required
          />
        </label>
        {message && <span className="message">{message}</span>}
        <Button type="submit">Submit Request</Button>
      </form>
    </div>
  );
};

export default ApplyLeave;
