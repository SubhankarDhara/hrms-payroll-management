import { Injectable, signal } from '@angular/core';

export const DEFAULT_BRAND_PRIMARY = '#14a38b';
export const DEFAULT_BRAND_SECONDARY = '#0f766e';

export interface ExtractedBranding {
  logoDataUrl: string;
  primaryColor: string;
  secondaryColor: string;
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly primaryColor = signal<string>(DEFAULT_BRAND_PRIMARY);
  readonly secondaryColor = signal<string>(DEFAULT_BRAND_SECONDARY);

  applyBrandTheme(primary?: string | null, secondary?: string | null): void {
    const p = this.normalizeHex(primary) ?? DEFAULT_BRAND_PRIMARY;
    const s = this.normalizeHex(secondary) ?? this.deriveHarmoniousAccent(p);
    this.primaryColor.set(p);
    this.secondaryColor.set(s);

    if (typeof document === 'undefined') return;
    const { r, g, b } = this.hexToRgb(p);
    const secRgb = this.hexToRgb(s);
    const root = document.documentElement.style;
    root.setProperty('--brand-primary', p);
    root.setProperty('--brand-primary-hover', this.darkenHex(p, 0.14));
    root.setProperty('--brand-secondary', s);
    root.setProperty('--brand-accent', s);
    root.setProperty('--brand-gradient', `linear-gradient(135deg, ${p} 0%, ${s} 100%)`);
    root.setProperty('--brand-soft', `rgba(${r}, ${g}, ${b}, 0.09)`);
    root.setProperty('--brand-soft-strong', `rgba(${r}, ${g}, ${b}, 0.17)`);
    root.setProperty('--brand-soft-border', `rgba(${r}, ${g}, ${b}, 0.30)`);
    root.setProperty('--brand-accent-soft', `rgba(${secRgb.r}, ${secRgb.g}, ${secRgb.b}, 0.10)`);
    root.setProperty('--brand-accent-border', `rgba(${secRgb.r}, ${secRgb.g}, ${secRgb.b}, 0.30)`);
    root.setProperty('--brand-ring', `rgba(${r}, ${g}, ${b}, 0.18)`);
  }

  resetTheme(): void {
    this.applyBrandTheme(DEFAULT_BRAND_PRIMARY, DEFAULT_BRAND_SECONDARY);
  }

  async processLogoFile(file: File): Promise<ExtractedBranding> {
    const rawDataUrl = await this.readFileAsDataUrl(file);
    if (typeof document === 'undefined') {
      return {
        logoDataUrl: rawDataUrl,
        primaryColor: DEFAULT_BRAND_PRIMARY,
        secondaryColor: DEFAULT_BRAND_SECONDARY,
      };
    }

    const img = await this.loadImage(rawDataUrl);
    const maxDim = 160;
    const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || 120) * ratio));
    const height = Math.max(1, Math.round((img.height || 120) * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        logoDataUrl: rawDataUrl,
        primaryColor: DEFAULT_BRAND_PRIMARY,
        secondaryColor: DEFAULT_BRAND_SECONDARY,
      };
    }

    ctx.drawImage(img, 0, 0, width, height);
    const compressedUrl = canvas.toDataURL('image/png');
    let finalUrl = compressedUrl;
    if (finalUrl.length > 55000) {
      for (const quality of [0.8, 0.6, 0.4, 0.25]) {
        finalUrl = canvas.toDataURL('image/jpeg', quality);
        if (finalUrl.length <= 55000) break;
      }
    }
    const palette = this.extractBrandPalette(ctx, width, height);
    return {
      logoDataUrl: finalUrl,
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
    };
  }

  extractBrandPalette(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ): { primaryColor: string; secondaryColor: string } {
    const pixels = ctx.getImageData(0, 0, width, height).data;
    const hueBins = new Map<number, { score: number; r: number; g: number; b: number; count: number }>();

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];
      const a = pixels[i + 3];
      if (a < 120) continue;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max > 236 && min > 220) continue;
      if (max < 24) continue;

      const { h, s, l } = this.rgbToHsl(r, g, b);
      if (s < 0.18 || l < 0.08 || l > 0.92) continue;

      // Group into 15-degree hue bins and favor rich mid-tone brand colors
      const bin = Math.floor(h / 15) % 24;
      const midToneBonus = 1 - Math.abs(l - 0.5) * 1.1;
      const weight = (0.4 + s * 3.0) * Math.max(0.35, midToneBonus);

      const cur = hueBins.get(bin);
      if (cur) {
        cur.score += weight;
        cur.r += r;
        cur.g += g;
        cur.b += b;
        cur.count += 1;
      } else {
        hueBins.set(bin, { score: weight, r, g, b, count: 1 });
      }
    }

    if (!hueBins.size) {
      return {
        primaryColor: DEFAULT_BRAND_PRIMARY,
        secondaryColor: DEFAULT_BRAND_SECONDARY,
      };
    }

    const clusters = [...hueBins.values()]
      .map((cluster) => {
        const avgR = Math.round(cluster.r / cluster.count);
        const avgG = Math.round(cluster.g / cluster.count);
        const avgB = Math.round(cluster.b / cluster.count);
        const hsl = this.rgbToHsl(avgR, avgG, avgB);
        return { ...cluster, avgR, avgG, avgB, h: hsl.h, s: hsl.s, l: hsl.l };
      })
      .sort((a, b) => b.score - a.score);

    // When a logo is multi-colored, prefer unique non-monotonous teal/violet/emerald/indigo tones over harsh yellow
    const primaryCluster =
      clusters.find((c) => !(c.h >= 46 && c.h <= 72 && c.l > 0.52)) ?? clusters[0];
    const primaryColor = this.toFriendlyBrandHex(primaryCluster.avgR, primaryCluster.avgG, primaryCluster.avgB, 0.39);

    // Pick a distinct second hue (>= 48 deg away) so multi-color logos never collapse into one monochrome color
    const distinctCluster = clusters.find(
      (c) => this.hueDistance(c.h, primaryCluster.h) >= 48 && c.score >= primaryCluster.score * 0.14,
    );
    const secondaryColor = distinctCluster
      ? this.toFriendlyBrandHex(distinctCluster.avgR, distinctCluster.avgG, distinctCluster.avgB, 0.42)
      : this.deriveHarmoniousAccent(primaryColor);

    return { primaryColor, secondaryColor };
  }

  extractDominantColor(ctx: CanvasRenderingContext2D, width: number, height: number): string {
    return this.extractBrandPalette(ctx, width, height).primaryColor;
  }

  private toFriendlyBrandHex(r: number, g: number, b: number, targetLightness: number): string {
    const { h, s, l } = this.rgbToHsl(r, g, b);
    const friendlyS = Math.min(0.82, Math.max(0.56, s));
    // Clamp lightness so white text (#fff) on buttons and active nav items always stays crisp & readable
    const friendlyL = Math.min(0.45, Math.max(0.32, l * 0.55 + targetLightness * 0.45));
    const rgb = this.hslToRgb(h, friendlyS, friendlyL);
    return this.rgbToHex(rgb.r, rgb.g, rgb.b);
  }

  private deriveHarmoniousAccent(primaryHex: string): string {
    const { r, g, b } = this.hexToRgb(primaryHex);
    const { h, s, l } = this.rgbToHsl(r, g, b);
    const shiftedHue = (h + 34) % 360;
    const accentRgb = this.hslToRgb(
      shiftedHue,
      Math.min(0.84, Math.max(0.55, s)),
      Math.min(0.46, Math.max(0.33, l - 0.03)),
    );
    return this.rgbToHex(accentRgb.r, accentRgb.g, accentRgb.b);
  }

  private hueDistance(h1: number, h2: number): number {
    const diff = Math.abs(h1 - h2);
    return Math.min(diff, 360 - diff);
  }

  private rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    if (max === min) return { h: 0, s: 0, l };
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    return { h: h * 60, s, l };
  }

  private hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let rp = 0;
    let gp = 0;
    let bp = 0;
    if (h < 60) [rp, gp, bp] = [c, x, 0];
    else if (h < 120) [rp, gp, bp] = [x, c, 0];
    else if (h < 180) [rp, gp, bp] = [0, c, x];
    else if (h < 240) [rp, gp, bp] = [0, x, c];
    else if (h < 300) [rp, gp, bp] = [x, 0, c];
    else [rp, gp, bp] = [c, 0, x];
    return {
      r: Math.round((rp + m) * 255),
      g: Math.round((gp + m) * 255),
      b: Math.round((bp + m) * 255),
    };
  }

  darkenHex(hex: string, factor: number): string {
    const { r, g, b } = this.hexToRgb(hex);
    return this.rgbToHex(
      Math.max(0, Math.round(r * (1 - factor))),
      Math.max(0, Math.round(g * (1 - factor))),
      Math.max(0, Math.round(b * (1 - factor))),
    );
  }

  normalizeHex(hex?: string | null): string | null {
    if (!hex) return null;
    const trimmed = hex.trim();
    return /^#[0-9A-Fa-f]{6}$/.test(trimmed) ? trimmed.toLowerCase() : null;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16) || 20,
      g: parseInt(clean.slice(2, 4), 16) || 163,
      b: parseInt(clean.slice(4, 6), 16) || 139,
    };
  }

  private rgbToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private readFileAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read logo file'));
      reader.readAsDataURL(file);
    });
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = src;
    });
  }
}
