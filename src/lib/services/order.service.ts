import { supabase } from '../supabase/client'
import type { Database } from '../supabase/database.types'

type Tables = Database['public']['Tables']
type Order = Tables['orders']['Row']
type OrderInsert = Tables['orders']['Insert']
type OrderUpdate = Tables['orders']['Update']
type OrderItem = Tables['order_items']['Row']
type OrderItemInsert = Tables['order_items']['Insert']

interface OrderWithItems extends Order {
  order_items: OrderItem[]
  customers?: {
    id: string
    name: string
    email: string | null
  } | null
}

export class OrderService {
  static async getAll(): Promise<OrderWithItems[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        customers (
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching orders:', error)
      throw new Error('Failed to fetch orders')
    }

    return data || []
  }

  static async getById(id: string): Promise<OrderWithItems | null> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        customers (
          id,
          name,
          email
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching order:', error)
      throw new Error('Failed to fetch order')
    }

    return data
  }

  static async create(order: OrderInsert, items: OrderItemInsert[]): Promise<OrderWithItems> {
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert(order)
      .select()
      .single()

    if (orderError) {
      console.error('Error creating order:', orderError)
      throw new Error('Failed to create order')
    }

    // Add order_id to all items
    const itemsWithOrderId = items.map(item => ({
      ...item,
      order_id: orderData.id
    }))

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(itemsWithOrderId)

    if (itemsError) {
      console.error('Error creating order items:', itemsError)
      throw new Error('Failed to create order items')
    }

    // Return the complete order with items
    return this.getById(orderData.id) as Promise<OrderWithItems>
  }

  static async updateStatus(id: string, status: Order['status']): Promise<Order> {
    const updates: OrderUpdate = { status }

    if (status === 'shipped') {
      updates.shipped_at = new Date().toISOString()
    } else if (status === 'delivered') {
      updates.delivered_at = new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating order status:', error)
      throw new Error('Failed to update order status')
    }

    return data
  }

  static async updatePaymentStatus(id: string, paymentStatus: Order['payment_status']): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: paymentStatus })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating payment status:', error)
      throw new Error('Failed to update payment status')
    }

    return data
  }

  static async getByCustomer(customerId: string): Promise<OrderWithItems[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        customers (
          id,
          name,
          email
        )
      `)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching customer orders:', error)
      throw new Error('Failed to fetch customer orders')
    }

    return data || []
  }

  static async getRecentOrders(limit: number = 5): Promise<OrderWithItems[]> {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (*),
        customers (
          id,
          name,
          email
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) {
      console.error('Error fetching recent orders:', error)
      throw new Error('Failed to fetch recent orders')
    }

    return data || []
  }

  static async getOrderStats(): Promise<{
    total: number
    pending: number
    processing: number
    shipped: number
    delivered: number
    cancelled: number
  }> {
    const { data, error } = await supabase
      .from('orders')
      .select('status')

    if (error) {
      console.error('Error fetching order stats:', error)
      throw new Error('Failed to fetch order stats')
    }

    const stats = {
      total: data.length,
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0
    }

    data.forEach(order => {
      stats[order.status as keyof typeof stats]++
    })

    return stats
  }

  static async generateOrderNumber(): Promise<string> {
    const { data, error } = await supabase
      .from('orders')
      .select('order_number')
      .order('created_at', { ascending: false })
      .limit(1)

    if (error) {
      console.error('Error generating order number:', error)
      throw new Error('Failed to generate order number')
    }

    const lastOrder = data[0]
    if (!lastOrder) {
      return 'ORD-0001'
    }

    const lastNumber = parseInt(lastOrder.order_number.split('-')[1] || '0')
    const newNumber = (lastNumber + 1).toString().padStart(4, '0')
    return `ORD-${newNumber}`
  }
}