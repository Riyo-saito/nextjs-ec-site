import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';
import { getAuthUser, type AuthUser } from '@/lib/auth';
import { getFavoriteProducts } from '@/lib/favorites';

// お気に入り一覧を取得
export async function GET() {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // ログインユーザーのお気に入り商品を取得
    const favorites = await getFavoriteProducts(user.userId);
    return NextResponse.json({ favorites });
  } catch (err) {
    console.error('お気に入り取得エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}

// お気に入りを登録
export async function POST(request: NextRequest) {
  try {
    const user: AuthUser | null = await getAuthUser();
    if (!user) {
      return NextResponse.json({ message: 'ログインしてください。' }, { status: 401 });
    }

    // リクエストボディから商品IDを取得
    const body = await request.json();
    const productId = Number(body.productId);

    // 商品IDを検証
    if (!Number.isSafeInteger(productId) || productId < 1) {
      return NextResponse.json({ message: '商品IDが正しくありません。' }, { status: 400 });
    }

    // ログインユーザーのお気に入りを登録
    await executeQuery(`
      INSERT IGNORE INTO favorites (user_id, product_id)
      VALUES (?, ?);
    `, [user.userId, productId]);

    return NextResponse.json({ message: 'お気に入りに登録しました。' }, { status: 201 });
  } catch (err) {
    console.error('お気に入り登録エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
