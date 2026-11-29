'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Category } from '@/lib/types';
import { addCategory, deleteCategory } from '@/app/admin/actions';
import { useToast } from './Toast';

export default function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [pending, start] = useTransition();
  const { show, node } = useToast();

  const add = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await addCategory(name);
      if (!res.ok) return show('error', res.error || 'Could not add.');
      setName('');
      show('success', 'Category added.');
      router.refresh();
    });
  };

  const remove = (c: Category) => {
    if (!window.confirm(`Delete the category "${c.name}"?`)) return;
    start(async () => {
      const res = await deleteCategory(c.id);
      if (!res.ok) return show('error', res.error || 'Could not delete.');
      show('success', 'Category deleted.');
      router.refresh();
    });
  };

  return (
    <div className="max-w-xl">
      <form onSubmit={add} className="mb-6 flex gap-2">
        <input className="input" placeholder="New category, e.g. Mother's Day" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-label="New category name" />
        <button className="btn btn-primary" disabled={pending || !name.trim()}>Add</button>
      </form>
      <ul className="divide-y divide-ink/10 rounded-2xl bg-paper">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between p-4">
            <span>{c.name}</span>
            <button className="text-sm text-red-700 underline" disabled={pending} onClick={() => remove(c)}>Delete</button>
          </li>
        ))}
      </ul>
      {node}
    </div>
  );
}
