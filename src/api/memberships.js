import api from './axios'

export const createMembership = (data) => api.post('/memberships', data)
export const getMembership = (id) => api.get(`/memberships/${id}`)
export const updateMembership = (id, data) => api.put(`/memberships/${id}`, data)
export const freezeMembership = (id, data) => api.post(`/memberships/${id}/freeze`, data)
export const unfreezeMembership = (id) => api.post(`/memberships/${id}/unfreeze`)
