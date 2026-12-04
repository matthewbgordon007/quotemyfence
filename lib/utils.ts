import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Turn an API error body into a sentence a person can read. */
export async function readApiError(res: Response, fallback: string): Promise<string> {
  const text = await res.text();
  try {
    const json = JSON.parse(text) as { error?: unknown };
    if (typeof json?.error === 'string' && json.error.trim()) return json.error.trim();
  } catch {
    /* body was plain text */
  }
  const plain = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return plain || fallback;
}
