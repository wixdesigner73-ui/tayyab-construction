import { useState } from 'react';
import { SITE } from '../data/site';

const OPTIONS = ['Construction', 'Remodeling', 'Consultation', 'Architectural planning / map drawing', 'Building material analysis', 'Interior / exterior finishing', 'Real estate consultancy'];
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT; // optional: Formspree / Getform / own API

export default function QuoteForm({ compact = false }) {
  const [v, setV] = useState({ name: '', phone: '', email: '', service: 'Construction', message: '' });
  const [err, setErr] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | ok | fail
  const set = (k) => (e) => { setV({ ...v, [k]: e.target.value }); if (err[k]) setErr({ ...err, [k]: '' }); };

  const validate = () => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!/^[+()\d\s-]{7,20}$/.test(v.phone.trim())) e.phone = 'Enter a valid phone number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
    if (v.message.trim().length < 10) e.message = 'Tell us a little about the project (10+ characters).';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErr(e);
    if (Object.keys(e).length) { document.querySelector('.qf [aria-invalid="true"]')?.focus(); return; }
    setState('sending');
    const body = `Name: ${v.name}\nPhone: ${v.phone}\nEmail: ${v.email}\nService: ${v.service}\n\n${v.message}`;
    try {
      if (ENDPOINT) {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(v) });
        if (!r.ok) throw new Error('bad');
      } else {
        window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('Quote request: ' + v.service)}&body=${encodeURIComponent(body)}`;
      }
      setState('ok');
    } catch { setState('fail'); }
  };

  if (state === 'ok') {
    return (
      <div className="qf-ok" role="status">
        <h3>Thank you, {v.name.split(' ')[0]}.</h3>
        <p>{ENDPOINT ? 'Your request has been sent. The Tayyab Construction team will get back to you with next steps.' : 'Your email app should now open with your request ready to send. If it did not, email us directly at '}{!ENDPOINT && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}{!ENDPOINT && ' or call '}{!ENDPOINT && <a href={SITE.phoneHref}>{SITE.phone}</a>}{!ENDPOINT && '.'}</p>
        <button className="btn btn-ghost" onClick={() => { setState('idle'); setV({ name: '', phone: '', email: '', service: 'Construction', message: '' }); }}>Send another request</button>
      </div>
    );
  }
  // plain function (not a component) so inputs are not remounted on every keystroke
  const field = (k, label, inputProps = {}, children = null) => (
    <label className={`f ${err[k] ? 'bad' : ''}`} key={k}>
      <span>{label}</span>
      {children || <input value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} {...inputProps} />}
      {err[k] && <em id={`e-${k}`} role="alert">{err[k]}</em>}
    </label>
  );
  return (
    <form className={`qf ${compact ? 'compact' : ''}`} onSubmit={submit} noValidate>
      <div className="qf-row">
        {field('name', 'Full name', { type: 'text', autoComplete: 'name' })}
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
      </div>
      <div className="qf-row">
        {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
        {field('service', 'Service required', {}, <select value={v.service} onChange={set('service')}>{OPTIONS.map((o) => <option key={o}>{o}</option>)}</select>)}
      </div>
      {field('message', 'Project details', {}, <textarea rows={compact ? 4 : 6} value={v.message} onChange={set('message')} aria-invalid={!!err.message} aria-describedby={err.message ? 'e-message' : undefined} placeholder="Location, size, drawings available, timeline…" />)}
      {state === 'fail' && <p className="qf-fail" role="alert">Something went wrong sending your request. Please call {SITE.phone} or email {SITE.email}.</p>}
      <button className="btn btn-accent btn-lg" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request Consultation'}</button>
    </form>
  );
}
