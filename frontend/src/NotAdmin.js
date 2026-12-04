import { ShieldCheck } from 'lucide-react';

const NotAdmin = () => {
  return (
    <div className="page">
      <section className="restricted-panel">
        <div className="restricted-mark"><ShieldCheck size={25} /></div>
        <span className="eyebrow">ACCESS CHECK</span>
        <h2>Restricted area</h2>
        <p>This dashboard is available to verified administrators only.</p>
      </section>
    </div>
  );
};

export default NotAdmin;