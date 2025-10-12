import { supabase } from '../supabase/client'
import type { Database } from '../supabase/database.types'

type Tables = Database['public']['Tables']
type Customer = Tables['customers']['Row']
type CustomerInsert = Tables['customers']['Insert']
type CustomerUpdate = Tables['customers']['Update']

export class CustomerService {
  static async getAll(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching customers:', error)
      throw new Error('Failed to fetch customers')
    }

    return data || []
  }

  static async getById(id: string): Promise<Customer | null> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching customer:', error)
      throw new Error('Failed to fetch customer')
    }

    return data
  }

  static async create(customer: CustomerInsert): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single()

    if (error) {
      console.error('Error creating customer:', error)
      throw new Error('Failed to create customer')
    }

    return data
  }

  static async update(id: string, updates: CustomerUpdate): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating customer:', error)
      throw new Error('Failed to update customer')
    }

    return data
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting customer:', error)
      throw new Error('Failed to delete customer')
    }
  }

  static async search(query: string): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .or(`name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error searching customers:', error)
      throw new Error('Failed to search customers')
    }

    return data || []
  }
}