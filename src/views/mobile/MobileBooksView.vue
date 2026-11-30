<template>
  <div class="mobile-books">
    <van-search
      v-model="keyword"
      placeholder="搜索书名或作者"
      shape="round"
      @search="search"
      @clear="search"
    />

    <div class="category-scroll">
      <button
        v-for="item in categoryOptions"
        :key="item"
        type="button"
        :class="{ active: category === item }"
        @click="selectCategory(item)"
      >
        {{ item || '全部' }}
      </button>
    </div>

    <div class="mobile-list-header">
      <span>馆藏图书</span>
      <small>{{ filteredBooks.length }} 本</small>
    </div>

    <div v-if="filteredBooks.length" class="mobile-card-list">
      <van-card
        v-for="book in filteredBooks"
        :key="book.id"
        :title="book.name"
        :desc="`${book.author} · ${book.publisher}`"
        :tags="[book.category]"
        currency=""
        :price="`库存 ${book.stock}/${book.totalStock}`"
        @click="openBook(book)"
      >
        <template #thumb>
          <div class="mobile-cover">
            <img v-if="book.cover" :src="book.cover" :alt="book.name" />
            <span v-else>{{ book.name.slice(0, 1) }}</span>
          </div>
        </template>
        <template #footer>
          <van-button
            size="mini"
            type="primary"
            :disabled="Number(book.stock) <= 0"
            @click.stop="openBook(book)"
          >
            {{ Number(book.stock) > 0 ? '查看并借阅' : '暂时借完' }}
          </van-button>
        </template>
      </van-card>
    </div>
    <van-empty
      v-else
      image="search"
      :description="bookStore.loading ? '正在加载馆藏' : '没有找到符合条件的图书'"
    />
  </div>
</template>

<script>
import {
  Button as VanButton,
  Card as VanCard,
  Empty as VanEmpty,
  Search as VanSearch,
} from 'vant'
import { useBookStore } from '@/stores/books'

export default {
  name: 'MobileBooksView',
  components: {
    VanButton,
    VanCard,
    VanEmpty,
    VanSearch,
  },
  data() {
    return {
      bookStore: useBookStore(),
      keyword: '',
      category: '',
    }
  },
  computed: {
    categoryOptions() {
      return ['', ...this.bookStore.categories]
    },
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
  },
  created() {
    this.bookStore.fetchBooks().catch(() => {})
  },
  methods: {
    search() {
      return this.filteredBooks
    },
    selectCategory(category) {
      this.category = category
    },
    openBook(book) {
      this.$router.push(`/m/book/${book.id}`)
    },
  },
}
</script>

<style scoped>
.mobile-books {
  min-height: 100%;
  padding-bottom: 12px;
  background: #f5f7f8;
}

.category-scroll {
  display: flex;
  gap: 7px;
  padding: 2px 12px 10px;
  overflow-x: auto;
  scrollbar-width: none;
}

.category-scroll::-webkit-scrollbar {
  display: none;
}

.category-scroll button {
  flex: 0 0 auto;
  padding: 6px 12px;
  border: 1px solid #e0e6ea;
  border-radius: 20px;
  background: #fff;
  color: #667085;
  font-size: 11px;
}

.category-scroll button.active {
  border-color: #173a5e;
  background: #173a5e;
  color: #fff;
}

.mobile-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 14px 8px;
}

.mobile-list-header span {
  font-size: 13px;
  font-weight: 700;
}

.mobile-list-header small {
  color: #8a949f;
  font-size: 10px;
}

.mobile-card-list {
  display: grid;
  gap: 8px;
  padding: 0 10px;
}

.mobile-card-list :deep(.van-card) {
  border-radius: 10px;
  background: #fff;
}

.mobile-card-list :deep(.van-card__title) {
  max-height: 40px;
  font-weight: 700;
}

.mobile-card-list :deep(.van-card__price) {
  color: #2d7c76;
  font-size: 10px;
}

.mobile-card-list :deep(.van-tag) {
  margin-top: 5px;
}

.mobile-cover {
  display: grid;
  width: 86px;
  height: 116px;
  place-items: center;
  overflow: hidden;
  border-radius: 3px 9px 9px 3px;
  background: #173a5e;
  color: #f0c77f;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 26px;
  box-shadow: 5px 5px 12px rgba(23, 58, 94, 0.16);
}

.mobile-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
