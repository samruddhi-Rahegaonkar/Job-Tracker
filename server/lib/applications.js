import { STATUSES } from '../models/Application.js';

const SORTS = {
  newest: { createdAt: -1 },
  deadline: { deadline: 1, createdAt: -1 },
  company: { company: 1, createdAt: -1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseApplicationQuery(query) {
  const parsedPage = Number.parseInt(query.page, 10);
  const parsedLimit = Number.parseInt(query.limit, 10);
  const sort = Object.hasOwn(SORTS, query.sort) ? query.sort : 'newest';
  const status = STATUSES.includes(query.status) ? query.status : undefined;
  const q = String(query.q ?? '').trim().slice(0, 200);
  const limit =
    Number.isSafeInteger(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 10;
  const requestedPage = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  return {
    filter: {
      ...(status ? { status } : {}),
      ...(q
        ? {
            $or: [
              { company: new RegExp(escapeRegex(q), 'i') },
              { role: new RegExp(escapeRegex(q), 'i') },
            ],
          }
        : {}),
    },
    page: Math.min(requestedPage, Math.floor(Number.MAX_SAFE_INTEGER / limit)),
    limit,
    sort: SORTS[sort],
  };
}

function csvCell(value) {
  let text = value == null ? '' : String(value);
  if (/^[\t\r ]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function applicationsToCsv(applications) {
  const columns = ['company', 'role', 'status', 'deadline', 'notes', 'createdAt'];
  return [
    columns.map(csvCell).join(','),
    ...applications.map((application) =>
      columns
        .map((column) => {
          const value = application[column];
          return csvCell(value instanceof Date ? value.toISOString() : value);
        })
        .join(',')
    ),
  ].join('\r\n');
}
