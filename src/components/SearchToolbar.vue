<template>
  <div class="search-toolbar">
    <div class="field-group search-field">
      <label for="keyword-input">关键词</label>
      <el-input
        id="keyword-input"
        :model-value="keyword"
        clearable
        placeholder="搜索书名或作者"
        :prefix-icon="Search"
        @update:model-value="updateKeyword"
        @keyup.enter="emit('search')"
      />
    </div>

    <div class="field-group category-field">
      <label for="category-select">{{ categoryLabel }}</label>
      <el-select
        id="category-select"
        :model-value="category"
        placeholder="全部分类"
        @update:model-value="updateCategory"
      >
        <el-option :label="allLabel" value="" />
        <el-option
          v-for="item in categories"
          :key="item"
          :label="categoryLabels[item] || item"
          :value="item"
        />
      </el-select>
    </div>

    <div class="toolbar-actions">
      <el-button type="primary" :icon="Search" @click="emit('search')">
        搜索
      </el-button>
      <el-button :icon="RefreshLeft" @click="emit('reset')">
        重置
      </el-button>
    </div>

    <div v-if="$slots.extra" class="toolbar-extra">
      <slot name="extra" />
    </div>
  </div>
</template>

<script>
import { RefreshLeft, Search } from '@element-plus/icons-vue'
import { markRaw } from 'vue'

export default {
  name: 'SearchToolbar',
  components: { RefreshLeft, Search },
  props: {
    keyword: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      default: '',
    },
    categories: {
      type: Array,
      default: () => [],
    },
    categoryLabel: {
      type: String,
      default: '分类',
    },
    allLabel: {
      type: String,
      default: '全部分类',
    },
    categoryLabels: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: [
    'update:keyword',
    'update:category',
    'search',
    'reset',
  ],
  data() {
    return {
      RefreshLeft: markRaw(RefreshLeft),
      Search: markRaw(Search),
    }
  },
  methods: {
    emit(eventName, value) {
      this.$emit(eventName, value)
    },
    updateKeyword(value) {
      this.$emit('update:keyword', value)
    },
    updateCategory(value) {
      this.$emit('update:category', value)
    },
  },
}
</script>

<style scoped>
.search-toolbar {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 14px;
  border: 1px solid #e7ecef;
  border-radius: 12px;
  background: #f8fafb;
}

.field-group {
  display: grid;
  gap: 7px;
}

.field-group label {
  color: var(--library-muted);
  font-size: 11px;
  font-weight: 700;
}

.search-field {
  width: min(350px, 38%);
}

.category-field {
  width: 180px;
}

.toolbar-actions {
  display: flex;
  gap: 8px;
}

.toolbar-extra {
  margin-left: auto;
}

@media (max-width: 760px) {
  .search-toolbar {
    flex-wrap: wrap;
  }

  .search-field,
  .category-field {
    width: 100%;
  }

  .toolbar-extra {
    width: 100%;
    margin-left: 0;
  }
}
</style>
