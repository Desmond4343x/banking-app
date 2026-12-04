import React from 'react';
import { ArrowDownLeft, ArrowUpRight, MoveUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => (
  <div className="page home-page">
    <section className="hero-panel">
      <div className="hero-copy">
        <div className="hero-kicker"><Sparkles size={14} /> Thoughtful banking, made personal</div>
        <h2>Money moves better when everything feels clear.</h2>
        <p>A considered space to manage your account, move money, and keep every transaction in view.</p>
        <div className="hero-actions">
          <Link to="/createAccount">Open an account <MoveUpRight size={16} /></Link>
          <Link className="secondary" to="/login">Sign in <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit"><span className="orbit-spark" /></div>
        <div className="orbit-token"><Sparkles /></div>
      </div>
    </section>

    <section className="overview-strip" aria-label="Banking features">
      <article className="overview-item">
        <div className="overview-icon"><ArrowUpRight size={18} /></div>
        <div><h3>Move with intention</h3><p>Send and request money with a clear record of every step.</p></div>
      </article>
      <article className="overview-item">
        <div className="overview-icon"><ArrowDownLeft size={18} /></div>
        <div><h3>Your account, in view</h3><p>Keep balances, account details, and recent activity together.</p></div>
      </article>
      <article className="overview-item">
        <div className="overview-icon"><ShieldCheck size={18} /></div>
        <div><h3>Built for learning</h3><p>Explore a full-stack banking demo with a familiar, focused interface.</p></div>
      </article>
    </section>
    <div className="home-footnote"><span>01</span><p>A digital banking project by Silverstone</p><span className="footnote-line" /></div>
  </div>
);

export default Home;
