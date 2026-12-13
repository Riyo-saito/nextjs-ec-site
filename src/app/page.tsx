'use client'; // クライアント（ブラウザ）側で動作

import Link from 'next/link';
import Image from "next/image";
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { type ProductData } from '@/types/product';

// 商品データの型定義
type Product = Pick<ProductData, 'id' | 'name' | 'price' | 'image_url' | 'review_avg' | 'review_count'>;

type ApiProduct = {
  id: number;
  name: string;
  price: number | string;
  image_url?: string | null;
  review_avg?: number;
  review_count?: number;
};

function isApiProduct(value: unknown): value is ApiProduct {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'price' in value &&
    (typeof value.price === 'number' || typeof value.price === 'string') &&
    Number.isFinite(Number(value.price)) &&
    (!('image_url' in value) ||
      typeof value.image_url === 'string' ||
      value.image_url === null)
  );
}

type HomeProductsResponse = {
  pickUp: ApiProduct[];
  newArrival: ApiProduct[];
  hotItems: ApiProduct[];
};

function isHomeProductsResponse(value: unknown): value is HomeProductsResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'pickUp' in value &&
    Array.isArray(value.pickUp) &&
    value.pickUp.every(isApiProduct) &&
    'newArrival' in value &&
    Array.isArray(value.newArrival) &&
    value.newArrival.every(isApiProduct) &&
    'hotItems' in value &&
    Array.isArray(value.hotItems) &&
    value.hotItems.every(isApiProduct)
  );
}

function toProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    image_url: product.image_url ?? null,
    review_avg: product.review_avg ?? 0,
    review_count: product.review_count ?? 0,
  };
}

function HomeContent() {
  // 商品データを保持するための状態
  const [pickUp, setPickUp] = useState<Product[]>([]);
  const [newArrival, setNewArrival] = useState<Product[]>([]);
  const [hotItems, setHotItems] = useState<Product[]>([]);

  // コンポーネントの表示直後に一度だけ実行される処理
  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch('/api/products/home')
        if (!response.ok) {
          throw new Error(`商品APIの応答に失敗しました。HTTP ${response.status}`);
        }

        const data: unknown = await response.json();
        if (!isHomeProductsResponse(data)) {
          throw new Error('商品APIのレスポンス形式が正しくありません。');
        }

        setPickUp(data.pickUp.map(toProduct));
        setNewArrival(data.newArrival.map(toProduct));
        setHotItems(data.hotItems.map(toProduct));
      } catch (error) {
        console.error('商品データの取得に失敗しました。', error);
      }
    }

    void loadProducts();
  }, []);

  const searchParams = useSearchParams();
  const message =
  searchParams.get('registered') ? '会員登録が完了しました。' :
  searchParams.get('logged-in') ? 'ログインしました。' :
  searchParams.get('logged-out') ? 'ログアウトしました。' :
  searchParams.get('submitted') ? 'お問い合わせを送信しました。ご返信までしばらくお待ちください。' :
  null; 

  return (
    <div className="min-h-screen font-[family-name:var(--font-geist-sans)]">

      {message && (
        <div className="bg-green-100 text-green-800 p-3 text-center shadow-md">
          {message}
        </div>
      )}

      <section className="relative w-full h-[60vh] sm:h-[70vh] overflow-hidden">
        <Image
          src="/images/main-visual.jpg"
          alt="最新コレクションを発見"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 drop-shadow-md text-shadow-lg/50">
            最新コレクションを発見
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-8 drop-shadow-md text-shadow-lg/50">
            あなたのスタイルをアップグレードするアイテムを見つけよう
          </p>
          <Link href="/products">
            <button className="px-6 py-3 bg-white text-blue-800 font-semibold rounded-full shadow-md hover:bg-gray-200 transition-colors text-sm sm:text-base border border-gray-700">
              今すぐ見る
            </button>
          </Link>
        </div>
      </section>

      <main className="container mx-auto px-8 pt-8 pb-12 flex flex-col gap-4 max-w-screen-xl">
        <section>
          <h2>
            <span>Pick Up</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">おすすめ商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {pickUp
              .slice(0, 3)
              .map(item => (
                <ProductCard
                  key={`pickup-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  imageSize={400}
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>New Arrival</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">新着商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {newArrival
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`new-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  showCartButton
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                />
              ))}
          </div>
        </section>

        <section>
          <h2>
            <span>Hot Items</span>
            <span className="mx-2 font-light text-gray-400">|</span>
            <span className="text-base">注目商品</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            {hotItems
              .slice(0, 4)
              .map(item => (
                <ProductCard
                  key={`featured-${item.id}`}
                  id={item.id.toString()}
                  title={item.name}
                  price={item.price}
                  imageUrl={item.image_url ?? undefined}
                  rating={item.review_avg}
                  reviewCount={item.review_count}
                  showCartButton
                />
              ))}
          </div>
        </section>

      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <HomeContent />
    </Suspense>
  );
}
