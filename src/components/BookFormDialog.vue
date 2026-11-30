<template>
  <el-dialog
    :model-value="visible"
    :title="isEditing ? '编辑图书' : '新增图书'"
    width="680px"
    destroy-on-close
    @update:model-value="updateVisible"
    @closed="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
    >
      <div class="form-grid">
        <el-form-item label="书名" prop="name">
          <el-input v-model="form.name" maxlength="60" />
        </el-form-item>
        <el-form-item label="作者" prop="author">
          <el-input v-model="form.author" maxlength="40" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select
            v-model="form.category"
            allow-create
            filterable
            default-first-option
            placeholder="选择或输入分类"
          >
            <el-option
              v-for="category in categoryOptions"
              :key="category"
              :label="category"
              :value="category"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="出版社" prop="publisher">
          <el-input v-model="form.publisher" maxlength="50" />
        </el-form-item>
        <el-form-item label="ISBN" prop="isbn">
          <el-input v-model="form.isbn" maxlength="20" />
        </el-form-item>
        <el-form-item label="封面地址" prop="cover">
          <el-input
            v-model="form.cover"
            placeholder="可填写 https 图片地址，留空显示占位封面"
          />
        </el-form-item>
        <el-form-item label="馆藏总量" prop="totalStock">
          <el-input-number
            v-model="form.totalStock"
            :min="1"
            :max="999"
            controls-position="right"
          />
        </el-form-item>
        <el-form-item label="当前可借库存" prop="stock">
          <el-input-number
            v-model="form.stock"
            :min="0"
            :max="form.totalStock"
            controls-position="right"
          />
        </el-form-item>
      </div>
      <el-form-item label="图书简介" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          maxlength="300"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="updateVisible(false)">取消</el-button>
      <el-button
        type="primary"
        :loading="saving"
        @click="submitForm"
      >
        保存图书
      </el-button>
    </template>
  </el-dialog>
</template>

<script>
const createEmptyBook = () => ({
  name: '',
  author: '',
  category: '',
  publisher: '',
  isbn: '',
  totalStock: 1,
  stock: 1,
  cover: '',
  description: '',
})

export default {
  name: 'BookFormDialog',
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    book: {
      type: Object,
      default: null,
    },
    saving: {
      type: Boolean,
      default: false,
    },
    categoryOptions: {
      type: Array,
      default: () => [],
    },
  },
  emits: ['update:visible', 'submit'],
  data() {
    const validateStock = (rule, value, callback) => {
      if (Number(value) > Number(this.form.totalStock)) {
        callback(new Error('库存不能超过馆藏总量'))
        return
      }
      callback()
    }

    return {
      form: createEmptyBook(),
      rules: {
        name: [{ required: true, message: '请输入书名', trigger: 'blur' }],
        author: [
          { required: true, message: '请输入作者', trigger: 'blur' },
        ],
        category: [
          { required: true, message: '请选择图书分类', trigger: 'change' },
        ],
        publisher: [
          { required: true, message: '请输入出版社', trigger: 'blur' },
        ],
        totalStock: [
          {
            required: true,
            message: '请输入馆藏总量',
            trigger: 'change',
          },
        ],
        stock: [
          {
            required: true,
            message: '请输入库存',
            trigger: 'change',
          },
          { validator: validateStock, trigger: 'change' },
        ],
      },
    }
  },
  computed: {
    isEditing() {
      return Boolean(this.book?.id)
    },
  },
  watch: {
    visible: {
      immediate: true,
      handler(value) {
        if (value) {
          this.form = {
            ...createEmptyBook(),
            ...(this.book || {}),
          }
        }
      },
    },
  },
  methods: {
    updateVisible(value) {
      this.$emit('update:visible', value)
    },
    resetForm() {
      this.form = createEmptyBook()
      this.$refs.formRef?.clearValidate()
    },
    async submitForm() {
      try {
        await this.$refs.formRef.validate()
        this.$emit('submit', {
          ...this.form,
          stock: Number(this.form.stock),
          totalStock: Number(this.form.totalStock),
        })
      } catch {
        return
      }
    },
  },
}
</script>

<style scoped>
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 18px;
}

.form-grid :deep(.el-select),
.form-grid :deep(.el-input-number) {
  width: 100%;
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
