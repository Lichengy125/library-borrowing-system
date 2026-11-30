<template>
  <div v-loading="loading" class="page-stack">
    <section class="dashboard-heading">
      <div>
        <p class="page-kicker">LIBRARY OVERVIEW</p>
        <h3>馆藏流通概览</h3>
        <p>统计数据由图书库存和借阅记录实时计算，页面刷新后重新从接口读取。</p>
      </div>
      <el-button :icon="Refresh" @click="loadData">刷新数据</el-button>
    </section>

    <section class="metric-grid">
      <article
        v-for="metric in metricCards"
        :key="metric.label"
        class="metric-card"
      >
        <div class="metric-icon" :class="metric.tone">
          <el-icon><component :is="metric.icon" /></el-icon>
        </div>
        <div>
          <span>{{ metric.label }}</span>
          <strong>{{ metric.value }}</strong>
          <small>{{ metric.note }}</small>
        </div>
      </article>
    </section>

    <div class="dashboard-grid">
      <PagePanel
        title="分类馆藏"
        kicker="Holdings by category"
        subtitle="按馆藏总量展示各分类占比。"
      >
        <div class="category-list">
          <div
            v-for="category in categoryStats"
            :key="category.name"
            class="category-row"
          >
            <div class="category-label">
              <span>{{ category.name }}</span>
              <strong>{{ category.total }} 册</strong>
            </div>
            <el-progress
              :percentage="category.percentage"
              :stroke-width="9"
              :show-text="false"
              color="#2b6c96"
            />
            <small>
              可借 {{ category.available }} 册 · 借出 {{ category.borrowed }} 册
            </small>
          </div>
        </div>
      </PagePanel>

      <PagePanel
        title="流通状态"
        kicker="Circulation status"
        subtitle="借阅记录按当前状态汇总。"
      >
        <div class="ring-summary">
          <el-progress
            type="dashboard"
            :percentage="returnRate"
            :width="150"
            :stroke-width="12"
            color="#2d7c76"
          >
            <template #default="{ percentage }">
              <strong>{{ percentage }}%</strong>
              <span>归还率</span>
            </template>
          </el-progress>
          <div class="status-counts">
            <div>
              <i class="dot active" />
              <span>借阅中</span>
              <strong>{{ recordStore.activeRecords.length }}</strong>
            </div>
            <div>
              <i class="dot returned" />
              <span>已归还</span>
              <strong>{{ recordStore.returnedRecords.length }}</strong>
            </div>
            <div>
              <i class="dot overdue" />
              <span>已逾期</span>
              <strong>{{ recordStore.overdueRecords.length }}</strong>
            </div>
          </div>
        </div>
      </PagePanel>
    </div>

    <PagePanel
      title="待处理事项"
      kicker="Attention required"
      subtitle="以下数据用于演示日期计算和状态标记。"
    >
      <el-alert
        v-if="recordStore.overdueRecords.length"
        :title="`当前有 ${recordStore.overdueRecords.length} 条借阅记录已逾期，请及时处理。`"
        type="error"
        :closable="false"
        show-icon
      />
      <el-alert
        v-else
        title="当前没有逾期记录。"
        type="success"
        :closable="false"
        show-icon
      />
      <div class="low-stock">
        <span>低库存图书</span>
        <div v-if="lowStockBooks.length" class="low-stock-list">
          <el-tag
            v-for="book in lowStockBooks"
            :key="book.id"
            type="warning"
            effect="plain"
          >
            {{ book.name }} · 余 {{ book.stock }} 册
          </el-tag>
        </div>
        <p v-else class="muted-text">所有图书均有充足库存。</p>
      </div>
    </PagePanel>
  </div>
</template>

<script>
import {
  Collection,
  Refresh,
  Reading,
  Warning,
} from '@element-plus/icons-vue'
import { markRaw } from 'vue'
import PagePanel from '@/components/PagePanel.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'

export default {
  name: 'DashboardView',
  components: {
    Collection,
    PagePanel,
    Reading,
    Refresh,
    Warning,
  },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      Refresh: markRaw(Refresh),
    }
  },
  computed: {
    loading() {
      return this.bookStore.loading || this.recordStore.loading
    },
    borrowedCount() {
      return (
        this.bookStore.totalHoldings - this.bookStore.totalStock
      )
    },
    returnRate() {
      const total = this.recordStore.records.length
      if (!total) return 0
      return Math.round(
        (this.recordStore.returnedRecords.length / total) * 100,
      )
    },
    metricCards() {
      return [
        {
          label: '馆藏总量',
          value: this.bookStore.totalHoldings,
          note: `${this.bookStore.books.length} 个书目`,
          icon: markRaw(Collection),
          tone: 'blue',
        },
        {
          label: '当前可借',
          value: this.bookStore.totalStock,
          note: '实时库存合计',
          icon: markRaw(Reading),
          tone: 'teal',
        },
        {
          label: '在借数量',
          value: this.borrowedCount,
          note: `${this.recordStore.activeRecords.length} 条有效记录`,
          icon: markRaw(Reading),
          tone: 'gold',
        },
        {
          label: '逾期记录',
          value: this.recordStore.overdueRecords.length,
          note: '按当前日期计算',
          icon: markRaw(Warning),
          tone: this.recordStore.overdueRecords.length ? 'red' : 'gray',
        },
      ]
    },
    categoryStats() {
      const map = new Map()
      this.bookStore.books.forEach((book) => {
        const current = map.get(book.category) || {
          name: book.category,
          total: 0,
          available: 0,
          borrowed: 0,
        }
        current.total += Number(book.totalStock)
        current.available += Number(book.stock)
        current.borrowed +=
          Number(book.totalStock) - Number(book.stock)
        map.set(book.category, current)
      })
      return [...map.values()]
        .map((category) => ({
          ...category,
          percentage: this.bookStore.totalHoldings
            ? Math.round(
                (category.total / this.bookStore.totalHoldings) * 100,
              )
            : 0,
        }))
        .sort((a, b) => b.total - a.total)
    },
    lowStockBooks() {
      return this.bookStore.books.filter(
        (book) => Number(book.stock) <= 1,
      )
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
  },
}
</script>

<style scoped>
.dashboard-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding: 4px 2px 2px;
}

.dashboard-heading h3 {
  margin: 4px 0 8px;
  font-family: "STSong", "SimSun", serif;
  font-size: 31px;
  font-weight: 600;
}

.dashboard-heading p:last-child {
  margin: 0;
  color: var(--library-muted);
  font-size: 12px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.metric-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 14px;
  padding: 19px;
  border: 1px solid var(--library-line);
  border-radius: 14px;
  background: #fff;
}

.metric-icon {
  display: grid;
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  place-items: center;
  border-radius: 12px;
  font-size: 20px;
}

.metric-icon.blue {
  background: #e8f1f6;
  color: #2b6c96;
}

.metric-icon.teal {
  background: #e9f4f2;
  color: #2d7c76;
}

.metric-icon.gold {
  background: #fbf3e4;
  color: #9b6d21;
}

.metric-icon.red {
  background: #fff0ee;
  color: #c2413b;
}

.metric-icon.gray {
  background: #f0f2f4;
  color: #667085;
}

.metric-card > div:last-child {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.metric-card span,
.metric-card small {
  color: var(--library-muted);
  font-size: 10px;
}

.metric-card strong {
  font-size: 27px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(310px, 0.75fr);
  gap: 18px;
}

.category-list {
  display: grid;
  gap: 17px;
}

.category-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 7px;
  font-size: 11px;
}

.category-label strong {
  color: var(--library-muted);
  font-size: 10px;
}

.category-row small {
  display: block;
  margin-top: 6px;
  color: var(--library-muted);
  font-size: 9px;
}

.ring-summary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
  min-height: 190px;
}

.ring-summary :deep(.el-progress__text) {
  display: grid;
  justify-items: center;
}

.ring-summary :deep(.el-progress__text strong) {
  color: var(--library-ink);
  font-size: 24px;
}

.ring-summary :deep(.el-progress__text span) {
  color: var(--library-muted);
  font-size: 10px;
}

.status-counts {
  display: grid;
  gap: 12px;
}

.status-counts div {
  display: grid;
  align-items: center;
  grid-template-columns: 10px 1fr auto;
  gap: 8px;
  min-width: 125px;
}

.status-counts span {
  color: var(--library-muted);
  font-size: 10px;
}

.status-counts strong {
  font-size: 14px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.dot.active {
  background: #2b6c96;
}

.dot.returned {
  background: #2d7c76;
}

.dot.overdue {
  background: #c2413b;
}

.low-stock {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 17px;
  padding-top: 16px;
  border-top: 1px solid #edf0f2;
}

.low-stock > span {
  flex: 0 0 auto;
  font-size: 11px;
  font-weight: 700;
}

.low-stock-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.low-stock p {
  margin: 0;
  font-size: 11px;
}

@media (max-width: 1100px) {
  .metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .metric-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .ring-summary {
    flex-direction: column;
  }
}
</style>
