<template>
  <el-tag :type="tagType" effect="light" round>
    <span class="status-dot" />
    {{ statusLabel }}
  </el-tag>
</template>

<script>
export default {
  name: 'BorrowStatusTag',
  props: {
    status: {
      type: String,
      required: true,
    },
    dueDate: {
      type: String,
      default: '',
    },
  },
  computed: {
    isOverdue() {
      return (
        this.status === 'borrowing' &&
        Boolean(this.dueDate) &&
        new Date(`${this.dueDate}T23:59:59`) < new Date()
      )
    },
    statusLabel() {
      if (this.status === 'returned') return '已归还'
      return this.isOverdue ? '已逾期' : '借阅中'
    },
    tagType() {
      if (this.status === 'returned') return 'success'
      return this.isOverdue ? 'danger' : 'primary'
    },
  },
}
</script>
