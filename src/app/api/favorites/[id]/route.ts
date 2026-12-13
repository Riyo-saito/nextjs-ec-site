import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { executeQuery } from '@/lib/db';
import { getAuthUser, type AuthUser } from '@/lib/auth';

// お気に入りルートのコンテキスト型定義
interface FavoriteRouteContext {
  params: Promise<{ id: string }>;
}

// 商品IDの形式を検証して数値に変換
function parseProductId(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const productId = Number(value);
  return Number.isSafeInteger(productId) ? productId : null;
}

// お気に入りの取得
export async function GET(_request: Request, context: FavoriteRouteContext) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // URLのパラメータから商品IDを取得
    const { id } = await context.params;

    // 商品IDを数値に変換して検証
    const productId = parseProductId(id);
    if (productId === null) {
      return NextResponse.json({ message: '商品IDが正しくありません。' }, { status: 400 });
    }

    // ログインユーザーのお気に入りが存在するか確認
    const favorites = await executeQuery<{ product_id: number }>(`
      SELECT product_id
      FROM favorites
      WHERE user_id = ? AND product_id = ?
      LIMIT 1;
    `, [user.userId, productId]);

    return NextResponse.json(favorites.length > 0);
  } catch (err) {
    console.error('お気に入り取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// お気に入りの削除
export async function DELETE(_request: Request, context: FavoriteRouteContext) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // URLのパラメータから商品IDを取得
    const { id } = await context.params;

    // 商品IDを数値に変換して検証
    const productId = parseProductId(id);
    if (productId === null) {
      return NextResponse.json({ message: '商品IDが正しくありません。' }, { status: 400 });
    }

    // ログインユーザーのお気に入りを削除
    await executeQuery(
      'DELETE FROM favorites WHERE user_id = ? AND product_id = ?;',
      [user.userId, productId]
    );

    revalidatePath(`/products/${productId}`);
    return NextResponse.json({ message: 'お気に入りを解除しました。' });
  } catch (err) {
    console.error('お気に入り削除エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
