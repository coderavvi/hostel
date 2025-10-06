import React, { useState, useEffect } from 'react';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../services/api';
import UserModal from './UserModal';
import ConfirmDialog from './ConfirmDialog';

const PersonnelManager = () => {
  const [view, setView] = useState('cleaners');
  const [cleaners, setCleaners] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAllUsers();
      setCleaners(res.data.cleaners);
      setSupervisors(res.data.supervisors);
    } catch (err) {
      setError(err.toString());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAdd = () => {
    setEditingUser(null);
    setShowModal(true);
  };

  const handleEdit = (user, role) => {
    setEditingUser({ ...user, role });
    setShowModal(true);
  };

  const handleSave = async (formData) => {
    if (editingUser) {
      // If role changed, switch view to new role's table after update
      const prevRole = editingUser.role;
      const res = await updateUser(editingUser.id, formData);
      setSuccess('User updated successfully');
      if (formData.role && formData.role !== prevRole) {
        setView(formData.role === 'supervisor' ? 'supervisors' : 'cleaners');
      }
    } else {
      await createUser(formData);
      setSuccess('User created successfully');
    }
    await fetchUsers();
  };

  const handleDelete = (user, role) => {
    setDeleteTarget({ ...user, role });
    setShowConfirmDialog(true);
  };

  const confirmDelete = async () => {
    if (deleteTarget) {
      await deleteUser(deleteTarget.id, deleteTarget.role);
      setSuccess('User deleted successfully');
      setDeleteTarget(null);
      setShowConfirmDialog(false);
      await fetchUsers();
    }
  };

  return (
    <div className="max-w-8xl mx-auto px-0 md:px-2 lg:px-0">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b pb-4">
        <h2 className="text-2xl font-extrabold tracking-tight text-primary flex-1">
          Personnel Management
        </h2>
        <div className="flex gap-2 flex-1 md:justify-center">
          <button
            className={`px-5 py-2 rounded-full font-semibold text-base transition border-2 focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              view === 'cleaners'
                ? 'bg-primary text-white border-primary shadow-lg scale-105'
                : 'bg-white text-primary border-gray-200 hover:border-primary/40 hover:bg-primary/5'
            }`}
            onClick={() => setView('cleaners')}
            aria-current={view === 'cleaners'}
          >
            Cleaners
          </button>
          <button
            className={`px-5 py-2 rounded-full font-semibold text-base transition border-2 focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              view === 'supervisors'
                ? 'bg-primary text-white border-primary shadow-lg scale-105'
                : 'bg-white text-primary border-gray-200 hover:border-primary/40 hover:bg-primary/5'
            }`}
            onClick={() => setView('supervisors')}
            aria-current={view === 'supervisors'}
          >
            Supervisors
          </button>
        </div>
        <button
          className="bg-success hover:bg-green-600 text-white px-6 py-2 rounded-full font-bold shadow-md transition focus:ring-2 focus:ring-success/20 focus:outline-none flex-1 md:flex-none"
          onClick={handleAdd}
        >
          + Add New
        </button>
      </div>
      {error && (
        <div className="bg-danger text-white rounded p-2 mb-4">{error}</div>
      )}
      {success && (
        <div className="bg-success text-white rounded p-2 mb-4">{success}</div>
      )}
      {loading ? (
        <div className="text-center text-gray-400 py-10 text-lg font-medium">
          Loading...
        </div>
      ) : view === 'cleaners' ? (
        <div className="rounded-2xl border border-gray-100 mt-4">
          <table className="w-full divide-y divide-gray-100 text-base">
            <thead className="bg-primary/10">
              <tr>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Name
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  User ID
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Hall
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Supervisor
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {cleaners.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-6 text-gray-400 font-medium"
                  >
                    No cleaners found
                  </td>
                </tr>
              ) : (
                cleaners.map((cleaner, idx) => (
                  <tr
                    key={cleaner.id}
                    className={
                      idx % 2 === 0
                        ? 'bg-white'
                        : 'bg-gray-50 hover:bg-primary/5'
                    }
                  >
                    <td className="px-6 py-3">{cleaner.name}</td>
                    <td className="px-6 py-3">{cleaner.username}</td>
                    <td className="px-6 py-3">{cleaner.hall}</td>
                    <td className="px-6 py-3">
                      {cleaner.supervisor_name || '-'}
                    </td>
                    <td className="px-6 py-3 flex gap-2">
                      <button
                        className="px-3 py-1 rounded-full bg-primary/90 text-white font-semibold hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                        onClick={() => handleEdit(cleaner, 'cleaner')}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 rounded-full bg-danger/90 text-white font-semibold hover:bg-danger focus:outline-none focus:ring-2 focus:ring-danger/30 transition"
                        onClick={() => handleDelete(cleaner, 'cleaner')}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-100 mt-4">
          <table className="w-full whitespace-nowrap divide-y divide-gray-100 text-base">
            <thead className="bg-primary/10">
              <tr>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Name
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  User ID
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Hall
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {supervisors.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="text-center py-6 text-gray-400 font-medium"
                  >
                    No supervisors found
                  </td>
                </tr>
              ) : (
                supervisors.map((supervisor, idx) => (
                  <tr
                    key={supervisor.id}
                    className={
                      idx % 2 === 0
                        ? 'bg-white'
                        : 'bg-gray-50 hover:bg-primary/5'
                    }
                  >
                    <td className="px-6 py-3">{supervisor.name}</td>
                    <td className="px-6 py-3">{supervisor.username}</td>
                    <td className="px-6 py-3">{supervisor.hall}</td>
                    <td className="px-6 py-3 flex gap-2">
                      <button
                        className="px-3 py-1 rounded-full bg-primary/90 text-white font-semibold hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                        onClick={() => handleEdit(supervisor, 'supervisor')}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 rounded-full bg-danger/90 text-white font-semibold hover:bg-danger focus:outline-none focus:ring-2 focus:ring-danger/30 transition"
                        onClick={() => handleDelete(supervisor, 'supervisor')}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <UserModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
        user={editingUser}
        supervisors={supervisors}
      />
      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={confirmDelete}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default PersonnelManager;
