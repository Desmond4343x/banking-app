import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
const api = process.env.REACT_APP_BACKEND_URL;

const Login = ({ setIsLoggedIn }) => {
  const [idOrEmail, setIdOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [useEmailLogin, setUseEmailLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isValidEmail = (email) => /^\S+@\S+\.\S+$/.test(email);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    setLoading(true);

    if (idOrEmail.trim() === "" || password.trim() === "") {
      setIsError(true);
      setMessage("Both fields are required.");
      setLoading(false);
      return;
    }

    if (useEmailLogin && !isValidEmail(idOrEmail.trim())) {
      setIsError(true);
      setMessage("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    try {
      const payload = useEmailLogin
        ? { email: idOrEmail.toLowerCase().trim(), password }
        : { id: idOrEmail.trim(), password };

      const response = await axios.post(`${api}/bank/login`, payload);
      const token = response.data.token;
      localStorage.setItem("token", token);

      setIsLoggedIn(true);
      setIsError(false);
      setMessage("Login successful!");
      navigate("/userinfo");
    } catch (error) {
      console.error("Login failed:", error);
      setIsError(true);
      const detailMessage =
        error?.response?.data?.detail || "Invalid credentials. Please try again.";
      setMessage(detailMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setMessage("");
    setIsError(false);
    setLoading(true);

    if (idOrEmail.trim() === "") {
      setIsError(true);
      setMessage("Please enter your Account ID or Email first.");
      setLoading(false);
      return;
    }

    if (useEmailLogin && !isValidEmail(idOrEmail.trim())) {
      setIsError(true);
      setMessage("Please enter a valid email address.");
      setLoading(false);
      return;
    }

    const payload = useEmailLogin
      ? { email: idOrEmail.toLowerCase().trim() }
      : { id: idOrEmail.trim() };

    try {
      await axios.post(`${api}/bank/forgot-password`, payload);
      setIsError(false);
      setMessage("Temporary password sent to your registered email.");
    } catch (error) {
      console.error("Forgot password failed:", error);
      setIsError(true);
      const detailMessage =
        error?.response?.data?.detail || "Failed to send temporary password.";
      setMessage(detailMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div><h2>Welcome back</h2><p>Sign in with your {useEmailLogin ? 'email address' : 'account ID'} to continue.</p></div>
      </div>
      <section className="form-panel">
        <form onSubmit={handleLogin}>
          <label className="field-label">{useEmailLogin ? 'Email address' : 'Account ID'}
            <input
              type={useEmailLogin ? 'email' : 'text'}
              inputMode={useEmailLogin ? 'email' : 'numeric'}
              autoComplete={useEmailLogin ? 'email' : 'username'}
              placeholder={useEmailLogin ? 'you@example.com' : 'Enter your account ID'}
              value={idOrEmail}
              onChange={(e) => {
                const value = e.target.value;
                setIdOrEmail(useEmailLogin ? value : value.replace(/\D/g, ''));
              }}
            />
          </label>
          <label className="field-label">Password
            <input type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
          <div className="form-link-row">
            <button type="button" className="text-button" onClick={handleForgotPassword} disabled={loading}>Forgot password?</button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setUseEmailLogin((prev) => !prev);
                setIdOrEmail('');
                setMessage('');
              }}
              disabled={loading}
            >
              Use {useEmailLogin ? 'account ID' : 'email'} instead
            </button>
          </div>
          {message && <p className={`message-box${isError ? ' error' : ''}`} role="status">{message}</p>}
        </form>
      </section>
    </div>
  );
};

export default Login;
