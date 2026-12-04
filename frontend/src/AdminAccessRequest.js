import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck } from 'lucide-react';

const api = process.env.REACT_APP_BACKEND_URL;

const AdminAccessRequest = () => {
  const [requests, setRequests] = useState([]);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    let active = true;
    const loadRequests = async () => {
      try {
        const response = await axios.get(`${api}/bank/admin-access-requests/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) setRequests(response.data);
      } catch (error) {
        if (active) {
          setIsError(true);
          setMessage('Could not load your admin access requests. Please sign in again and retry.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRequests();
    return () => { active = false; };
  }, [token]);

  const submitRequest = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setIsError(false);

    try {
      const response = await axios.post(
        `${api}/bank/admin-access-requests`,
        { reason: reason.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRequests((current) => [response.data, ...current]);
      setReason('');
      setMessage('Your request has been sent for review.');
    } catch (error) {
      setIsError(true);
      setMessage(error.response?.data?.message || 'Unable to submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  const hasPendingRequest = requests.some((request) => request.status === 'PENDING');
  const hasApprovedRequest = requests.some((request) => request.status === 'APPROVED');

  return (
    <div className="page">
      <div className="page-heading">
        <div><h2>Request admin access</h2><p>Tell the current administrators why you need elevated access. Requests are reviewed by an existing admin.</p></div>
      </div>

      <section className="content-panel admin-request-panel">
        <div className="request-intro">
          <span className="request-icon"><ShieldCheck size={21} /></span>
          <div><h3>Admin access review</h3><p>Approval changes your account role. You will need to sign in again after approval.</p></div>
        </div>

        {loading ? <p className="loading-state">Loading request status...</p> : (
          <>
            {hasApprovedRequest ? <div className="message-box">Your admin access request was approved.</div> : null}
            {hasPendingRequest ? <div className="message-box request-pending">Your request is pending review.</div> : null}

            {!hasPendingRequest && !hasApprovedRequest && (
              <form onSubmit={submitRequest}>
                <label className="field-label" htmlFor="admin-request-reason">Reason for your request
                  <textarea
                    id="admin-request-reason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    maxLength={500}
                    rows={5}
                    placeholder="Briefly describe why you need admin access"
                    required
                  />
                </label>
                <div className="request-form-footer">
                  <span>{reason.length}/500</span>
                  <button type="submit" disabled={submitting || !reason.trim()}>{submitting ? 'Submitting...' : 'Submit request'}</button>
                </div>
              </form>
            )}

            {requests.length > 0 && (
              <div className="request-history">
                <h3>Request history</h3>
                <div className="request-list">
                  {requests.map((request) => (
                    <article className="request-row" key={request.requestId}>
                      <div><strong>{request.status}</strong><p>{request.reason}</p><small>Submitted {new Date(request.requestedAt).toLocaleString()}</small></div>
                      <span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status}</span>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
      </section>
    </div>
  );
};

export default AdminAccessRequest;
