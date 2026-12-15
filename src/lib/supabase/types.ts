export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: {
          user_id: string;
          email: string;
          full_name: string;
          role: 'owner' | 'manager' | 'host';
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          email: string;
          full_name: string;
          role?: 'owner' | 'manager' | 'host';
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          email?: string;
          full_name?: string;
          role?: 'owner' | 'manager' | 'host';
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          name: string;
          item_range: string;
          subtitle: string;
          cover_image_url: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          item_range?: string;
          subtitle?: string;
          cover_image_url?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          item_range?: string;
          subtitle?: string;
          cover_image_url?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          menu_number: number;
          category_id: string;
          name: string;
          description: string;
          price_pkr: number;
          portion_note: string | null;
          featured_label: string | null;
          image_url: string | null;
          image_alt: string | null;
          is_featured: boolean;
          is_available: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          menu_number?: number;
          category_id: string;
          name: string;
          description?: string;
          price_pkr: number;
          portion_note?: string | null;
          featured_label?: string | null;
          image_url?: string | null;
          image_alt?: string | null;
          is_featured?: boolean;
          is_available?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          menu_number?: number;
          category_id?: string;
          name?: string;
          description?: string;
          price_pkr?: number;
          portion_note?: string | null;
          featured_label?: string | null;
          image_url?: string | null;
          image_alt?: string | null;
          is_featured?: boolean;
          is_available?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
        ];
      };
      deals: {
        Row: {
          id: string;
          eyebrow: string;
          title: string;
          headline: string;
          description: string;
          highlight_text: string;
          image_url: string | null;
          image_alt: string | null;
          cta_label: string;
          cta_path: string;
          is_published: boolean;
          is_active: boolean;
          starts_at: string | null;
          expires_at: string | null;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          eyebrow?: string;
          title: string;
          headline: string;
          description: string;
          highlight_text?: string;
          image_url?: string | null;
          image_alt?: string | null;
          cta_label?: string;
          cta_path?: string;
          is_published?: boolean;
          is_active?: boolean;
          starts_at?: string | null;
          expires_at?: string | null;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          eyebrow?: string;
          title?: string;
          headline?: string;
          description?: string;
          highlight_text?: string;
          image_url?: string | null;
          image_alt?: string | null;
          cta_label?: string;
          cta_path?: string;
          is_published?: boolean;
          is_active?: boolean;
          starts_at?: string | null;
          expires_at?: string | null;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gallery_images: {
        Row: {
          id: string;
          title: string;
          caption: string;
          category:
            | 'interior'
            | 'seating'
            | 'culinary'
            | 'atmosphere'
            | 'celebrations'
            | 'exterior';
          aspect_ratio: '16:9' | '3:2' | '4:3' | '4:5' | '3:4' | '1:1';
          image_url: string;
          storage_path: string | null;
          is_published: boolean;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          caption?: string;
          category?:
            | 'interior'
            | 'seating'
            | 'culinary'
            | 'atmosphere'
            | 'celebrations'
            | 'exterior';
          aspect_ratio?: '16:9' | '3:2' | '4:3' | '4:5' | '3:4' | '1:1';
          image_url: string;
          storage_path?: string | null;
          is_published?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          caption?: string;
          category?:
            | 'interior'
            | 'seating'
            | 'culinary'
            | 'atmosphere'
            | 'celebrations'
            | 'exterior';
          aspect_ratio?: '16:9' | '3:2' | '4:3' | '4:5' | '3:4' | '1:1';
          image_url?: string;
          storage_path?: string | null;
          is_published?: boolean;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      restaurant_settings: {
        Row: {
          id: string;
          restaurant_name: string;
          tagline: string;
          address_line: string;
          phone_display: string;
          whatsapp_number: string;
          email: string;
          hours_regular: string;
          hours_friday: string;
          pricing_policy_note: string;
          delivery_charge_pkr: number | null;
          delivery_charge_note: string;
          google_maps_url: string;
          instagram_url: string;
          facebook_url: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          restaurant_name: string;
          tagline: string;
          address_line: string;
          phone_display: string;
          whatsapp_number: string;
          email: string;
          hours_regular: string;
          hours_friday: string;
          pricing_policy_note: string;
          delivery_charge_pkr?: number | null;
          delivery_charge_note?: string;
          google_maps_url: string;
          instagram_url: string;
          facebook_url: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          restaurant_name?: string;
          tagline?: string;
          address_line?: string;
          phone_display?: string;
          whatsapp_number?: string;
          email?: string;
          hours_regular?: string;
          hours_friday?: string;
          pricing_policy_note?: string;
          delivery_charge_pkr?: number | null;
          delivery_charge_note?: string;
          google_maps_url?: string;
          instagram_url?: string;
          facebook_url?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      seo_settings: {
        Row: {
          route_path: string;
          page_title: string;
          meta_description: string;
          og_image_url: string | null;
          no_index: boolean;
          updated_at: string;
        };
        Insert: {
          route_path: string;
          page_title: string;
          meta_description: string;
          og_image_url?: string | null;
          no_index?: boolean;
          updated_at?: string;
        };
        Update: {
          route_path?: string;
          page_title?: string;
          meta_description?: string;
          og_image_url?: string | null;
          no_index?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      reservations: {
        Row: {
          id: string;
          reference_code: string;
          guest_name: string;
          guest_phone: string;
          guest_email: string | null;
          party_size: number;
          reservation_date: string;
          time_slot: string;
          seating_preference: string;
          special_requests: string | null;
          status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          created_at: string;
        };
        Insert: {
          id?: string;
          reference_code: string;
          guest_name: string;
          guest_phone: string;
          guest_email?: string | null;
          party_size: number;
          reservation_date: string;
          time_slot: string;
          seating_preference: string;
          special_requests?: string | null;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          created_at?: string;
        };
        Update: {
          id?: string;
          reference_code?: string;
          guest_name?: string;
          guest_phone?: string;
          guest_email?: string | null;
          party_size?: number;
          reservation_date?: string;
          time_slot?: string;
          seating_preference?: string;
          special_requests?: string | null;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_anzaar_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
}
