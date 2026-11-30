<template>
  <main class="login-page">
    <section class="login-story">
      <div class="story-content">
        <p class="story-kicker">CAMPUS LIBRARY</p>
        <h1>让每一次借阅<br />都有清晰的记录</h1>
        <p class="story-copy">
          面向高校图书馆的借阅业务前端系统。读者可以检索图书、查看详情并在线借阅，
          管理员负责藏书维护、库存与借阅台账管理。
        </p>

        <div class="story-metrics">
          <div>
            <strong>3</strong>
            <span>Pinia 仓库</span>
          </div>
          <div>
            <strong>11</strong>
            <span>路由页面</span>
          </div>
          <div>
            <strong>4</strong>
            <span>HTTP 方法</span>
          </div>
        </div>
      </div>

      <div class="shelf-illustration" aria-hidden="true">
        <span class="book-spine spine-one">SCI</span>
        <span class="book-spine spine-two">LIT</span>
        <span class="book-spine spine-three">WEB</span>
        <span class="book-spine spine-four">HIS</span>
        <span class="shelf-line" />
      </div>
    </section>

    <section class="login-panel">
      <div class="login-card">
        <div class="login-heading">
          <div class="seal">阅</div>
          <div>
            <p>高校图书借阅管理系统</p>
            <h2>账号登录</h2>
          </div>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="form.username"
              size="large"
              :prefix-icon="icons.User"
              placeholder="请输入用户名"
              autocomplete="username"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              size="large"
              type="password"
              show-password
              :prefix-icon="icons.Lock"
              placeholder="请输入密码"
              autocomplete="current-password"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-button
            class="login-submit"
            type="primary"
            size="large"
            native-type="submit"
            :loading="userStore.loading"
          >
            登录系统
          </el-button>
        </el-form>

        <div class="demo-accounts">
          <div class="demo-title">
            <span>演示账号</span>
            <small>点击即可填入</small>
          </div>
          <button type="button" @click="fillAccount('reader', '123456')">
            <span>
              <strong>读者</strong>
              <small>reader / 123456</small>
            </span>
            <el-icon><ArrowRight /></el-icon>
          </button>
          <button type="button" @click="fillAccount('admin', 'admin123')">
            <span>
              <strong>管理员</strong>
              <small>admin / admin123</small>
            </span>
            <el-icon><ArrowRight /></el-icon>
          </button>
        </div>

        <p class="login-footnote">
          课程项目使用本地 json-server 模拟身份验证，真实系统应由后端完成认证与密码哈希。
        </p>
      </div>
    </section>
  </main>
</template>

<script>
import {
  ArrowRight,
  Lock,
  User,
} from '@element-plus/icons-vue'
import { markRaw } from 'vue'
import { useUserStore } from '@/stores/user'

export default {
  name: 'LoginView',
  components: { ArrowRight, Lock, User },
  data() {
    return {
      userStore: useUserStore(),
      form: {
        username: 'reader',
        password: '123456',
      },
      icons: {
        Lock: markRaw(Lock),
        User: markRaw(User),
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
        ],
      },
    }
  },
  methods: {
    fillAccount(username, password) {
      this.form.username = username
      this.form.password = password
    },
    async handleLogin() {
      try {
        await this.$refs.formRef.validate()
        await this.userStore.login(this.form)
        const redirect = this.$route.query.redirect
        const target =
          typeof redirect === 'string' && redirect.startsWith('/')
            ? redirect
            : this.userStore.homePath
        this.$router.replace(target)
      } catch {
        return
      }
    },
  },
}
</script>

<style scoped>
.login-page {
  display: grid;
  min-height: 100vh;
  grid-template-columns: minmax(0, 1.15fr) minmax(430px, 0.85fr);
  background: #f5f7f8;
}

.login-story {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: clamp(46px, 7vw, 96px);
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.04), transparent 48%),
    #173a5e;
  color: #fff;
}

.login-story::after {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 54px 54px;
  content: "";
  mask-image: linear-gradient(to bottom right, #000, transparent 78%);
}

.story-content {
  position: relative;
  z-index: 2;
  max-width: 630px;
}

.story-kicker {
  margin: 0 0 22px;
  color: #f0c77f;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.22em;
}

.story-content h1 {
  margin: 0;
  font-family: "STSong", "SimSun", serif;
  font-size: clamp(40px, 5vw, 66px);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.24;
}

.story-copy {
  max-width: 550px;
  margin: 28px 0 0;
  color: #c2d3df;
  font-size: 14px;
  line-height: 1.9;
}

.story-metrics {
  display: flex;
  gap: 38px;
  margin-top: 50px;
}

.story-metrics div {
  display: grid;
  gap: 4px;
  padding-left: 14px;
  border-left: 2px solid rgba(240, 199, 127, 0.65);
}

.story-metrics strong {
  color: #fff;
  font-size: 24px;
}

.story-metrics span {
  color: #9fb9ca;
  font-size: 11px;
}

.shelf-illustration {
  position: absolute;
  right: 7%;
  bottom: 5%;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  opacity: 0.5;
  transform: rotate(-3deg);
}

.book-spine {
  display: flex;
  width: 42px;
  align-items: center;
  justify-content: center;
  border-radius: 3px 3px 0 0;
  color: rgba(255, 255, 255, 0.65);
  font-size: 9px;
  letter-spacing: 0.2em;
  writing-mode: vertical-rl;
}

.spine-one {
  height: 170px;
  background: #c78d52;
}

.spine-two {
  height: 205px;
  background: #3d7680;
}

.spine-three {
  height: 154px;
  background: #8f665a;
}

.spine-four {
  height: 192px;
  background: #6f7b55;
}

.shelf-line {
  position: absolute;
  right: -30px;
  bottom: -16px;
  left: -30px;
  height: 5px;
  border-radius: 5px;
  background: #f0c77f;
}

.login-panel {
  display: grid;
  place-items: center;
  padding: 40px;
}

.login-card {
  width: min(420px, 100%);
}

.login-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
}

.seal {
  display: grid;
  width: 49px;
  height: 58px;
  place-items: center;
  border-radius: 3px 11px 11px 3px;
  background: #173a5e;
  color: #f0c77f;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 25px;
  box-shadow: 0 10px 22px rgba(23, 58, 94, 0.2);
}

.login-heading p {
  margin: 0 0 4px;
  color: var(--library-muted);
  font-size: 12px;
}

.login-heading h2 {
  margin: 0;
  color: var(--library-ink);
  font-size: 29px;
}

.login-submit {
  width: 100%;
  margin-top: 6px;
  height: 46px;
  font-weight: 700;
}

.demo-accounts {
  margin-top: 30px;
  padding-top: 21px;
  border-top: 1px solid var(--library-line);
}

.demo-title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: var(--library-muted);
  font-size: 11px;
  font-weight: 700;
}

.demo-title small {
  font-weight: 400;
}

.demo-accounts button {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding: 11px 14px;
  border: 1px solid var(--library-line);
  border-radius: 9px;
  background: #fff;
  color: var(--library-ink);
  cursor: pointer;
  transition: border-color 0.16s ease, transform 0.16s ease;
}

.demo-accounts button:hover {
  border-color: #aac1cf;
  transform: translateY(-1px);
}

.demo-accounts button span {
  display: grid;
  gap: 2px;
  text-align: left;
}

.demo-accounts button strong {
  font-size: 12px;
}

.demo-accounts button small {
  color: var(--library-muted);
  font-size: 10px;
}

.login-footnote {
  margin: 26px 0 0;
  color: #8b96a2;
  font-size: 10px;
  line-height: 1.7;
}

@media (max-width: 900px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-story {
    min-height: 310px;
    padding: 42px 28px;
  }

  .story-content h1 {
    font-size: 38px;
  }

  .story-copy {
    margin-top: 16px;
  }

  .story-metrics,
  .shelf-illustration {
    display: none;
  }

  .login-panel {
    padding: 34px 24px 50px;
  }
}
</style>
