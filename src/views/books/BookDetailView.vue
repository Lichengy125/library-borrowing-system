<template>
  <div v-loading="loading" class="detail-page">
    <template v-if="book">
      <el-button class="back-button" link @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon>
        返回图书列表
      </el-button>

      <section class="book-detail-card">
        <div class="detail-cover">
          <img v-if="book.cover" :src="book.cover" :alt="book.name" />
          <div v-else class="cover-placeholder">
            <span class="cover-line">校园馆藏</span>
            <strong>{{ book.name }}</strong>
            <span>{{ book.author }}</span>
          </div>
        </div>

        <div class="detail-content">
          <div class="detail-heading">
            <div>
              <p class="page-kicker">{{ book.category }}</p>
              <h3>{{ book.name }}</h3>
              <p class="book-author-line">{{ book.author }} · {{ book.publisher }}</p>
            </div>
            <el-tag
              :type="Number(book.stock) > 0 ? 'success' : 'info'"
              size="large"
              effect="light"
              round
            >
              {{ Number(book.stock) > 0 ? '当前可借' : '暂时借完' }}
            </el-tag>
          </div>

          <el-divider />

          <p class="book-description">{{ book.description }}</p>

          <dl class="book-metadata">
            <div>
              <dt>ISBN</dt>
              <dd>{{ book.isbn }}</dd>
            </div>
            <div>
              <dt>馆藏总量</dt>
              <dd>{{ book.totalStock }} 册</dd>
            </div>
            <div>
              <dt>当前库存</dt>
              <dd>{{ book.stock }} 册</dd>
            </div>
            <div>
              <dt>借阅状态</dt>
              <dd>{{ existingRecord ? '你已借阅' : '尚未借阅' }}</dd>
            </div>
          </dl>

          <div class="borrow-area">
            <el-button
              type="primary"
              size="large"
              :loading="recordStore.actionLoading"
              :disabled="
                Number(book.stock) <= 0 ||
                Boolean(existingRecord) ||
                isAdmin
              "
              @click="borrowBook"
            >
              {{
                isAdmin
                  ? '管理员不参与读者借阅'
                  : existingRecord
                    ? '已借阅，请先归还'
                    : Number(book.stock) <= 0
                      ? '库存不足'
                      : '借阅这本书'
              }}
            </el-button>
            <el-button
              v-if="!isAdmin"
              size="large"
              @click="$router.push('/center/borrowed')"
            >
              查看我的借阅
            </el-button>
            <p>借期 30 天，到期后请及时归还。</p>
          </div>
        </div>
      </section>
    </template>

    <el-empty v-else-if="!loading" description="图书不存在或已被删除">
      <el-button type="primary" @click="$router.replace('/books')">
        返回图书列表
      </el-button>
    </el-empty>
  </div>
</template>

<script>
import { ArrowLeft } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getBookById } from '@/api/books'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'
import { useUserStore } from '@/stores/user'

export default {
  name: 'BookDetailView',
  components: { ArrowLeft },
  props: {
    id: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      bookStore: useBookStore(),
      recordStore: useRecordStore(),
      userStore: useUserStore(),
      book: null,
      loading: false,
    }
  },
  computed: {
    isAdmin() {
      return this.userStore.role === 'admin'
    },
    existingRecord() {
      return this.recordStore.records.find(
        (record) =>
          Number(record.bookId) === Number(this.id) &&
          Number(record.userId) === Number(this.userStore.user?.id) &&
          record.status === 'borrowing',
      )
    },
  },
  watch: {
    id: {
      immediate: true,
      handler(newId, oldId) {
        if (newId && newId !== oldId) {
          this.loadDetail(newId)
        }
      },
    },
  },
  created() {
    if (!this.recordStore.records.length) {
      this.recordStore.fetchRecords().catch(() => {})
    }
  },
  methods: {
    async loadDetail(id) {
      this.loading = true
      try {
        this.book = await getBookById(id)
      } catch (error) {
        this.book = null
        ElMessage.error(error.message)
      } finally {
        this.loading = false
      }
    },
    async borrowBook() {
      try {
        await this.recordStore.borrowBook({
          book: this.book,
          user: this.userStore.user,
        })
        await this.loadDetail(this.id)
      } catch {
        return
      }
    },
  },
}
</script>

<style scoped>
.detail-page {
  min-height: 460px;
}

.back-button {
  margin-bottom: 15px;
  color: var(--library-muted);
}

.book-detail-card {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  gap: clamp(28px, 5vw, 64px);
  padding: clamp(28px, 5vw, 58px);
  border: 1px solid var(--library-line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 32px rgba(31, 50, 65, 0.05);
}

.detail-cover {
  align-self: start;
  width: 100%;
  aspect-ratio: 0.72;
  perspective: 1000px;
}

.detail-cover img,
.cover-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 5px 15px 15px 5px;
  object-fit: cover;
  box-shadow:
    12px 18px 28px rgba(23, 58, 94, 0.22),
    inset 8px 0 0 rgba(0, 0, 0, 0.1);
}

.cover-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.1), transparent 50%),
    #173a5e;
  color: #fff;
  text-align: center;
}

.cover-placeholder strong {
  margin: 28px 0 12px;
  font-family: "STSong", "SimSun", serif;
  font-size: 30px;
  font-weight: 600;
  line-height: 1.4;
}

.cover-placeholder span {
  color: #c2d3df;
  font-size: 12px;
}

.cover-line {
  padding-bottom: 7px;
  border-bottom: 1px solid #f0c77f;
  color: #f0c77f !important;
  letter-spacing: 0.18em;
}

.detail-content {
  padding-top: 6px;
}

.detail-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 22px;
}

.detail-heading h3 {
  margin: 4px 0 8px;
  font-family: "STSong", "SimSun", serif;
  font-size: clamp(30px, 4vw, 43px);
  font-weight: 600;
}

.book-author-line {
  margin: 0;
  color: var(--library-muted);
  font-size: 13px;
}

.book-description {
  max-width: 720px;
  margin: 0;
  color: #4b5864;
  font-size: 14px;
  line-height: 1.9;
}

.book-metadata {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 28px 0;
}

.book-metadata div {
  padding: 13px 15px;
  border-radius: 10px;
  background: #f7f9fa;
}

.book-metadata dt {
  margin-bottom: 6px;
  color: var(--library-muted);
  font-size: 10px;
}

.book-metadata dd {
  margin: 0;
  color: var(--library-ink);
  font-size: 12px;
  font-weight: 700;
}

.borrow-area {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding-top: 6px;
}

.borrow-area p {
  width: 100%;
  margin: 2px 0 0;
  color: var(--library-muted);
  font-size: 11px;
}

@media (max-width: 800px) {
  .book-detail-card {
    grid-template-columns: 180px minmax(0, 1fr);
    padding: 26px;
  }

  .book-metadata {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 580px) {
  .book-detail-card {
    grid-template-columns: 1fr;
  }

  .detail-cover {
    width: 180px;
    justify-self: center;
  }
}
</style>
