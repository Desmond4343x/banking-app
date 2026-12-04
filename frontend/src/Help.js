import React from 'react';

const Help = () => {
  return (
    <div className="page">
      <div className="page-heading"><div><h2>Help & support</h2><p>Quick answers for managing your Silverstone account.</p></div></div>
      <div className="help-grid">
        <section className="content-panel help-section"><span className="help-index">01</span><div><h3>Getting started</h3><ul><li>Create an account with your email and password.</li><li>Sign in with your account ID or email address.</li><li>Your session uses a JWT token.</li></ul></div></section>
        <section className="content-panel help-section"><span className="help-index">02</span><div><h3>Account management</h3><ul><li>Review your balance and account information.</li><li>Update your address, password, or email from My account.</li></ul></div></section>
        <section className="content-panel help-section"><span className="help-index">03</span><div><h3>Payments</h3><ul><li>Send money to another account using their account ID.</li><li>Request money and review requests in your activity queues.</li><li>Filter transactions and export a PDF statement.</li></ul></div></section>
        <section className="content-panel help-section"><span className="help-index">04</span><div><h3>Need a hand?</h3><p>For project support, email <a href="mailto:desmondpinkman31@gmail.com">desmondpinkman31@gmail.com</a>.</p></div></section>
      </div>
    </div>
  );
};

export default Help;
