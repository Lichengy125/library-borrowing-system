<template>
  <div v-loading="loading" class="mobile-detail">
    <template v-if="book">
      <div class="mobile-detail-hero">
        <div class="large-mobile-cover">
          <img v-if="book.cover" :src="book.cover" :alt="book.name" />
          <div v-else>
            <span>校园馆藏</span>
            <strong>{{ book.name }}</strong>
            <small>{{ book.author }}</small>
          </div>
        </div>
        <van-tag plain type="primary">{{ book.category }}</van-tag>
        <h3>{{ book.name }}</h3>
        <p>{{ book.author }} · {{ book.publisher }}</p>
      </div>

      <van-cell-group inset title="馆藏信息">
        <van-cell title="ISBN" :value="book.isbn" />
        <van-cell title="馆藏总量" :value="`${book.totalStock} 册`" />
        <van-cell title="当前可借" :value="`${book.stock} 册`" />
        <van-cell
          title="你的状态"
          :value="existingRecord ? '借阅中' : '尚未借阅'"
        />
      </van-cell-group>

      <van-cell-group inset title="内容简介">
        <van-cell>
          <template #title>
            <p class="description-copy">{{ book.description }}</p>
          </template>
        </van-cell>
      </van-cell-group>

      <div class="mobile-submit">
        <van-button
          block
          round
          type="primary"
          :loading="recordStore.actionLoading"
          :disabled="Number(book.stock) <= 0 || Boolean(existingRecord)"
          @click="borrowBook"
        >
          {{
            existingRecord
              ? '已借阅，请先归还'
              : Number(book.stock) <= 0
                ? '库存不足'
                : '立即借阅'
          }}
        </van-button>
        <p>借期 30 天，归还后库存自动恢复。</p>
      </div>
    </template>

    <van-empty v-else-if="!loading" description="图书不存在">
      <van-button type="primary" size="small" @click="$router.push('/m/books')">
        返回检索
      </van-button>
    </van-empty>
  </div>
</template>

<script>
import { ElMessage } from 'element-plus'
import {
  Button as VanButton,
  Cell as VanCell,
  CellGroup as VanCellGroup,
  Empty as VanEmpty,
  Tag as VanTag,
} from 'vant'
import { getBookById } from '@/api/books'
import { useRecordStore } from '@/stores/records'
import { useUserStore } from '@/stores/user'

export default {
  name: 'MobileBookDetailView',
  components: {
    VanButton,
    VanCell,
    VanCellGroup,
    VanEmpty,
    VanTag,
  },
  props: {
    id: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      recordStore: useRecordStore(),
      userStore: useUserStore(),
      book: null,
      loading: false,
    }
  },
  computed: {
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
      handler(value) {
        if (value) this.loadDetail(value)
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
.mobile-detail {
  min-height: 100%;
  padding-bottom: 24px;
  background: #f5f7f8;
}

.mobile-detail-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 18px 24px;
  background:
    linear-gradient(180deg, rgba(23, 58, 94, 0.04), transparent),
    #fff;
  text-align: center;
}

.large-mobile-cover {
  width: 118px;
  height: 158px;
  margin-bottom: 16px;
  border-radius: 4px 12px 12px 4px;
  overflow: hidden;
  background: #173a5e;
  box-shadow: 9px 13px 22px rgba(23, 58, 94, 0.2);
}

.large-mobile-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.large-mobile-cover div {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px;
  color: #fff;
}

.large-mobile-cover span {
  color: #f0c77f;
  font-size: 9px;
  letter-spacing: 0.15em;
}

.large-mobile-cover strong {
  margin: 16px 0 9px;
  font-family: "STSong", "SimSun", serif;
  font-size: 20px;
  line-height: 1.4;
}

.large-mobile-cover small {
  color: #c2d3df;
  font-size: 9px;
}

.mobile-detail-hero h3 {
  margin: 11px 0 5px;
  font-family: "STSong", "SimSun", serif;
  font-size: 25px;
}

.mobile-detail-hero p {
  margin: 0;
  color: #78838f;
  font-size: 10px;
}

.description-copy {
  margin: 0;
  color: #5d6874;
  font-size: 11px;
  line-height: 1.75;
}

.mobile-submit {
  padding: 22px 16px 0;
}

.mobile-submit p {
  margin: 10px 0 0;
  color: #8a949f;
  font-size: 9px;
  text-align: center;
}
</style>
