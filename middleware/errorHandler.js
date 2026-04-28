// Central error-handling middleware.
// Express recognises a 4-parameter middleware as an error handler.
// Any route or middleware that calls next(err) lands here.
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message    = err.message    || 'Something went wrong';

  // Log the full error server-side for debugging.
  // Never leak stack traces to the browser.
  if (statusCode >= 500) {
    console.error('[error]', err);
  }

  res.status(statusCode).render('error', {
    title: 'Error',
    statusCode,
    message,
  });
};

module.exports = errorHandler;
