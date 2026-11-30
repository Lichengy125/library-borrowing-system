<template>
  <div v-if="total > 0" class="pagination-row">
    <span>共 {{ total }} 条记录</span>
    <el-pagination
      :current-page="page"
      :page-size="pageSize"
      :page-sizes="[5, 8, 10, 20]"
      :total="total"
      background
      layout="sizes, prev, pager, next"
      @current-change="changePage"
      @size-change="changeSize"
    />
  </div>
</template>

<script>
export default {
  name: 'AppPagination',
  props: {
    page: {
      type: Number,
      required: true,
    },
    pageSize: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },
  },
  emits: ['update:page', 'update:pageSize'],
  methods: {
    changePage(value) {
      this.$emit('update:page', value)
    },
    changeSize(value) {
      this.$emit('update:pageSize', value)
      this.$emit('update:page', 1)
    },
  },
}
</script>

<style scoped>
.pagination-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 18px;
  color: var(--library-muted);
  font-size: 12px;
}

@media (max-width: 640px) {
  .pagination-row {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
