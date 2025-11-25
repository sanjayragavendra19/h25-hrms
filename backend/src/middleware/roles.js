const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    next();
  };
};

const canAccessEmployee = (req, res, next) => {
  const { employeeId } = req.params;
  
  if (req.user.role === 'admin' || req.user.role === 'manager') {
    return next();
  }
  
  if (req.user.employee && req.user.employee.id === employeeId) {
    return next();
  }
  
  return res.status(403).json({ error: 'Forbidden' });
};

module.exports = { authorize, canAccessEmployee };