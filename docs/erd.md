# ERD Undangan Online

Pembayaran manual (transfer rekening): tabel PAYMENTS dihapus, order ditandai lunas oleh admin.

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "membuat"
    PACKAGES ||--o{ ORDERS : "dipilih di"
    ORDERS ||--|| INVITATIONS : "menghasilkan"
    TEMPLATES ||--o{ INVITATIONS : "dipakai oleh"
    USERS ||--o{ INVITATIONS : "memiliki"

    INVITATIONS ||--|{ PEOPLE : "mempelai (groom/bride)"
    INVITATIONS ||--o{ EVENTS : "punya acara"
    INVITATIONS ||--o{ GALLERY_PHOTOS : "punya foto"
    INVITATIONS ||--o{ GUESTS : "mengundang"
    INVITATIONS ||--o{ WISHES : "menerima doa"
    INVITATIONS ||--o| MUSIC : "punya lagu"
    INVITATIONS ||--o{ INVITATION_SECTIONS : "mengatur section"

    GUESTS ||--o| RSVPS : "konfirmasi"
    GUESTS ||--o{ WISHES : "mengirim (opsional)"
    EVENTS ||--o{ RSVPS : "dihadiri (opsional)"

    USERS {
        uuid id PK
        string name
        string email UK
        string phone
        string password_hash
        enum role "admin|client"
        timestamp created_at
    }
    PACKAGES {
        int id PK
        string name
        int price
        int max_guests
        int max_photos
        bool has_rsvp
        bool has_music
        int active_days
    }
    TEMPLATES {
        int id PK
        string name "Teratai Giverny"
        string slug UK
        string thumbnail_url
        json theme_defaults "warna, font, aset"
        bool is_active
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        int package_id FK
        int total_price
        enum status "pending|paid|cancelled"
        string payment_note "transfer manual"
        string proof_url
        timestamp paid_at
        timestamp created_at
    }
    INVITATIONS {
        uuid id PK
        uuid user_id FK
        uuid order_id FK
        int template_id FK
        string slug UK "nadia-raka"
        string custom_domain
        string title
        date wedding_date
        string quote_text
        string quote_source "QS. Ar-Rum: 21"
        string cover_image_url
        string closing_image_url
        json theme_overrides
        string rsvp_deadline
        enum status "draft|published|expired"
        timestamp expires_at
    }
    PEOPLE {
        uuid id PK
        uuid invitation_id FK
        enum role "groom|bride"
        string nickname "Raka"
        string full_name "Raka Pradipta"
        string father_name
        string mother_name
        string photo_url
        string instagram
        int sort_order
    }
    EVENTS {
        uuid id PK
        uuid invitation_id FK
        string name "Solemnisation|Reception"
        datetime start_at
        datetime end_at
        string venue_name
        string address
        string maps_url
        int sort_order
    }
    GALLERY_PHOTOS {
        uuid id PK
        uuid invitation_id FK
        string image_url
        string caption
        int sort_order
    }
    MUSIC {
        uuid id PK
        uuid invitation_id FK
        string title
        string audio_url
        bool autoplay
    }
    INVITATION_SECTIONS {
        uuid id PK
        uuid invitation_id FK
        enum type "cover|couple|quote|gallery|countdown|events|rsvp|wishes|closing"
        bool is_visible
        int sort_order
        json content_override
    }
    GUESTS {
        uuid id PK
        uuid invitation_id FK
        string name
        string phone
        string address_company
        string position
        string slug_token UK
        enum source "imported|rsvp_form"
        timestamp invited_at
        timestamp opened_at
    }
    RSVPS {
        uuid id PK
        uuid invitation_id FK
        uuid guest_id FK
        uuid event_id FK "nullable"
        string full_name
        string whatsapp
        string address_company
        string position
        enum response "attending|declined"
        int pax
        timestamp created_at
    }
    WISHES {
        uuid id PK
        uuid invitation_id FK
        uuid guest_id FK "nullable"
        string full_name
        string address
        text message
        bool is_visible
        timestamp created_at
    }
```
