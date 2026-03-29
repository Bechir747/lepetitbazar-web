import { supabase } from '../lib/supabase'

/**
 * Get dashboard KPIs: today's sales count, revenue, low stock count, total products
 * @returns {Promise<{todaySalesCount: number, todayRevenue: number, lowStockCount: number, totalProducts: number}>}
 */
export async function getDashboardKPIs() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  // Get today's orders (excluding cancelled)
  const { data: todayOrders, error: ordersError } = await supabase
    .from('orders')
    .select('total_amount, status')
    .gte('created_at', today.toISOString())
    .lt('created_at', tomorrow.toISOString())
    .neq('status', 'cancelled')

  if (ordersError) throw ordersError

  // ✅ FIX: compare two columns using filter() instead of supabase.raw()
  const { data: lowStockProducts, error: lowStockError } = await supabase
    .from('products')
    .select('id, stock_quantity, low_stock_threshold')

  if (lowStockError) throw lowStockError

  // Filter in JS: products where stock_quantity < low_stock_threshold
  const lowStockFiltered = lowStockProducts?.filter(
    (p) => p.stock_quantity < p.low_stock_threshold
  ) ?? []

  // ✅ FIX: use count: 'exact' with head: true correctly
  const { count: totalProducts, error: totalError } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })

  if (totalError) throw totalError

  const todaySalesCount = todayOrders?.length ?? 0
  const todayRevenue = todayOrders?.reduce((sum, o) => sum + o.total_amount, 0) ?? 0
  const lowStockCount = lowStockFiltered.length

  return {
    todaySalesCount,
    todayRevenue,
    lowStockCount,
    totalProducts: totalProducts ?? 0,
  }
}

/**
 * Get sales trend data for the past N days
 * @param {number} days - Number of days (default: 7)
 * @returns {Promise<Array<{date: string, revenue: number, orderCount: number}>>}
 */
export async function getSalesTrend(days = 7) {
  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  const { data: orders, error } = await supabase
    .from('orders')
    .select('total_amount, created_at')
    .gte('created_at', startDate.toISOString())
    .lt('created_at', endDate.toISOString())
    .neq('status', 'cancelled')
    .order('created_at', { ascending: true })

  if (error) throw error

  const salesByDate = {}
  const dateLabels = []

  for (let i = 0; i < days; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    dateLabels.push(dateStr)
    salesByDate[dateStr] = { revenue: 0, orderCount: 0 }
  }

  orders?.forEach((order) => {
    const date = new Date(order.created_at)
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (salesByDate[dateStr]) {
      salesByDate[dateStr].revenue += order.total_amount
      salesByDate[dateStr].orderCount += 1
    }
  })

  return dateLabels.map((date) => ({
    date,
    revenue: salesByDate[date].revenue,
    orderCount: salesByDate[date].orderCount,
  }))
}

/**
 * Get category performance for current month
 * @returns {Promise<Array<{categoryId: string, categoryName: string, revenue: number, percentage: number}>>}
 */
export async function getCategoryPerformance() {
  const startDate = new Date()
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  // ✅ FIX: filter by order date by joining through orders table
  const { data: orderItems, error } = await supabase
    .from('order_items')
    .select(`
      line_total,
      orders!inner (
        created_at,
        status
      ),
      products!inner (
        categories!inner (
          id,
          name
        )
      )
    `)
    .gte('orders.created_at', startDate.toISOString())
    .neq('orders.status', 'cancelled')

  if (error) throw error

  const categorySales = {}
  let totalRevenue = 0

  orderItems?.forEach((item) => {
    const category = item.products?.categories
    if (category) {
      if (!categorySales[category.id]) {
        categorySales[category.id] = {
          categoryId: category.id,
          categoryName: category.name,
          revenue: 0,
        }
      }
      categorySales[category.id].revenue += item.line_total
      totalRevenue += item.line_total
    }
  })

  return Object.values(categorySales).map((cat) => ({
    ...cat,
    percentage: totalRevenue > 0 ? ((cat.revenue / totalRevenue) * 100).toFixed(1) : 0,
  }))
}

/**
 * Get top selling products
 * @param {number} limit - Number of products to return (default: 10)
 * @returns {Promise<Array<{productId: string, productName: string, unitsSold: number, revenue: number}>>}
 */
export async function getTopProducts(limit = 10) {
  const startDate = new Date()
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  // ✅ FIX: join through orders using !inner to filter by date and status
  const { data: orderItems, error } = await supabase
    .from('order_items')
    .select(`
      quantity,
      line_total,
      orders!inner (
        created_at,
        status
      ),
      products!inner (
        id,
        name
      )
    `)
    .gte('orders.created_at', startDate.toISOString())
    .neq('orders.status', 'cancelled')

  if (error) throw error

  const productSales = {}

  orderItems?.forEach((item) => {
    const product = item.products
    if (product) {
      if (!productSales[product.id]) {
        productSales[product.id] = {
          productId: product.id,
          productName: product.name,
          unitsSold: 0,
          revenue: 0,
        }
      }
      productSales[product.id].unitsSold += item.quantity
      productSales[product.id].revenue += item.line_total
    }
  })

  return Object.values(productSales)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, limit)
}

/**
 * Get products with low stock
 * @returns {Promise<Array<{productId: string, productName: string, stockQuantity: number, threshold: number, shortage: number}>>}
 */
export async function getLowStockProducts() {
  // ✅ FIX: fetch all and filter in JS — Supabase JS v2 cannot compare two columns directly
  const { data, error } = await supabase
    .from('products')
    .select('id, name, stock_quantity, low_stock_threshold')
    .order('stock_quantity', { ascending: true })

  if (error) throw error

  return data
    .filter((p) => p.stock_quantity < p.low_stock_threshold)
    .map((product) => ({
      productId: product.id,
      productName: product.name,
      stockQuantity: product.stock_quantity,
      threshold: product.low_stock_threshold,
      shortage: product.low_stock_threshold - product.stock_quantity,
    }))
}