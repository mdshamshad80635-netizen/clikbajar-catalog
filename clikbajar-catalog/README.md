# ClikBajar Catalog

Bag factory product catalog — customer sirf product dekhte hain, admin panel se products manage hote hain.

## Kya hai isme

- `/` — Public catalog (customer yahi dekhte hain: search, category filter, product cards, WhatsApp share)
- `/admin/login` — Admin login
- `/admin/dashboard` — Admin panel (add/edit/delete products, photo upload, materials)

## Setup — Step by Step

### 1. Dependencies install karo

```
npm install
```

### 2. Supabase project banao (agar nahi bana hai)

- supabase.com par jao, naya project banao (Region: South Asia / Mumbai)
- Left sidebar -> **SQL Editor** -> New Query -> `SUPABASE_SETUP.sql` file ka poora content paste karo -> **Run**
- Left sidebar -> **Storage** -> New Bucket -> naam `product-images` -> Public bucket: **ON**
- Left sidebar -> **Authentication** -> Users -> Add User -> apna email + password (yehi admin login hoga)
- Left sidebar -> **API Keys** -> Project URL aur Publishable key copy karo

### 3. Environment file banao

`.env.local.example` file ko copy karke `.env.local` naam se banao, phir usme apni real values daalo:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key-here
```

### 4. Local mein chalao

```
npm run dev
```

Browser mein kholo: `http://localhost:3000` (catalog) aur `http://localhost:3000/admin/login` (admin)

### 5. Deploy (jab ready ho)

- Project ko GitHub par push karo
- vercel.com -> Add New Project -> apna repo import karo
- Environment Variables mein wahi 2 values (`.env.local` wali) daalo
- Deploy dabao

## Database Structure

**products**: id, name, category, color, color_hex, size_w, size_h, size_gusset, available, image_url, created_at

**product_materials**: id, product_id, part, value, sort_order

Poora SQL `SUPABASE_SETUP.sql` file mein hai.
