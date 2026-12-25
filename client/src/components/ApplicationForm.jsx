import { useState } from 'react';
import { STATUSES } from '../App.jsx';

const EMPTY = { company: '', role: '', status: 'Applied', deadline: '', notes: '' };

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial ? { ...EMPTY, ...initial, deadline: initial.deadline?.slice(0, 10) || '' } : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const bind = (name) => ({
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave(form);
    setSaving(false);
    if (ok && !initial) setForm(EMPTY);
  }

  return (
    <form onSubmit={submit}>
      <label>Company<input {...bind('company')} required maxLength={80} /></label>
      <label>Role<input {...bind('role')} required maxLength={80} /></label>
      <label>Status
        <select {...bind('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label>Deadline<input type="date" {...bind('deadline')} /></label>
      <label className="wide">Notes<textarea {...bind('notes')} maxLength={500} /></label>
      <div className="wide">
        <button className="active" disabled={saving}>{initial ? 'Save changes' : 'Add application'}</button>
        {initial && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
