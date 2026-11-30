# 图书借阅管理系统

图书借阅管理系统是 WEB 前端框架技术课程的综合项目，题目编号 G1。项目使用 Vue 3 选项式 API、Vite、Vue Router、Element Plus、Vant、Axios、Pinia 和 json-server，实现读者借阅与管理员藏书维护两条完整业务动线。

## 功能概览

- 读者与管理员双角色登录，刷新后保持登录状态。
- 全局路由守卫拦截未登录访问和角色越权访问。
- 图书搜索、分类筛选、客户端分页和动态详情页。
- 读者在线借阅、归还，库存与借阅记录同步更新。
- 我的借阅页面嵌套在个人中心路由下。
- 逾期记录根据应还日期计算并标红。
- 管理员使用 Dialog 表单新增、编辑和删除图书。
- 管理员借阅台账可代读者办理归还。
- 管理端统计馆藏总量、可借库存、在借数量和分类占比。
- Vant 移动端支持图书检索、详情查看和在线借阅。
- Axios 统一封装覆盖 GET、POST、PUT、DELETE，request 操作包含 loading、catch 和提示。

## 演示账号

| 角色 | 用户名 | 密码 | 登录后首页 |
|---|---|---|---|
| 读者 | `reader` | `123456` | 图书检索 |
| 读者 | `lihua` | `123456` | 图书检索 |
| 管理员 | `admin` | `admin123` | 统计面板 |

## 启动项目

环境要求：Node.js 22.x、npm 10.x。项目使用 CMD 命令。

先在项目目录安装依赖：

```cmd
npm install
```

打开第一个 CMD 窗口，启动 json-server：

```cmd
npm run server
```

接口地址为 `http://localhost:3001`，数据文件为根目录下的 `db.json`。

打开第二个 CMD 窗口，启动 Vite：

```cmd
npm run dev
```

浏览器访问 `http://localhost:5173`。未登录时访问受保护页面会自动跳转到登录页。

## 构建与预览

```cmd
npm run build
npm run preview
```

构建产物位于 `dist`。项目使用 hash 路由，静态平台刷新页面时由前端处理路由，不依赖服务器 history fallback。

## 目录结构

```text
library-borrowing-system/
├── db.json
├── docs/
│   └── 模块说明与答辩问答.md
├── public/
├── screenshots/
├── src/
│   ├── api/
│   │   ├── books.js
│   │   ├── http.js
│   │   ├── records.js
│   │   └── users.js
│   ├── components/
│   │   ├── AppPagination.vue
│   │   ├── BookFormDialog.vue
│   │   ├── BookTable.vue
│   │   ├── BorrowStatusTag.vue
│   │   ├── PagePanel.vue
│   │   └── SearchToolbar.vue
│   ├── layouts/
│   │   ├── AppLayout.vue
│   │   └── MobileLayout.vue
│   ├── router/
│   │   └── index.js
│   ├── stores/
│   │   ├── books.js
│   │   ├── records.js
│   │   └── user.js
│   ├── styles/
│   ├── views/
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
└── vite.config.js
```

## 页面路由

| 路由 | 页面 | 权限 |
|---|---|---|
| `/login` | 登录 | 游客 |
| `/books` | 图书列表 | 登录用户 |
| `/book/:id` | 图书详情 | 登录用户 |
| `/center/profile` | 个人资料 | 读者 |
| `/center/borrowed` | 我的借阅 | 读者 |
| `/admin/dashboard` | 统计面板 | 管理员 |
| `/admin/books` | 藏书管理 | 管理员 |
| `/admin/records` | 借阅台账 | 管理员 |
| `/m/books` | 移动端检索 | 读者 |
| `/m/book/:id` | 移动端详情 | 读者 |

所有路由页面均通过 `() => import()` 懒加载。`/book/:id` 和 `/m/book/:id` 是动态路由；`/center` 是嵌套路由外壳，子页面渲染在 `CenterView.vue` 的 `<router-view>` 中。

## 接口

| 方法 | 接口 | 用途 |
|---|---|---|
| GET | `/users` | 登录时读取用户 |
| GET | `/books` | 图书列表 |
| GET | `/books/:id` | 图书详情 |
| POST | `/books` | 新增图书 |
| PUT | `/books/:id` | 编辑图书或更新库存 |
| DELETE | `/books/:id` | 删除图书 |
| GET | `/borrowRecords` | 借阅记录 |
| POST | `/borrowRecords` | 创建借阅记录 |
| PUT | `/borrowRecords/:id` | 更新借阅状态 |

Axios 实例位于 `src/api/http.js`。响应拦截器提取 `res.data`，页面的业务数据不再直接使用完整 Axios 响应对象。

## 状态管理

| 仓库 | 职责 | 持久化 |
|---|---|---|
| `user` | 登录态、角色和退出 | 开启，刷新恢复 |
| `books` | 图书查询、增删改和库存 | 否，以接口数据为准 |
| `records` | 借阅、归还和逾期记录 | 否，以接口数据为准 |

所有新增、修改、删除和借还操作均封装在 actions 中。

## 部署说明

本地答辩需要同时运行 json-server 与 Vite。静态平台只能托管前端 `dist`，无法运行本地 json-server，因此线上演示前需要满足以下任一条件：

1. 将同一个 `db.json` 部署到可公开访问的 Node 模拟接口服务，构建时设置 `VITE_API_BASE_URL`。
2. 教师仅验收本地数据流程时，线上静态站作为界面展示，完整数据动线在本地演示。

不要在不说明的情况下把线上页面写死为 `localhost:3001`，因为其他访问者的 `localhost` 指向他们自己的电脑。

项目已经包含两类部署配置：

- `netlify.toml`：Netlify 前端构建。
- `.github/workflows/deploy-pages.yml`：GitHub Pages 前端构建。
- `render.yaml` 和 `deploy/mock-api`：Render 上的 json-server 模拟接口。

完整操作步骤见 [`docs/线上部署说明.md`](docs/线上部署说明.md)。
