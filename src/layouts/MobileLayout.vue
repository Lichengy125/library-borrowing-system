<template>
  <main class="mobile-preview-page">
    <section class="mobile-intro">
      <p class="page-kicker">VANT MOBILE SCENE</p>
      <h3>读者移动端</h3>
      <p>
        在同一套 Vue 路由中使用 Vant 构建移动检索、图书详情和借阅交互。
        页面放置在 375px 手机壳中，便于桌面浏览器演示。
      </p>
      <div class="mobile-actions">
        <el-button @click="$router.push('/books')">
          返回桌面端
        </el-button>
        <el-button type="primary" @click="$router.push('/center/borrowed')">
          查看我的借阅
        </el-button>
      </div>
    </section>

    <section class="phone-shell">
      <div class="phone-status">
        <span>09:41</span>
        <span>校园图书馆</span>
        <span>100%</span>
      </div>
      <van-nav-bar
        :title="$route.meta.title || '图书检索'"
        left-arrow
        @click-left="handleBack"
      />

      <div class="phone-content">
        <router-view />
      </div>

      <van-tabbar
        :model-value="activeTab"
        class="phone-tabbar"
        @change="changeTab"
      >
        <van-tabbar-item name="books" icon="search">
          检索
        </van-tabbar-item>
        <van-tabbar-item name="borrowed" icon="records">
          借阅
        </van-tabbar-item>
        <van-tabbar-item name="profile" icon="user-o">
          我的
        </van-tabbar-item>
      </van-tabbar>
    </section>
  </main>
</template>

<script>
import {
  NavBar as VanNavBar,
  Tabbar as VanTabbar,
  TabbarItem as VanTabbarItem,
} from 'vant'

export default {
  name: 'MobileLayout',
  components: {
    VanNavBar,
    VanTabbar,
    VanTabbarItem,
  },
  computed: {
    activeTab() {
      return this.$route.path.startsWith('/m/book/')
        ? 'books'
        : 'books'
    },
  },
  methods: {
    handleBack() {
      if (this.$route.path.startsWith('/m/book/')) {
        this.$router.push('/m/books')
        return
      }
      this.$router.push('/books')
    },
    changeTab(name) {
      if (name === 'books') {
        this.$router.push('/m/books')
        return
      }
      if (name === 'borrowed') {
        this.$router.push('/center/borrowed')
        return
      }
      this.$router.push('/center/profile')
    },
  },
}
</script>

<style scoped>
.mobile-preview-page {
  display: grid;
  min-height: calc(100vh - 130px);
  place-items: center;
  grid-template-columns: minmax(280px, 1fr) 430px;
  gap: clamp(30px, 7vw, 100px);
  padding: 20px clamp(20px, 5vw, 70px);
}

.mobile-intro {
  max-width: 470px;
}

.mobile-intro h3 {
  margin: 5px 0 12px;
  font-family: "STSong", "SimSun", serif;
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 600;
}

.mobile-intro > p:last-of-type {
  color: var(--library-muted);
  font-size: 13px;
  line-height: 1.8;
}

.mobile-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 24px;
}

.phone-shell {
  position: relative;
  width: 375px;
  height: 780px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 10px solid #111820;
  border-radius: 38px;
  background: #f5f7f8;
  box-shadow:
    0 35px 70px rgba(20, 37, 52, 0.2),
    inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}

.phone-status {
  flex: 0 0 34px;
  display: flex;
  height: 34px;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: #173a5e;
  color: #fff;
  font-size: 9px;
  font-weight: 700;
}

.phone-shell :deep(.van-nav-bar) {
  flex: 0 0 46px;
  background: #173a5e;
}

.phone-shell :deep(.van-nav-bar__title),
.phone-shell :deep(.van-nav-bar .van-icon) {
  color: #fff;
}

.phone-shell :deep(.phone-tabbar) {
  position: static;
  width: 100%;
  flex: 0 0 50px;
}

.phone-content {
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  padding-bottom: 8px;
}

@media (max-width: 900px) {
  .mobile-preview-page {
    grid-template-columns: 1fr;
  }

  .mobile-intro {
    display: none;
  }
}

@media (max-width: 450px) {
  .mobile-preview-page {
    padding: 0;
  }

  .phone-shell {
    width: 100%;
    height: calc(100vh - 70px);
    border: 0;
    border-radius: 0;
  }

  .phone-shell :deep(.phone-tabbar) {
    width: 100%;
  }
}
</style>
