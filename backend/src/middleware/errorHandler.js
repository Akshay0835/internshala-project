const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // If it's a Joi validation error
  if (err.isJoi) {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.details.map((detail) => detail.message)
    });
  }

  // General server error
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
};

module.exports = errorHandler;
