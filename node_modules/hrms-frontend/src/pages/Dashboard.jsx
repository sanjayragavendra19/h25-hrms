import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import RoleGate from '../components/RoleGate';
import TimerClockIn from '../components/TimerClockIn';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      if (user.role === 'admin' || user.role === 'manager') {
        const response = await api.get('/reports/summary');
        setSummary(response.data);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Welcome, {user.employee?.firstName}!
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Attendance</h3>
          <TimerClockIn />
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-2">
            <Link
              to="/leaves"
              className="block w-full text-left px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded"
            >
              Apply for Leave
            </Link>
            <Link
              to="/expenses"
              className="block w-full text-left px-4 py-2 bg-green-100 hover:bg-green-200 rounded"
            >
              Submit Expense
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">My Profile</h3>
          <div className="space-y-2 text-sm">
            <p><span className="font-medium">ID:</span> {user.employee?.employeeId}</p>
            <p><span className="font-medium">Position:</span> {user.employee?.position}</p>
            <p><span className="font-medium">Role:</span> {user.role}</p>
          </div>
        </div>
      </div>

      <RoleGate roles={['admin', 'manager']}>
        {!loading && summary && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-6">Company Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{summary.headcount}</div>
                <div className="text-sm text-gray-600">Total Employees</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{summary.activeToday}</div>
                <div className="text-sm text-gray-600">Active Today</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{summary.absentToday}</div>
                <div className="text-sm text-gray-600">Absent Today</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  ${summary.payrollExpenseThisMonth?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-gray-600">Payroll This Month</div>
              </div>
            </div>
          </div>
        )}
      </RoleGate>
    </div>
  );
};

export default Dashboard;