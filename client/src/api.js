async function request(path = '', options = {}) {
  const res = await fetch(`/api/applications${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || 'Cannot reach the server');
  return data;
}

export const api = {
  list: (params = {}) => {
    const search = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== '' && value != null)
    );
    return request(search.size ? `?${search}` : '');
  },
  create: (body) => request('', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
  exportCsv: async (params = {}) => {
    const search = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== '' && value != null)
    );
    const response = await fetch(`/api/applications/export.csv${search.size ? `?${search}` : ''}`);
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.message || 'Cannot export applications');
    }
    return response.blob();
  },
};
