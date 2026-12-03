import { io } from 'next/cache';

export default async function CurrentYear() {
  await io();

  return new Date().getFullYear();
}
