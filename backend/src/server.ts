import { createClient } from '@supabase/supabase-js'
import { supabase } from './supabase'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { authenticateUser } from './authMiddleware'
dotenv.config()

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())

app.get('/', (_req, res) => {
  res.send('Bimirekrishi Backend is running!')
})

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Bimirekrishi API is working!',
  })
})
app.get('/api/test-supabase', async (_req, res) => {
  const { data, error } = await supabase.auth.getSession()

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }

  res.json({
    success: true,
    message: 'Supabase connection successful!',
  })
})
app.get('/api/orders', authenticateUser, async (req, res) => {
  const authHeader = req.headers.authorization!
  const token = authHeader.substring(7)

  const userSupabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    }
  )

  const { data, error } = await userSupabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    })
  }

  res.json({
    success: true,
    orders: data,
  })
})
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Bimirekrishi backend running on port ${PORT}`)
})
