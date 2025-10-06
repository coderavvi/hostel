import React, { useEffect, useState } from 'react';
import { checkSession } from '../services/api';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ role, children }) => {
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await checkSession();
        console.log('ProtectedRoute session check:', res.data);
        if (res.data.authenticated && res.data.user.role === role) {
          setAuthorized(true);
        } else {
          setAuthorized(false);
        }
      } catch (err) {
        console.log('ProtectedRoute session check error:', err);
        setAuthorized(false);
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [role]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  if (!authorized) return <Navigate to="/" />;
  return children;
};

export default ProtectedRoute;
