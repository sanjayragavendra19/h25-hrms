import React, { useState, useEffect } from 'react';
import api from '../services/api';
import RoleGate from '../components/RoleGate';

const OrgChart = () => {
  const [orgData, setOrgData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrgChart();
  }, []);

  const fetchOrgChart = async () => {
    try {
      const response = await api.get('/org/chart');
      setOrgData(response.data);
    } catch (error) {
      console.error('Error fetching org chart:', error);
    } finally {
      setLoading(false);
    }
  };

  const EmployeeNode = ({ employee }) => (
    <div className="mb-2">
      <div className="flex items-center space-x-3 p-3 bg-white rounded-lg shadow border-l-4 border-blue-500">
        <div className="flex-shrink-0">
          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
            {employee.name.split(' ').map(n => n[0]).join('')}
          </div>
        </div>
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-900">{employee.name}</div>
          <div className="text-sm text-gray-500">
            {employee.employeeId} • {employee.position}
            {employee.isManager && <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Manager</span>}
          </div>
        </div>
      </div>
      
      {employee.directReports && employee.directReports.length > 0 && (
        <div className="mt-2 ml-4 border-l-2 border-gray-200 pl-4">
          {employee.directReports.map(report => (
            <EmployeeNode key={report.id} employee={report} />
          ))}
        </div>
      )}
    </div>
  );

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <RoleGate roles={['admin', 'manager']}>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Organization Chart</h1>

        <div className="space-y-8">
          {orgData.map(department => (
            <div key={department.id} className="bg-gray-50 p-6 rounded-lg">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900">{department.name}</h2>
                {department.description && (
                  <p className="text-sm text-gray-600 mt-1">{department.description}</p>
                )}
              </div>

              <div className="space-y-4">
                {department.employees.map(employee => (
                  <EmployeeNode key={employee.id} employee={employee} />
                ))}
              </div>

              {department.employees.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No employees in this department.
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </RoleGate>
  );
};

export default OrgChart;