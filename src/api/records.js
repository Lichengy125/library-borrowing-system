import request from './http'

export const getRecords = () => request.get('/borrowRecords')

export const createRecord = (record) =>
  request.post('/borrowRecords', record)

export const updateRecord = (record) =>
  request.put(`/borrowRecords/${record.id}`, record)

export const removeRecord = (id) =>
  request.delete(`/borrowRecords/${id}`)
