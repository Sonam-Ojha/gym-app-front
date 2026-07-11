import api from './axios'

export const getWorkoutPlans = (params) => api.get('/workout-plans', { params })
export const getWorkoutPlan = (id) => api.get(`/workout-plans/${id}`)
export const createWorkoutPlan = (data) => api.post('/workout-plans', data)
export const updateWorkoutPlan = (id, data) => api.put(`/workout-plans/${id}`, data)
export const deleteWorkoutPlan = (id) => api.delete(`/workout-plans/${id}`)
export const addWorkoutDay = (planId, data) => api.post(`/workout-plans/${planId}/days`, data)
export const updateWorkoutDay = (dayId, data) => api.put(`/workout-plans/days/${dayId}`, data)
