import api from './axios'

export const getDietPlans = (params) => api.get('/diet-plans', { params })
export const getDietPlan = (id) => api.get(`/diet-plans/${id}`)
export const createDietPlan = (data) => api.post('/diet-plans', data)
export const updateDietPlan = (id, data) => api.put(`/diet-plans/${id}`, data)
export const deleteDietPlan = (id) => api.delete(`/diet-plans/${id}`)
