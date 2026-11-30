# 图书馆系统模拟接口

该目录用于把项目根目录的 `db.json` 作为 json-server 接口部署到 Render。

## Render 配置

在 Render 新建 Web Service，连接项目仓库后填写：

| 配置 | 值 |
|---|---|
| Root Directory | `deploy/mock-api` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| NODE_VERSION | `22` |
| Plan | Free |

部署成功后访问：

```text
https://你的服务名.onrender.com/books
https://你的服务名.onrender.com/users
https://你的服务名.onrender.com/borrowRecords
```

接口服务必须使用 HTTPS，前端才能通过 HTTPS 页面访问。

免费实例长时间无请求会休眠，首次打开可能需要等待冷启动。实例重启或重新部署后，写入的数据可能恢复到仓库中的 `db.json` 初始状态，因此该服务适合课程演示，不适合保存真实数据。

`db.json` 中只能放入虚构演示账号，不能放入真实用户密码。
