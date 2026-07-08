'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Plus, Pencil, Trash2, LogOut } from 'lucide-react';
import ProductForm from './ProductForm';

export default function DashboardClient() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const router = useRouter();
  const supabase = createClient();

  async function loadProducts() {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*, product_materials(*)')
      .order('created_at', { ascending: false });
    setProducts(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleDelete(product) {
    if (!confirm(`Delete "${product.name}"? Yeh wapas nahi aayega.`)) return;
    await supabase.from('products').delete().eq('id', product.id);
    loadProducts();
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  }

  function openAddForm() {
    setEditingProduct(null);
    setFormOpen(true);
  }

  function openEditForm(product) {
    setEditingProduct(product);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingProduct(null);
    loadProducts();
  }

  return (
    <div className="min-h-screen" style={{ background: '#F5F6F7', fontFamily: 'var(--font-body)' }}>
      <div className="bg-white border-b" style={{ borderColor: '#E5E7EB' }}>
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 22, color: '#22344F' }}>
            Admin Dashboard
          </h1>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg"
            style={{ color: '#6B7280', border: '1px solid #E5E7EB' }}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={openAddForm}
          className="mb-5 flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white"
          style={{ background: '#22344F' }}
        >
          <Plus size={16} /> Add Product
        </button>

        {loading ? (
          <p style={{ color: '#6B7280' }}>Loading...</p>
        ) : products.length === 0 ? (
          <p style={{ color: '#6B7280' }}>Koi product nahi hai abhi. &quot;Add Product&quot; se pehla product daalo.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-lg p-3 flex items-center gap-3"
                style={{ border: '1px solid #E5E7EB' }}
              >
                <div className="w-14 h-14 rounded-md overflow-hidden flex-shrink-0" style={{ background: '#F0F1EE' }}>
                  {p.image_url && <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate" style={{ color: '#1C2430' }}>{p.name}</p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>
                    {p.category} · {p.size_w}&quot;×{p.size_h}&quot;×{p.size_gusset}&quot;
                  </p>
                </div>
                <button
                  onClick={() => openEditForm(p)}
                  className="p-2 rounded-lg"
                  style={{ color: '#22344F', border: '1px solid #E5E7EB' }}
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(p)}
                  className="p-2 rounded-lg"
                  style={{ color: '#C1473A', border: '1px solid #E5E7EB' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && <ProductForm product={editingProduct} onClose={closeForm} />}
    </div>
  );
}
