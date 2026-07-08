'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Search, Ruler, X, MessageCircle, Copy, Check, ShieldCheck } from 'lucide-react';

const COLORS = {
  pageBg: '#F5F6F7',
  cardBg: '#FFFFFF',
  ink: '#1C2430',
  sub: '#6B7280',
  denim: '#22344F',
  denimSoft: '#EEF1F5',
  border: '#E5E7EB',
  whatsapp: '#25D366',
  available: '#1E8A4C',
  availableBg: '#E7F6EC',
};

const CATEGORIES = [
  { id: 'all', label: 'All Products' },
  { id: 'grocery', label: 'Grocery / Tote Bag' },
  { id: 'laptop', label: 'Laptop Bag' },
  { id: 'school', label: 'School Bag' },
];

function CategoryChips({ active, onChange, products }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {CATEGORIES.map((c) => {
        const count = c.id === 'all' ? products.length : products.filter((p) => p.category === c.id).length;
        const isActive = active === c.id;
        return (
          <button
            key={c.id}
            onClick={() => onChange(c.id)}
            className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors"
            style={{
              fontFamily: 'var(--font-body)',
              background: isActive ? COLORS.denim : COLORS.cardBg,
              color: isActive ? '#fff' : COLORS.ink,
              border: `1px solid ${isActive ? COLORS.denim : COLORS.border}`,
            }}
          >
            {c.label} ({count})
          </button>
        );
      })}
    </div>
  );
}

function ProductCard({ product, onOpen }) {
  const categoryLabel = CATEGORIES.find((c) => c.id === product.category)?.label || product.category;
  return (
    <div
      className="rounded-xl overflow-hidden flex flex-col cursor-pointer transition-shadow hover:shadow-md"
      style={{ background: COLORS.cardBg, border: `1px solid ${COLORS.border}` }}
      onClick={() => onOpen(product)}
    >
      <div className="relative w-full aspect-square" style={{ background: '#F0F1EE' }}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: COLORS.sub }}>
            No photo
          </div>
        )}
        {product.available && (
          <span
            className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: COLORS.availableBg, color: COLORS.available, fontFamily: 'var(--font-body)' }}
          >
            In Stock
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col gap-2 flex-1">
        <span className="uppercase" style={{ fontFamily: 'var(--font-body)', fontSize: 10, color: COLORS.sub, letterSpacing: 0.5 }}>
          {categoryLabel}
        </span>
        <h3
          className="line-clamp-2"
          style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17, color: COLORS.ink, lineHeight: 1.2 }}
        >
          {product.name}
        </h3>
        <div className="flex items-center gap-1" style={{ color: COLORS.sub }}>
          <Ruler size={13} />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 12 }}>
            {product.size_w}&quot;×{product.size_h}&quot;×{product.size_gusset}&quot;
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: product.color_hex || '#ccc' }} />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: COLORS.sub }}>{product.color}</span>
        </div>
        <button
          className="mt-auto w-full py-2 rounded-lg text-sm font-semibold"
          style={{ background: COLORS.denimSoft, color: COLORS.denim, fontFamily: 'var(--font-body)' }}
        >
          View Details
        </button>
      </div>
    </div>
  );
}

function DetailModal({ product, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!product) return null;

  const categoryLabel = CATEGORIES.find((c) => c.id === product.category)?.label || product.category;
  const materials = product.product_materials || [];
  const specText = `${product.name}\nCategory: ${categoryLabel}\nSize: ${product.size_w}in x ${product.size_h}in x ${product.size_gusset}in\nColor: ${product.color}\n\nMaterials:\n${materials
    .map((m) => `- ${m.part}: ${m.value}`)
    .join('\n')}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(specText)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(specText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div
      className="fixed inset-0 flex items-end sm:items-center justify-center z-50"
      style={{ background: 'rgba(17,24,32,0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl overflow-y-auto"
        style={{ background: COLORS.cardBg, maxHeight: '92vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4" style={{ borderBottom: `1px solid ${COLORS.border}` }}>
          <span className="uppercase" style={{ fontFamily: 'var(--font-body)', fontSize: 11, color: COLORS.sub, letterSpacing: 0.5 }}>
            {categoryLabel}
          </span>
          <button onClick={onClose} className="p-1 rounded-full" style={{ color: COLORS.ink }}>
            <X size={20} />
          </button>
        </div>

        <div className="w-full aspect-[4/3] sm:aspect-square" style={{ background: '#F0F1EE' }}>
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: COLORS.sub }}>
              No photo
            </div>
          )}
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, color: COLORS.ink }}>
              {product.name}
            </h2>
            {product.available && (
              <span
                className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-xs font-semibold"
                style={{ background: COLORS.availableBg, color: COLORS.available, fontFamily: 'var(--font-body)' }}
              >
                <ShieldCheck size={12} /> In Stock
              </span>
            )}
          </div>

          <div>
            <div className="uppercase mb-2" style={{ fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 600, color: COLORS.ink }}>
              Specifications
            </div>
            <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${COLORS.border}` }}>
              <div className="grid grid-cols-2 gap-2 px-3 py-2" style={{ background: COLORS.pageBg }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: COLORS.sub }}>Size</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: COLORS.ink }}>
                  {product.size_w}&quot; W × {product.size_h}&quot; H × {product.size_gusset}&quot; Gusset
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 px-3 py-2">
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: COLORS.sub }}>Color</span>
                <span className="flex items-center gap-1.5" style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: COLORS.ink }}>
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: product.color_hex || '#ccc' }} />
                  {product.color}
                </span>
              </div>
              {materials.map((m, i) => (
                <div
                  key={m.id || i}
                  className="grid grid-cols-2 gap-2 px-3 py-2"
                  style={{ background: i % 2 === 0 ? COLORS.pageBg : COLORS.cardBg }}
                >
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: COLORS.sub }}>{m.part}</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: COLORS.ink }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pb-2">
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold"
              style={{ background: COLORS.whatsapp, color: '#fff', fontFamily: 'var(--font-body)' }}
            >
              <MessageCircle size={17} /> Share on WhatsApp
            </a>
            <button
              onClick={handleCopy}
              className="px-4 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold"
              style={{ background: COLORS.denimSoft, color: COLORS.denim, fontFamily: 'var(--font-body)' }}
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CatalogClient() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const supabase = createClient();

    async function loadProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*, product_materials(*)')
        .order('created_at', { ascending: false });

      if (error) {
        setErrorMsg('Could not load products. Check your Supabase connection in .env.local');
      } else {
        setProducts(data || []);
      }
      setLoading(false);
    }

    loadProducts();
  }, []);

  const filtered = products.filter((p) => {
    const inCategory = activeCategory === 'all' || p.category === activeCategory;
    const inSearch = p.name?.toLowerCase().includes(query.toLowerCase());
    return inCategory && inSearch;
  });

  return (
    <div className="min-h-screen w-full" style={{ background: COLORS.pageBg }}>
      <div className="sticky top-0 z-10" style={{ background: COLORS.cardBg, borderBottom: `1px solid ${COLORS.border}` }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: COLORS.denim }}>
              ClikBajar
            </span>
            <span className="ml-2" style={{ fontFamily: 'var(--font-body)', fontSize: 12, color: COLORS.sub }}>
              Catalog
            </span>
          </div>
          <div
            className="flex items-center gap-2 flex-1 max-w-sm px-3 py-2 rounded-lg"
            style={{ background: COLORS.pageBg, border: `1px solid ${COLORS.border}` }}
          >
            <Search size={16} style={{ color: COLORS.sub }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="bg-transparent outline-none w-full text-sm"
              style={{ fontFamily: 'var(--font-body)', color: COLORS.ink }}
            />
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-4 pb-3">
          <CategoryChips active={activeCategory} onChange={setActiveCategory} products={products} />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-5">
        {loading ? (
          <p className="text-center py-10" style={{ fontFamily: 'var(--font-body)', color: COLORS.sub }}>
            Loading products...
          </p>
        ) : errorMsg ? (
          <p className="text-center py-10" style={{ fontFamily: 'var(--font-body)', color: COLORS.sub }}>
            {errorMsg}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.length > 0 ? (
              filtered.map((p) => <ProductCard key={p.id} product={p} onOpen={setSelected} />)
            ) : (
              <p className="col-span-full text-center py-10" style={{ fontFamily: 'var(--font-body)', color: COLORS.sub }}>
                No products found.
              </p>
            )}
          </div>
        )}
      </div>

      <DetailModal product={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
