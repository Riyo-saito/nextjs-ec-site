import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db'; // DB共通モジュール

// お問い合わせのデータを取得。送信日時が新しい順に取得する。
export async function GET() {
  const inquiries = await executeQuery(`
    SELECT * FROM inquiries
    ORDER BY created_at DESC
  `);
  return NextResponse.json({ inquiries });
}

// お問い合わせのデータを登録
export async function POST(request: NextRequest) {
  try {
    // リクエストに含まれる各データを取得
    const { name, email, message } = await request.json();

    // 未入力チェック
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json({ message: 'すべての項目を入力してください。' }, { status: 400 });
    }

    // メールアドレスの入力形式チェック（使える記号は.と@のみとする）
    const emailPattern = /^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+$/;
    if (!emailPattern.test(email)) {
      return NextResponse.json({ message: '正しいメールアドレスの形式で入力してください。' }, { status: 400 });
    }

    // メールアドレスの重複チェック
    const existingUser = await executeQuery<{ count: number }>(
      'SELECT COUNT(*) AS count FROM inquiries WHERE email = ?',
      [email]
    );
    if (existingUser[0]?.count > 0) { // 同じメールアドレスの登録あり
      return NextResponse.json({ message: 'このメールアドレスは既に登録されています。' }, { status: 400 });
    }

    // ユーザー情報をusersテーブルに追加（一般ユーザーとして登録）
    await executeQuery(`
      INSERT INTO inquiries (name, email, message)
      VALUES (?, ?, ?);
      `, [name, email, message]
    );

    return NextResponse.json({ message: 'お問い合わせが送信されました。' });
  } catch (err) {
    console.error('送信エラー：', err);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}