import { executeQuery } from '@/lib/db';

export interface FavoriteRecord {
  user_id: number;
  product_id: number;
  created_at: string;
}

export interface FavoriteProduct {
  id: number;
  name: string;
  price: number;
  image_url: string | null;
  review_avg: number;
  review_count: number;
}

export async function getFavoriteProducts(userId: number): Promise<FavoriteRecord[]> {
  return executeQuery<FavoriteRecord>(`
    SELECT *
    FROM favorites AS f
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC;
  `, [userId]);
}

export async function getFavoriteProductDetails(userId: number): Promise<FavoriteProduct[]> {
  return executeQuery<FavoriteProduct>(`
    SELECT
      p.id,
      p.name,
      p.price,
      p.image_url,
      COALESCE(ROUND(AVG(r.score), 1), 0) AS review_avg,
      COALESCE(COUNT(r.id), 0) AS review_count
    FROM favorites AS f
    INNER JOIN products AS p ON p.id = f.product_id
    LEFT JOIN reviews AS r ON r.product_id = p.id
    WHERE f.user_id = ?
    GROUP BY p.id, p.name, p.price, p.image_url, f.created_at
    ORDER BY f.created_at DESC;
  `, [userId]);
}
