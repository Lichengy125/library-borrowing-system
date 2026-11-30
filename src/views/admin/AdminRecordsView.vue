<template>
  <PagePanel
    title="借阅台账"
    kicker="Circulation ledger"
    subtitle="台账关联 users、books 和 borrowRecords 三组数据，管理员可代读者完成归还。"
    refreshable
    @refresh="loadData"
  >
    <SearchToolbar
      v-model:keyword="keyword"
      v-model:category="status"
      :categories="['borrowing', 'returned']"
      category-label="状态"
      all-label="全部状态"
      :category-labels="{ borrowing: '借阅中', returned: '已归还' }"
      @search="page = 1"
      @reset="resetFilters"
    >
      <template #extra>
        <div class="legend">
          <span><i class="legend-dot borrowing" />借阅中</span>
          <span><i class="legend-dot returned" />已归还</span>
          <span><i class="legend-dot overdue" />已逾期</span>
        </div>
      </template>
    </SearchToolbar>

    <el-table
      v-loading="loading"
      :data="pagedRecords"
      stripe
      row-key="id"
      empty-text="没有符合条件的借阅记录"
      :row-class-name="rowClassName"
      class="record-table"
    >
      <el-table-column prop="id" label="编号" width="75" align="center" />
      <el-table-column label="读者" min-width="135">
        <template #default="{ row }">
          <strong>{{ row.userName }}</strong>
          <div class="muted-text small-line">{{ row.studentNo }}</div>
        </template>
      </el-table-column>
      <el-table-column label="图书" min-width="200">
        <template #default="{ row }">
          <strong>{{ row.bookName }}</strong>
          <div class="muted-text small-line">{{ row.bookAuthor }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="borrowDate" label="借出" width="105" />
      <el-table-column prop="dueDate" label="应还" width="105" />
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
            办理归还
          </el-button>
          <span v-else class="muted-text">已归档</span>
        </template>
      </el-table-column>
    </el-table>

    <AppPagination
      v-model:page="page"
      v-model:page-size="pageSize"
      :total="filteredRecords.length"
    />
  </PagePanel>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import AppPagination from '@/components/AppPagination.vue'
import BorrowStatusTag from '@/components/BorrowStatusTag.vue'
import PagePanel from '@/components/PagePanel.vue'
import SearchToolbar from '@/components/SearchToolbar.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'

const USER_NAMES = {
  2: { name: '林晓', studentNo: '20260001' },
  3: { name: '陈雨', studentNo: '20260002' },
}

export default {
  name: 'AdminRecordsView',
  components: {
    AppPagination,
    BorrowStatusTag,
    PagePanel,
    SearchToolbar,
  },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      keyword: '',
      status: '',
      page: 1,
      pageSize: 8,
    }
  },
  computed: {
    loading() {
      return this.bookStore.loading || this.recordStore.loading
    },
    allRecords() {
      return this.recordStore.records
        .map((record) => {
          const book = this.bookStore.books.find(
            (item) => Number(item.id) === Number(record.bookId),
          )
          const fallbackUser = USER_NAMES[record.userId] || {
            name: `读者 ${record.userId}`,
            studentNo: '—',
          }
          return {
            ...record,
            bookName: book?.name || '图书已删除',
            bookAuthor: book?.author || '—',
            userName: fallbackUser.name,
            studentNo: fallbackUser.studentNo,
          }
        })
        .sort((a, b) => b.borrowDate.localeCompare(a.borrowDate))
    },
    filteredRecords() {
      const keyword = this.keyword.trim().toLowerCase()
      return this.allRecords.filter((record) => {
        const keywordMatched =
          !keyword ||
          record.bookName.toLowerCase().includes(keyword) ||
          record.userName.toLowerCase().includes(keyword) ||
          record.studentNo.includes(keyword)
        const statusMatched =
          !this.status || record.status === this.status
        return keywordMatched && statusMatched
      })
    },
    pagedRecords() {
      const start = (this.page - 1) * this.pageSize
      return this.filteredRecords.slice(start, start + this.pageSize)
    },
  },
  watch: {
    keyword() {
      this.page = 1
    },
    status() {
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
      this.status = ''
      this.page = 1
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
          `确认为 ${row.userName} 办理《${row.bookName}》归还吗？`,
          '办理归还',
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
.small-line {
  margin-top: 3px;
  font-size: 10px;
}

.record-table {
  margin-top: 18px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  color: var(--library-muted);
  font-size: 10px;
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.legend-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.legend-dot.borrowing {
  background: #2b6c96;
}

.legend-dot.returned {
  background: #26735f;
}

.legend-dot.overdue {
  background: #c2413b;
}
</style>
