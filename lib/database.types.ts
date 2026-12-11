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
    PostgrestVersion: "14.18"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          code: string
          created_at: string
          description: string
          id: string
          points_bonus: number
          threshold_type: string
          threshold_value: number
          title: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          description: string
          id?: string
          points_bonus?: number
          threshold_type: string
          threshold_value: number
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          id?: string
          points_bonus?: number
          threshold_type?: string
          threshold_value?: number
          title?: string
        }
        Relationships: []
      }
      ai_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          error: string | null
          id: string
          input_reference: NonNullable<Json>
          job_type: string
          result_reference: Json | null
          started_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          input_reference?: NonNullable<Json>
          job_type: string
          result_reference?: Json | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error?: string | null
          id?: string
          input_reference?: NonNullable<Json>
          job_type?: string
          result_reference?: Json | null
          started_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage: {
        Row: {
          cost_usd: number | null
          created_at: string
          id: string
          job_id: string | null
          model: string
          operation: string
          output_tokens: number | null
          prompt_tokens: number | null
          provider: string
          usage_metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cost_usd?: number | null
          created_at?: string
          id?: string
          job_id?: string | null
          model: string
          operation: string
          output_tokens?: number | null
          prompt_tokens?: number | null
          provider: string
          usage_metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          cost_usd?: number | null
          created_at?: string
          id?: string
          job_id?: string | null
          model?: string
          operation?: string
          output_tokens?: number | null
          prompt_tokens?: number | null
          provider?: string
          usage_metadata?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_usage_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      appearance_profiles: {
        Row: {
          age_range: string | null
          created_at: string
          gender_presentation: string | null
          grooming_preferences: string[]
          hair_type: string | null
          height_cm: number | null
          id: string
          preferred_hairstyles: string[]
          proportion_notes: string | null
          skin_undertone_preference: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          age_range?: string | null
          created_at?: string
          gender_presentation?: string | null
          grooming_preferences?: string[]
          hair_type?: string | null
          height_cm?: number | null
          id?: string
          preferred_hairstyles?: string[]
          proportion_notes?: string | null
          skin_undertone_preference?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age_range?: string | null
          created_at?: string
          gender_presentation?: string | null
          grooming_preferences?: string[]
          hair_type?: string | null
          height_cm?: number | null
          id?: string
          preferred_hairstyles?: string[]
          proportion_notes?: string | null
          skin_undertone_preference?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      challenges: {
        Row: {
          action_href: string | null
          action_label: string | null
          cadence: string
          category: string
          completion_mode: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          points_reward: number
          slug: string
          source: string
          title: string
          verification_event: string | null
        }
        ComputedFields: never
        Insert: {
          action_href?: string | null
          action_label?: string | null
          cadence: string
          category: string
          completion_mode?: string
          created_at?: string
          description: string
          id?: string
          is_active?: boolean
          points_reward?: number
          slug: string
          source?: string
          title: string
          verification_event?: string | null
        }
        Update: {
          action_href?: string | null
          action_label?: string | null
          cadence?: string
          category?: string
          completion_mode?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          points_reward?: number
          slug?: string
          source?: string
          title?: string
          verification_event?: string | null
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          pinned_at: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          pinned_at?: string | null
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          pinned_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          attachments: NonNullable<Json>
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          tool_calls: NonNullable<Json>
          tool_results: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          content?: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          tool_calls?: NonNullable<Json>
          tool_results?: NonNullable<Json>
          user_id: string
        }
        Update: {
          attachments?: NonNullable<Json>
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          tool_calls?: NonNullable<Json>
          tool_results?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      color_profiles: {
        Row: {
          confidence: string
          created_at: string
          id: string
          job_id: string | null
          palette: NonNullable<Json>
          palette_override: Json | null
          source_photo_id: string | null
          source_photo_path: string | null
          summary: string | null
          undertone_estimate: string
          undertone_override: string | null
          updated_at: string
          user_corrections: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string
          created_at?: string
          id?: string
          job_id?: string | null
          palette?: NonNullable<Json>
          palette_override?: Json | null
          source_photo_id?: string | null
          source_photo_path?: string | null
          summary?: string | null
          undertone_estimate: string
          undertone_override?: string | null
          updated_at?: string
          user_corrections?: NonNullable<Json>
          user_id: string
        }
        Update: {
          confidence?: string
          created_at?: string
          id?: string
          job_id?: string | null
          palette?: NonNullable<Json>
          palette_override?: Json | null
          source_photo_id?: string | null
          source_photo_path?: string | null
          summary?: string | null
          undertone_estimate?: string
          undertone_override?: string | null
          updated_at?: string
          user_corrections?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "color_profiles_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "color_profiles_source_photo_id_fkey"
            columns: ["source_photo_id"]
            isOneToOne: false
            referencedRelation: "user_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      grooming_previews: {
        Row: {
          created_at: string
          id: string
          is_hero: boolean
          job_id: string | null
          label: string
          storage_path: string
          suggestion_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_hero?: boolean
          job_id?: string | null
          label?: string
          storage_path: string
          suggestion_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_hero?: boolean
          job_id?: string | null
          label?: string
          storage_path?: string
          suggestion_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grooming_previews_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grooming_previews_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "grooming_suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      grooming_routine_items: {
        Row: {
          created_at: string
          frequency: string | null
          id: string
          instruction: string
          routine_id: string
          step_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          frequency?: string | null
          id?: string
          instruction: string
          routine_id: string
          step_order: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          frequency?: string | null
          id?: string
          instruction?: string
          routine_id?: string
          step_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grooming_routine_items_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "grooming_routines"
            referencedColumns: ["id"]
          },
        ]
      }
      grooming_routines: {
        Row: {
          category: string
          created_at: string
          disclaimer: string
          id: string
          session_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          disclaimer: string
          id?: string
          session_id: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          disclaimer?: string
          id?: string
          session_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grooming_routines_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "grooming_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      grooming_sessions: {
        Row: {
          barber_card: NonNullable<Json>
          confidence: string
          consent_ai_processing: string
          created_at: string
          id: string
          source_photo_id: string | null
          source_photo_path: string
          status: string
          suggest_job_id: string | null
          summary: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          barber_card?: NonNullable<Json>
          confidence?: string
          consent_ai_processing?: string
          created_at?: string
          id?: string
          source_photo_id?: string | null
          source_photo_path: string
          status?: string
          suggest_job_id?: string | null
          summary?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          barber_card?: NonNullable<Json>
          confidence?: string
          consent_ai_processing?: string
          created_at?: string
          id?: string
          source_photo_id?: string | null
          source_photo_path?: string
          status?: string
          suggest_job_id?: string | null
          summary?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grooming_sessions_source_photo_id_fkey"
            columns: ["source_photo_id"]
            isOneToOne: false
            referencedRelation: "user_photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "grooming_sessions_suggest_job_id_fkey"
            columns: ["suggest_job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      grooming_suggestions: {
        Row: {
          beard: Json | null
          created_at: string
          hair: Json | null
          id: string
          is_hero_candidate: boolean
          kind: string
          rank: number
          rationale: string
          session_id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          beard?: Json | null
          created_at?: string
          hair?: Json | null
          id?: string
          is_hero_candidate?: boolean
          kind: string
          rank: number
          rationale: string
          session_id: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          beard?: Json | null
          created_at?: string
          hair?: Json | null
          id?: string
          is_hero_candidate?: boolean
          kind?: string
          rank?: number
          rationale?: string
          session_id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grooming_suggestions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "grooming_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_profiles: {
        Row: {
          created_at: string
          current_streak: number
          growth_feature_opt_in: boolean
          last_activity_on: string | null
          leaderboard_opt_in: boolean
          level: number
          longest_streak: number
          points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_streak?: number
          growth_feature_opt_in?: boolean
          last_activity_on?: string | null
          leaderboard_opt_in?: boolean
          level?: number
          longest_streak?: number
          points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_streak?: number
          growth_feature_opt_in?: boolean
          last_activity_on?: string | null
          leaderboard_opt_in?: boolean
          level?: number
          longest_streak?: number
          points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      featured_growth_stories: {
        Row: {
          approved_at: string | null
          blurb: string
          created_at: string
          display_name: string
          id: string
          is_active: boolean
          share_card_id: string | null
          stats: Json
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          blurb: string
          created_at?: string
          display_name: string
          id?: string
          is_active?: boolean
          share_card_id?: string | null
          stats?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          blurb?: string
          created_at?: string
          display_name?: string
          id?: string
          is_active?: boolean
          share_card_id?: string | null
          stats?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_growth_stories_share_card_id_fkey"
            columns: ["share_card_id"]
            isOneToOne: false
            referencedRelation: "share_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_recaps: {
        Row: {
          created_at: string
          highlights: string[]
          id: string
          period_key: string
          stats: Json
          user_id: string
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          highlights?: string[]
          id?: string
          period_key: string
          stats?: Json
          user_id: string
          viewed_at?: string | null
        }
        Update: {
          created_at?: string
          highlights?: string[]
          id?: string
          period_key?: string
          stats?: Json
          user_id?: string
          viewed_at?: string | null
        }
        Relationships: []
      }
      share_cards: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          kind: string
          payload: Json
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          kind: string
          payload?: Json
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          kind?: string
          payload?: Json
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      outfit_analyses: {
        Row: {
          category_scores: NonNullable<Json>
          confidence: string
          created_at: string
          feedback_depth: string
          id: string
          improvements: string[]
          job_id: string | null
          model_name: string
          model_provider: string
          model_version: string | null
          outfit_id: string
          overall_score: number
          strengths: string[]
          summary: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category_scores: NonNullable<Json>
          confidence: string
          created_at?: string
          feedback_depth: string
          id?: string
          improvements?: string[]
          job_id?: string | null
          model_name: string
          model_provider: string
          model_version?: string | null
          outfit_id: string
          overall_score: number
          strengths?: string[]
          summary: string
          user_id: string
        }
        Update: {
          category_scores?: NonNullable<Json>
          confidence?: string
          created_at?: string
          feedback_depth?: string
          id?: string
          improvements?: string[]
          job_id?: string | null
          model_name?: string
          model_provider?: string
          model_version?: string | null
          outfit_id?: string
          overall_score?: number
          strengths?: string[]
          summary?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_analyses_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_analyses_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_calendar: {
        Row: {
          combination_id: string
          created_at: string
          id: string
          notes: string | null
          scheduled_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          combination_id: string
          created_at?: string
          id?: string
          notes?: string | null
          scheduled_date: string
          updated_at?: string
          user_id: string
        }
        Update: {
          combination_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          scheduled_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_calendar_combination_id_fkey"
            columns: ["combination_id"]
            isOneToOne: false
            referencedRelation: "outfit_combinations"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_combination_items: {
        Row: {
          combination_id: string
          created_at: string
          id: string
          sort_order: number
          user_id: string
          wardrobe_item_id: string
        }
        ComputedFields: never
        Insert: {
          combination_id: string
          created_at?: string
          id?: string
          sort_order?: number
          user_id: string
          wardrobe_item_id: string
        }
        Update: {
          combination_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          user_id?: string
          wardrobe_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_combination_items_combination_id_fkey"
            columns: ["combination_id"]
            isOneToOne: false
            referencedRelation: "outfit_combinations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_combination_items_wardrobe_item_id_fkey"
            columns: ["wardrobe_item_id"]
            isOneToOne: false
            referencedRelation: "wardrobe_items"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_combinations: {
        Row: {
          created_at: string
          id: string
          is_favorite: boolean
          job_id: string | null
          notes: string | null
          occasion: string | null
          source: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_favorite?: boolean
          job_id?: string | null
          notes?: string | null
          occasion?: string | null
          source?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_favorite?: boolean
          job_id?: string | null
          notes?: string | null
          occasion?: string | null
          source?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_combinations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_follow_ups: {
        Row: {
          analysis_id: string
          answer: string | null
          created_at: string
          id: string
          job_id: string | null
          question: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          answer?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          question: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          answer?: string | null
          created_at?: string
          id?: string
          job_id?: string | null
          question?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_follow_ups_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "outfit_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_follow_ups_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_recommendations: {
        Row: {
          analysis_id: string
          content: string
          created_at: string
          id: string
          rank: number
          recommendation_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_id: string
          content: string
          created_at?: string
          id?: string
          rank?: number
          recommendation_type: string
          user_id: string
        }
        Update: {
          analysis_id?: string
          content?: string
          created_at?: string
          id?: string
          rank?: number
          recommendation_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_recommendations_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "outfit_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      outfits: {
        Row: {
          bytes: number | null
          consent_ai_processing: string
          consent_storage: boolean
          created_at: string
          id: string
          image_path: string
          mime_type: string | null
          notes: string | null
          occasion: string | null
          source: string
          status: string
          title: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          consent_ai_processing?: string
          consent_storage?: boolean
          created_at?: string
          id?: string
          image_path: string
          mime_type?: string | null
          notes?: string | null
          occasion?: string | null
          source?: string
          status?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bytes?: number | null
          consent_ai_processing?: string
          consent_storage?: boolean
          created_at?: string
          id?: string
          image_path?: string
          mime_type?: string | null
          notes?: string | null
          occasion?: string | null
          source?: string
          status?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      point_events: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          ref_id: string | null
          ref_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          ref_id?: string | null
          ref_type?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          ref_id?: string | null
          ref_type?: string | null
          user_id?: string
        }
        Relationships: []
      }
      product_offers: {
        Row: {
          availability: string | null
          created_at: string
          currency: string
          fetched_at: string
          id: string
          is_affiliate: boolean
          price: number | null
          product_id: string
          product_url: string
          retailer: string
        }
        ComputedFields: never
        Insert: {
          availability?: string | null
          created_at?: string
          currency?: string
          fetched_at?: string
          id?: string
          is_affiliate?: boolean
          price?: number | null
          product_id: string
          product_url: string
          retailer: string
        }
        Update: {
          availability?: string | null
          created_at?: string
          currency?: string
          fetched_at?: string
          id?: string
          is_affiliate?: boolean
          price?: number | null
          product_id?: string
          product_url?: string
          retailer?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_offers_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_recommendations: {
        Row: {
          context_id: string | null
          context_type: string
          created_at: string
          id: string
          product_id: string
          reason: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          context_id?: string | null
          context_type?: string
          created_at?: string
          id?: string
          product_id: string
          reason?: string
          user_id: string
        }
        Update: {
          context_id?: string | null
          context_type?: string
          created_at?: string
          id?: string
          product_id?: string
          reason?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_recommendations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews_summary: {
        Row: {
          created_at: string
          id: string
          product_id: string
          rating: number | null
          review_count: number
          summary_text: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          rating?: number | null
          review_count?: number
          summary_text?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          rating?: number | null
          review_count?: number
          summary_text?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_summary_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category: string | null
          created_at: string
          description: string
          external_key: string
          id: string
          image_url: string | null
          is_active: boolean
          provider: string
          raw_metadata: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category?: string | null
          created_at?: string
          description?: string
          external_key: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          provider: string
          raw_metadata?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          brand?: string | null
          category?: string | null
          created_at?: string
          description?: string
          external_key?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          provider?: string
          raw_metadata?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          country: string | null
          created_at: string
          currency: string | null
          display_name: string | null
          id: string
          language: string | null
          shopping_recs_email_opt_in: boolean
          terms_accepted_at: string | null
          terms_version: string | null
          timezone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string
          currency?: string | null
          display_name?: string | null
          id: string
          language?: string | null
          shopping_recs_email_opt_in?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          country?: string | null
          created_at?: string
          currency?: string | null
          display_name?: string | null
          id?: string
          language?: string | null
          shopping_recs_email_opt_in?: boolean
          terms_accepted_at?: string | null
          terms_version?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reminders: {
        Row: {
          channel: string
          created_at: string
          id: string
          last_error: string | null
          recurrence: string
          related_goal_id: string | null
          related_routine_item_id: string | null
          reminder_type: string
          scheduled_at: string
          sent_at: string | null
          status: string
          timezone_at_schedule: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          id?: string
          last_error?: string | null
          recurrence?: string
          related_goal_id?: string | null
          related_routine_item_id?: string | null
          reminder_type?: string
          scheduled_at: string
          sent_at?: string | null
          status?: string
          timezone_at_schedule?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          created_at?: string
          id?: string
          last_error?: string | null
          recurrence?: string
          related_goal_id?: string | null
          related_routine_item_id?: string | null
          reminder_type?: string
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          timezone_at_schedule?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_related_goal_id_fkey"
            columns: ["related_goal_id"]
            isOneToOne: false
            referencedRelation: "wellness_goals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_related_routine_item_id_fkey"
            columns: ["related_routine_item_id"]
            isOneToOne: false
            referencedRelation: "grooming_routine_items"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_completions: {
        Row: {
          completed_at: string
          completed_on: string
          created_at: string
          id: string
          routine_item_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          completed_on: string
          created_at?: string
          id?: string
          routine_item_id: string
          user_id: string
        }
        Update: {
          completed_at?: string
          completed_on?: string
          created_at?: string
          id?: string
          routine_item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_completions_routine_item_id_fkey"
            columns: ["routine_item_id"]
            isOneToOne: false
            referencedRelation: "grooming_routine_items"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_inspirations: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          trend_id: string
          user_id: string
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          trend_id: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          trend_id?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_inspirations_trend_id_fkey"
            columns: ["trend_id"]
            isOneToOne: false
            referencedRelation: "trends"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_inspirations_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "trend_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_looks: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          outfit_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          outfit_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          outfit_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_looks_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "outfits"
            referencedColumns: ["id"]
          },
        ]
      }
      style_profiles: {
        Row: {
          budget_band: string | null
          climate: string | null
          created_at: string
          disliked_colors: string[]
          fashion_categories: string[]
          favorite_colors: string[]
          fit_notes: string | null
          fit_preferences: string[]
          goals: string | null
          grooming_notes: string | null
          id: string
          lifestyle: string | null
          onboarding_completed_at: string | null
          onboarding_skipped_at: string | null
          palette_notes: string | null
          preferred_styles: string[]
          shopping_notes: string | null
          summary: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          budget_band?: string | null
          climate?: string | null
          created_at?: string
          disliked_colors?: string[]
          fashion_categories?: string[]
          favorite_colors?: string[]
          fit_notes?: string | null
          fit_preferences?: string[]
          goals?: string | null
          grooming_notes?: string | null
          id?: string
          lifestyle?: string | null
          onboarding_completed_at?: string | null
          onboarding_skipped_at?: string | null
          palette_notes?: string | null
          preferred_styles?: string[]
          shopping_notes?: string | null
          summary?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          budget_band?: string | null
          climate?: string | null
          created_at?: string
          disliked_colors?: string[]
          fashion_categories?: string[]
          favorite_colors?: string[]
          fit_notes?: string | null
          fit_preferences?: string[]
          goals?: string | null
          grooming_notes?: string | null
          id?: string
          lifestyle?: string | null
          onboarding_completed_at?: string | null
          onboarding_skipped_at?: string | null
          palette_notes?: string | null
          preferred_styles?: string[]
          shopping_notes?: string | null
          summary?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trend_media: {
        Row: {
          created_at: string
          height: number | null
          id: string
          media_type: string
          media_url: string
          sort_order: number
          trend_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          height?: number | null
          id?: string
          media_type: string
          media_url: string
          sort_order?: number
          trend_id: string
          width?: number | null
        }
        Update: {
          created_at?: string
          height?: number | null
          id?: string
          media_type?: string
          media_url?: string
          sort_order?: number
          trend_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "trend_media_trend_id_fkey"
            columns: ["trend_id"]
            isOneToOne: false
            referencedRelation: "trends"
            referencedColumns: ["id"]
          },
        ]
      }
      trend_sources: {
        Row: {
          created_at: string
          external_id: string
          homepage_url: string | null
          id: string
          is_active: boolean
          name: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          external_id: string
          homepage_url?: string | null
          id?: string
          is_active?: boolean
          name: string
          provider: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          external_id?: string
          homepage_url?: string | null
          id?: string
          is_active?: boolean
          name?: string
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      trend_videos: {
        Row: {
          created_at: string
          embed_url: string | null
          id: string
          platform: string
          published_at: string | null
          thumbnail_url: string | null
          title: string
          trend_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          embed_url?: string | null
          id?: string
          platform: string
          published_at?: string | null
          thumbnail_url?: string | null
          title: string
          trend_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          embed_url?: string | null
          id?: string
          platform?: string
          published_at?: string | null
          thumbnail_url?: string | null
          title?: string
          trend_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trend_videos_trend_id_fkey"
            columns: ["trend_id"]
            isOneToOne: false
            referencedRelation: "trends"
            referencedColumns: ["id"]
          },
        ]
      }
      trends: {
        Row: {
          category: string
          created_at: string
          description: string
          external_key: string
          freshness_computed_at: string
          id: string
          is_active: boolean
          provider: string
          published_at: string
          raw_metadata: NonNullable<Json>
          region: string
          source_id: string | null
          source_url: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string
          external_key: string
          freshness_computed_at?: string
          id?: string
          is_active?: boolean
          provider: string
          published_at: string
          raw_metadata?: NonNullable<Json>
          region?: string
          source_id?: string | null
          source_url: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          external_key?: string
          freshness_computed_at?: string
          id?: string
          is_active?: boolean
          provider?: string
          published_at?: string
          raw_metadata?: NonNullable<Json>
          region?: string
          source_id?: string | null
          source_url?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trends_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "trend_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          earned_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
        ]
      }
      user_challenges: {
        Row: {
          challenge_id: string
          completed_at: string | null
          completion_source: string | null
          created_at: string
          enrolled_at: string
          id: string
          journal_note: string | null
          period_key: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          challenge_id: string
          completed_at?: string | null
          completion_source?: string | null
          created_at?: string
          enrolled_at?: string
          id?: string
          journal_note?: string | null
          period_key: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string | null
          completion_source?: string | null
          created_at?: string
          enrolled_at?: string
          id?: string
          journal_note?: string | null
          period_key?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_challenges_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_milestones: {
        Row: {
          code: string
          earned_at: string
          id: string
          meta: Json
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          earned_at?: string
          id?: string
          meta?: Json
          user_id: string
        }
        Update: {
          code?: string
          earned_at?: string
          id?: string
          meta?: Json
          user_id?: string
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          message_id: string
          rating: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          message_id: string
          rating: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          message_id?: string
          rating?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_feedback_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      user_photos: {
        Row: {
          bytes: number | null
          consent_ai_processing: string
          consent_recorded_at: string
          consent_storage: boolean
          created_at: string
          height: number | null
          id: string
          mime_type: string | null
          photo_type: string
          storage_path: string
          updated_at: string
          user_id: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          consent_ai_processing?: string
          consent_recorded_at?: string
          consent_storage: boolean
          created_at?: string
          height?: number | null
          id?: string
          mime_type?: string | null
          photo_type: string
          storage_path: string
          updated_at?: string
          user_id: string
          width?: number | null
        }
        Update: {
          bytes?: number | null
          consent_ai_processing?: string
          consent_recorded_at?: string
          consent_storage?: boolean
          created_at?: string
          height?: number | null
          id?: string
          mime_type?: string | null
          photo_type?: string
          storage_path?: string
          updated_at?: string
          user_id?: string
          width?: number | null
        }
        Relationships: []
      }
      user_preferences: {
        Row: {
          created_at: string
          id: string
          preference_key: string
          preference_value: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          preference_key: string
          preference_value?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          preference_key?: string
          preference_value?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wardrobe_item_attributes: {
        Row: {
          attribute_key: string
          attribute_value: string
          created_at: string
          id: string
          item_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attribute_key: string
          attribute_value: string
          created_at?: string
          id?: string
          item_id: string
          user_id: string
        }
        Update: {
          attribute_key?: string
          attribute_value?: string
          created_at?: string
          id?: string
          item_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wardrobe_item_attributes_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "wardrobe_items"
            referencedColumns: ["id"]
          },
        ]
      }
      wardrobe_items: {
        Row: {
          brand: string | null
          bytes: number | null
          categorize_job_id: string | null
          category: string | null
          color: string | null
          consent_ai_processing: string
          consent_storage: boolean
          created_at: string
          id: string
          image_path: string
          mime_type: string | null
          name: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          bytes?: number | null
          categorize_job_id?: string | null
          category?: string | null
          color?: string | null
          consent_ai_processing?: string
          consent_storage?: boolean
          created_at?: string
          id?: string
          image_path: string
          mime_type?: string | null
          name?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brand?: string | null
          bytes?: number | null
          categorize_job_id?: string | null
          category?: string | null
          color?: string | null
          consent_ai_processing?: string
          consent_storage?: boolean
          created_at?: string
          id?: string
          image_path?: string
          mime_type?: string | null
          name?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wardrobe_items_categorize_job_id_fkey"
            columns: ["categorize_job_id"]
            isOneToOne: false
            referencedRelation: "ai_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      wellness_goals: {
        Row: {
          category: string
          created_at: string
          frequency: string
          id: string
          period_key: string | null
          progress_count: number
          status: string
          target_count: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          frequency?: string
          id?: string
          period_key?: string | null
          progress_count?: number
          status?: string
          target_count?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          frequency?: string
          id?: string
          period_key?: string | null
          progress_count?: number
          status?: string
          target_count?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wishlist_items: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          product_id: string
          wishlist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          product_id: string
          wishlist_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          product_id?: string
          wishlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_wishlist_id_fkey"
            columns: ["wishlist_id"]
            isOneToOne: false
            referencedRelation: "wishlists"
            referencedColumns: ["id"]
          },
        ]
      }
      wishlists: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      habits_leaderboard: {
        Args: { result_limit?: number }
        Returns: {
          current_streak: number
          display_name: string
          level: number
          points: number
          user_id: string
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
