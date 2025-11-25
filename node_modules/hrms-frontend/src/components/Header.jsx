import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RoleGate from './RoleGate';

const Header = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-xl font-bold">HRMS Platform</Link>
          
          <nav className="flex space-x-6">
            <Link to="/" className="hover:text-blue-200">Dashboard</Link>
            <Link to="/employees" className="hover:text-blue-200">Employees</Link>
            <Link to="/attendance" className="hover:text-blue-200">Attendance</Link>
            <Link to="/leaves" className="hover:text-blue-200">Leaves</Link>
            <RoleGate roles={['admin', 'manager']}>
              <Link to="/payroll" className="hover:text-blue-200">Payroll</Link>
            </RoleGate>
            <Link to="/expenses" className="hover:text-blue-200">Expenses</Link>
            <Link to="/reviews" className="hover:text-blue-200">Reviews</Link>
            <RoleGate roles={['admin', 'manager']}>
              <Link to="/reports" className="hover:text-blue-200">Reports</Link>
            </RoleGate>
            <RoleGate roles={['admin', 'manager']}>
              <Link to="/org-chart" className="hover:text-blue-200">Org Chart</Link>
            </RoleGate>
          </nav>

          <div className="flex items-center space-x-4">
            <span className="text-sm">
              {user.employee?.firstName} {user.employee?.lastName} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;