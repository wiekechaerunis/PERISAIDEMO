// Konfigurasi aktif untuk logika murni yang tidak menerima `config` sebagai argumen (mis. tanda Dilaporkan > n jam, deteksi
// ganda, batas buka kembali). Diperbarui store setiap konfigurasi berubah. Tanpa import lain supaya tidak membuat siklus.
import type { ModuleConfig } from '../types';

let current: ModuleConfig | null = null;
export const setActiveConfig = (c: ModuleConfig) => { current = c; };
export const activeConfig = (): ModuleConfig | null => current;
