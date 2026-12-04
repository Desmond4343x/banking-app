import React, { useState, useEffect } from 'react';
import axios from 'axios';
const api = process.env.REACT_APP_BACKEND_URL;

const RequestMoney = () => {
  const [senderId, setSenderId] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [userAccountId, setUserAccountId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchAccountId = async () => {
      try {
        const res = await axios.get(`${api}/bank/account`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserAccountId(res.data.accountId);
      } catch (error) {
        console.error('Failed to fetch account info:', error);
      }
    };

    fetchAccountId();
  }, [token]);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setMessage('');
    setIsSubmitting(true);

    if (!senderId.trim() || !amount.trim()) {
      setIsError(true);
      setMessage('Sender ID and amount are required.');
      setIsSubmitting(false);
      return;
    }

    if (userAccountId === null) {
      setIsError(true);
      setMessage('Account info not loaded yet. Please try again in a few seconds.');
      setIsSubmitting(false);
      return;
    }

    if (parseInt(senderId, 10) === Number(userAccountId)) {
      setIsError(true);
      setMessage('You cannot request money from your own account.');
      setIsSubmitting(false);
      return;
    }

    if (parseFloat(amount) < 0) {
      setIsError(true);
      setMessage('Amount cannot be negative.');
      setIsSubmitting(false);
      return;
    }

    try {
      await axios.put(
        `${api}/bank/accounts/requestFrom`,
        {
          senderId: parseInt(senderId),
          amount: parseFloat(amount),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setIsError(false);
      setMessage('Money request sent successfully!');
      setSenderId('');
      setAmount('');
    } catch (error) {
      console.error('Error requesting money:', error);

      let errorMsg = 'Failed to request money. Please try again.';
      if (error.response && error.response.data) {
        errorMsg = error.response.data;
      }

      setIsError(true);
      setMessage(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-heading"><div><h2>Request money</h2><p>Send a payment request to another account.</p></div></div>
      <section className="form-panel">
        <form onSubmit={handleRequest}>
          <label className="field-label">Request from account ID<input type="text" inputMode="numeric" placeholder="Enter account ID" value={senderId} onChange={(e) => setSenderId(e.target.value)} /></label>
          <label className="field-label">Amount<input type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending request...' : 'Send request'}</button>
        </form>
        {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
      </section>
    </div>
  );
};

export default RequestMoney;
