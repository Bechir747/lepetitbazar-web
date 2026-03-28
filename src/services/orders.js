import { supabase } from '../lib/supabase'

export async function confirmOrder(items) {
  const payload = items.map((item) => ({
    product_id: item.product_id,
    product_name: item.product_name,
    unit_price: item.unit_price,
    cost_price: item.cost_price,
    quantity: item.quantity,
    line_total: item.line_total,
  }))

  const { data, error } = await supabase.rpc('confirm_order', { items: payload })
  if (error) throw error
  return { orderId: data }
}

export async function cancelOrder(orderId) {
  const { data, error } = await supabase.rpc('cancel_order', { order_id: orderId })
  if (error) throw error
  return data
}

export async function getOrders(filters = {}) {
  let query = supabase
    .from('orders')
    .select('*, order_items(count)')
    .order('created_at', { ascending: false })

  if (filters.status) query = query.eq('status', filters.status)
  if (filters.sellerId) query = query.eq('seller_id', filters.sellerId)
  if (filters.dateFrom) query = query.gte('created_at', filters.dateFrom)
  if (filters.dateTo) query = query.lte('created_at', filters.dateTo)

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function getOrderDetail(orderId) {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single()
  if (orderError) throw orderError

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId)
  if (itemsError) throw itemsError

  return { ...order, items }
}

export async function getDashboardData() {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const [
    { data: todayOrders, error: e1 },
    { data: monthOrders, error: e2 },
    { data: allProducts, error: e3 },
    { data: sellerStats, error: e4 },
  ] = await Promise.all([
    supabase
      .from('orders')
      .select('total_amount')
      .eq('status', 'confirmed')
      .gte('created_at', todayStart),

    supabase
      .from('orders')
      .select('total_amount')
      .eq('status', 'confirmed')
      .gte('created_at', monthStart),

    supabase
      .from('products')
      .select('id, name, stock_quantity, low_stock_threshold, suppliers(name)')
      .order('stock_quantity'),

    supabase
      .from('orders')
      .select('seller_id, seller_name, total_amount, created_at')
      .eq('status', 'confirmed')
      .gte('created_at', monthStart),
  ])

  if (e1 || e2 || e3 || e4) throw e1 || e2 || e3 || e4

  const filteredLowStock = (allProducts ?? [])
    .filter((p) => p.stock_quantity <= p.low_stock_threshold)
    .map((p) => ({
      id: p.id,
      name: p.name,
      stock_quantity: p.stock_quantity,
      low_stock_threshold: p.low_stock_threshold,
      supplier_name: p.suppliers?.name ?? null,
    }))

  // Supplier spend = sum of all cost_price * quantity across all order_items for confirmed orders
  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('cost_price, quantity, orders!inner(status)')
    .eq('orders.status', 'confirmed')

  if (itemsError) throw itemsError

  const supplierSpendTotal = (items ?? []).reduce(
    (sum, i) => sum + i.cost_price * i.quantity,
    0
  )

  // Aggregate seller performance
  const sellerMap = {}
  for (const order of sellerStats ?? []) {
    if (!sellerMap[order.seller_id]) {
      sellerMap[order.seller_id] = {
        seller_id: order.seller_id,
        seller_name: order.seller_name,
        orders_today: 0,
        revenue_today: 0,
        orders_this_month: 0,
        revenue_this_month: 0,
      }
    }
    const entry = sellerMap[order.seller_id]
    entry.orders_this_month++
    entry.revenue_this_month += Number(order.total_amount)

    if (order.created_at >= todayStart) {
      entry.orders_today++
      entry.revenue_today += Number(order.total_amount)
    }
  }

  const sellerPerformance = Object.values(sellerMap).sort(
    (a, b) => b.revenue_today - a.revenue_today
  )

  const revenueToday = (todayOrders ?? []).reduce(
    (s, o) => s + Number(o.total_amount),
    0
  )
  const revenueThisMonth = (monthOrders ?? []).reduce(
    (s, o) => s + Number(o.total_amount),
    0
  )

  return {
    revenueToday,
    revenueThisMonth,
    ordersToday: (todayOrders ?? []).length,
    supplierSpendTotal,
    lowStockProducts: filteredLowStock,
    sellerPerformance,
  }
}

export async function getDailyIncome() {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('status', 'confirmed')
    .gte('created_at', todayStart)
    .order('created_at', { ascending: false })

  if (error) throw error

  const totalRevenue = (data ?? []).reduce((s, o) => s + Number(o.total_amount), 0)

  return {
    totalRevenue,
    orderCount: (data ?? []).length,
    orders: data ?? [],
  }
}

export async function getDailyJournal() {
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()

  const { data: orders, error: ordersError } = await supabase
    .from('orders')
    .select('*')
    .eq('status', 'confirmed')
    .gte('created_at', todayStart)
    .order('created_at', { ascending: true })

  if (ordersError) throw ordersError

  const ordersWithItems = await Promise.all(
    (orders ?? []).map(async (order) => {
      const { data: items, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id)
      if (error) throw error
      return { ...order, items }
    })
  )

  const totalRevenue = ordersWithItems.reduce((s, o) => s + Number(o.total_amount), 0)

  return {
    orders: ordersWithItems,
    totalRevenue,
    orderCount: ordersWithItems.length,
  }
}
