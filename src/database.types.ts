export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      agent_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          answered_by: string | null
          contact_id: string | null
          context: string
          conversation_id: string
          created_at: string
          id: string
          question: string
          save_to_kb: boolean
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          contact_id?: string | null
          context?: string
          conversation_id: string
          created_at?: string
          id?: string
          question: string
          save_to_kb?: boolean
          status?: string
          workspace_id: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          answered_by?: string | null
          contact_id?: string | null
          context?: string
          conversation_id?: string
          created_at?: string
          id?: string
          question?: string
          save_to_kb?: boolean
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_questions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_questions_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_questions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      agents: {
        Row: {
          business_hours: string
          created_at: string
          handoff_rules: string
          id: string
          instructions: string
          is_active: boolean
          name: string
          never_say: string
          objective: string
          outbound_instructions: string
          role_description: string
          tone: string
          updated_at: string
          voice_enabled: boolean
          voice_name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          business_hours?: string
          created_at?: string
          handoff_rules?: string
          id?: string
          instructions?: string
          is_active?: boolean
          name?: string
          never_say?: string
          objective?: string
          outbound_instructions?: string
          role_description?: string
          tone?: string
          updated_at?: string
          voice_enabled?: boolean
          voice_name?: string
          workspace_id: string
        }
        Update: {
          business_hours?: string
          created_at?: string
          handoff_rules?: string
          id?: string
          instructions?: string
          is_active?: boolean
          name?: string
          never_say?: string
          objective?: string
          outbound_instructions?: string
          role_description?: string
          tone?: string
          updated_at?: string
          voice_enabled?: boolean
          voice_name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      app_user_connections: {
        Row: {
          connection_key_ciphertext: string
          connector_id: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connection_key_ciphertext: string
          connector_id: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          connection_key_ciphertext?: string
          connector_id?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          contact_id: string | null
          created_at: string
          created_by: string
          deal_id: string | null
          duration_minutes: number
          id: string
          notes: string
          reminder_sent: boolean
          starts_at: string
          status: string
          title: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          duration_minutes?: number
          id?: string
          notes?: string
          reminder_sent?: boolean
          starts_at: string
          status?: string
          title: string
          workspace_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          duration_minutes?: number
          id?: string
          notes?: string
          reminder_sent?: boolean
          starts_at?: string
          status?: string
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_role: string | null
          id: number
          new_data: Json | null
          occurred_at: string
          old_data: Json | null
          record_id: string | null
          table_name: string
          user_email: string | null
          user_id: string | null
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_role?: string | null
          id?: number
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          record_id?: string | null
          table_name: string
          user_email?: string | null
          user_id?: string | null
          workspace_id?: string | null
        }
        Update: {
          action?: string
          actor_role?: string | null
          id?: number
          new_data?: Json | null
          occurred_at?: string
          old_data?: Json | null
          record_id?: string | null
          table_name?: string
          user_email?: string | null
          user_id?: string | null
          workspace_id?: string | null
        }
        Relationships: []
      }
      booking_pages: {
        Row: {
          created_at: string
          days_ahead: number
          description: string
          duration_minutes: number
          end_hour: number
          id: string
          is_active: boolean
          min_notice_hours: number
          slug: string
          start_hour: number
          title: string
          weekdays: number[]
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_ahead?: number
          description?: string
          duration_minutes?: number
          end_hour?: number
          id?: string
          is_active?: boolean
          min_notice_hours?: number
          slug: string
          start_hour?: number
          title?: string
          weekdays?: number[]
          workspace_id: string
        }
        Update: {
          created_at?: string
          days_ahead?: number
          description?: string
          duration_minutes?: number
          end_hour?: number
          id?: string
          is_active?: boolean
          min_notice_hours?: number
          slug?: string
          start_hour?: number
          title?: string
          weekdays?: number[]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_pages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_targets: {
        Row: {
          campaign_id: string
          contact_id: string
          created_at: string
          error: string | null
          fixed_message: string | null
          id: string
          message: string | null
          scheduled_at: string
          sent_at: string | null
          status: string
          step_index: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          contact_id: string
          created_at?: string
          error?: string | null
          fixed_message?: string | null
          id?: string
          message?: string | null
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          step_index?: number
          workspace_id: string
        }
        Update: {
          campaign_id?: string
          contact_id?: string
          created_at?: string
          error?: string | null
          fixed_message?: string | null
          id?: string
          message?: string | null
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          step_index?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_targets_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_targets_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_targets_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          agent_id: string | null
          audience: NonNullable<Json>
          connection_id: string | null
          created_at: string
          id: string
          interval_seconds: number
          mode: string
          name: string
          objective: string
          reply_window_days: number
          rule_tags: string[]
          starts_at: string | null
          status: string
          steps: NonNullable<Json>
          stop_on_reply: boolean
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          audience?: NonNullable<Json>
          connection_id?: string | null
          created_at?: string
          id?: string
          interval_seconds?: number
          mode?: string
          name: string
          objective?: string
          reply_window_days?: number
          rule_tags?: string[]
          starts_at?: string | null
          status?: string
          steps?: NonNullable<Json>
          stop_on_reply?: boolean
          workspace_id: string
        }
        Update: {
          agent_id?: string | null
          audience?: NonNullable<Json>
          connection_id?: string | null
          created_at?: string
          id?: string
          interval_seconds?: number
          mode?: string
          name?: string
          objective?: string
          reply_window_days?: number
          rule_tags?: string[]
          starts_at?: string | null
          status?: string
          steps?: NonNullable<Json>
          stop_on_reply?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "evolution_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          avatar_updated_at: string | null
          avatar_url: string | null
          company: string | null
          created_at: string
          custom_fields: NonNullable<Json>
          email: string | null
          id: string
          name: string | null
          notes: string | null
          phone: string
          segment: string | null
          source: string
          source_detail: string | null
          tracking_link_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_updated_at?: string | null
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          email?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          phone: string
          segment?: string | null
          source?: string
          source_detail?: string | null
          tracking_link_id?: string | null
          workspace_id: string
        }
        Update: {
          avatar_updated_at?: string | null
          avatar_url?: string | null
          company?: string | null
          created_at?: string
          custom_fields?: NonNullable<Json>
          email?: string | null
          id?: string
          name?: string | null
          notes?: string | null
          phone?: string
          segment?: string | null
          source?: string
          source_detail?: string | null
          tracking_link_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contacts_tracking_link_id_fkey"
            columns: ["tracking_link_id"]
            isOneToOne: false
            referencedRelation: "tracking_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contacts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          agent_id: string | null
          ai_brief: string | null
          ai_brief_at: string | null
          assigned_at: string | null
          assigned_to: string | null
          campaign_id: string | null
          channel: string
          connection_id: string | null
          contact_id: string
          created_at: string
          direction: string
          followup_attempts: number
          followup_stopped: boolean
          handoff_alert_level: number
          handoff_at: string | null
          handoff_reason: string | null
          id: string
          last_followup_at: string | null
          last_message_at: string
          qualification: NonNullable<Json>
          reply_mode: string
          reset_at: string | null
          status: string
          summary: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          ai_brief?: string | null
          ai_brief_at?: string | null
          assigned_at?: string | null
          assigned_to?: string | null
          campaign_id?: string | null
          channel?: string
          connection_id?: string | null
          contact_id: string
          created_at?: string
          direction?: string
          followup_attempts?: number
          followup_stopped?: boolean
          handoff_alert_level?: number
          handoff_at?: string | null
          handoff_reason?: string | null
          id?: string
          last_followup_at?: string | null
          last_message_at?: string
          qualification?: NonNullable<Json>
          reply_mode?: string
          reset_at?: string | null
          status?: string
          summary?: string | null
          workspace_id: string
        }
        Update: {
          agent_id?: string | null
          ai_brief?: string | null
          ai_brief_at?: string | null
          assigned_at?: string | null
          assigned_to?: string | null
          campaign_id?: string | null
          channel?: string
          connection_id?: string | null
          contact_id?: string
          created_at?: string
          direction?: string
          followup_attempts?: number
          followup_stopped?: boolean
          handoff_alert_level?: number
          handoff_at?: string | null
          handoff_reason?: string | null
          id?: string
          last_followup_at?: string | null
          last_message_at?: string
          qualification?: NonNullable<Json>
          reply_mode?: string
          reset_at?: string | null
          status?: string
          summary?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "evolution_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_pending_actions: {
        Row: {
          created_at: string
          destructive: boolean
          id: string
          kind: string
          payload: NonNullable<Json>
          result: string | null
          status: string
          summary: string
          thread_id: string | null
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destructive?: boolean
          id?: string
          kind: string
          payload?: NonNullable<Json>
          result?: string | null
          status?: string
          summary: string
          thread_id?: string | null
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          destructive?: boolean
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          result?: string | null
          status?: string
          summary?: string
          thread_id?: string | null
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_pending_actions_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "copilot_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "copilot_pending_actions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_settings: {
        Row: {
          billed_months: string[]
          franchise_brl: number
          paused: boolean
          safety_cap_brl: number
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          billed_months?: string[]
          franchise_brl?: number
          paused?: boolean
          safety_cap_brl?: number
          updated_at?: string
          workspace_id: string
        }
        Update: {
          billed_months?: string[]
          franchise_brl?: number
          paused?: boolean
          safety_cap_brl?: number
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_threads: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_threads_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_usage: {
        Row: {
          cost_brl: number
          created_at: string
          id: string
          input_tokens: number
          month: string
          output_tokens: number
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          cost_brl?: number
          created_at?: string
          id?: string
          input_tokens?: number
          month: string
          output_tokens?: number
          user_id: string
          workspace_id: string
        }
        Update: {
          cost_brl?: number
          created_at?: string
          id?: string
          input_tokens?: number
          month?: string
          output_tokens?: number
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_usage_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_fields: {
        Row: {
          ai_fill: boolean
          created_at: string
          id: string
          key: string
          label: string
          options: NonNullable<Json>
          position: number
          type: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          ai_fill?: boolean
          created_at?: string
          id?: string
          key: string
          label: string
          options?: NonNullable<Json>
          position?: number
          type?: string
          workspace_id: string
        }
        Update: {
          ai_fill?: boolean
          created_at?: string
          id?: string
          key?: string
          label?: string
          options?: NonNullable<Json>
          position?: number
          type?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "custom_fields_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_comments: {
        Row: {
          author_email: string | null
          content: string
          created_at: string
          deal_id: string
          id: string
          user_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          author_email?: string | null
          content: string
          created_at?: string
          deal_id: string
          id?: string
          user_id?: string | null
          workspace_id: string
        }
        Update: {
          author_email?: string | null
          content?: string
          created_at?: string
          deal_id?: string
          id?: string
          user_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_comments_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_comments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_events: {
        Row: {
          actor: string
          created_at: string
          deal_id: string
          from_stage: string | null
          id: string
          reason: string
          to_stage: string | null
          user_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string
          created_at?: string
          deal_id: string
          from_stage?: string | null
          id?: string
          reason?: string
          to_stage?: string | null
          user_id?: string | null
          workspace_id: string
        }
        Update: {
          actor?: string
          created_at?: string
          deal_id?: string
          from_stage?: string | null
          id?: string
          reason?: string
          to_stage?: string | null
          user_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_events_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_items: {
        Row: {
          created_at: string
          deal_id: string
          id: string
          name: string
          product_id: string | null
          quantity: number
          unit_price: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deal_id: string
          id?: string
          name: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
          workspace_id: string
        }
        Update: {
          created_at?: string
          deal_id?: string
          id?: string
          name?: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_items_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deal_tasks: {
        Row: {
          area: string
          assignee_id: string | null
          column_id: string | null
          completed_at: string | null
          contact_id: string | null
          conversation_id: string | null
          created_at: string
          created_by: string
          deal_id: string | null
          description: string
          done: boolean
          due_at: string | null
          id: string
          position: number
          priority: string
          resolution: string
          status: string
          support_notified_at: string | null
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          assignee_id?: string | null
          column_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          description?: string
          done?: boolean
          due_at?: string | null
          id?: string
          position?: number
          priority?: string
          resolution?: string
          status?: string
          support_notified_at?: string | null
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          area?: string
          assignee_id?: string | null
          column_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          conversation_id?: string | null
          created_at?: string
          created_by?: string
          deal_id?: string | null
          description?: string
          done?: boolean
          due_at?: string | null
          id?: string
          position?: number
          priority?: string
          resolution?: string
          status?: string
          support_notified_at?: string | null
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deal_tasks_column_id_fkey"
            columns: ["column_id"]
            isOneToOne: false
            referencedRelation: "task_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tasks_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tasks_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deal_tasks_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      deals: {
        Row: {
          ai_summary: string | null
          contact_id: string
          conversation_id: string | null
          created_at: string
          id: string
          kind: string
          loss_reason_id: string | null
          next_action: string | null
          next_action_status: string
          owner_id: string | null
          position: number
          score: number | null
          score_at: string | null
          score_band: string | null
          score_prev_band: string | null
          score_reason: string | null
          source: string
          stage_entered_at: string | null
          stage_id: string | null
          tags: string[]
          updated_at: string
          value: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          ai_summary?: string | null
          contact_id: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          loss_reason_id?: string | null
          next_action?: string | null
          next_action_status?: string
          owner_id?: string | null
          position?: number
          score?: number | null
          score_at?: string | null
          score_band?: string | null
          score_prev_band?: string | null
          score_reason?: string | null
          source?: string
          stage_entered_at?: string | null
          stage_id?: string | null
          tags?: string[]
          updated_at?: string
          value?: number
          workspace_id: string
        }
        Update: {
          ai_summary?: string | null
          contact_id?: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          loss_reason_id?: string | null
          next_action?: string | null
          next_action_status?: string
          owner_id?: string | null
          position?: number
          score?: number | null
          score_at?: string | null
          score_band?: string | null
          score_prev_band?: string | null
          score_reason?: string | null
          source?: string
          stage_entered_at?: string | null
          stage_id?: string | null
          tags?: string[]
          updated_at?: string
          value?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_loss_reason_id_fkey"
            columns: ["loss_reason_id"]
            isOneToOne: false
            referencedRelation: "loss_reasons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      event_automation_queue: {
        Row: {
          automation_id: string
          created_at: string
          deal_id: string
          error: string | null
          id: string
          processed_at: string | null
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          automation_id: string
          created_at?: string
          deal_id: string
          error?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          workspace_id: string
        }
        Update: {
          automation_id?: string
          created_at?: string
          deal_id?: string
          error?: string | null
          id?: string
          processed_at?: string | null
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_automation_queue_automation_id_fkey"
            columns: ["automation_id"]
            isOneToOne: false
            referencedRelation: "event_automations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_automation_queue_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_automation_queue_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      event_automations: {
        Row: {
          action_tag: string | null
          action_type: string
          created_at: string
          id: string
          is_active: boolean
          message: string | null
          name: string
          runs_count: number
          task_due_hours: number
          task_title: string | null
          trigger_stage_id: string | null
          trigger_tag: string | null
          trigger_type: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action_tag?: string | null
          action_type: string
          created_at?: string
          id?: string
          is_active?: boolean
          message?: string | null
          name: string
          runs_count?: number
          task_due_hours?: number
          task_title?: string | null
          trigger_stage_id?: string | null
          trigger_tag?: string | null
          trigger_type: string
          workspace_id: string
        }
        Update: {
          action_tag?: string | null
          action_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          message?: string | null
          name?: string
          runs_count?: number
          task_due_hours?: number
          task_title?: string | null
          trigger_stage_id?: string | null
          trigger_tag?: string | null
          trigger_type?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_automations_trigger_stage_id_fkey"
            columns: ["trigger_stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_automations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      evolution_connections: {
        Row: {
          agent_id: string | null
          ai_paused: boolean
          api_key: string
          base_url: string
          connected_at: string | null
          created_at: string
          daily_limit: number
          id: string
          instance_name: string
          last_event_at: string | null
          name: string
          status: string
          webhook_token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          ai_paused?: boolean
          api_key: string
          base_url: string
          connected_at?: string | null
          created_at?: string
          daily_limit?: number
          id?: string
          instance_name: string
          last_event_at?: string | null
          name?: string
          status?: string
          webhook_token?: string
          workspace_id: string
        }
        Update: {
          agent_id?: string | null
          ai_paused?: boolean
          api_key?: string
          base_url?: string
          connected_at?: string | null
          created_at?: string
          daily_limit?: number
          id?: string
          instance_name?: string
          last_event_at?: string | null
          name?: string
          status?: string
          webhook_token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evolution_connections_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evolution_connections_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      followup_audios: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          mime: string
          step_index: number
          storage_path: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          mime?: string
          step_index: number
          storage_path: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          mime?: string
          step_index?: number
          storage_path?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "followup_audios_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_job_tokens: {
        Row: {
          created_at: string
          name: string
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          token?: string
        }
        Update: {
          created_at?: string
          name?: string
          token?: string
        }
        Relationships: []
      }
      knowledge_attachments: {
        Row: {
          caption: string
          created_at: string
          file_name: string
          id: string
          knowledge_item_id: string
          media_type: string
          mime: string
          sendable: boolean
          size: number
          storage_path: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          caption?: string
          created_at?: string
          file_name: string
          id?: string
          knowledge_item_id: string
          media_type: string
          mime?: string
          sendable?: boolean
          size?: number
          storage_path: string
          workspace_id: string
        }
        Update: {
          caption?: string
          created_at?: string
          file_name?: string
          id?: string
          knowledge_item_id?: string
          media_type?: string
          mime?: string
          sendable?: boolean
          size?: number
          storage_path?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_attachments_knowledge_item_id_fkey"
            columns: ["knowledge_item_id"]
            isOneToOne: false
            referencedRelation: "knowledge_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_attachments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_files: {
        Row: {
          created_at: string
          error: string | null
          file_name: string
          id: string
          status: string
          storage_path: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          file_name: string
          id?: string
          status?: string
          storage_path: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          file_name?: string
          id?: string
          status?: string
          storage_path?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_files_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_items: {
        Row: {
          content: string
          created_at: string
          embedding: string | null
          file_id: string | null
          id: string
          kind: string
          outcome: string | null
          segment: string | null
          tags: string[]
          title: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          embedding?: string | null
          file_id?: string | null
          id?: string
          kind?: string
          outcome?: string | null
          segment?: string | null
          tags?: string[]
          title: string
          workspace_id: string
        }
        Update: {
          content?: string
          created_at?: string
          embedding?: string | null
          file_id?: string | null
          id?: string
          kind?: string
          outcome?: string | null
          segment?: string | null
          tags?: string[]
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_items_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "knowledge_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_items_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_tags: {
        Row: {
          created_at: string
          id: string
          name: string
          position: number
          tag_group: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          position?: number
          tag_group: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          tag_group?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_tags_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_source_events: {
        Row: {
          contact_id: string | null
          created_at: string
          error: string | null
          id: string
          outreach_status: string
          payload: NonNullable<Json>
          source_id: string
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          outreach_status?: string
          payload?: NonNullable<Json>
          source_id: string
          status?: string
          workspace_id: string
        }
        Update: {
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          outreach_status?: string
          payload?: NonNullable<Json>
          source_id?: string
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_source_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_source_events_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "lead_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_source_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_sources: {
        Row: {
          auto_outreach: boolean
          created_at: string
          id: string
          is_active: boolean
          last_received_at: string | null
          leads_count: number
          name: string
          outreach_message: string
          secret: string | null
          stage_id: string | null
          template: string
          token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          auto_outreach?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_received_at?: string | null
          leads_count?: number
          name: string
          outreach_message?: string
          secret?: string | null
          stage_id?: string | null
          template?: string
          token: string
          workspace_id: string
        }
        Update: {
          auto_outreach?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_received_at?: string | null
          leads_count?: number
          name?: string
          outreach_message?: string
          secret?: string | null
          stage_id?: string | null
          template?: string
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_sources_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_sources_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      loss_reasons: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loss_reasons_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      message_templates: {
        Row: {
          body: string
          created_at: string
          id: string
          name: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          name: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_templates_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          external_id: string | null
          id: string
          imported: boolean
          media_mime: string | null
          media_name: string | null
          media_path: string | null
          media_type: string | null
          role: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          external_id?: string | null
          id?: string
          imported?: boolean
          media_mime?: string | null
          media_name?: string | null
          media_path?: string | null
          media_type?: string | null
          role: string
          workspace_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          external_id?: string | null
          id?: string
          imported?: boolean
          media_mime?: string | null
          media_name?: string | null
          media_path?: string | null
          media_type?: string | null
          role?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          color: string
          created_at: string
          description: string
          id: string
          kind: string
          name: string
          pipeline_id: string | null
          position: number
          stale_after_days: number | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name: string
          pipeline_id?: string | null
          position?: number
          stale_after_days?: number | null
          workspace_id: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string
          id?: string
          kind?: string
          name?: string
          pipeline_id?: string | null
          position?: number
          stale_after_days?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_stages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          name: string
          position: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          position?: number
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipelines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          billing: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          price: number
          url: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          billing?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          price?: number
          url?: string
          workspace_id: string
        }
        Update: {
          billing?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          url?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
        }
        Relationships: []
      }
      proposals: {
        Row: {
          accepted_at: string | null
          accepted_name: string | null
          created_at: string
          deal_id: string
          id: string
          intro: string
          items: NonNullable<Json>
          status: string
          title: string
          token: string
          total: number
          valid_until: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_name?: string | null
          created_at?: string
          deal_id: string
          id?: string
          intro?: string
          items?: NonNullable<Json>
          status?: string
          title: string
          token?: string
          total?: number
          valid_until?: string | null
          workspace_id: string
        }
        Update: {
          accepted_at?: string | null
          accepted_name?: string | null
          created_at?: string
          deal_id?: string
          id?: string
          intro?: string
          items?: NonNullable<Json>
          status?: string
          title?: string
          token?: string
          total?: number
          valid_until?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposals_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      quick_replies: {
        Row: {
          body: string
          created_at: string
          id: string
          owner_id: string | null
          shortcut: string
          title: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          owner_id?: string | null
          shortcut?: string
          title: string
          workspace_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          owner_id?: string | null
          shortcut?: string
          title?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quick_replies_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      reply_suggestions: {
        Row: {
          body: string
          created_at: string
          id: string
          is_active: boolean
          situation: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_active?: boolean
          situation: string
          workspace_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_active?: boolean
          situation?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reply_suggestions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      site_plans: {
        Row: {
          created_at: string
          cta_label: string
          cta_url: string
          description: string
          features: string[]
          highlighted: boolean
          id: string
          is_active: boolean
          name: string
          period: string
          position: number
          price: number | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cta_label?: string
          cta_url?: string
          description?: string
          features?: string[]
          highlighted?: boolean
          id?: string
          is_active?: boolean
          name: string
          period?: string
          position?: number
          price?: number | null
          workspace_id: string
        }
        Update: {
          created_at?: string
          cta_label?: string
          cta_url?: string
          description?: string
          features?: string[]
          highlighted?: boolean
          id?: string
          is_active?: boolean
          name?: string
          period?: string
          position?: number
          price?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_plans_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      site_testimonials: {
        Row: {
          created_at: string
          happened_at: string
          id: string
          is_active: boolean
          name: string
          position: number
          text: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          happened_at?: string
          id?: string
          is_active?: boolean
          name: string
          position?: number
          text: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          happened_at?: string
          id?: string
          is_active?: boolean
          name?: string
          position?: number
          text?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_testimonials_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      social_channel_tokens: {
        Row: {
          account_id: string
          channel: string
          connection_id: string
          page_id: string
          page_token: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          channel: string
          connection_id: string
          page_id: string
          page_token: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          account_id?: string
          channel?: string
          connection_id?: string
          page_id?: string
          page_token?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_channel_tokens_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: true
            referencedRelation: "evolution_connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_channel_tokens_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      social_webhook_events: {
        Row: {
          channel: string
          created_at: string
          error: string | null
          id: string
          message_id: string
          status: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          error?: string | null
          id?: string
          message_id: string
          status?: string
          workspace_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string
          error?: string | null
          id?: string
          message_id?: string
          status?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_webhook_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_requests: {
        Row: {
          access_until: string | null
          billing_cycle: string
          card_request_id: string | null
          city: string | null
          cnpj: string
          company_name: string
          contact_email: string
          contact_name: string
          contact_phone: string
          created_at: string
          id: string
          migrated_from_card: boolean
          notes: string | null
          payment_method: string
          pix_amount: number | null
          pix_deal_id: string | null
          pix_resolved_at: string | null
          pix_task_id: string | null
          plan_id: string
          processed_sessions: string[]
          segment: string | null
          state: string | null
          status: string
          stripe_cancel_error: string | null
          stripe_cancel_status: string
          stripe_customer_id: string | null
          stripe_period_end: string | null
          stripe_subscription_id: string | null
          trade_name: string | null
          user_id: string
          users_count: number | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          access_until?: string | null
          billing_cycle?: string
          card_request_id?: string | null
          city?: string | null
          cnpj: string
          company_name: string
          contact_email: string
          contact_name: string
          contact_phone: string
          created_at?: string
          id?: string
          migrated_from_card?: boolean
          notes?: string | null
          payment_method?: string
          pix_amount?: number | null
          pix_deal_id?: string | null
          pix_resolved_at?: string | null
          pix_task_id?: string | null
          plan_id: string
          processed_sessions?: string[]
          segment?: string | null
          state?: string | null
          status?: string
          stripe_cancel_error?: string | null
          stripe_cancel_status?: string
          stripe_customer_id?: string | null
          stripe_period_end?: string | null
          stripe_subscription_id?: string | null
          trade_name?: string | null
          user_id: string
          users_count?: number | null
          workspace_id: string
        }
        Update: {
          access_until?: string | null
          billing_cycle?: string
          card_request_id?: string | null
          city?: string | null
          cnpj?: string
          company_name?: string
          contact_email?: string
          contact_name?: string
          contact_phone?: string
          created_at?: string
          id?: string
          migrated_from_card?: boolean
          notes?: string | null
          payment_method?: string
          pix_amount?: number | null
          pix_deal_id?: string | null
          pix_resolved_at?: string | null
          pix_task_id?: string | null
          plan_id?: string
          processed_sessions?: string[]
          segment?: string | null
          state?: string | null
          status?: string
          stripe_cancel_error?: string | null
          stripe_cancel_status?: string
          stripe_customer_id?: string | null
          stripe_period_end?: string | null
          stripe_subscription_id?: string | null
          trade_name?: string | null
          user_id?: string
          users_count?: number | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_requests_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      task_columns: {
        Row: {
          created_at: string
          id: string
          name: string
          position: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          position?: number
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_columns_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      tracking_links: {
        Row: {
          clicks: number
          code: string
          created_at: string
          id: string
          leads: number
          message: string
          name: string
          phone: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          code: string
          created_at?: string
          id?: string
          leads?: number
          message?: string
          name: string
          phone: string
          workspace_id: string
        }
        Update: {
          clicks?: number
          code?: string
          created_at?: string
          id?: string
          leads?: number
          message?: string
          name?: string
          phone?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tracking_links_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      web_chat_pages: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          slug: string
          title: string
          updated_at: string
          welcome: string
          widget_color: string
          widget_greeting: string
          widget_position: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          slug: string
          title?: string
          updated_at?: string
          welcome?: string
          widget_color?: string
          widget_greeting?: string
          widget_position?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          slug?: string
          title?: string
          updated_at?: string
          welcome?: string
          widget_color?: string
          widget_greeting?: string
          widget_position?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "web_chat_pages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      web_chat_sessions: {
        Row: {
          contact_id: string
          created_at: string
          token: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          token: string
          workspace_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          token?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "web_chat_sessions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "web_chat_sessions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_invites: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          id: string
          invited_by: string
          revoked_at: string | null
          workspace_id: string
          workspace_name: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          id?: string
          invited_by: string
          revoked_at?: string | null
          workspace_id: string
          workspace_name: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          invited_by?: string
          revoked_at?: string | null
          workspace_id?: string
          workspace_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invites_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          commission_percent: number
          created_at: string
          email: string | null
          id: string
          is_online: boolean
          last_assigned_at: string | null
          notify_phone: string
          role: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          commission_percent?: number
          created_at?: string
          email?: string | null
          id?: string
          is_online?: boolean
          last_assigned_at?: string | null
          notify_phone?: string
          role?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          commission_percent?: number
          created_at?: string
          email?: string | null
          id?: string
          is_online?: boolean
          last_assigned_at?: string | null
          notify_phone?: string
          role?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_settings: {
        Row: {
          company_name: string
          followup_delays_days: number[]
          followup_delays_minutes: number[]
          followup_enabled: boolean
          notify_phone: string
          reminder_enabled: boolean
          reminder_hours_before: number
          reply_delay_seconds: number
          scoring_enabled: boolean
          signature_enabled: boolean
          sla_breach_minutes: number
          sla_warn_minutes: number
          support_desk_enabled: boolean
          timezone: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string
          followup_delays_days?: number[]
          followup_delays_minutes?: number[]
          followup_enabled?: boolean
          notify_phone?: string
          reminder_enabled?: boolean
          reminder_hours_before?: number
          reply_delay_seconds?: number
          scoring_enabled?: boolean
          signature_enabled?: boolean
          sla_breach_minutes?: number
          sla_warn_minutes?: number
          support_desk_enabled?: boolean
          timezone?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          company_name?: string
          followup_delays_days?: number[]
          followup_delays_minutes?: number[]
          followup_enabled?: boolean
          notify_phone?: string
          reminder_enabled?: boolean
          reminder_hours_before?: number
          reply_delay_seconds?: number
          scoring_enabled?: boolean
          signature_enabled?: boolean
          sla_breach_minutes?: number
          sla_warn_minutes?: number
          support_desk_enabled?: boolean
          timezone?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_settings_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          billing_exempt: boolean
          created_at: string
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          billing_exempt?: boolean
          created_at?: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          billing_exempt?: boolean
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      campaign_stats: {
        Args: { _workspace_id: string }
        Returns: {
          campaign_id: string
          failed: number
          pending: number
          replies: number
          sent: number
          skipped: number
          total: number
        }[]
      }
      create_default_stages: { Args: { _ws: string }; Returns: undefined }
      get_invite_preview: {
        Args: { _token: string }
        Returns: {
          email: string
          valid: boolean
          workspace_name: string
        }[]
      }
      is_workspace_admin: { Args: { _workspace_id: string }; Returns: boolean }
      is_workspace_member: { Args: { _workspace_id: string }; Returns: boolean }
      match_knowledge: {
        Args: { _embedding: string; _limit: number; _workspace_id: string }
        Returns: {
          content: string
          distance: number
          id: string
          kind: string
          outcome: string
          segment: string
          title: string
        }[]
      }
      match_knowledge_tagged: {
        Args: {
          _embedding: string
          _limit: number
          _tags: string[]
          _workspace_id: string
        }
        Returns: {
          content: string
          distance: number
          id: string
          kind: string
          outcome: string
          segment: string
          tags: string[]
          title: string
        }[]
      }
      team_report: {
        Args: { _since: string; _workspace_id: string }
        Returns: {
          avg_first_response_minutes: number
          commission_percent: number
          conversations: number
          email: string
          resolved: number
          user_id: string
          won: number
          won_value: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
