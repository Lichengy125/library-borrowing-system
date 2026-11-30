import request from './http'

export const getUsers = () => request.get('/users')
