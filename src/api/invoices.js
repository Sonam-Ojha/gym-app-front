import api from './axios'

export const getInvoices = (params) => api.get('/invoices', { params })
export const getInvoice = (id) => api.get(`/invoices/${id}`)
export const createInvoice = (data) => api.post('/invoices', data)
export const updateInvoice = (id, data) => api.put(`/invoices/${id}`, data)
export const downloadReceipt = (id) => api.get(`/invoices/${id}/receipt`, { responseType: 'blob' })
export const createRazorpayOrder = (invoiceId) => api.post('/invoices/razorpay/create-order', { invoice_id: invoiceId })
export const verifyRazorpayPayment = (data) => api.post('/invoices/razorpay/verify', data)
