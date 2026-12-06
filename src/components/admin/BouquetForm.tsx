'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Bouquet } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';
import { STORAGE_BUCKET } from '@/lib/config';
import { compressImage } from '@/lib/image';
import { saveBouquet } from '@/app/admin/actions';

export default function BouquetForm({ bouquet, categories }: { bouquet?: Bouquet; categories: string[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(bouquet?.name ?? '');
  const [price, setPrice] = useState(bouquet ? String(bouquet.price) : '');
  const [selected, setSelected] = useState<string[]>(bouquet?.categories ?? []);
  const [description, setDescription] = useState(bouquet?.description ?? '');
  const [availability, setAvailability] = useState<string>(bouquet?.availability ?? 'available');
  const [featured, setFeatured] = useState(bouquet?.featured ?? false);
  const [video, setVideo] = useState(bouquet?.video_url ?? '');
  const [lead, setLead] = useState(String(bouquet?.lead_days ?? 0));
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(bouquet?.image_url ?? null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const onFile = (f: File | null) => {
    setFile(f);
    if (f) setPreview(URL.createObjectURL(f));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!name.trim()) return setMsg({ type: 'error', text: 'Please enter a bouquet name.' });
    if (price === '' || Number(price) < 0 || !Number.isFinite(Number(price))) return setMsg({ type: 'error', text: 'Please enter a valid price.' });
    if (selected.length === 0) return setMsg({ type: 'error', text: 'Please choose at least one category (add some under Categories first).' });
    if (!file && !bouquet?.image_url) return setMsg({ type: 'error', text: 'Please add a photograph.' });

    setBusy(true);
    const supabase = createClient();
    let uploadedPath: string | null = null;
    try {
      let image_url = bouquet?.image_url ?? null;
      let image_path = bouquet?.image_path ?? null;

      if (file) {
        const blob = await compressImage(file);
        const path = `bouquets/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
        if (error) throw new Error(`Photo upload failed: ${error.message}`);
        uploadedPath = path;
        image_path = path;
        image_url = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
      }

      const res = await saveBouquet({ id: bouquet?.id, name, price: Number(price), categories: selected, description, video_url: video, lead_days: Number(lead) || 0, availability, featured, image_url, image_path });
      if (!res.ok) throw new Error(res.error || 'Could not save.');

      setMsg({ type: 'success', text: 'Saved! The shop has been updated.' });
      if (bouquet) {
        setFile(null);
        if (fileRef.current) fileRef.current.value = '';
        router.refresh();
      } else {
        setName(''); setPrice(''); setSelected([]); setDescription(''); setVideo(''); setLead('0'); setFeatured(false); setAvailability('available');
        setFile(null); setPreview(null);
        if (fileRef.current) fileRef.current.value = '';
      }
    } catch (err) {
      if (uploadedPath) await supabase.storage.from(STORAGE_BUCKET).remove([uploadedPath]);
      setMsg({ type: 'error', text: err instanceof Error ? err.message : 'Something went wrong.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-2xl bg-paper p-5 sm:p-8" noValidate>
      <div>
        <label className="label" htmlFor="b-photo">Photograph</label>
        {preview && <img src={preview} alt="Preview" className="mb-3 h-56 w-44 rounded-xl object-cover" />}
        <input id="b-photo" ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-blush file:px-4 file:py-2 file:text-ink" onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
        <p className="mt-1 text-xs text-muted">{bouquet ? 'Choose a new photo only if you want to replace the current one.' : 'JPG, PNG or WebP. Large photos are resized automatically.'}</p>
      </div>
      <div><label className="label" htmlFor="b-name">Bouquet name</label><input id="b-name" className="input" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label" htmlFor="b-price">Price (RM)</label><input id="b-price" type="number" inputMode="decimal" min="0" step="0.01" className="input sm:max-w-xs" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
      <div>
        <span className="label">Categories (choose one or more)</span>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const on = selected.includes(c);
            return (
              <button type="button" key={c} aria-pressed={on} className={`chip ${on ? 'chip-active' : ''}`} onClick={() => setSelected((s) => (on ? s.filter((x) => x !== c) : [...s, c]))}>{c}</button>
            );
          })}
        </div>
      </div>
      <div><label className="label" htmlFor="b-desc">Description</label><textarea id="b-desc" rows={5} maxLength={2000} className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What flowers are inside, size, colours, anything customers should know" /></div>
      <div>
        <label className="label" htmlFor="b-video">Video link (optional)</label>
        <input id="b-video" type="url" inputMode="url" className="input" placeholder="https://www.tiktok.com/... or Instagram / RedNote / YouTube link" value={video} onChange={(e) => setVideo(e.target.value)} />
        <p className="mt-1 text-xs text-muted">Customers see a "Watch video" button. Leave empty for none. You can add or change it any time.</p>
      </div>
      <div>
        <label className="label" htmlFor="b-lead">Extra preparation days</label>
        <input id="b-lead" type="number" min="0" max="30" step="1" inputMode="numeric" className="input sm:max-w-xs" value={lead} onChange={(e) => setLead(e.target.value)} />
        <p className="mt-1 text-xs text-muted">0 = normal notice. Use e.g. 2 for handmade or custom bouquets that take longer; customers cannot choose an earlier date.</p>
      </div>
      <div>
        <span className="label">Availability</span>
        <div className="flex gap-2">
          <button type="button" aria-pressed={availability === 'available'} className={`chip ${availability === 'available' ? 'chip-active' : ''}`} onClick={() => setAvailability('available')}>Available</button>
          <button type="button" aria-pressed={availability === 'sold_out'} className={`chip ${availability === 'sold_out' ? 'chip-active' : ''}`} onClick={() => setAvailability('sold_out')}>Sold out</button>
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#55694a]" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Show on the homepage as a featured bouquet</label>

      {msg && <p role="status" className={`rounded-xl p-3 text-sm ${msg.type === 'success' ? 'bg-sage-light text-sage-deep' : 'bg-red-50 text-red-800'}`}>{msg.text}</p>}

      <div className="flex flex-wrap gap-3">
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : bouquet ? 'Save changes' : 'Save bouquet'}</button>
        <Link href="/admin/bouquets" className="btn btn-ghost">Back to list</Link>
      </div>
    </form>
  );
}
