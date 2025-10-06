import React, { useState, useEffect } from 'react';
import { getAllReports, getAllUsers } from '../services/api';
import ReportDetailsModal from './ReportDetailsModal';

const statusColors = {
  pending: 'bg-warning text-white',
  'in-progress': 'bg-primary text-white',
  resolved: 'bg-success text-white',
};

const ReportsManager = () => {
  const [reports, setReports] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [cleaners, setCleaners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await getAllReports();
      setReports(res.data.reports);
      // Fetch supervisors and cleaners for name lookup
      const usersRes = await getAllUsers();
      setSupervisors(usersRes.data.supervisors || []);
      setCleaners(usersRes.data.cleaners || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports =
    filter === 'all' ? reports : reports.filter((r) => r.status === filter);

  return (
    <div className="max-w-8xl mx-auto px-0 md:px-2 lg:px-0">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6 border-b pb-4">
        <h2 className="text-2xl font-extrabold tracking-tight text-primary flex-1">
          Reports
        </h2>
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
        <div className="rounded-2xl border border-gray-100 mt-4">
          <table className="w-full divide-y divide-gray-100 text-base">
            <thead className="bg-primary/10">
              <tr>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Date
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Student Name
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Student ID
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Issue Type
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Description
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Status
                </th>
                <th className="px-6 py-3 text-left font-bold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredReports.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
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
                    <td className="px-6 py-3">{report.student_name}</td>
                    <td className="px-6 py-3">{report.student_id}</td>
                    <td className="px-6 py-3">{report.issue_type}</td>
                    <td className="px-6 py-3">
                      {report.description.length > 50
                        ? report.description.slice(0, 50) + '...'
                        : report.description}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 rounded-full font-semibold text-xs capitalize ${
                          statusColors[report.status] || 'bg-gray-300'
                        }`}
                      >
                        {report.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <button
                        className="px-4 py-1 rounded-full bg-primary/90 text-white font-semibold hover:bg-primary focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
                        onClick={() => {
                          setSelectedReport(report);
                          setShowDetailsModal(true);
                        }}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      <ReportDetailsModal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        report={selectedReport}
        onStatusUpdate={fetchReports}
        isAdmin={true}
        supervisors={supervisors}
        cleaners={cleaners}
      />
    </div>
  );
};

export default ReportsManager;
