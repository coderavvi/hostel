import React, { useState } from 'react';
import { updateReportStatus } from '../services/api';
import ImageModal from './ImageModal';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
];

const ReportDetailsModal = ({
  isOpen,
  onClose,
  report,
  onStatusUpdate,
  isAdmin,
  supervisors = [],
  cleaners = [],
}) => {
  const [status, setStatus] = useState(report?.status || 'pending');
  const [updating, setUpdating] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  if (!isOpen || !report) return null;

  const handleStatusChange = async () => {
    setUpdating(true);
    try {
      await updateReportStatus(report.id, status);
      onStatusUpdate();
      onClose();
    } finally {
      setUpdating(false);
    }
  };

  // Determine if this is a supervisor report (show if either supervisor_id or cleaner_id is present)
  const isSupervisorReport =
    report.supervisor_id != null || report.cleaner_id != null;

  // Always try to show supervisor and cleaner names for supervisor reports
  let supervisorName = '-';
  if (report.supervisor_id) {
    supervisorName =
      report.supervisor_name ||
      supervisors.find((s) => String(s.id) === String(report.supervisor_id))
        ?.name ||
      report.supervisor_id;
  }
  let cleanerName = '-';
  if (report.cleaner_id) {
    cleanerName =
      report.cleaner_name ||
      cleaners.find((c) => String(c.id) === String(report.cleaner_id))?.name ||
      report.cleaner_id;
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Report #{report.id}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-danger text-2xl"
          >
            &times;
          </button>
        </div>
        <div className="mb-2 text-sm text-gray-500">
          Created: {new Date(report.created_at).toLocaleString()}
        </div>
        {isSupervisorReport ? (
          <>
            <div className="mb-4">
              <div className="font-semibold">Supervisor:</div>
              <div>{supervisorName}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Cleaner:</div>
              <div>{cleanerName}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Issue:</div>
              <div>{report.category}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Description:</div>
              <div>{report.description}</div>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4">
              <div className="font-semibold">Student:</div>
              <div>
                {report.student_name} ({report.student_id})
              </div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Issue Type:</div>
              <div>{report.issue_type}</div>
            </div>
            <div className="mb-4">
              <div className="font-semibold">Description:</div>
              <div>{report.description}</div>
            </div>
          </>
        )}
        <div className="mb-4">
          <div className="font-semibold">Status:</div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-1 rounded ${
                report.status === 'pending'
                  ? 'bg-warning'
                  : report.status === 'in-progress'
                  ? 'bg-primary'
                  : 'bg-success'
              } text-white`}
            >
              {report.status}
            </span>
            {isAdmin && (
              <select
                className="border rounded px-2 py-1 ml-2"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
            {isAdmin && (
              <button
                className="ml-2 px-3 py-1 bg-primary text-white rounded-lg disabled:opacity-50"
                onClick={handleStatusChange}
                disabled={updating || status === report.status}
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            )}
          </div>
        </div>
        {report.image_path && (
          <div className="mb-4">
            <div className="font-semibold">Image:</div>
            <img
              src={`http://localhost:5000/uploads/${report.image_path}`}
              alt="Report"
              className="max-w-xs max-h-48 rounded cursor-pointer border"
              onClick={() => setShowImageModal(true)}
              onError={(e) => (e.target.style.display = 'none')}
            />
            <ImageModal
              isOpen={showImageModal}
              onClose={() => setShowImageModal(false)}
              imageUrl={`http://localhost:5000/uploads/${report.image_path}`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportDetailsModal;
