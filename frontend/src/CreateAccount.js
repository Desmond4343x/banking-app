import React, { useState } from 'react';
import axios from 'axios';
const api = process.env.REACT_APP_BACKEND_URL;

const CreateAccount = () => {
  const [formData, setFormData] = useState({
    accountHolderName: '',
    balance: '',
    password: '',
    accountHolderAddress: '',
    accountHolderEmailAddress: '',
    accountHolderRole: 'user',
  });

  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    setLoading(true);

    const isAnyEmpty = Object.values(formData).some(value => value.trim() === '');
    if (isAnyEmpty) {
      setIsError(true);
      setMessage('All fields are required.');
      setLoading(false);
      return;
    }

    if (!isValidEmail(formData.accountHolderEmailAddress.trim())) {
      setIsError(true);
      setMessage('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${api}/bank`, formData);
      const createdId = res.data.accountId;
      setIsError(false);
      setMessage(`Verification mail has been sent to your email address. Your Account ID is ${createdId}.`);
    } catch (err) {
      console.error(err);
      setIsError(true);

      const backendData = err.response?.data;
      const readableMessage = typeof backendData === 'string'
        ? backendData
        : backendData?.message || backendData?.detail || backendData?.error || backendData?.errorMessage || 'Error creating account. Please check your input or try again later.';

      setMessage(readableMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div><h2>Create your account</h2><p>Enter your details to get started with Silverstone.</p></div>
      </div>
      <section className="form-panel">
        <form onSubmit={handleSubmit}>
          <label className="field-label">Full name<input name="accountHolderName" autoComplete="name" placeholder="Your full name" onChange={handleChange} /></label>
          <label className="field-label">Email address<input name="accountHolderEmailAddress" type="email" autoComplete="email" placeholder="you@example.com" onChange={handleChange} /></label>
          <label className="field-label">Password<input name="password" type="password" autoComplete="new-password" placeholder="Create a password" onChange={handleChange} /></label>
          <label className="field-label">Home address<input name="accountHolderAddress" autoComplete="street-address" placeholder="Street and city" onChange={handleChange} /></label>
          <label className="field-label">Opening balance<input name="balance" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" onChange={handleChange} /></label>
          <button type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
          {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
        </form>
      </section>
    </div>
  );
};

export default CreateAccount;
