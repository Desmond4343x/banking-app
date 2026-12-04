import React, { useState, useEffect } from 'react';
import axios from 'axios';
const api = process.env.REACT_APP_BACKEND_URL;

const DepositMoney = () => {
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [balance, setBalance] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await axios.get(`${api}/bank/account`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setBalance(res.data.balance);
      } catch (err) {
        console.error('Failed to fetch balance:', err);
      }
    };

    fetchBalance();
  }, [token]);

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setMessage('');
    setIsSubmitting(true);

    const numericAmount = parseFloat(amount);

    if (!amount.trim()) {
      setIsError(true);
      setMessage('Amount is required.');
      setIsSubmitting(false);
      return;
    }

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setIsError(true);
      setMessage('Amount must be a positive number.');
      setIsSubmitting(false);
      return;
    }

    if (balance === null) {
      setIsError(true);
      setMessage('Account info not loaded yet. Please try again in a few seconds.');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await axios.put(
        `${api}/bank/accounts/deposit`,
        {
          amount: numericAmount,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setIsError(false);
      setMessage('Deposit successful!');
      setAmount('');
      setBalance(response.data.balance);
    } catch (error) {
      console.error('Error depositing money:', error);

      let errorMsg = 'Failed to deposit money. Please try again.';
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
      <div className="page-heading"><div><h2>Deposit funds</h2><p>Add funds to your account balance.</p></div></div>
      {balance !== null && <div className="balance-banner"><span className="balance-label">Current balance</span><strong className="balance-value">₹{balance}</strong></div>}
      <section className="form-panel">
        <form onSubmit={handleDeposit}>
          <label className="field-label">Deposit amount<input type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
          <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Depositing...' : 'Deposit funds'}</button>
        </form>
        {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
      </section>
    </div>
  );
};

export default DepositMoney;
