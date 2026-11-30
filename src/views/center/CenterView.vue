<template>
  <div class="center-layout">
    <aside class="center-menu">
      <div class="center-profile">
        <span class="profile-avatar">{{ initial }}</span>
        <div>
          <strong>{{ userStore.user?.name }}</strong>
          <small>{{ userStore.user?.studentNo }}</small>
        </div>
      </div>
      <el-menu :default-active="$route.path" router>
        <el-menu-item index="/center/borrowed">
          <el-icon><Calendar /></el-icon>
          <span>我的借阅</span>
        </el-menu-item>
        <el-menu-item index="/center/profile">
          <el-icon><User /></el-icon>
          <span>个人资料</span>
        </el-menu-item>
      </el-menu>
      <div class="reader-note">
        <span>借阅提示</span>
        <p>借期为 30 天。逾期记录会以红色标记，请按期归还。</p>
      </div>
    </aside>

    <section class="center-content">
      <router-view />
    </section>
  </div>
</template>

<script>
import { Calendar, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

export default {
  name: 'CenterView',
  components: { Calendar, User },
  data() {
    return {
      userStore: useUserStore(),
    }
  },
  computed: {
    initial() {
      return this.userStore.user?.name?.slice(0, 1) || '读'
    },
  },
}
</script>

<style scoped>
.center-layout {
  display: grid;
  align-items: start;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 20px;
}

.center-menu {
  overflow: hidden;
  border: 1px solid var(--library-line);
  border-radius: 15px;
  background: #fff;
}

.center-profile {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 20px;
  border-bottom: 1px solid #edf0f2;
}

.profile-avatar {
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 12px;
  background: #e6f0f5;
  color: var(--library-navy);
  font-weight: 700;
}

.center-profile div {
  display: grid;
  gap: 3px;
}

.center-profile strong {
  font-size: 13px;
}

.center-profile small {
  color: var(--library-muted);
  font-size: 10px;
}

.center-menu :deep(.el-menu) {
  border-right: 0;
  padding: 8px;
}

.center-menu :deep(.el-menu-item) {
  border-radius: 8px;
}

.center-menu :deep(.el-menu-item.is-active) {
  background: #eaf3f7;
  color: var(--library-navy);
  font-weight: 700;
}

.reader-note {
  margin: 8px;
  padding: 14px;
  border-radius: 9px;
  background: #f7f9fa;
}

.reader-note span {
  color: var(--library-ink);
  font-size: 11px;
  font-weight: 700;
}

.reader-note p {
  margin: 7px 0 0;
  color: var(--library-muted);
  font-size: 10px;
  line-height: 1.7;
}

.center-content {
  min-width: 0;
}

@media (max-width: 800px) {
  .center-layout {
    grid-template-columns: 1fr;
  }

  .center-menu :deep(.el-menu) {
    display: flex;
  }
}
</style>
