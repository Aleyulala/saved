/* tv.js, Class deposundaki docs/tv.js ile aynı dosyadır; burada değiştirilmez, oradan kopyalanır. */
export interface SahneOge { ad: string; href?: string; et?: string; oz?: string; t?: number; r?: string; cz?: string }
export interface SahneIs { readonly elde: boolean; readonly im: string; yerles(): void; koy(L: SahneOge[]): void }
export function el(t: string, p?: Record<string, unknown>, ...k: unknown[]): HTMLElement;
export function kapak(u: unknown, en?: number): string;
export function kucuk(s: unknown): string;
export const DISI: string;
export function ilk(s: string): string;
export function gun(t: number): string;
export function cizim(et?: string): string;
export function oklar(o: HTMLElement, ad: string): HTMLElement | null;
export function sahne(kok: HTMLElement): SahneIs;
