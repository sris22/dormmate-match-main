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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          bio: string | null
          created_at: string | null
          department: string
          email: string
          full_name: string
          id: string
          is_warden: boolean | null
          phone: string | null
          photo_url: string | null
          student_id: string
          updated_at: string | null
          user_id: string
          year_of_study: number
        }
        Insert: {
          bio?: string | null
          created_at?: string | null
          department: string
          email: string
          full_name: string
          id?: string
          is_warden?: boolean | null
          phone?: string | null
          photo_url?: string | null
          student_id: string
          updated_at?: string | null
          user_id: string
          year_of_study: number
        }
        Update: {
          bio?: string | null
          created_at?: string | null
          department?: string
          email?: string
          full_name?: string
          id?: string
          is_warden?: boolean | null
          phone?: string | null
          photo_url?: string | null
          student_id?: string
          updated_at?: string | null
          user_id?: string
          year_of_study?: number
        }
        Relationships: []
      }
      room_allocations: {
        Row: {
          allocated_at: string | null
          allocation_year: number
          hostel_block: string
          id: string
          room_number: string
          semester: string
          student_id: string
        }
        Insert: {
          allocated_at?: string | null
          allocation_year: number
          hostel_block: string
          id?: string
          room_number: string
          semester: string
          student_id: string
        }
        Update: {
          allocated_at?: string | null
          allocation_year?: number
          hostel_block?: string
          id?: string
          room_number?: string
          semester?: string
          student_id?: string
        }
        Relationships: []
      }
      room_change_requests: {
        Row: {
          admin_notes: string | null
          created_at: string | null
          current_allocation_id: string | null
          id: string
          reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["room_change_status"] | null
          student_id: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string | null
          current_allocation_id?: string | null
          id?: string
          reason: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["room_change_status"] | null
          student_id: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string | null
          current_allocation_id?: string | null
          id?: string
          reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["room_change_status"] | null
          student_id?: string
        }
        Relationships: []
      }
      roommate_requests: {
        Row: {
          created_at: string | null
          id: string
          message: string | null
          receiver_id: string
          responded_at: string | null
          sender_id: string
          status: Database["public"]["Enums"]["request_status"] | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          message?: string | null
          receiver_id: string
          responded_at?: string | null
          sender_id: string
          status?: Database["public"]["Enums"]["request_status"] | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string | null
          receiver_id?: string
          responded_at?: string | null
          sender_id?: string
          status?: Database["public"]["Enums"]["request_status"] | null
        }
        Relationships: []
      }
      survey_responses: {
        Row: {
          additional_notes: string | null
          cleanliness: Database["public"]["Enums"]["cleanliness_level"]
          completed_at: string | null
          hobbies: string[] | null
          id: string
          sleep_schedule: Database["public"]["Enums"]["sleep_schedule"]
          social_preference: Database["public"]["Enums"]["social_preference"]
          study_habits: Database["public"]["Enums"]["study_preference"]
          substances: Database["public"]["Enums"]["substance_preference"]
          user_id: string
        }
        Insert: {
          additional_notes?: string | null
          cleanliness: Database["public"]["Enums"]["cleanliness_level"]
          completed_at?: string | null
          hobbies?: string[] | null
          id?: string
          sleep_schedule: Database["public"]["Enums"]["sleep_schedule"]
          social_preference: Database["public"]["Enums"]["social_preference"]
          study_habits: Database["public"]["Enums"]["study_preference"]
          substances: Database["public"]["Enums"]["substance_preference"]
          user_id: string
        }
        Update: {
          additional_notes?: string | null
          cleanliness?: Database["public"]["Enums"]["cleanliness_level"]
          completed_at?: string | null
          hobbies?: string[] | null
          id?: string
          sleep_schedule?: Database["public"]["Enums"]["sleep_schedule"]
          social_preference?: Database["public"]["Enums"]["social_preference"]
          study_habits?: Database["public"]["Enums"]["study_preference"]
          substances?: Database["public"]["Enums"]["substance_preference"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      cleanliness_level: "very_tidy" | "moderately_tidy" | "relaxed"
      request_status: "pending" | "accepted" | "rejected"
      room_change_status: "pending" | "approved" | "rejected"
      sleep_schedule: "early_bird" | "night_owl" | "flexible"
      social_preference: "very_quiet" | "moderate" | "social" | "very_social"
      study_preference: "in_room" | "library" | "common_areas" | "mixed"
      substance_preference:
        | "no_smoking_drinking"
        | "occasional"
        | "regular"
        | "prefer_not_say"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      cleanliness_level: ["very_tidy", "moderately_tidy", "relaxed"],
      request_status: ["pending", "accepted", "rejected"],
      room_change_status: ["pending", "approved", "rejected"],
      sleep_schedule: ["early_bird", "night_owl", "flexible"],
      social_preference: ["very_quiet", "moderate", "social", "very_social"],
      study_preference: ["in_room", "library", "common_areas", "mixed"],
      substance_preference: [
        "no_smoking_drinking",
        "occasional",
        "regular",
        "prefer_not_say",
      ],
    },
  },
} as const
