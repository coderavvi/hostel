export function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  return res.status(401).json({ success: false, message: 'Unauthorized' });
}

export function isAdmin(req, res, next) {
  if (req.session && req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  return res
    .status(403)
    .json({ success: false, message: 'Forbidden: Admins only' });
}

export function isSupervisor(req, res, next) {
  if (
    req.session &&
    req.session.user &&
    req.session.user.role === 'supervisor'
  ) {
    return next();
  }
  return res
    .status(403)
    .json({ success: false, message: 'Forbidden: Supervisors only' });
}
