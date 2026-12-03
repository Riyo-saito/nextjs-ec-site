'use client';

import { useSearchParams } from 'next/navigation';

export default function HeaderSearch() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get('keyword') || '';

  return (
    <form action="/products" method="GET" className="hidden sm:block">
      <input type="hidden" name="page" value="1" />
      <input
        type="text"
        name="keyword"
        placeholder="検索..."
        defaultValue={keyword}
        className="border border-gray-300 rounded-md py-1 px-3 text-sm focus:ring-2 focus:ring-indigo-500"
      />
    </form>
  );
}
