import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import {
  createRecord,
  getRecords,
  removeRecord,
  updateRecord,
} from '@/api/records'
import { useBookStore } from './books'

const formatDate = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const useRecordStore = defineStore('records', {
  state: () => ({
    records: [],
    loading: false,
    actionLoading: false,
  }),

  getters: {
    activeRecords: (state) =>
      state.records.filter((record) => record.status === 'borrowing'),
    returnedRecords: (state) =>
      state.records.filter((record) => record.status === 'returned'),
    overdueRecords: (state) =>
      state.records.filter(
        (record) =>
          record.status === 'borrowing' &&
          new Date(`${record.dueDate}T23:59:59`) < new Date(),
      ),
  },

  actions: {
    async fetchRecords() {
      this.loading = true
      try {
        this.records = await getRecords()
        return this.records
      } catch (error) {
        ElMessage.error(error.message)
        throw error
      } finally {
        this.loading = false
      }
    },

    async borrowBook({ book, user }) {
      this.actionLoading = true
      const bookStore = useBookStore()
      let createdRecord = null

      try {
        const latestRecords = await getRecords()
        const duplicate = latestRecords.some(
          (record) =>
            Number(record.bookId) === Number(book.id) &&
            Number(record.userId) === Number(user.id) &&
            record.status === 'borrowing',
        )

        if (duplicate) {
          throw new Error('你已借阅这本书，归还后才能再次借阅')
        }
        if (Number(book.stock) <= 0) {
          throw new Error('当前库存不足')
        }

        const borrowDate = new Date()
        const dueDate = new Date()
        dueDate.setDate(dueDate.getDate() + 30)

        createdRecord = await createRecord({
          userId: Number(user.id),
          bookId: Number(book.id),
          borrowDate: formatDate(borrowDate),
          dueDate: formatDate(dueDate),
          returnDate: '',
          status: 'borrowing',
        })

        try {
          await bookStore.updateBookStock(book, Number(book.stock) - 1)
        } catch (stockError) {
          if (createdRecord?.id) {
            await removeRecord(createdRecord.id).catch(() => {})
          }
          throw stockError
        }

        await Promise.all([this.fetchRecords(), bookStore.fetchBooks()])
        ElMessage.success('借阅成功，请按期归还')
      } catch (error) {
        ElMessage.error(error.message || '借阅失败')
        throw error
      } finally {
        this.actionLoading = false
      }
    },

    async returnBook(record) {
      this.actionLoading = true
      const bookStore = useBookStore()

      try {
        const book =
          bookStore.books.find(
            (item) => Number(item.id) === Number(record.bookId),
          ) ||
          (await bookStore.fetchBooks()).find(
            (item) => Number(item.id) === Number(record.bookId),
          )

        if (!book) {
          throw new Error('未找到对应图书，暂时无法归还')
        }

        const {
          bookName,
          bookAuthor,
          userName,
          studentNo,
          ...storedRecord
        } = record
        const returnedRecord = {
          ...storedRecord,
          returnDate: formatDate(new Date()),
          status: 'returned',
        }

        await updateRecord(returnedRecord)
        this.records = this.records.map((item) =>
          Number(item.id) === Number(record.id)
            ? {
                ...item,
                ...returnedRecord,
              }
            : item,
        )

        await bookStore.updateBookStock(
          book,
          Math.min(Number(book.totalStock), Number(book.stock) + 1),
        )

        await Promise.all([this.fetchRecords(), bookStore.fetchBooks()])
        ElMessage.success('归还成功')
      } catch (error) {
        ElMessage.error(error.message || '归还失败')
        throw error
      } finally {
        this.actionLoading = false
      }
    },
  },
})
