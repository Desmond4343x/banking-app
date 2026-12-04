import React, { useEffect, useState } from "react";
import axios from "axios";
const api = process.env.REACT_APP_BACKEND_URL;

const UserInfo = () => {
  const [user, setUser] = useState(null);
  const [userAccountId, setUserAccountId] = useState(null);
  const [activeForm, setActiveForm] = useState(null);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const token = localStorage.getItem("token");

  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  useEffect(() => {
    if (!token) {
      console.error("No token found");
      return;
    }

    const fetchAccountId = async () => {
      try {
        const res = await axios.get(`${api}/bank/account`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUserAccountId(res.data.accountId);
      } catch (error) {
        console.error("Failed to fetch account info:", error);
      }
    };

    fetchAccountId();
  }, [token]);

  useEffect(() => {
    if (!token || !userAccountId) return;

    axios
      .get(`${api}/bank/accounts/${userAccountId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setUser(res.data);
      })
      .catch((err) => {
        console.error("Error fetching user info:", err);
      });
  }, [token, userAccountId]);

  const handleSubmit = async () => {
    let url = "";
    let payload = {};

    switch (activeForm) {
      case "address":
        url = `${api}/bank/change-address`;
        payload = { address: formData.address };
        break;
      case "password":
        url = `${api}/bank/change-password`;
        payload = {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        };
        break;
      case "email":
        if (!formData.email || !isValidEmail(formData.email)) {
          setIsError(true);
          setMessage("Please enter a valid email address.");
          return;
        }
        url = `${api}/bank/change-email`;
        payload = { email: formData.email };
        break;
      default:
        return;
    }

    try {
      const response = await axios.post(url, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setIsError(false);
      if (response.data && response.data.message) {
        setMessage(response.data.message);
      } else {
        setMessage("Update successful!");
      }

      if (activeForm === "email") {
        localStorage.removeItem("token");

        setTimeout(() => {
          alert("Your email has been updated. Please log in again.");
          window.location.href = "/login"; 
        }, 1000);
      }
    } catch (error) {
      console.error("Update failed:", error);
      setIsError(true);
      if (error.response && error.response.data && error.response.data.detail) {
        setMessage(error.response.data.detail);
      } else {
        setMessage("Something went wrong.");
      }
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div><h2>{user ? `Hello, ${user.accountHolderName}` : 'Your account'}</h2><p>Manage your profile and account preferences.</p></div>
      </div>
      {user ? (
        <div className="account-layout">
          <section className="content-panel">
            <div className="balance-card">
              <span>Available balance</span>
              <strong>₹{user.balance}</strong>
              <small>Account ending in {String(user.accountId).slice(-4)}</small>
            </div>
            <dl className="account-facts">
              <div className="account-fact"><dt>Account ID</dt><dd>{user.accountId}</dd></div>
              <div className="account-fact"><dt>Residence</dt><dd>{user.accountHolderAddress}</dd></div>
              <div className="account-fact"><dt>Email address</dt><dd>{user.accountHolderEmailAddress}</dd></div>
            </dl>
            <div className="account-actions" aria-label="Account settings">
              <button type="button" aria-pressed={activeForm === 'address'} onClick={() => { setActiveForm('address'); setMessage(''); }}>Update residence</button>
              <button type="button" aria-pressed={activeForm === 'password'} onClick={() => { setActiveForm('password'); setMessage(''); }}>Change password</button>
              <button type="button" aria-pressed={activeForm === 'email'} onClick={() => { setActiveForm('email'); setMessage(''); }}>Update email</button>
            </div>
          </section>

          <section className="content-panel account-editor">
            {!activeForm && <div className="editor-empty"><span className="editor-symbol">S</span><h3>Account settings</h3><p>Choose an option to update your account details.</p></div>}
            {activeForm === 'address' && <>
              <h3>Update residence</h3>
              <label className="field-label">New address<input type="text" placeholder="Street and city" value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} /></label>
              <button onClick={handleSubmit}>Save address</button>
            </>}
            {activeForm === 'password' && <>
              <h3>Change password</h3>
              <label className="field-label">Current password<input type="password" autoComplete="current-password" placeholder="Current password" value={formData.currentPassword || ''} onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })} /></label>
              <label className="field-label">New password<input type="password" autoComplete="new-password" placeholder="New password" value={formData.newPassword || ''} onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })} /></label>
              <button onClick={handleSubmit}>Save password</button>
            </>}
            {activeForm === 'email' && <>
              <h3>Update email</h3>
              <label className="field-label">New email address<input type="email" autoComplete="email" placeholder="you@example.com" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} /></label>
              <button onClick={handleSubmit}>Save email</button>
            </>}
            {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
          </section>
        </div>
      ) : <div className="content-panel loading-state">Loading account details...</div>}
    </div>
  );
};

export default UserInfo;
