export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          email: string;
          full_name: string | null;
          id: string;
          is_active: boolean;
          role: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          email: string;
          full_name?: string | null;
          id: string;
          is_active?: boolean;
          role?: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          email?: string;
          full_name?: string | null;
          id?: string;
          is_active?: boolean;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      restaurant_assets: {
        Row: {
          asset_subtype: string | null;
          category: string;
          created_at: string;
          description: string | null;
          external_url: string | null;
          file_name: string | null;
          file_size_bytes: number | null;
          id: string;
          mime_type: string | null;
          name: string;
          restaurant_id: string;
          source_type: string;
          storage_bucket: string | null;
          storage_path: string | null;
          updated_at: string;
          uploaded_by: string | null;
        };
        Insert: {
          asset_subtype?: string | null;
          category: string;
          created_at?: string;
          description?: string | null;
          external_url?: string | null;
          file_name?: string | null;
          file_size_bytes?: number | null;
          id?: string;
          mime_type?: string | null;
          name: string;
          restaurant_id: string;
          source_type: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          updated_at?: string;
          uploaded_by?: string | null;
        };
        Update: {
          asset_subtype?: string | null;
          category?: string;
          created_at?: string;
          description?: string | null;
          external_url?: string | null;
          file_name?: string | null;
          file_size_bytes?: number | null;
          id?: string;
          mime_type?: string | null;
          name?: string;
          restaurant_id?: string;
          source_type?: string;
          storage_bucket?: string | null;
          storage_path?: string | null;
          updated_at?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_assets_restaurant_id_fkey";
            columns: ["restaurant_id"];
            isOneToOne: false;
            referencedRelation: "restaurants";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurant_members: {
        Row: {
          authorized_email: string;
          created_at: string;
          id: string;
          is_active: boolean;
          member_name: string | null;
          restaurant_id: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          authorized_email: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          member_name?: string | null;
          restaurant_id: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          authorized_email?: string;
          created_at?: string;
          id?: string;
          is_active?: boolean;
          member_name?: string | null;
          restaurant_id?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "restaurant_members_restaurant_id_fkey";
            columns: ["restaurant_id"];
            isOneToOne: false;
            referencedRelation: "restaurants";
            referencedColumns: ["id"];
          },
        ];
      };
      restaurants: {
        Row: {
          contact_number: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          location: string | null;
          name: string;
          notes: string | null;
          owner_name: string;
          restaurant_code: string;
          status: string;
          updated_at: string;
        };
        Insert: {
          contact_number?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          location?: string | null;
          name: string;
          notes?: string | null;
          owner_name: string;
          restaurant_code: string;
          status?: string;
          updated_at?: string;
        };
        Update: {
          contact_number?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          location?: string | null;
          name?: string;
          notes?: string | null;
          owner_name?: string;
          restaurant_code?: string;
          status?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type RestaurantRow = Database["public"]["Tables"]["restaurants"]["Row"];
export type RestaurantMemberRow =
  Database["public"]["Tables"]["restaurant_members"]["Row"];
export type RestaurantAssetRow =
  Database["public"]["Tables"]["restaurant_assets"]["Row"];
