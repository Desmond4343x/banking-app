import React, { useEffect, useState } from 'react';
import axios from 'axios';

const api = process.env.REACT_APP_BACKEND_URL;

const AdminDashboard = () => {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [accountId, setAccountId] = useState('');
  const [accountData, setAccountData] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [accessRequests, setAccessRequests] = useState([]);
  const [accessRequestsLoading, setAccessRequestsLoading] = useState(true);
  const [reviewingRequestId, setReviewingRequestId] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    let active = true;
    const fetchAdminAccessRequests = async () => {
      try {
        const response = await axios.get(`${api}/bank/admin-access-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (active) setAccessRequests(response.data);
      } catch (err) {
        if (active) setErrorMsg('Failed to fetch admin access requests.');
      } finally {
        if (active) setAccessRequestsLoading(false);
      }
    };

    fetchAdminAccessRequests();
    return () => { active = false; };
  }, [token]);

  const reviewAdminAccessRequest = async (requestId, decision) => {
    setReviewingRequestId(requestId);
    setErrorMsg('');
    try {
      const response = await axios.patch(
        `${api}/bank/admin-access-requests/${requestId}`,
        { decision },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAccessRequests((current) => current.map((request) => (
        request.requestId === requestId ? response.data : request
      )));
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to review admin access request.');
    } finally {
      setReviewingRequestId(null);
    }
  };

  const fetchAllAccounts = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setAccountData(null);
      const res = await axios.get(`${api}/bank/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData(res.data);
    } catch (err) {
      setErrorMsg('Failed to fetch accounts.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTransactions = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setAccountData(null);
      const res = await axios.get(`${api}/bank/transactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData(res.data);
    } catch (err) {
      setErrorMsg('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTransactions = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setAccountData(null);
      const res = await axios.get(`${api}/bank/transactions/pending`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData(res.data);
    } catch (err) {
      setErrorMsg('Failed to fetch pending transactions.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAccountById = async () => {
      if (!accountId) {
        setErrorMsg('Please enter a valid Account ID.');
        return;
      }
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await axios.get(`${api}/bank/accounts/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAccountData(res.data);
      setTableData([]);
    } catch (err) {
      setErrorMsg('Failed to fetch account by ID.');
      setAccountData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionUser = async () => {
      if (!accountId) {
        setErrorMsg('Please enter a valid Account ID.');
        return;
      }
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await axios.get(`${api}/bank/transactions/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData(res.data);
      setAccountData(null);
    } catch (err) {
      setErrorMsg('Failed to fetch transactions.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTransactionsById = async () => {
      if (!accountId) {
        setErrorMsg('Please enter a valid Account ID.');
        return;
      }
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await axios.get(`${api}/bank/transactions/pending/${accountId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData(res.data);
      setAccountData(null);
    } catch (err) {
      setErrorMsg('Failed to fetch pending transactions by ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setConfirmId(id);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      await axios.delete(`${api}/bank/accounts/${confirmId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTableData((prev) => prev.filter(acc => acc.accountId !== confirmId));
      if (accountData?.accountId === confirmId) {
        setAccountData(null);
      }
      setErrorMsg('');
    } catch (err) {
      setErrorMsg('Failed to delete account.');
    } finally {
      setShowConfirm(false);
      setConfirmId(null);
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-heading"><div><h2>Admin dashboard</h2><p>Review account and transaction records.</p></div></div>

      <section className="content-panel admin-access-queue">
        <div className="queue-heading">
          <div><h3>Admin access requests</h3><p>Review requests from standard users.</p></div>
          <span className="queue-count">{accessRequests.filter((request) => request.status === 'PENDING').length} pending</span>
        </div>
        {accessRequestsLoading ? <p className="loading-state">Loading access requests...</p> : accessRequests.length === 0 ? (
          <p className="empty-state">There are no admin access requests yet.</p>
        ) : (
          <div className="access-request-list">
            {accessRequests.map((request) => (
              <article className="access-request-item" key={request.requestId}>
                <div className="access-request-copy">
                  <div className="access-request-meta"><strong>Account #{request.accountId}</strong><span className={`status-pill status-${request.status.toLowerCase()}`}>{request.status}</span></div>
                  <p>{request.reason}</p>
                  <small>Submitted {new Date(request.requestedAt).toLocaleString()}</small>
                </div>
                {request.status === 'PENDING' && (
                  <div className="access-request-actions">
                    <button disabled={reviewingRequestId !== null} onClick={() => reviewAdminAccessRequest(request.requestId, 'APPROVED')}>
                      {reviewingRequestId === request.requestId ? 'Saving...' : 'Approve'}
                    </button>
                    <button className="button-danger" disabled={reviewingRequestId !== null} onClick={() => reviewAdminAccessRequest(request.requestId, 'DECLINED')}>Decline</button>
                  </div>
                )}
                {request.reviewedBy && <small className="review-audit">Reviewed by account #{request.reviewedBy}</small>}
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="admin-toolbar">
        <button onClick={fetchAllAccounts}>All accounts</button>
        <button onClick={fetchAllTransactions}>All transactions</button>
        <button onClick={fetchPendingTransactions}>Pending transactions</button>
      </div>

      <div className="admin-query">
        <label className="field-label">Account ID
        <input
          type="text"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          placeholder="Enter account ID"
        />
        </label>
        <button onClick={fetchAccountById}>Find account</button>
        <button className="button-quiet" onClick={fetchTransactionUser}>User activity</button>
        <button className="button-quiet" onClick={fetchPendingTransactionsById}>User pending</button>
      </div>

      {errorMsg && <div className="message-box error" role="alert">{errorMsg}</div>}

      {loading ? (
        <div className="content-panel loading-state">Fetching records...</div>
      ) : accountData ? (
        <div className="content-panel account-detail">
          <div className="detail-heading"><div><span className="eyebrow">ACCOUNT RECORD</span><h3>{accountData.accountHolderName}</h3></div><span className="record-id">#{accountData.accountId}</span></div>
          <dl className="account-facts">
            <div className="account-fact"><dt>Balance</dt><dd>₹{accountData.balance}</dd></div>
            <div className="account-fact"><dt>Address</dt><dd>{accountData.accountHolderAddress}</dd></div>
            <div className="account-fact"><dt>Email</dt><dd>{accountData.accountHolderEmailAddress}</dd></div>
          </dl>
          <button className="button-danger" onClick={() => handleDeleteClick(accountData.accountId)}>Delete account</button>
        </div>
      ) : tableData.length > 0 ? (
        <div className="data-table-wrap" style={{ maxHeight: '500px', overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead style={{ backgroundColor: '#f0f0f0', textAlign: 'left' }}>
              <tr>
                {Object.keys(tableData[0]).map((key) => (
                  <th key={key} style={{ padding: '8px', border: '1px solid #ddd' }}>{key}</th>
                ))}
                {tableData[0].accountId && <th style={{ padding: '8px', border: '1px solid #ddd' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {tableData.map((item, index) => (
                <tr key={index}>
                  {Object.entries(item).map(([key, val]) => (
                    <td key={key} style={{ padding: '6px 8px', border: '1px solid #ddd' }}>{val}</td>
                  ))}
                  {item.accountId && (
                    <td style={{ padding: '6px 8px', border: '1px solid #ddd' }}>
                      <button className="button-danger" onClick={() => handleDeleteClick(item.accountId)}>Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="content-panel empty-state">Choose a record set or search by account ID.</div>
      )}

      {showConfirm && (
        <div className="confirm-panel" role="alertdialog" aria-modal="true" aria-label="Confirm account deletion">
          <p>Delete account <strong>#{confirmId}</strong>? This action cannot be undone.</p>
          <button className="button-danger" onClick={confirmDelete}>Delete account</button>
          <button className="button-quiet" onClick={() => setShowConfirm(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
