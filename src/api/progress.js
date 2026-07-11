import api from './axios'

export const getProgress = (memberId) => api.get(`/members/${memberId}/progress`)
export const addProgress = (memberId, data) => api.post(`/members/${memberId}/progress`, data)
export const updateProgress = (id, data) => api.put(`/progress/${id}`, data)
export const deleteProgress = (id) => api.delete(`/progress/${id}`)

export const getPhotos = (memberId) => api.get(`/members/${memberId}/progress/photos`)
export const uploadPhoto = (memberId, formData) =>
  api.post(`/members/${memberId}/progress/photos`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
export const deletePhoto = (id) => api.delete(`/progress/photos/${id}`)