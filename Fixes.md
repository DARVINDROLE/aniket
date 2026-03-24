<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# you know the drill compare that from git repo already provided the link for that to you or you cna aces via my github and in the end prepare and detiled md file in that you give me all the things and tips and all to fix this issues properly andi i do feel late load on   lapopt yester the lcp was 31 o n laptop i don't know  that issue pl  tell me what are those and how to fix that from antigraivty or kil o  ddoe outlout give a p[roperly detialed imd file with comhrendsie info bro ther and things and method to solve this like when admin update in it goes on img kit or any img tinto webp quality 80% and vidoe aslo get compresed but so samjhoti vi wuali soem things i know jo code wese isue and asn lal sab kuch likh debro

Bhai, full analysis done - repo dekha, dono PDFs dekhe, code dekha. Ab ye raha tera comprehensive MD file. Copy kar ke repo ke `docs/` folder mein daal de ya ek nayi file `PERFORMANCE_FIX.md` bana ke root mein daal de:

***

```markdown
# 🚀 Tipash Performance Fix Guide
**Audit Date:** March 24, 2026  
**Site:** https://tipash.vercel.app  
**Scores:**
| Metric | Desktop | Mobile |
|---|---|---|
| Performance | 60 | 65 |
| Accessibility | 87 | 90 |
| Best Practices | 96 | 96 |
| SEO | 100 | 100 |

---

## 🔴 CRITICAL ISSUE #1 — LCP 31s on Mobile / 5.2s on Desktop

### Root Cause: PremiumLoader is BLOCKING the entire page

**File:** `app/components/PremiumLoader.tsx`

**The Problem:**
- PremiumLoader runs for **3000ms + 800ms exit = 3.8 seconds** on every page load
- It sets `document.body.style.overflow = 'hidden'` which blocks scroll AND rendering
- It sits at `zIndex: 999999` — above EVERYTHING
- Lighthouse sees the hero text (`SHINE BOLD SHINE TIPASH`) as the LCP element
- But that element can't render until PremiumLoader exits (3.8s delay)
- On mobile with slow 4G: LCP = 31.7s because loader + slow image = catastrophic

**The Fix — Option A (Quick): Reduce loader time to max 1.5s**

```tsx
// PremiumLoader.tsx — change setTimeout
const timer = setTimeout(() => {
  setIsExiting(true);
  setTimeout(() => {
    setShowLoader(false);
    document.body.style.overflow = originalStyle;
  }, 400); // was 800ms
}, 1200); // was 3000ms — reduce to max 1200ms
```

**The Fix — Option B (Best for SEO/Performance): Make loader NOT block LCP**

```tsx
// PremiumLoader.tsx — render page BELOW loader, don't block body overflow
// Remove this line completely:
// document.body.style.overflow = 'hidden';

// Change position to pointer-events:none after phase 1 so page can be measured
```

**The Fix — Option C (Ideal): Use CSS animation only, no JS timer needed**

Replace the full JS-timer loader with a pure CSS animation that auto-fades in 1.5s:

```css
/* globals.css */
.premium-loader {
  animation: loaderFadeOut 0.5s ease-out 1.5s forwards;
  pointer-events: none; /* Don't block clicks/rendering */
}

@keyframes loaderFadeOut {
  to { opacity: 0; visibility: hidden; }
}
```

This way Lighthouse can measure LCP immediately while loader fades over it visually.

---

## 🔴 CRITICAL ISSUE \#2 — Hero Image Using CSS background-image (Not `<Image>`)

**File:** `app/components/HeroSection.tsx`

**The Problem:**

```tsx
// WRONG — CSS background-image is NOT discoverable by Lighthouse for LCP
<motion.div
  style={{
    backgroundImage: `url('${bannerImages[currentImageIndex]}')`,
    backgroundSize: 'cover',
  }}
/>
```

- Lighthouse **cannot preload** CSS `background-image` — it discovers it late
- The banner images (`sliding banner/dsds.jpg`, `sdas.jpg`) are huge unoptimized JPEGs
- `banneradasd.jpg` = **3,526 KB** 🤯 — this one file alone takes seconds to load
- Image is not going through Next.js `<Image>` so no WebP conversion, no resizing

**The Fix — Use `<Image priority>` for the first hero banner:**

```tsx
// HeroSection.tsx — replace the motion.div background with proper Image
import Image from 'next/image';

// Replace the background div with:
<div className="absolute inset-0 overflow-hidden">
  {bannerImages.map((src, index) => (
    <Image
      key={src}
      src={src}
      alt="Tipash luxury jewelry collection"
      fill
      priority={index === 0} // Only first image gets priority preload
      loading={index === 0 ? 'eager' : 'lazy'}
      className={`object-cover object-center transition-opacity duration-1000 ${
        index === currentImageIndex ? 'opacity-100' : 'opacity-0'
      }`}
      sizes="100vw"
      quality={75}
    />
  ))}
</div>
```

Also add this to `layout.tsx` `<head>` to preload first hero image:

```tsx

  as="image"
  href="/sliding banner/29dc751caa2eed0a2e2cd3c2fa568fbb.jpg"
  fetchPriority="high"
/>
```


---

## 🔴 CRITICAL ISSUE \#3 — Massive Unoptimized Images (11,263 KB Total Payload)

**The Problem (from PageSpeed audit):**


| File | Size | Savings |
| :-- | :-- | :-- |
| `banneradasd.jpg` | 3,526 KB | ~2MB+ |
| `FeaturedCollection/pexels-n-vortkevich.jpg` | 2,257 KB | ~1.5MB |
| `FeaturedCollection/pexels-zeynep-onqel.jpg` | 1,872 KB | ~1MB |
| `sliding20banneradas.jpg` | 412 KB | ~250KB |
| `BRACELETES729d86a.jpg` | 321 KB | ~250KB |

Total images = ~9,851 KB = **9.6 MB** just for images on homepage

### Method 1: ImageKit (Recommended — Admin Upload Auto-Convert)

ImageKit hai toh seedha use kar — ye sab automatically handle karta hai.

**Step 1: Sign up at imagekit.io (free tier: 20GB bandwidth/month)**

**Step 2: Add to `next.config.ts`:**

```ts
images: {
  loader: 'custom',
  loaderFile: './lib/imagekit-loader.ts',
}
```

**Step 3: Create `lib/imagekit-loader.ts`:**

```ts
export default function imagekitLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  // Your ImageKit endpoint
  const IK_ENDPOINT = 'https://ik.imagekit.io/YOUR_ID';
  const params = [`w-${width}`, `q-${quality || 80}`, 'f-webp'];
  return `${IK_ENDPOINT}${src}?tr=${params.join(',')}`;
}
```

**What ImageKit does automatically:**

- ✅ Converts all images to WebP at 80% quality
- ✅ Resizes to exact width needed (no oversized images)
- ✅ Serves from CDN (fast globally)
- ✅ Admin upload → auto-compressed → WebP served

**Step 4: Admin ke liye — jab bhi product image upload karo, ImageKit URL use karo:**

```
Original: /banner/EARRINGS/66be4e34.jpg (29.5 KB → 16.8 KB wastage)
ImageKit: https://ik.imagekit.io/YOUR_ID/banner/EARRINGS/66be4e34.jpg?tr=w-384,q-80,f-webp
```


### Method 2: Manual Compress Karo (agar ImageKit nahi lagana)

Ye files abhi compress karo — priority order:

1. **`banneradasd.jpg`** (3.5 MB) → compress to WebP, max 200KB
2. **`FeaturedCollection/` wale 3 images** → each max 150KB WebP
3. **`sliding banner/` ke 4 images** → each max 100KB WebP

**Tools:**

- [Squoosh.app](https://squoosh.app) — free, browser based, WebP conversion
- `ffmpeg` terminal se: `ffmpeg -i input.jpg -quality 80 output.webp`
- Sharp (Node.js): Already used by Next.js internally


### Method 3: Script for Auto-Convert on Upload (Supabase + Sharp)

Jab admin Supabase mein image upload kare, automatically compress karo:

```ts
// lib/image-utils.ts
import sharp from 'sharp';

export async function compressImage(buffer: Buffer): Promise<Buffer> {
  return sharp(buffer)
    .webp({ quality: 80 })
    .resize(1200, undefined, { 
      withoutEnlargement: true,
      fit: 'inside'
    })
    .toBuffer();
}

// In your admin upload API route (app/api/upload/route.ts):
import { compressImage } from '@/lib/image-utils';

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get('file') as File;
  const buffer = Buffer.from(await file.arrayBuffer());
  
  // Auto-compress to WebP 80%
  const compressed = await compressImage(buffer);
  
  // Upload compressed version to Supabase storage
  const { data } = await supabase.storage
    .from('products')
    .upload(`${Date.now()}.webp`, compressed, {
      contentType: 'image/webp'
    });
  
  return Response.json({ url: data?.path });
}
```


---

## 🔴 CRITICAL ISSUE \#4 — Video File Missing + 4K Video (175.7 KB listed but failing)

**File:** `app/components/VideoSection.tsx`

**The Problem:**

```tsx
<video
  autoPlay
  muted
  loop
  playsInline
  src="/banner video/6263485-uhd_3840_2160_25fps.mp4"
/>
```

1. **File is failing to load** — `net::ERR_CONNECTION_FAILED` in console (PageSpeed audit confirms)
2. It's a **4K UHD video (3840x2160)** — this is absolutely overkill for a website banner
3. Even at 175.7 KB it would block render — but since it's failing, section shows blank

**The Fix:**

**Step 1: Compress video using FFmpeg:**

```bash
# Compress to 1080p WebM (best for web) — target <5MB
ffmpeg -i "6263485-uhd_3840_2160_25fps.mp4" \
  -vf "scale=1920:1080" \
  -c:v libvpx-vp9 \
  -b:v 1M \
  -an \
  banner-compressed.webm

# Also make MP4 fallback
ffmpeg -i "6263485-uhd_3840_2160_25fps.mp4" \
  -vf "scale=1920:1080" \
  -c:v libx264 \
  -crf 28 \
  -an \
  banner-compressed.mp4
```

**Step 2: Fix VideoSection.tsx with poster image + lazy load:**

```tsx
// VideoSection.tsx
export default function VideoSection() {
  const ref = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  useEffect(() => {
    // Only load video when section is in view
    if (isInView && ref.current) {
      ref.current.load();
      ref.current.play().catch(() => {});
    }
  }, [isInView]);

  return (
    <motion.section ref={sectionRef} ...>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"  // Don't preload until in view
        poster="/banner/video-poster.jpg"  // Show static image first
        className="w-full h-full object-cover"
      >
        <source src="/banner video/banner-compressed.webm" type="video/webm" />
        <source src="/banner video/banner-compressed.mp4" type="video/mp4" />
      </video>
    </motion.section>
  );
}
```

**Step 3: Create a poster image (screenshot of video first frame):**

```bash
ffmpeg -i "6263485-uhd_3840_2160_25fps.mp4" -vframes 1 -q:v 2 video-poster.jpg
```


---

## 🟡 ISSUE \#5 — LCP Element Render Delay: 3,130ms

**Root Cause:** `Element render delay = 3,130ms` means the LCP element (`<h1>SHINE BOLD SHINE TIPASH`) exists in HTML but takes 3+ seconds to RENDER.

This is caused by:

1. PremiumLoader blocking with `overflow: hidden` (fixed in Issue \#1)
2. Framer Motion animation on h1 with `initial={{ opacity: 0 }}` + `delay: 0.2s`

**Fix in HeroSection.tsx:**

```tsx
// Change h1 animation — remove delay, use faster initial
<motion.div
  initial={{ opacity: 0, x: -100 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.5, delay: 0 }} // Was delay: 0.2, duration: 1
>
  <h1 ...>SHINE BOLD SHINE TIPASH</h1>
</motion.div>
```

Or better — skip animation on h1 entirely (it's the LCP element, don't animate it):

```tsx
// No animation wrapper on h1 — let it render instantly
<h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-headline leading-tight" 
    style={{ color: '#f6f3e5' }}>
  SHINE BOLD SHINE TIPASH
</h1>
```


---

## 🟡 ISSUE \#6 — TBT 250ms (Total Blocking Time) — Main Thread Work

**Total main thread work: 3.1s**
Breakdown:

- Script Evaluation: 1,043ms
- Style/Layout: 668ms
- Script Parsing: 234ms

**Fix 1: page.tsx mein `'use client'` remove karo if possible**

Currently `app/page.tsx` has `'use client'` at top — this forces entire page to be client-rendered. Remove it and only mark individual interactive components as `'use client'`.

```tsx
// app/page.tsx — remove 'use client' from top
// Instead make it a Server Component (default)

// Move BestSellerCarousel to separate file: app/components/BestSellerCarousel.tsx
// Add 'use client' only there
```

**Fix 2: Framer Motion — lazy import karo**

```tsx
// Instead of importing framer-motion in every component
// Use Next.js dynamic import for motion heavy components

const MotionDiv = dynamic(
  () => import('framer-motion').then(mod => mod.motion.div),
  { ssr: false }
);
```

**Fix 3: Remove duplicate imports in page.tsx**

Currently `FeaturedCollection`, `PremiumSlider` etc are BOTH statically imported AND dynamically imported. Fix:

```tsx
// app/page.tsx — currently has this bug:```

