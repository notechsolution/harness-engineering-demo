import express, { type Request, type Response, type NextFunction } from 'express'
import { config } from './config.js'
import recipeRoutes from './routes/recipes.js'

const app = express()

// JSON body 解析
app.use(express.json({ limit: '1mb' }))

// 开发态 CORS（允许 Vite dev server）
app.use((req, res, next) => {
  const allowedOrigin = 'http://localhost:5173'
  const origin = req.headers.origin
  if (origin === allowedOrigin) {
    res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
  }
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type'
  )
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, OPTIONS'
  )
  // 处理 OPTIONS 预检请求
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }
  next()
})

// 健康检查
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

// 菜谱路由
app.use('/api/recipes', recipeRoutes)

// 404 处理：仅针对 /api/* 路径
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: '资源不存在' })
})

// 全局错误处理中间件
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[server] 未捕获错误：', err)
  res.status(500).json({ error: 'INTERNAL', message: '服务器内部错误' })
})

const { port } = config
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
