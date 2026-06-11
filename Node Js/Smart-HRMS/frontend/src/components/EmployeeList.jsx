import { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from '@mui/material';
import { httpWithAuth } from '../utils/api.js';

function EmployeeList({ setAlert }) {
  const [employees, setEmployees] = useState([]);

  const loadEmployees = async () => {
    try {
      // Assuming there's an endpoint to get all employees, or use dashboard summary
      // For now, use a placeholder or fetch from leaves or something. Actually, backend doesn't have /employees, so perhaps fetch from dashboard or add API.
      // Since backend doesn't have /employees, I'll use a mock or note to add API.
      // For demo, use leaves to get unique employees.
      const leaves = await httpWithAuth('/leaves');
      const uniqueEmployees = [...new Map(leaves.map(leave => [leave.employee._id, leave.employee])).values()];
      setEmployees(uniqueEmployees);
    } catch (error) {
      setAlert(error.message);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Typography variant="h5" gutterBottom>Employee List</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {employees.map((emp) => (
              <TableRow key={emp._id}>
                <TableCell>{emp.name}</TableCell>
                <TableCell>{emp.email}</TableCell>
                <TableCell>{emp.role}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default EmployeeList;