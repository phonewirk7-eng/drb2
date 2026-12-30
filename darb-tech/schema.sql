-- ============================================================
-- قاعدة بيانات متجر درب التقنيات (Supabase / PostgreSQL)
-- شغّل هذا الملف في SQL Editor على supabase.com
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------- المستخدمون ----------
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    email TEXT UNIQUE,
    avatar_url TEXT,
    phone_number VARCHAR(25),
    role TEXT DEFAULT 'customer',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- الحجوزات ----------
CREATE TABLE public.reservations (
    id BIGSERIAL PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    items JSONB NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    deposit_amount NUMERIC(10, 2) NOT NULL,
    receipt_url TEXT,
    status TEXT DEFAULT 'pending_deposit',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- المنتجات ----------
CREATE TABLE public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- computers | cameras
    price NUMERIC(10, 2) NOT NULL,
    description TEXT,
    icon TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- أمان الصفوف (RLS) ----------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "الزبون يرى حجوزاته فقط" ON public.reservations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "الزبون ينشئ حجزاً" ON public.reservations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "المنتجات ظاهرة للجميع" ON public.products FOR SELECT USING (true);
CREATE POLICY "الزبون يرى ملفه" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "الزبون ينشئ ملفه" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- ---------- بيانات المنتجات الابتدائية ----------
INSERT INTO public.products (id, name, category, price, description, icon) VALUES
  ('p1', 'حاسوب محمول HP Pavilion 15', 'computers', 2850, 'Intel Core i5 · رام 16GB · SSD 512GB · شاشة 15.6 بوصة FHD', '💻'),
  ('p2', 'حاسوب محمول Lenovo IdeaPad Slim 3', 'computers', 2200, 'AMD Ryzen 5 · رام 8GB · SSD 512GB · شاشة 15.6 بوصة FHD', '💻'),
  ('p3', 'حاسوب مكتبي Dell OptiPlex 7010', 'computers', 3100, 'Intel Core i5-12400 · رام 16GB · SSD 1TB', '🖥️'),
  ('p4', 'حاسوب مكتبي HP ProDesk 400 G7', 'computers', 1650, 'Intel Core i3 · رام 8GB · SSD 256GB', '🖥️'),
  ('p5', 'كاميرا IP خارجية 4K', 'cameras', 420, 'دقة 4K · رؤية ليلية بالألوان · مقاومة للماء IP67', '📷'),
  ('p6', 'كاميرا لاسلكية WiFi داخلية', 'cameras', 260, 'اتصال WiFi · تطبيق جوال · كشف حركة وتنبيه فوري', '📹'),
  ('p7', 'نظام مراقبة 4 كاميرات + جهاز DVR', 'cameras', 1850, '4 كاميرات 1080p · جهاز تسجيل 4 قنوات · هارد 1TB', '🎥'),
  ('p8', 'كاميرا PTZ متحركة 360°', 'cameras', 680, 'دوران 360° · تقريب بصري · تتبع تلقائي للحركة', '📷'),
  ('p9', 'جهاز تسجيل NVR — 8 قنوات', 'cameras', 1150, 'تسجيل 8 قنوات IP · دعم حتى 4K · منفذ HDMI', '💾')
ON CONFLICT (id) DO NOTHING;

-- ---------- حاوية صور إيصالات التحويل ----------
INSERT INTO storage.buckets (id, name, public) VALUES ('receipts', 'receipts', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "رفع الإيصالات" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'receipts');
CREATE POLICY "قراءة الإيصالات" ON storage.objects FOR SELECT USING (bucket_id = 'receipts');
