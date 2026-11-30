import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  createBook,
  getBooks,
  removeBook,
  updateBook,
} from '@/api/books'

export const useBookStore = defineStore('books', {
  state: () => ({
    books: [],
    loading: false,
    saving: false,
  }),

  getters: {
    categories: (state) => [
      ...new Set(state.books.map((book) => book.category)),
    ],
    totalStock: (state) =>
      state.books.reduce((sum, book) => sum + Number(book.stock || 0), 0),
    totalHoldings: (state) =>
      state.books.reduce(
        (sum, book) => sum + Number(book.totalStock || 0),
        0,
      ),
  },

  actions: {
    async fetchBooks() {
      this.loading = true
      try {
        this.books = await getBooks()
        return this.books
      } catch (error) {
        ElMessage.error(error.message)
        throw error
      } finally {
        this.loading = false
      }
    },

    async addBook(book) {
      this.saving = true
      try {
        const payload = {
          ...book,
          stock: Number(book.stock),
          totalStock: Number(book.totalStock),
        }
        await createBook(payload)
        await this.fetchBooks()
        ElMessage.success('图书已新增')
      } catch (error) {
        ElMessage.error(error.message || '新增图书失败')
        throw error
      } finally {
        this.saving = false
      }
    },

    async saveBook(book) {
      this.saving = true
      try {
        await updateBook({
          ...book,
          stock: Number(book.stock),
          totalStock: Number(book.totalStock),
        })
        await this.fetchBooks()
        ElMessage.success('图书信息已更新')
      } catch (error) {
        ElMessage.error(error.message || '更新图书失败')
        throw error
      } finally {
        this.saving = false
      }
    },

    async updateBookStock(book, stock) {
      try {
        await updateBook({ ...book, stock: Number(stock) })
        const index = this.books.findIndex(
          (item) => Number(item.id) === Number(book.id),
        )
        if (index !== -1) {
          this.books[index] = {
            ...this.books[index],
            stock: Number(stock),
          }
        }
      } catch (error) {
        ElMessage.error(error.message || '库存更新失败')
        throw error
      }
    },

    async deleteBook(book) {
      this.saving = true
      try {
        await removeBook(book.id)
        await this.fetchBooks()
        ElMessage.success('图书已删除')
      } catch (error) {
        ElMessage.error(error.message || '删除图书失败')
        throw error
      } finally {
        this.saving = false
      }
    },
  },
})
