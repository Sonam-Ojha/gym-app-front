import api from './axios'

export const qrCheckin = (qrToken) => api.post('/attendance/qr-checkin', { qr_token: qrToken })
export const manualCheckin = (memberId) => api.post('/attendance/manual-checkin', { member_id: memberId })
export const checkout = (id) => api.post(`/attendance/${id}/checkout`)
export const getAttendance = (params) => api.get('/attendance', { params })
export const getTodayAttendance = () => api.get('/attendance/today')
