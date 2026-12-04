import React, { useState, useEffect } from 'react';
import axios from 'axios';

const api = process.env.REACT_APP_BACKEND_URL;

const SendMoney = () => {
  const [receiverId, setReceiverId] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [balance, setBalance] = useState(null);
  const [userAccountId, setUserAccountId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchAccountData = async () => {
      try {
        const res = await axios.get(`${api}/bank/account`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setBalance(res.data.balance);
        setUserAccountId(res.data.accountId);
      } catch (err) {
        console.error('Failed to fetch account data:', err);
      }
    };

    fetchAccountData();
  }, [token]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (isSubmitting) return; //Prevent multiple submits

    setMessage('');
    setIsSubmitting(true); //Lock button

    if (!receiverId.trim() || !amount.trim()) {
      setIsError(true);
      setMessage('Receiver ID and amount are required.');
      setIsSubmitting(false); //Unlock on validation fail
      return;
    }

    if (userAccountId === null) {
      setIsError(true);
      setMessage('Account info not loaded yet. Please try again in a few seconds.');
      setIsSubmitting(false);
      return;
    }

    if (parseInt(receiverId) === userAccountId) {
      setIsError(true);
      setMessage('You cannot send money to your own account.');
      setIsSubmitting(false);
      return;
    }

    const numericAmount = parseFloat(amount);

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setIsError(true);
      setMessage('Amount must be a positive number.');
      setIsSubmitting(false);
      return;
    }

    if (balance !== null && numericAmount > balance) {
      setIsError(true);
      setMessage('Insufficient balance.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axios.put(
        `${api}/bank/accounts/sendTo`,
        {
          receiverId: parseInt(receiverId),
          amount: numericAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setIsError(false);
      setMessage('Money sent successfully!');
      setReceiverId('');
      setAmount('');
      setBalance(response.data.balance);
    } catch (error) {
      console.error('Error sending money:', error);

      let errorMsg = 'Failed to send money. Please try again.';
      if (error.response && error.response.data) {
        errorMsg = error.response.data;
      }

      setIsError(true);
      setMessage(errorMsg);
    } finally {
      setIsSubmitting(false); //re-enable button
    }
  };

  return (
    <div className="page">
      <div className="page-heading"><div><h2>Send money</h2><p>Transfer funds to another Silverstone account.</p></div></div>
      {balance !== null && <div className="balance-banner"><span className="balance-label">Available balance</span><strong className="balance-value">₹{balance}</strong></div>}
      <section className="form-panel">
        <form onSubmit={handleSend}>
          <label className="field-label">Recipient account ID<input type="text" inputMode="numeric" placeholder="Enter account ID" value={receiverId} onChange={(e) => setReceiverId(e.target.value)} /></label>
          <label className="field-label">Amount<input type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Sending...' : 'Continue with transfer'}</button>
        </form>
        {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
      </section>
    </div>
  );
};

export default SendMoney;
