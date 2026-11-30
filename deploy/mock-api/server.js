const path = require('node:path')
const jsonServer = require('json-server')

const server = jsonServer.create()
const databasePath = path.resolve(__dirname, '..', '..', 'db.json')
const router = jsonServer.router(databasePath)
const port = Number(process.env.PORT) || 3001

server.use(jsonServer.defaults())
server.use(jsonServer.bodyParser)
server.use(router)

server.listen(port, '0.0.0.0', () => {
  console.log(`Library mock API is running on port ${port}`)
  console.log(`Database: ${databasePath}`)
})
