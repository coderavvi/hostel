import React, { useState, useEffect } from 'react';
import {
  logout,
  checkSession,
  getReportsBySupervisor,
  getCleanersBySupervisor,
  createSupervisorReport,
} from '../services/api';
import ReportDetailsModal from './ReportDetailsModal';

const statusColors = {
  pending: 'bg-warning text-white',
  'in-progress': 'bg-primary text-white',
  resolved: 'bg-success text-white',
};

const SupervisorDashboard = () => {
  const [user, setUser] = useState(null);
  const [dashboardError, setDashboardError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [cleaners, setCleaners] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  // Modal state for reporting a cleaner
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({
    cleaner_id: '',
    category: '',
    description: '',
  });
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  const fetchSessionAndReports = async () => {
    setLoading(true);
    setDashboardError('');
    try {
      const sessionRes = await checkSession();
      setUser(sessionRes.data.user);
      // Fetch only cleaners assigned to this supervisor
      const cleanersRes = await getCleanersBySupervisor(
        sessionRes.data.user.id
      );
      setCleaners(cleanersRes.data.cleaners);
      // Fetch only this supervisor's reports
      const reportsRes = await getReportsBySupervisor(sessionRes.data.user.id);
      setReports(reportsRes.data.reports);
    } catch (err) {
      setDashboardError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessionAndReports();
    // eslint-disable-next-line
  }, []);

  const filteredReports =
    filter === 'all' ? reports : reports.filter((r) => r.status === filter);

  // Handle report cleaner modal form
  const handleReportCleaner = () => {
    setReportForm({ cleaner_id: '', category: '', description: '' });
    setReportError('');
    setReportSuccess('');
    setShowReportModal(true);
  };

  const handleReportFormChange = (e) => {
    const { name, value } = e.target;
    setReportForm((prev) => ({ ...prev, [name]: value }));
    setReportError('');
  };

  const handleReportFormSubmit = async (e) => {
    e.preventDefault();
    setReportError('');
    setReportSuccess('');
    if (
      !reportForm.cleaner_id ||
      !reportForm.category ||
      !reportForm.description
    ) {
      setReportError('All fields are required');
      return;
    }
    try {
      await createSupervisorReport({
        supervisor_id: user.id,
        cleaner_id: reportForm.cleaner_id,
        category: reportForm.category,
        description: reportForm.description,
      });
      setReportSuccess('Report submitted successfully!');
      setReportForm({ cleaner_id: '', category: '', description: '' });
      fetchSessionAndReports();
    } catch (err) {
      setReportError(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-blue-100">
      {dashboardError && (
        <div className="bg-danger text-white text-center py-3 font-semibold">
          {dashboardError}
        </div>
      )}
      <nav className="flex items-center justify-between bg-white/80 backdrop-blur shadow-lg px-10 py-6 sticky top-0 z-30 rounded-b-2xl border-b border-gray-100">
        <div className="flex items-center gap-4">
          <img src="/abu.jpeg" alt="Logo" className="h-14 w-12 drop-shadow" />
          <span className="font-extrabold text-2xl text-primary tracking-tight drop-shadow-sm">
            Supervisor Dashboard
          </span>
        </div>
        <div className="flex items-center gap-8">
          <span className="text-gray-700 font-medium text-base">
            Hello, {user?.name}
          </span>
          <button
            onClick={handleLogout}
            className="bg-danger hover:bg-red-600 text-white px-6 py-2 rounded-xl font-semibold shadow-lg transition focus:ring-2 focus:ring-danger/30 focus:outline-none"
          >
            Logout
          </button>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto mt-14 px-2 md:px-8 pb-12">
        <section className="rounded-3xl bg-white/95 shadow-2xl p-8 md:p-12 border border-gray-100 mb-8">
          <h2 className="text-xl font-bold mb-4 text-primary">My Cleaners</h2>
          <div className="overflow-x-auto rounded-2xl border border-gray-100 mb-6">
            <table className="min-w-full divide-y divide-gray-100 text-base">
              <thead className="bg-primary/10">
                <tr>
                  <th className="px-6 py-3 text-left font-bold text-gray-700">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left font-bold text-gray-700">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left font-bold text-gray-700">
                    Hall
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {cleaners.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center py-6 text-gray-400 font-medium"
                    >
                      No cleaners assigned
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
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="rounded-3xl bg-white/95 shadow-2xl p-8 md:p-12 border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b pb-4">
            <h2 className="text-2xl font-extrabold tracking-tight text-primary flex-1">
              My Reports
            </h2>
            <button
              className="bg-primary text-white px-6 py-2 rounded-full font-bold shadow-md transition hover:bg-blue-700 focus:ring-2 focus:ring-primary/20 focus:outline-none flex-1 md:flex-none"
              onClick={handleReportCleaner}
            >
              + Report Cleaner
            </button>
            <select
              className="border-2 border-primary/30 rounded-full px-4 py-2 text-base focus:ring-2 focus:ring-primary/20 focus:outline-none transition flex-1 md:flex-none"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          {loading ? (
            <div className="text-center text-gray-400 py-10 text-lg font-medium">
              Loading...
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-100 mt-4">
              <table className="min-w-full divide-y divide-gray-100 text-base">
                <thead className="bg-primary/10">
                  <tr>
                    <th className="px-6 py-3 text-left font-bold text-gray-700">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left font-bold text-gray-700">
                      Cleaner
                    </th>
                    <th className="px-6 py-3 text-left font-bold text-gray-700">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left font-bold text-gray-700">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left font-bold text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-6 text-gray-400 font-medium"
                      >
                        No reports found
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report, idx) => (
                      <tr
                        key={report.id}
                        className={
                          idx % 2 === 0
                            ? 'bg-white'
                            : 'bg-gray-50 hover:bg-primary/5'
                        }
                      >
                        <td className="px-6 py-3">
                          {new Date(report.created_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-3">
                          {cleaners.find((c) => c.id === report.cleaner_id)
                            ?.name || '-'}
                        </td>
                        <td className="px-6 py-3">{report.category}</td>
                        <td className="px-6 py-3">{report.description}</td>
                        <td className="px-6 py-3">
                          <span
                            className={`px-3 py-1 rounded-full font-semibold text-xs capitalize ${
                              statusColors[report.status] || 'bg-gray-300'
                            }`}
                          >
                            {report.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
          {/* Report Cleaner Modal */}
          {showReportModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative">
                <button
                  className="absolute top-2 right-4 text-2xl text-gray-400 hover:text-danger"
                  onClick={() => setShowReportModal(false)}
                >
                  &times;
                </button>
                <h3 className="text-xl font-bold mb-4 text-primary">
                  Report Cleaner
                </h3>
                <form onSubmit={handleReportFormSubmit} className="space-y-4">
                  <div>
                    <label className="block mb-1 font-semibold">Cleaner</label>
                    <select
                      name="cleaner_id"
                      value={reportForm.cleaner_id}
                      onChange={handleReportFormChange}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value="">Select Cleaner</option>
                      {cleaners.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold">Category</label>
                    <select
                      name="category"
                      value={reportForm.category}
                      onChange={handleReportFormChange}
                      className="w-full px-3 py-2 border rounded-lg"
                      required
                    >
                      <option value="">Select Category</option>
                      <option value="Absenteeism">Absenteeism</option>
                      <option value="Poor Performance">Poor Performance</option>
                      <option value="Misconduct">Misconduct</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 font-semibold">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={reportForm.description}
                      onChange={handleReportFormChange}
                      className="w-full px-3 py-2 border rounded-lg"
                      minLength={5}
                      required
                    />
                  </div>
                  {reportError && (
                    <div className="bg-danger text-white rounded p-2 text-center">
                      {reportError}
                    </div>
                  )}
                  {reportSuccess && (
                    <div className="bg-success text-white rounded p-2 text-center">
                      {reportSuccess}
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full bg-primary text-white py-2 rounded-lg font-semibold shadow transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    Submit Report
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default SupervisorDashboard;
