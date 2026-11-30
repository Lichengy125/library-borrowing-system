import request from './http'

export const getBooks = () => request.get('/books')

export const getBookById = (id) => request.get(`/books/${id}`)

export const createBook = (book) => request.post('/books', book)

export const updateBook = (book) => request.put(`/books/${book.id}`, book)

export const removeBook = (id) => request.delete(`/books/${id}`)
