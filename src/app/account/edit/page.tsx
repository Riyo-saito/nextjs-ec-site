import Link from 'next/link';
import { redirect } from 'next/navigation';
import UserEditForm from './UserEditForm';
import { getAuthUser } from '@/lib/auth';

export const instant = false;

export default async function AccountEditPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect('/login');
  }

  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/account" className="text-indigo-600 hover:underline">
          ← マイページに戻る
        </Link>
      </div>
      <h1 className="text-center mb-6">会員情報の編集</h1>
      <UserEditForm initialValues={{ name: user.name, email: user.email }} />
    </main>
  );
}
