import api from './axios'

export const getPromos = (params) => api.get('/promos', { params })
export const getPromo  = (id) => api.get(`/promos/${id}`)
export const createPromo = (data) => api.post('/promos', data)
export const sendPromoNow = (id) => api.post(`/promos/${id}/send`)
export const deletePromo = (id) => api.delete(`/promos/${id}`)
export const getNotificationLog = (params) => api.get('/notification-log', { params })
export const sendBirthdayNow = (memberId) => api.post(`/notifications/send-birthday/${memberId}`)