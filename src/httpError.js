function httpError(status, body) {
  const error = new Error(body.error || 'bad_request');
  error.status = status;
  error.body = body;
  return error;
}

module.exports = { httpError };
