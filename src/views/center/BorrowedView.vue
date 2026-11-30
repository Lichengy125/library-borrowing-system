<template>
  <PagePanel
    title="我的借阅"
    kicker="Borrowing records"
    subtitle="借阅记录来自 json-server，归还后库存和记录状态会同步更新。"
    refreshable
    @refresh="loadData"
  >
    <div class="summary-row">
      <div>
        <span>借阅中</span>
        <strong>{{ activeCount }}</strong>
      </div>
      <div>
        <span>已归还</span>
        <strong>{{ returnedCount }}</strong>
      </div>
      <div :class="{ 'danger-card': overdueCount > 0 }">
        <span>其中逾期</span>
        <strong>{{ overdueCount }}</strong>
      </div>
    </div>

    <el-table
      v-loading="recordStore.loading || bookStore.loading"
      :data="recordsWithBook"
      stripe
      row-key="id"
      empty-text="当前还没有借阅记录"
      :row-class-name="rowClassName"
    >
      <el-table-column label="图书" min-width="220">
        <template #default="{ row }">
          <strong>{{ row.bookName }}</strong>
          <div class="muted-text record-subline">{{ row.bookAuthor }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="borrowDate" label="借阅日期" width="115" />
      <el-table-column prop="dueDate" label="应还日期" width="115" />
      <el-table-column prop="returnDate" label="归还日期" width="115">
        <template #default="{ row }">
          {{ row.returnDate || '—' }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="105" align="center">
        <template #default="{ row }">
          <BorrowStatusTag
            :status="row.status"
            :due-date="row.dueDate"
          />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="105" align="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 'borrowing'"
            link
            type="primary"
            :loading="recordStore.actionLoading"
            @click="returnRecord(row)"
          >
            归还
          </el-button>
          <span v-else class="muted-text">已完成</span>
        </template>
      </el-table-column>
    </el-table>
  </PagePanel>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import BorrowStatusTag from '@/components/BorrowStatusTag.vue'
import PagePanel from '@/components/PagePanel.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'
import { useUserStore } from '@/stores/user'

export default {
  name: 'BorrowedView',
  components: { BorrowStatusTag, PagePanel },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      userStore: useUserStore(),
    }
  },
  computed: {
    currentRecords() {
      return this.recordStore.records
        .filter(
          (record) =>
            Number(record.userId) === Number(this.userStore.user?.id),
        )
        .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate))
    },
    recordsWithBook() {
      return this.currentRecords.map((record) => {
        const book = this.bookStore.books.find(
          (item) => Number(item.id) === Number(record.bookId),
        )
        return {
          ...record,
          bookName: book?.name || '图书已删除',
          bookAuthor: book?.author || '无作者信息',
        }
      })
    },
    activeCount() {
      return this.currentRecords.filter(
        (record) => record.status === 'borrowing',
      ).length
    },
    returnedCount() {
      return this.currentRecords.filter(
        (record) => record.status === 'returned',
      ).length
    },
    overdueCount() {
      return this.currentRecords.filter(
        (record) =>
          record.status === 'borrowing' &&
          new Date(`${record.dueDate}T23:59:59`) < new Date(),
      ).length
    },
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      try {
        await Promise.all([
          this.recordStore.fetchRecords(),
          this.bookStore.fetchBooks(),
        ])
      } catch {
        return
      }
    },
    rowClassName({ row }) {
      return row.status === 'borrowing' &&
        new Date(`${row.dueDate}T23:59:59`) < new Date()
        ? 'overdue-row'
        : ''
    },
    async returnRecord(row) {
      try {
        await ElMessageBox.confirm(
          `确认归还《${row.bookName}》吗？`,
          '确认归还',
          {
            confirmButtonText: '确认归还',
            cancelButtonText: '取消',
            type: 'info',
          },
        )
        await this.recordStore.returnBook(row)
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        if (error instanceof Error) return
        ElMessage.error('归还操作未完成')
      }
    },
  },
}
</script>

<style scoped>
.summary-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.summary-row div {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 15px 17px;
  border-radius: 10px;
  background: #f6f8f9;
}

.summary-row span {
  color: var(--library-muted);
  font-size: 11px;
}

.summary-row strong {
  font-size: 25px;
}

.summary-row .danger-card {
  background: #fff1ef;
}

.summary-row .danger-card strong {
  color: var(--library-danger);
}

.record-subline {
  margin-top: 4px;
  font-size: 10px;
}

@media (max-width: 560px) {
  .summary-row {
    grid-template-columns: 1fr;
  }
}
</style>
