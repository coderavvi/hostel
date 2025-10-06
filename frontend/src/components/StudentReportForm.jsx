import React, { useState } from 'react';
import { createReport } from '../services/api';

const issueTypes = [
  'Plumbing',
  'Electrical',
  'Cleaning',
  'Maintenance',
  'Other',
];

const StudentReportForm = () => {
  const [formData, setFormData] = useState({
    student_name: '',
    student_id: '',
    issue_type: '',
    description: '',
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  const validate = () => {
    const errs = {};
    if (!formData.student_name) errs.student_name = 'Name required';
    if (!formData.student_id) errs.student_id = 'Student ID required';
    if (!formData.issue_type) errs.issue_type = 'Issue type required';
    if (!formData.description || formData.description.length < 10)
      errs.description = 'Description min 10 chars';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      setFormData((prev) => ({ ...prev, image: file }));
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target.result);
        reader.readAsDataURL(file);
      } else {
        setImagePreview(null);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (v) data.append(k, v);
      });
      await createReport(data);
      setSubmitted(true);
      setFormData({
        student_name: '',
        student_id: '',
        issue_type: '',
        description: '',
        image: null,
      });
      setImagePreview(null);
    } catch (err) {
      setErrors({ form: err.toString() });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-blue-200">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="text-success text-4xl mb-2">✓</div>
          <div className="font-bold text-lg mb-2">
            Report submitted successfully!
          </div>
          <a href="/" className="text-primary hover:underline">
            Back to Login
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary to-blue-200">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full relative">
        <div className="flex justify-center mb-4">
          <img src="/abu.jpeg" alt="Logo" className="h-14 w-12" />
        </div>
        <h2 className="text-xl font-bold mb-4 text-center">
          Submit Maintenance Report
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">Student Name</label>
            <input
              name="student_name"
              value={formData.student_name}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
            {errors.student_name && (
              <div className="text-danger text-sm">{errors.student_name}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Student ID</label>
            <input
              name="student_id"
              value={formData.student_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
            {errors.student_id && (
              <div className="text-danger text-sm">{errors.student_id}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Issue Type</label>
            <select
              name="issue_type"
              value={formData.issue_type}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="">Select Issue</option>
              {issueTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.issue_type && (
              <div className="text-danger text-sm">{errors.issue_type}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              minLength={10}
              required
            />
            {errors.description && (
              <div className="text-danger text-sm">{errors.description}</div>
            )}
          </div>
          <div>
            <label className="block mb-1">Image (optional)</label>
            <input
              name="image"
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="w-full"
            />
            {imagePreview && (
              <div className="mt-2 flex flex-col items-center">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="max-h-32 rounded border"
                />
                <button
                  type="button"
                  className="text-danger text-xs mt-1"
                  onClick={() => {
                    setFormData((f) => ({ ...f, image: null }));
                    setImagePreview(null);
                  }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
          {errors.form && (
            <div className="bg-danger text-white rounded p-2 text-center">
              {errors.form}
            </div>
          )}
          <button
            type="submit"
            className="w-full bg-primary text-white py-2 rounded-lg font-semibold shadow transition hover:bg-blue-700 disabled:opacity-50"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
        <div className="mt-6 text-center">
          <a href="/" className="text-primary hover:underline text-sm">
            Back to Login
          </a>
        </div>
      </div>
    </div>
  );
};

export default StudentReportForm;
