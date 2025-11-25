import React from 'react';

const RoleGate = ({ roles, children }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!roles.includes(user.role)) {
    return null;
  }
  
  return children;
};

export default RoleGate;