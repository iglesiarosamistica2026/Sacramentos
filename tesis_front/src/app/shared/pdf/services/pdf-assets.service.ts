import { Injectable } from '@angular/core';

export type AssetKey =
  | 'LOGO_ROSA_MISTICA'
  | 'LOGO_ARQ'
  ;

@Injectable({ providedIn: 'root' })
export class PdfAssetsService {
  private cache: Partial<Record<AssetKey, string>> = {};
  private inFlight: Partial<Record<AssetKey, Promise<string>>> = {};

  private readonly paths: Record<AssetKey, string> = {
    LOGO_ROSA_MISTICA: 'assets/img/rosa_mistica.jpg',
    LOGO_ARQ: 'assets/img/logo.jpg',
  };

  private async assetToDataUrl(path: string): Promise<string> {
    const res = await fetch(path);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async get(key: AssetKey): Promise<string> {
    if (this.cache[key]) return this.cache[key]!;
    if (this.inFlight[key]) return this.inFlight[key]!;

    this.inFlight[key] = (async () => {
      const path = this.paths[key];
      const dataUrl = await this.assetToDataUrl(path);
      this.cache[key] = dataUrl;
      delete this.inFlight[key];
      return dataUrl;
    })();

    return this.inFlight[key]!;
  }

  async getMany(keys: AssetKey[]): Promise<Record<AssetKey, string>> {
    const entries = await Promise.all(keys.map(async k => [k, await this.get(k)] as const));
    return Object.fromEntries(entries) as Record<AssetKey, string>;
  }
}
