export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          description: string | null
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      customers: {
        Row: {
          id: string
          name: string
          email: string | null
          phone: string | null
          address: Json
          total_spent: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          email?: string | null
          phone?: string | null
          address?: Json
          total_spent?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string | null
          phone?: string | null
          address?: Json
          total_spent?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      dues: {
        Row: {
          id: string
          customer_id: string
          order_id: string
          amount: number
          due_date: string
          status: "pending" | "paid" | "overdue"
          description: string | null
          paid_amount: number
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          order_id: string
          amount: number
          due_date: string
          status?: "pending" | "paid" | "overdue"
          description?: string | null
          paid_amount?: number
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          order_id?: string
          amount?: number
          due_date?: string
          status?: "pending" | "paid" | "overdue"
          description?: string | null
          paid_amount?: number
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dues_customer_id_fkey"
            columns: ["customer_id"]
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dues_order_id_fkey"
            columns: ["order_id"]
            referencedRelation: "orders"
            referencedColumns: ["id"]
          }
        ]
      }
      invoices: {
        Row: {
          id: string
          invoice_number: string
          order_id: string
          customer_id: string | null
          issue_date: string
          due_date: string | null
          status: "draft" | "sent" | "paid" | "overdue" | "cancelled"
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          terms_and_conditions: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          invoice_number: string
          order_id: string
          customer_id?: string | null
          issue_date?: string
          due_date?: string | null
          status?: "draft" | "sent" | "paid" | "overdue" | "cancelled"
          subtotal: number
          tax_amount?: number
          discount_amount?: number
          total_amount: number
          terms_and_conditions?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          invoice_number?: string
          order_id?: string
          customer_id?: string | null
          issue_date?: string
          due_date?: string | null
          status?: "draft" | "sent" | "paid" | "overdue" | "cancelled"
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          terms_and_conditions?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            referencedRelation: "orders"
            referencedColumns: ["id"]
          }
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          product_name: string
          product_sku: string | null
          quantity: number
          unit_price: number
          total_price: number
          warranty_period: string | null
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          product_name: string
          product_sku?: string | null
          quantity: number
          unit_price: number
          total_price: number
          warranty_period?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          product_name?: string
          product_sku?: string | null
          quantity?: number
          unit_price?: number
          total_price?: number
          warranty_period?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }
      orders: {
        Row: {
          id: string
          order_number: string
          customer_id: string | null
          status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          payment_status: "pending" | "partial" | "paid" | "refunded"
          payment_method: string | null
          billing_address: Json
          shipping_address: Json
          notes: string | null
          created_at: string
          updated_at: string
          shipped_at: string | null
          delivered_at: string | null
        }
        Insert: {
          id?: string
          order_number: string
          customer_id?: string | null
          status?: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          payment_method?: string | null
          billing_address?: Json
          shipping_address?: Json
          notes?: string | null
          created_at?: string
          updated_at?: string
          shipped_at?: string | null
          delivered_at?: string | null
        }
        Update: {
          id?: string
          order_number?: string
          customer_id?: string | null
          status?: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          payment_method?: string | null
          billing_address?: Json
          shipping_address?: Json
          notes?: string | null
          created_at?: string
          updated_at?: string
          shipped_at?: string | null
          delivered_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            referencedRelation: "customers"
            referencedColumns: ["id"]
          }
        ]
      }
      payments: {
        Row: {
          id: string
          order_id: string
          customer_id: string | null
          amount: number
          payment_method: string
          payment_status: "pending" | "completed" | "failed" | "refunded"
          transaction_id: string | null
          reference_number: string | null
          notes: string | null
          created_at: string
          processed_at: string | null
        }
        Insert: {
          id?: string
          order_id: string
          customer_id?: string | null
          amount: number
          payment_method: string
          payment_status?: "pending" | "completed" | "failed" | "refunded"
          transaction_id?: string | null
          reference_number?: string | null
          notes?: string | null
          created_at?: string
          processed_at?: string | null
        }
        Update: {
          id?: string
          order_id?: string
          customer_id?: string | null
          amount?: number
          payment_method?: string
          payment_status?: "pending" | "completed" | "failed" | "refunded"
          transaction_id?: string | null
          reference_number?: string | null
          notes?: string | null
          created_at?: string
          processed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_order_id_fkey"
            columns: ["order_id"]
            referencedRelation: "orders"
            referencedColumns: ["id"]
          }
        ]
      }
      products: {
        Row: {
          id: string
          name: string
          description: string | null
          sku: string | null
          category_id: string | null
          price: number
          cost_price: number | null
          stock_quantity: number
          min_stock_level: number
          warranty_period: string | null
          warranty_terms: string | null
          image_urls: string[] | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          sku?: string | null
          category_id?: string | null
          price: number
          cost_price?: number | null
          stock_quantity?: number
          min_stock_level?: number
          warranty_period?: string | null
          warranty_terms?: string | null
          image_urls?: string[] | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          sku?: string | null
          category_id?: string | null
          price?: number
          cost_price?: number | null
          stock_quantity?: number
          min_stock_level?: number
          warranty_period?: string | null
          warranty_terms?: string | null
          image_urls?: string[] | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            referencedRelation: "categories"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: "owner" | "manager" | "employee"
          avatar_url: string | null
          phone: string | null
          address: Json | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role?: "owner" | "manager" | "employee"
          avatar_url?: string | null
          phone?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: "owner" | "manager" | "employee"
          avatar_url?: string | null
          phone?: string | null
          address?: Json | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      settings: {
        Row: {
          id: string
          key: string
          value: Json
          description: string | null
          category: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          key: string
          value: Json
          description?: string | null
          category?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          key?: string
          value?: Json
          description?: string | null
          category?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          id: string
          product_id: string
          movement_type: "in" | "out" | "adjustment"
          quantity: number
          reference_type: string | null
          reference_id: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          movement_type: "in" | "out" | "adjustment"
          quantity: number
          reference_type?: string | null
          reference_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          movement_type?: "in" | "out" | "adjustment"
          quantity?: number
          reference_type?: string | null
          reference_id?: string | null
          notes?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            referencedRelation: "products"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}