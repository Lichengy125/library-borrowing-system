<template>
  <div class="page-stack">
    <PagePanel
      title="藏书管理"
      kicker="Collection administration"
      subtitle="新增、编辑和删除都会直接调用 json-server；存在未归还记录的图书不能删除。"
      refreshable
      @refresh="loadData"
    >
      <template #actions>
        <el-button type="primary" :icon="Plus" @click="openCreateDialog">
          新增图书
        </el-button>
      </template>

      <SearchToolbar
        v-model:keyword="keyword"
        v-model:category="category"
        :categories="bookStore.categories"
        @search="page = 1"
        @reset="resetFilters"
      />

      <div class="list-spacing">
        <BookTable
          :books="pagedBooks"
          :loading="bookStore.loading"
          admin-mode
          @view="openDetail"
          @edit="openEditDialog"
          @delete="deleteBook"
        />
        <AppPagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filteredBooks.length"
        />
      </div>
    </PagePanel>

    <BookFormDialog
      v-model:visible="dialogVisible"
      :book="editingBook"
      :saving="bookStore.saving"
      :category-options="bookStore.categories"
      @submit="submitBook"
    />
  </div>
</template>

<script>
import { Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { markRaw } from 'vue'
import AppPagination from '@/components/AppPagination.vue'
import BookFormDialog from '@/components/BookFormDialog.vue'
import BookTable from '@/components/BookTable.vue'
import PagePanel from '@/components/PagePanel.vue'
import SearchToolbar from '@/components/SearchToolbar.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'

export default {
  name: 'AdminBooksView',
  components: {
    AppPagination,
    BookFormDialog,
    BookTable,
    PagePanel,
    Plus,
    SearchToolbar,
  },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      keyword: '',
      category: '',
      page: 1,
      pageSize: 8,
      dialogVisible: false,
      editingBook: null,
      Plus: markRaw(Plus),
    }
  },
  computed: {
    filteredBooks() {
      const keyword = this.keyword.trim().toLowerCase()
      return this.bookStore.books.filter((book) => {
        const keywordMatched =
          !keyword ||
          book.name.toLowerCase().includes(keyword) ||
          book.author.toLowerCase().includes(keyword) ||
          book.isbn.includes(keyword)
        const categoryMatched =
          !this.category || book.category === this.category
        return keywordMatched && categoryMatched
      })
    },
    pagedBooks() {
      const start = (this.page - 1) * this.pageSize
      return this.filteredBooks.slice(start, start + this.pageSize)
    },
  },
  watch: {
    keyword() {
      this.page = 1
    },
    category() {
      this.page = 1
    },
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      try {
        await Promise.all([
          this.bookStore.fetchBooks(),
          this.recordStore.fetchRecords(),
        ])
      } catch {
        return
      }
    },
    resetFilters() {
      this.keyword = ''
      this.category = ''
      this.page = 1
    },
    openDetail(book) {
      this.$router.push(`/book/${book.id}`)
    },
    openCreateDialog() {
      this.editingBook = null
      this.dialogVisible = true
    },
    openEditDialog(book) {
      this.editingBook = { ...book }
      this.dialogVisible = true
    },
    async submitBook(book) {
      try {
        if (book.id) {
          await this.bookStore.saveBook(book)
        } else {
          await this.bookStore.addBook(book)
        }
        this.dialogVisible = false
      } catch {
        return
      }
    },
    async deleteBook(book) {
      const activeRecord = this.recordStore.records.find(
        (record) =>
          Number(record.bookId) === Number(book.id) &&
          record.status === 'borrowing',
      )
      if (activeRecord) {
        ElMessage.warning('该图书仍有未归还记录，不能删除')
        return
      }

      try {
        await ElMessageBox.confirm(
          `删除《${book.name}》后无法恢复，确认继续吗？`,
          '删除图书',
          {
            confirmButtonText: '确认删除',
            cancelButtonText: '取消',
            type: 'warning',
          },
        )
        await this.bookStore.deleteBook(book)
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        if (error instanceof Error) return
        ElMessage.error('删除操作未完成')
      }
    },
  },
}
</script>

<style scoped>
.list-spacing {
  padding-top: 18px;
}
</style>
