<template>
  <PagePanel
    title="个人资料"
    kicker="Reader profile"
    subtitle="当前登录信息来自 users 集合，并由 Pinia 持久化恢复。"
  >
    <div class="profile-hero">
      <span class="large-avatar">{{ initial }}</span>
      <div>
        <p class="page-kicker">读者账号</p>
        <h3>{{ userStore.user?.name }}</h3>
        <p>{{ userStore.user?.studentNo }} · 高校图书馆读者</p>
      </div>
      <el-tag type="success" effect="light" round>已登录</el-tag>
    </div>

    <el-descriptions :column="2" border class="profile-descriptions">
      <el-descriptions-item label="用户名">
        {{ userStore.user?.username }}
      </el-descriptions-item>
      <el-descriptions-item label="姓名">
        {{ userStore.user?.name }}
      </el-descriptions-item>
      <el-descriptions-item label="读者编号">
        {{ userStore.user?.studentNo }}
      </el-descriptions-item>
      <el-descriptions-item label="联系电话">
        {{ userStore.user?.phone }}
      </el-descriptions-item>
      <el-descriptions-item label="账号角色">
        读者
      </el-descriptions-item>
      <el-descriptions-item label="持久化状态">
        刷新后保持登录
      </el-descriptions-item>
    </el-descriptions>

    <div class="profile-shortcuts">
      <div>
        <span>当前借阅</span>
        <strong>{{ activeCount }}</strong>
        <el-button link type="primary" @click="$router.push('/center/borrowed')">
          查看记录
        </el-button>
      </div>
      <div>
        <span>馆藏书目</span>
        <strong>{{ bookStore.books.length }}</strong>
        <el-button link type="primary" @click="$router.push('/books')">
          继续检索
        </el-button>
      </div>
    </div>
  </PagePanel>
</template>

<script>
import PagePanel from '@/components/PagePanel.vue'
import { useBookStore } from '@/stores/books'
import { useRecordStore } from '@/stores/records'
import { useUserStore } from '@/stores/user'

export default {
  name: 'ProfileView',
  components: { PagePanel },
  data() {
    return {
      userStore: useUserStore(),
      recordStore: useRecordStore(),
      bookStore: useBookStore(),
    }
  },
  computed: {
    initial() {
      return this.userStore.user?.name?.slice(0, 1) || '读'
    },
    activeCount() {
      return this.recordStore.records.filter(
        (record) =>
          Number(record.userId) === Number(this.userStore.user?.id) &&
          record.status === 'borrowing',
      ).length
    },
  },
  created() {
    if (!this.recordStore.records.length) {
      this.recordStore.fetchRecords().catch(() => {})
    }
    if (!this.bookStore.books.length) {
      this.bookStore.fetchBooks().catch(() => {})
    }
  },
}
</script>

<style scoped>
.profile-hero {
  position: relative;
  display: flex;
  align-items: center;
  gap: 17px;
  padding: 24px;
  overflow: hidden;
  border-radius: 13px;
  background:
    linear-gradient(115deg, rgba(255, 255, 255, 0.06), transparent 55%),
    #173a5e;
  color: #fff;
}

.large-avatar {
  display: grid;
  width: 60px;
  height: 60px;
  flex: 0 0 60px;
  place-items: center;
  border-radius: 16px;
  background: #f0c77f;
  color: #173a5e;
  font-size: 24px;
  font-weight: 700;
}

.profile-hero .page-kicker {
  color: #a9c4d6;
}

.profile-hero h3 {
  margin: 0 0 4px;
  font-size: 22px;
}

.profile-hero p:last-child {
  margin: 0;
  color: #bcd0dc;
  font-size: 11px;
}

.profile-hero .el-tag {
  margin-left: auto;
}

.profile-descriptions {
  margin-top: 20px;
}

.profile-descriptions :deep(.el-descriptions__label) {
  width: 130px;
  color: var(--library-muted);
  font-size: 11px;
}

.profile-shortcuts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.profile-shortcuts div {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px 10px;
  padding: 16px;
  border: 1px solid var(--library-line);
  border-radius: 10px;
}

.profile-shortcuts span {
  color: var(--library-muted);
  font-size: 11px;
}

.profile-shortcuts strong {
  grid-row: 1 / 3;
  grid-column: 2;
  align-self: center;
  font-size: 29px;
}

@media (max-width: 600px) {
  .profile-descriptions :deep(.el-descriptions__body .el-descriptions__table) {
    display: block;
  }

  .profile-shortcuts {
    grid-template-columns: 1fr;
  }
}
</style>
