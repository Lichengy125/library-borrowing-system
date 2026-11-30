<template>
  <div class="page-stack">
    <section class="library-hero">
      <div>
        <p class="page-kicker">LIBRARY CATALOGUE</p>
        <h3>在馆藏中找到下一本书</h3>
        <p>
          按书名、作者或分类筛选馆藏。登录读者可直接借阅有库存的图书，
          到期日前可在个人中心完成归还。
        </p>
      </div>
      <div class="hero-count">
        <strong>{{ bookStore.books.length }}</strong>
        <span>馆藏书目</span>
      </div>
    </section>

    <PagePanel
      title="馆藏检索"
      kicker="Collection search"
      subtitle="双击表格中的任意一行也可以进入图书详情。"
      refreshable
      @refresh="loadBooks"
    >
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
          @view="openDetail"
          @borrow="borrowFromList"
        />
        <AppPagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="filteredBooks.length"
        />
      </div>
    </PagePanel>
  </div>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import AppPagination from '@/components/AppPagination.vue'
import BookTable from '@/components/BookTable.vue'
import PagePanel from '@/components/PagePanel.vue'
import SearchToolbar from '@/components/SearchToolbar.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'
import { useUserStore } from '@/stores/user'

export default {
  name: 'BookListView',
  components: {
    AppPagination,
    BookTable,
    PagePanel,
    SearchToolbar,
  },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      userStore: useUserStore(),
      keyword: '',
      category: '',
      page: 1,
      pageSize: 8,
    }
  },
  computed: {
    filteredBooks() {
      const keyword = this.keyword.trim().toLowerCase()
      return this.bookStore.books.filter((book) => {
        const keywordMatched =
          !keyword ||
          book.name.toLowerCase().includes(keyword) ||
          book.author.toLowerCase().includes(keyword)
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
    this.loadBooks()
  },
  methods: {
    async loadBooks() {
      try {
        await this.bookStore.fetchBooks()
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
    async borrowFromList(book) {
      try {
        await ElMessageBox.confirm(
          `确认借阅《${book.name}》吗？借期 30 天。`,
          '确认借阅',
          {
            confirmButtonText: '确认借阅',
            cancelButtonText: '再想想',
            type: 'info',
          },
        )
        await this.recordStore.borrowBook({
          book,
          user: this.userStore.user,
        })
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        if (error instanceof Error) return
        ElMessage.error('借阅操作未完成')
      }
    },
  },
}
</script>

<style scoped>
.library-hero {
  position: relative;
  display: flex;
  min-height: 168px;
  align-items: center;
  justify-content: space-between;
  padding: 28px 34px;
  overflow: hidden;
  border-radius: 18px;
  background:
    linear-gradient(110deg, rgba(255, 255, 255, 0.05), transparent 60%),
    #1c4c6d;
  color: #fff;
}

.library-hero::after {
  position: absolute;
  top: -80px;
  right: 8%;
  width: 250px;
  height: 250px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  box-shadow:
    0 0 0 42px rgba(255, 255, 255, 0.035),
    0 0 0 85px rgba(255, 255, 255, 0.025);
  content: "";
}

.library-hero > div:first-child {
  position: relative;
  z-index: 2;
  max-width: 650px;
}

.library-hero .page-kicker {
  color: #f0c77f;
}

.library-hero h3 {
  margin: 7px 0 9px;
  font-family: "STSong", "SimSun", serif;
  font-size: clamp(24px, 3vw, 34px);
  font-weight: 600;
}

.library-hero p:last-child {
  margin: 0;
  color: #d2e0e8;
  font-size: 12px;
  line-height: 1.75;
}

.hero-count {
  position: relative;
  z-index: 2;
  display: grid;
  min-width: 110px;
  justify-items: center;
  padding-left: 32px;
  border-left: 1px solid rgba(255, 255, 255, 0.16);
}

.hero-count strong {
  color: #f0c77f;
  font-size: 44px;
  line-height: 1;
}

.hero-count span {
  margin-top: 7px;
  color: #bcd0dc;
  font-size: 11px;
}

.list-spacing {
  padding-top: 18px;
}

@media (max-width: 640px) {
  .library-hero {
    min-height: 150px;
    padding: 24px;
  }

  .hero-count {
    display: none;
  }
}
</style>
