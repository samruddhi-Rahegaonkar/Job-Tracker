import { STATUSES } from '../App.jsx';

export default function ApplicationList({ items, onEdit, onDelete, onStatus }) {
  if (!items.length) {
    return <p className="empty-state">No applications match this view. Try another filter or add an application above.</p>;
  }

  return (
    <ul className="application-list">
      {items.map((item) => (
        <li className="application-row" key={item._id}>
          <div className="application-details">
            <div className="application-title">
              <strong>{item.role}</strong>
              <span>at {item.company}</span>
            </div>
            {item.deadline && (
              <small className="deadline">
                Deadline: {new Date(item.deadline).toLocaleDateString(undefined, { timeZone: 'UTC', dateStyle: 'medium' })}
              </small>
            )}
            {item.notes && <small className="application-notes">{item.notes}</small>}
          </div>
          <div className="application-actions">
            <label>
              <span className="sr-only">Status for {item.role} at {item.company}</span>
              <select aria-label={`Status for ${item.role} at ${item.company}`} value={item.status} onChange={(e) => onStatus(item._id, e.target.value)}>
                {STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <button className="button-secondary" onClick={() => onEdit(item)}>Edit</button>
            <button className="button-danger" onClick={() => onDelete(item)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
