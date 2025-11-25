const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details || err.message
    });
  }

  if (err.code === 'P2002') {
    return res.status(400).json({
      error: 'Duplicate entry'
    });
  }

  res.status(500).json({
    error: 'Internal server error'
  });
};

module.exports = errorHandler;