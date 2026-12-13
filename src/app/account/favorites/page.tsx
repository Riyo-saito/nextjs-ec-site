import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import ProductCard, { type ProductCardProps } from '@/components/ProductCard';
import FavoriteControls from '@/components/FavoriteControls';
import { getAuthUser } from '@/lib/auth';
import { getFavoriteProductDetails } from '@/lib/favorites';

async function FavoritesContent() {
  const user = await getAuthUser();
  if (!user) {
    redirect('/login?redirect=%2Faccount%2Ffavorites');
  }

  const favorites = await getFavoriteProductDetails(user.userId);

  const products: ProductCardProps[] = favorites.map((favorite) => ({
    id: String(favorite.id),
    title: favorite.name,
    price: Number(favorite.price),
    imageUrl: favorite.image_url ?? undefined,
    rating: Number(favorite.review_avg),
    reviewCount: Number(favorite.review_count),
  }));

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-center mb-8">お気に入り商品</h1>
      {products.length === 0 ? (
        <p className="text-center text-gray-500 text-lg py-10">
          お気に入りに登録した商品はありません。
        </p>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product) => (
            <div key={product.id} className="flex flex-col items-center">
              <ProductCard {...product} imageSize={300} showCartButton />
              <FavoriteControls
                productId={product.id}
                initialIsFavorite
                refreshOnRemove
              />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<main className="container mx-auto px-4 py-8" />}>
      <FavoritesContent />
    </Suspense>
  );
}
