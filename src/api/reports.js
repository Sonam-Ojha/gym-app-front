import api from './axios'

export const getRevenueReport = (params) => api.get('/reports/revenue', { params })
export const getMembershipReport = (params) => api.get('/reports/membership', { params })
export const getAttendanceReport = (params) => api.get('/reports/attendance', { params })
export const getOutstandingPayments = (params) => api.get('/reports/outstanding-payments', { params })
