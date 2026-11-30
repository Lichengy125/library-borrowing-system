import axios from 'axios'

const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
})

request.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? '请求超时，请检查 json-server 是否运行'
        : '网络请求失败，请检查 json-server 是否运行')

    const normalizedError = new Error(message)
    normalizedError.cause = error
    return Promise.reject(normalizedError)
  },
)

export default request
