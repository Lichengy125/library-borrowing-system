<template>
  <el-table
    v-loading="loading"
    :data="books"
    stripe
    row-key="id"
    empty-text="暂无符合条件的图书"
    @row-dblclick="viewBook"
  >
    <el-table-column label="图书" min-width="230">
      <template #default="{ row }">
        <div class="book-title-cell">
          <div class="book-cover-mini">
            <img v-if="row.cover" :src="row.cover" :alt="row.name" />
            <span v-else>{{ row.name.slice(0, 1) }}</span>
          </div>
          <div>
            <strong>{{ row.name }}</strong>
            <div class="book-author">{{ row.author }}</div>
          </div>
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="category" label="分类" width="125" />
    <el-table-column prop="publisher" label="出版社" min-width="150" />
    <el-table-column label="库存" width="105" align="center">
      <template #default="{ row }">
        <strong
          :class="Number(row.stock) > 0 ? 'success-text' : 'danger-text'"
        >
          {{ row.stock }}
        </strong>
        <span class="muted-text"> / {{ row.totalStock }}</span>
      </template>
    </el-table-column>
    <el-table-column label="状态" width="100" align="center">
      <template #default="{ row }">
        <el-tag
          :type="Number(row.stock) > 0 ? 'success' : 'info'"
          effect="plain"
          round
        >
          {{ Number(row.stock) > 0 ? '可借' : '已借完' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="210" align="right">
      <template #default="{ row }">
        <div class="table-actions table-actions-right">
          <el-button link type="primary" @click="$emit('view', row)">
            详情
          </el-button>
          <template v-if="adminMode">
            <el-button link type="primary" @click="$emit('edit', row)">
              编辑
            </el-button>
            <el-button link type="danger" @click="$emit('delete', row)">
              删除
            </el-button>
          </template>
          <el-button
            v-else
            link
            type="success"
            :disabled="Number(row.stock) <= 0"
            @click="$emit('borrow', row)"
          >
            借阅
          </el-button>
        </div>
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
export default {
  name: 'BookTable',
  props: {
    books: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
    adminMode: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['view', 'borrow', 'edit', 'delete'],
  methods: {
    viewBook(row) {
      this.$emit('view', row)
    },
  },
}
</script>

<style scoped>
.book-author {
  margin-top: 4px;
  color: var(--library-muted);
  font-size: 11px;
}

.table-actions-right {
  justify-content: flex-end;
}
</style>
