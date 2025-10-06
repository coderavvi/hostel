import React, { useState, useEffect } from 'react';

const UserModal = ({ isOpen, onClose, onSave, user, supervisors }) => {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    hall: '',
    role: 'cleaner',
    supervisor_id: null,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        id: user.id,
        name: user.name || '',
        username: user.username || '',
        password: '',
        hall: user.hall || '',
        role: user.role || 'cleaner',
        supervisor_id: user.supervisor_id || null,
      });
    } else {
      setFormData({
        name: '',
        username: '',
        password: '',
        hall: '',
        role: 'cleaner',
        supervisor_id: null,
      });
    }
    setErrors({});
  }, [user, isOpen]);

  const validate = () => {
    const errs = {};
    if (!formData.name || formData.name.length < 2)
      errs.name = 'Name required (min 2 chars)';
    if (!formData.username || formData.username.length < 3)
      errs.username = 'Username required (min 3 chars)';
    if (!user && (!formData.password || formData.password.length < 6))
      errs.password = 'Password required (min 6 chars)';
    if (!formData.hall) errs.hall = 'Hall required';
    if (formData.role === 'cleaner' && !formData.supervisor_id)
      errs.supervisor_id = 'Supervisor required';
    // If editing and role is supervisor, allow password update (optional)
    if (
      user &&
      formData.role === 'supervisor' &&
      formData.password &&
      formData.password.length < 6
    )
      errs.password = 'Password must be at least 6 chars';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleRoleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      role: e.target.value,
      supervisor_id: null,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setLoading(true);
    try {
      // If editing and role is cleaner, set password to null so backend doesn't update it
      let submitData = { ...formData };
      if (user && formData.role === 'cleaner') {
        submitData.password = null;
      }
      await onSave(submitData);
      onClose();
    } catch (err) {
      setErrors({ form: err.toString() });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <h3 className="text-lg font-bold mb-4">
          {user ? 'Edit Personnel' : 'Add New Personnel'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {user && (
            <div>
              <label className="block mb-1">User ID</label>
              <input
                value={user.id}
                className="w-full px-3 py-2 border rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
                readOnly
                disabled
              />
            </div>
          )}
          <div>
            <label className="block mb-1">Name</label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
            {errors.name && (
              <div className="text-danger text-sm">{errors.name}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Username</label>
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
              disabled={!!user}
            />
            {errors.username && (
              <div className="text-danger text-sm">{errors.username}</div>
            )}
          </div>
          {/* Password field: show only if adding new user, or editing and role is supervisor */}
          {(!user || formData.role === 'supervisor') && (
            <div>
              <label className="block mb-1">Password</label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
                required={!user}
              />
              {errors.password && (
                <div className="text-danger text-sm">{errors.password}</div>
              )}
            </div>
          )}
          <div>
            <label className="block mb-1">Hall</label>
            <input
              name="hall"
              value={formData.hall}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
            {errors.hall && (
              <div className="text-danger text-sm">{errors.hall}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Role</label>
            <div className="flex gap-4">
              <label>
                <input
                  type="radio"
                  name="role"
                  value="cleaner"
                  checked={formData.role === 'cleaner'}
                  onChange={handleRoleChange}
                />{' '}
                Cleaner
              </label>
              <label>
                <input
                  type="radio"
                  name="role"
                  value="supervisor"
                  checked={formData.role === 'supervisor'}
                  onChange={handleRoleChange}
                />{' '}
                Supervisor
              </label>
            </div>
          </div>
          {formData.role === 'cleaner' && (
            <div>
              <label className="block mb-1">Supervisor</label>
              <select
                name="supervisor_id"
                value={formData.supervisor_id || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
                required
              >
                <option value="">Select Supervisor</option>
                {supervisors.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name}
                  </option>
                ))}
              </select>
              {errors.supervisor_id && (
                <div className="text-danger text-sm">
                  {errors.supervisor_id}
                </div>
              )}
            </div>
          )}
          {errors.form && (
            <div className="text-danger text-sm">{errors.form}</div>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              className="px-4 py-2 bg-gray-200 rounded-lg"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-lg"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserModal;
