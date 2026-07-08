'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { X, Plus, Trash2, Upload } from 'lucide-react';

const CATEGORY_OPTIONS = [
  { id: 'grocery', label: 'Grocery / Tote Bag' },
  { id: 'laptop', label: 'Laptop Bag' },
  { id: 'school', label: 'School Bag' },
];

function emptyMaterialRow() {
  return { id: `new-${Math.random().toString(36).slice(2)}`, part: '', value: '' };
}

export default function ProductForm({ product, onClose }) {
  const supabase = createClient();
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name || '');
  const [category, setCategory] = useState(product?.category || CATEGORY_OPTIONS[0].id);
  const [color, setColor] = useState(product?.color || '');
  const [colorHex, setColorHex] = useState(product?.color_hex || '#4C9A4C');
  const [sizeW, setSizeW] = useState(product?.size_w ?? '');
  const [sizeH, setSizeH] = useState(product?.size_h ?? '');
  const [sizeGusset, setSizeGusset] = useState(product?.size_gusset ?? '');
  const [available, setAvailable] = useState(product?.available ?? true);
  const [imageUrl, setImageUrl] = useState(product?.image_url || '');
  const [imageFile, setImageFile] = useState(null);
  const [materials, setMaterials] = useState(
    product?.product_materials?.length
      ? product.product_materials.map((m) => ({ id: m.id, part: m.part, value: m.value }))
      : [emptyMaterialRow()]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function updateMaterial(id, field, value) {
    setMaterials((rows) => rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  }

  function addMaterialRow() {
    setMaterials((rows) => [...rows, emptyMaterialRow()]);
  }

  function removeMaterialRow(id) {
    setMaterials((rows) => (rows.length > 1 ? rows.filter((r) => r.id !== id) : rows));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      let finalImageUrl = imageUrl;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile);

        if (uploadError) throw new Error('Photo upload nahi hua: ' + uploadError.message);

        const { data: publicUrlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        finalImageUrl = publicUrlData.publicUrl;
      }

      const productPayload = {
        name,
        category,
        color,
        color_hex: colorHex,
        size_w: sizeW ? Number(sizeW) : null,
        size_h: sizeH ? Number(sizeH) : null,
        size_gusset: sizeGusset ? Number(sizeGusset) : null,
        available,
        image_url: finalImageUrl,
      };

      let productId = product?.id;

      if (isEditing) {
        const { error: updateError } = await supabase
          .from('products')
          .update(productPayload)
          .eq('id', productId);
        if (updateError) throw new Error(updateError.message);

        // Simplest approach: remove old materials, insert current rows fresh
        await supabase.from('product_materials').delete().eq('product_id', productId);
      } else {
        const { data: inserted, error: insertError } = await supabase
          .from('products')
          .insert(productPayload)
          .select()
          .single();
        if (insertError) throw new Error(insertError.message);
        productId = inserted.id;
      }

      const materialRows = materials
        .filter((m) => m.part.trim() && m.value.trim())
        .map((m, index) => ({
          product_id: productId,
          part: m.part.trim(),
          value: m.value.trim(),
          sort_order: index,
        }));

      if (materialRows.length > 0) {
        const { error: materialsError } = await supabase.from('product_materials').insert(materialRows);
        if (materialsError) throw new Error(materialsError.message);
      }

      onClose();
    } catch (err) {
      setError(err.message || 'Kuch galat ho gaya. Dobara try karo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ background: 'rgba(17,24,32,0.5)' }}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl overflow-y-auto flex flex-col gap-4 p-5"
        style={{ maxHeight: '92vh', fontFamily: 'var(--font-body)' }}
      >
        <div className="flex items-center justify-between">
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, color: '#22344F' }}>
            {isEditing ? 'Edit Product' : 'Add Product'}
          </h2>
          <button type="button" onClick={onClose}>
            <X size={20} style={{ color: '#1C2430' }} />
          </button>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm" style={{ color: '#6B7280' }}>Product Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm outline-none"
            style={{ border: '1px solid #E5E7EB' }}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm" style={{ color: '#6B7280' }}>Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg text-sm outline-none"
            style={{ border: '1px solid #E5E7EB' }}
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm" style={{ color: '#6B7280' }}>Color Name</label>
            <input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="e.g. Green"
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid #E5E7EB' }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm" style={{ color: '#6B7280' }}>Color Swatch</label>
            <input
              type="color"
              value={colorHex}
              onChange={(e) => setColorHex(e.target.value)}
              className="h-9 w-full rounded-lg"
              style={{ border: '1px solid #E5E7EB' }}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-sm" style={{ color: '#6B7280' }}>Width (in)</label>
            <input
              type="number"
              step="0.1"
              value={sizeW}
              onChange={(e) => setSizeW(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid #E5E7EB' }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm" style={{ color: '#6B7280' }}>Height (in)</label>
            <input
              type="number"
              step="0.1"
              value={sizeH}
              onChange={(e) => setSizeH(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid #E5E7EB' }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm" style={{ color: '#6B7280' }}>Gusset (in)</label>
            <input
              type="number"
              step="0.1"
              value={sizeGusset}
              onChange={(e) => setSizeGusset(e.target.value)}
              className="px-3 py-2 rounded-lg text-sm outline-none"
              style={{ border: '1px solid #E5E7EB' }}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm" style={{ color: '#1C2430' }}>
          <input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} />
          Available / In Stock
        </label>

        <div className="flex flex-col gap-1">
          <label className="text-sm" style={{ color: '#6B7280' }}>Product Photo</label>
          <div className="flex items-center gap-3">
            {imageUrl && (
              <img src={imageUrl} alt="preview" className="w-14 h-14 rounded-lg object-cover" style={{ border: '1px solid #E5E7EB' }} />
            )}
            <label
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm cursor-pointer"
              style={{ border: '1px solid #E5E7EB', color: '#22344F' }}
            >
              <Upload size={14} />
              {imageFile ? imageFile.name : 'Choose photo'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm" style={{ color: '#6B7280' }}>Materials (Part + Material used)</label>
            <button
              type="button"
              onClick={addMaterialRow}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg"
              style={{ color: '#22344F', border: '1px solid #E5E7EB' }}
            >
              <Plus size={12} /> Add Row
            </button>
          </div>

          {materials.map((row) => (
            <div key={row.id} className="flex gap-2">
              <input
                value={row.part}
                onChange={(e) => updateMaterial(row.id, 'part', e.target.value)}
                placeholder="e.g. Body Fabric"
                className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                style={{ border: '1px solid #E5E7EB' }}
              />
              <input
                value={row.value}
                onChange={(e) => updateMaterial(row.id, 'value', e.target.value)}
                placeholder="e.g. Non-Woven PP, 80 GSM"
                className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                style={{ border: '1px solid #E5E7EB' }}
              />
              <button
                type="button"
                onClick={() => removeMaterialRow(row.id)}
                className="p-2 rounded-lg"
                style={{ color: '#C1473A', border: '1px solid #E5E7EB' }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-2 py-2.5 rounded-lg text-sm font-semibold text-white"
          style={{ background: '#22344F' }}
        >
          {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Product'}
        </button>
      </form>
    </div>
  );
}
