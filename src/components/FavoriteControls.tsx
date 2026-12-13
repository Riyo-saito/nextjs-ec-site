'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface FavoriteControlsProps {
  productId: string;
  initialIsFavorite?: boolean;
  refreshOnRemove?: boolean;
  syncOnMount?: boolean;
}

export default function FavoriteControls({
  productId,
  initialIsFavorite,
  refreshOnRemove = false,
  syncOnMount = false,
}: FavoriteControlsProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite ?? false);
  const [isLoading, setIsLoading] = useState(initialIsFavorite === undefined || syncOnMount);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialIsFavorite !== undefined && !syncOnMount) {
      return;
    }
    const controller = new AbortController();
    fetch(`/api/favorites/${productId}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const result = await response.json();
          throw new Error(result.message || 'お気に入り状態を取得できませんでした。');
        }

        const result: unknown = await response.json();
        if (typeof result !== 'boolean') {
          throw new Error('お気に入り状態を取得できませんでした。');
        }
        setIsFavorite(result);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'お気に入り状態を取得できませんでした。');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [initialIsFavorite, productId, syncOnMount]);

  const toggleFavorite = async () => {
    if (isFavorite && !confirm('本当にお気に入りから削除しますか？')) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = isFavorite
        ? await fetch(`/api/favorites/${productId}`, { method: 'DELETE' })
        : await fetch('/api/favorites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId: Number(productId) }),
          });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'お気に入りを更新できませんでした。');
      }

      const nextIsFavorite = !isFavorite;
      setIsFavorite(nextIsFavorite);
      if (!nextIsFavorite && refreshOnRemove) {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'お気に入りを更新できませんでした。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full text-center">
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={isLoading}
        aria-pressed={isFavorite}
        className="text-teal-800 hover:underline disabled:cursor-wait disabled:opacity-60"
      >
        {isLoading
          ? '処理中...'
          : isFavorite
            ? <><span style={{ fontFamily: 'sans-serif' }}>♥</span> お気に入り解除</>
            : <><span style={{ fontFamily: 'sans-serif' }}>♡</span> お気に入り追加</>}
      </button>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
