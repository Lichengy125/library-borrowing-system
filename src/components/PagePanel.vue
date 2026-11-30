<template>
  <section class="page-panel">
    <header class="panel-heading">
      <div>
        <p v-if="kicker" class="panel-kicker">{{ kicker }}</p>
        <h3>{{ title }}</h3>
        <p v-if="subtitle" class="panel-subtitle">{{ subtitle }}</p>
      </div>
      <div class="panel-heading-actions">
        <slot name="actions" />
        <el-button v-if="refreshable" :icon="Refresh" @click="emit('refresh')">
          刷新
        </el-button>
      </div>
    </header>
    <div class="panel-body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="panel-footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script>
import { Refresh } from '@element-plus/icons-vue'
import { markRaw } from 'vue'

export default {
  name: 'PagePanel',
  components: { Refresh },
  props: {
    title: {
      type: String,
      required: true,
    },
    kicker: {
      type: String,
      default: '',
    },
    subtitle: {
      type: String,
      default: '',
    },
    refreshable: {
      type: Boolean,
      default: false,
    },
  },
  emits: ['refresh'],
  data() {
    return {
      Refresh: markRaw(Refresh),
    }
  },
  methods: {
    emit(eventName) {
      this.$emit(eventName)
    },
  },
}
</script>

<style scoped>
.page-panel {
  overflow: hidden;
  border: 1px solid var(--library-line);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 10px 28px rgba(31, 50, 65, 0.045);
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 21px 24px 18px;
  border-bottom: 1px solid #edf0f2;
}

.panel-heading h3 {
  margin: 0;
  color: var(--library-ink);
  font-size: 17px;
}

.panel-kicker {
  margin: 0 0 5px;
  color: var(--library-muted);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.panel-subtitle {
  margin: 7px 0 0;
  color: var(--library-muted);
  font-size: 12px;
  line-height: 1.6;
}

.panel-heading-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
}

.panel-body {
  padding: 20px 24px;
}

.panel-footer {
  display: flex;
  justify-content: flex-end;
  padding: 14px 24px 20px;
  border-top: 1px solid #edf0f2;
}

@media (max-width: 640px) {
  .panel-heading {
    padding: 17px;
  }

  .panel-body {
    padding: 16px;
  }
}
</style>
