import { Pool, PoolClient } from 'pg'

// 数据库连接池
let pool: Pool | null = null

// 获取数据库连接池
export function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.POSTGRES_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 10, // 最大连接数
      idleTimeoutMillis: 30000, // 空闲连接超时时间
      connectionTimeoutMillis: 2000, // 连接超时时间
    })

    // 连接池错误处理
    pool.on('error', (err) => {
      console.error('数据库连接池错误:', err)
    })
  }
  return pool
}

// 获取数据库客户端连接
export async function getDatabase(): Promise<PoolClient> {
  const pool = getPool()
  return await pool.connect()
}

// 执行查询
export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  const client = await getDatabase()
  try {
    const result = await client.query(text, params)
    return result.rows
  } finally {
    client.release()
  }
}

// 执行单条查询
export async function queryOne<T = any>(text: string, params?: any[]): Promise<T | null> {
  const results = await query<T>(text, params)
  return results.length > 0 ? results[0] : null
}

// 执行事务
export async function transaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getDatabase()
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// 分页查询助手函数
export interface PaginationResult<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export async function paginatedQuery<T = any>(
  baseQuery: string,
  countQuery: string,
  params: any[] = [],
  page: number = 1,
  limit: number = 10
): Promise<PaginationResult<T>> {
  const offset = (page - 1) * limit
  
  // 执行数据查询和总数查询
  const [data, countResult] = await Promise.all([
    query<T>(`${baseQuery} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, 
             [...params, limit, offset]),
    queryOne<{ count: string }>(countQuery, params)
  ])

  const total = parseInt(countResult?.count || '0', 10)
  const totalPages = Math.ceil(total / limit)

  return {
    data,
    total,
    page,
    limit,
    totalPages
  }
}

// 构建WHERE条件
export interface WhereCondition {
  field: string
  operator: string
  value: any
  type?: 'AND' | 'OR'
}

export function buildWhereClause(conditions: WhereCondition[]): { 
  whereClause: string, 
  params: any[] 
} {
  if (conditions.length === 0) {
    return { whereClause: '', params: [] }
  }

  const params: any[] = []
  const clauses: string[] = []

  conditions.forEach((condition, index) => {
    params.push(condition.value)
    const paramIndex = params.length
    const operator = condition.operator
    const field = condition.field
    
    let clause = `${field} ${operator} $${paramIndex}`
    
    if (index > 0) {
      const type = condition.type || 'AND'
      clause = ` ${type} ${clause}`
    }
    
    clauses.push(clause)
  })

  return {
    whereClause: `WHERE ${clauses.join('')}`,
    params
  }
}

// 数据库初始化函数
export async function initializeDatabase(): Promise<void> {
  try {
    const client = await getDatabase()
    
    // 检查表是否存在
    const tableExists = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'projects'
    `)
    
    if (tableExists.rows.length === 0) {
      console.log('数据库表不存在，需要运行数据库迁移脚本')
      // 这里可以添加自动运行迁移脚本的逻辑
    }
    
    client.release()
    console.log('数据库连接成功')
  } catch (error) {
    console.error('数据库初始化失败:', error)
    throw error
  }
}

// 清理资源
export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end()
    pool = null
  }
}