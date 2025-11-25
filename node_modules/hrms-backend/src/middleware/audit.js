const fs = require('fs');
const path = require('path');

const auditLog = (action, resource, resourceId = null) => {
  return (req, res, next) => {
    const logEntry = {
      userId: req.user?.id,
      action,
      resource,
      resourceId,
      timestamp: new Date().toISOString()
    };

    const logPath = path.join(__dirname, '../../logs/audit.log');
    const logDir = path.dirname(logPath);
    
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    fs.appendFileSync(logPath, JSON.stringify(logEntry) + '\n');
    next();
  };
};

module.exports = { auditLog };