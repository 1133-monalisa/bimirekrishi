import { Request, Response, NextFunction } from 'express'
import { supabase } from './supabase'


export async function authenticateUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
    })
  }

  const token = authHeader.substring(7)

  const { data, error } = await supabase.auth.getUser(token)

  if (error || !data.user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session',
    })
  }

  res.locals.user = data.user
  next()
}