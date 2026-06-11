const API_BASE = 'http://localhost:5000/api';
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const notificationsPanel = document.getElementById('notificationsPanel');
const notificationsBtn = document.getElementById('notificationsBtn');
const notificationsList = document.getElementById('notificationsList');
const leaveForm = document.getElementById('leaveForm');
const checkInBtn = document.getElementById('checkInBtn');
const checkOutBtn = document.getElementById('checkOutBtn');
const totalEmployees = document.getElementById('totalEmployees');
const pendingLeaves = document.getElementById('pendingLeaves');
const approvedLeaves = document.getElementById('approvedLeaves');
const rejectedLeaves = document.getElementById('rejectedLeaves');
const todayAttendance = document.getElementById('todayAttendance');
const leaveStart = document.getElementById('leaveStart');
const leaveEnd = document.getElementById('leaveEnd');
const leaveReason = document.getElementById('leaveReason');
const approvalPanel = document.getElementById('approvalPanel');
const approvalList = document.getElementById('approvalList');
let chart;

const authHeader = () => {
  const token = localStorage.getItem('hrms_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const http = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
};

const showNotificationPanel = async () => {
  try {
    const notifications = await http('/auth/notifications');
    notificationsList.innerHTML = notifications.length
      ? notifications.map((note) => `<li>${note.message}</li>`).join('')
      : '<li>No notifications yet.</li>';
    notificationsPanel.classList.toggle('hidden', false);
  } catch (error) {
    alert(error.message);
  }
};

const loadDashboard = async () => {
  try {
    const data = await http('/dashboard');
    totalEmployees.textContent = data.summary.totalEmployees;
    pendingLeaves.textContent = data.summary.pendingLeave;
    approvedLeaves.textContent = data.summary.approvedLeave;
    rejectedLeaves.textContent = data.summary.rejectedLeave;
    todayAttendance.textContent = data.summary.attendanceToday;

    const labels = ['Pending', 'Approved', 'Rejected'];
    const values = [data.summary.pendingLeave, data.summary.approvedLeave, data.summary.rejectedLeave];

    if (!chart) {
      const ctx = document.getElementById('summaryChart').getContext('2d');
      chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data: values, backgroundColor: ['#f3c363', '#5a9bd4', '#ff7a7a'] }],
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } },
      });
    } else {
      chart.data.datasets[0].data = values;
      chart.update();
    }
  } catch (error) {
    console.error(error);
    logout();
  }
};

const setLoggedIn = async () => {
  loginSection.classList.add('hidden');
  dashboardSection.classList.remove('hidden');
  logoutBtn.classList.remove('hidden');
  await loadDashboard();
  await loadRoleUI();
};

const logout = () => {
  localStorage.removeItem('hrms_token');
  loginSection.classList.remove('hidden');
  dashboardSection.classList.add('hidden');
  notificationsPanel.classList.add('hidden');
  approvalPanel.classList.add('hidden');
  logoutBtn.classList.add('hidden');
};

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const data = await http('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('hrms_token', data.token);
    setLoggedIn();
  } catch (error) {
    alert(error.message);
  }
});

leaveForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    await http('/leaves', {
      method: 'POST',
      body: JSON.stringify({
        startDate: leaveStart.value,
        endDate: leaveEnd.value,
        reason: leaveReason.value,
      }),
    });
    alert('Leave request created');
    leaveStart.value = '';
    leaveEnd.value = '';
    leaveReason.value = '';
    loadDashboard();
  } catch (error) {
    alert(error.message);
  }
});

checkInBtn.addEventListener('click', async () => {
  try {
    await http('/attendance/check-in', { method: 'POST' });
    alert('Checked in successfully');
    loadDashboard();
  } catch (error) {
    alert(error.message);
  }
});

checkOutBtn.addEventListener('click', async () => {
  try {
    await http('/attendance/check-out', { method: 'POST' });
    alert('Checked out successfully');
    loadDashboard();
  } catch (error) {
    alert(error.message);
  }
});

const renderApprovals = (leaves) => {
  if (!leaves.length) {
    approvalList.innerHTML = '<p>No leave requests pending approval.</p>';
    return;
  }

  approvalList.innerHTML = leaves
    .map(
      (leave) => `
      <div class="approval-item">
        <div><strong>${leave.employee.name}</strong> (${leave.employee.email})</div>
        <div>From: ${new Date(leave.startDate).toLocaleDateString()} - To: ${new Date(leave.endDate).toLocaleDateString()}</div>
        <div>Status: ${leave.status}</div>
        <div>${leave.reason}</div>
        <div class="approval-actions">
          <button class="btn-primary" data-action="approve" data-id="${leave._id}">Approve</button>
          <button class="btn-secondary" data-action="reject" data-id="${leave._id}">Reject</button>
        </div>
      </div>
    `,
    )
    .join('');
};

const handleApprovalAction = async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  try {
    await http(`/leaves/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: action === 'approve' ? 'approved' : 'rejected' }),
    });
    await loadRoleUI();
    await loadDashboard();
  } catch (error) {
    alert(error.message);
  }
};

const loadRoleUI = async () => {
  try {
    const profile = await http('/auth/profile');
    if (['admin', 'manager'].includes(profile.role)) {
      approvalPanel.classList.remove('hidden');
      const leaves = await http('/leaves');
      renderApprovals(leaves.filter((leave) => leave.status === 'pending'));
    } else {
      approvalPanel.classList.add('hidden');
      approvalList.innerHTML = '';
    }
  } catch (error) {
    console.error(error);
  }
};

notificationsBtn.addEventListener('click', showNotificationPanel);
approvalList.addEventListener('click', handleApprovalAction);
logoutBtn.addEventListener('click', logout);

window.addEventListener('load', () => {
  if (localStorage.getItem('hrms_token')) {
    setLoggedIn();
  }
});
