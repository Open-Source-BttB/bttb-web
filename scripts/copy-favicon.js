/**
 * Copies the active site's assets from config/sites/<site>/ into app and public.
 * Run before build/dev (see package.json).
 *
 * 1. Favicon: config/sites/<site>/favicon.ico → app/favicon.ico (Next.js serves /favicon.ico)
 * 2. Images: config/sites/<site>/images/* → app/images/ (folder contents as-is into app/images)
 * 3. Images: each file from config/sites/<site>/images/* → public/ (flat, for direct URLs e.g. bttb.ai/logo_dark.png)
 *
 * Site id → folder: rallysite → rs, bttb → bttb, local → local
 */

const fs = require('fs')
const path = require('path')

const SITE_TO_FOLDER = {
  rallysite: 'rs',
  bttb: 'bttb',
  local: 'local',
}

const siteId = process.env.NEXT_PUBLIC_SITE || 'rallysite'
const folder = SITE_TO_FOLDER[siteId] || 'rs'
const root = path.join(__dirname, '..')
const configSiteDir = path.join(root, 'src', 'config', 'sites', folder)
const appImagesDir = path.join(root, 'src', 'app', 'images')
const publicDir = path.join(root, 'public')

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  fs.copyFileSync(src, dest)
}

function copyDirContents(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return
  const entries = fs.readdirSync(srcDir, { withFileTypes: true })
  for (const e of entries) {
    const src = path.join(srcDir, e.name)
    const dest = path.join(destDir, e.name)
    if (e.isFile()) {
      copyFile(src, dest)
    } else if (e.isDirectory()) {
      copyDirContents(src, dest)
    }
  }
}

// 1. Favicon → app/favicon.ico
const faviconSrc = path.join(configSiteDir, 'favicon.ico')
const faviconFallback = path.join(root, 'src', 'config', 'sites', 'rs', 'favicon.ico')
const faviconDest = path.join(root, 'src', 'app', 'favicon.ico')
const faviconToCopy = fs.existsSync(faviconSrc) ? faviconSrc : fs.existsSync(faviconFallback) ? faviconFallback : null

if (faviconToCopy) {
  copyFile(faviconToCopy, faviconDest)
  console.log(`[copy-site-assets] favicon.ico → app/favicon.ico (site: ${siteId})`)
} else {
  console.warn(
    `[copy-site-assets] No favicon at config/sites/${folder}/favicon.ico or config/sites/rs/favicon.ico`
  )
}

// 2. Images folder as-is → app/images/
const siteImagesDir = path.join(configSiteDir, 'images')
if (fs.existsSync(siteImagesDir)) {
  // Clear app/images so we replace with current site's contents (no leftover from other site)
  if (fs.existsSync(appImagesDir)) {
    const existing = fs.readdirSync(appImagesDir)
    for (const name of existing) {
      if (name === 'README.md') continue
      const p = path.join(appImagesDir, name)
      if (fs.statSync(p).isFile()) fs.unlinkSync(p)
      else fs.rmSync(p, { recursive: true })
    }
  }
  copyDirContents(siteImagesDir, appImagesDir)
  // rs may only have logo_icon.png; ensure logo_dark.png and logo_light.png for logos.ts
  if (folder === 'rs') {
    const logoIcon = path.join(appImagesDir, 'logo_icon.png')
    if (fs.existsSync(logoIcon)) {
      copyFile(logoIcon, path.join(appImagesDir, 'logo_dark.png'))
      copyFile(logoIcon, path.join(appImagesDir, 'logo_light.png'))
    }
  }
  console.log(`[copy-site-assets] config/sites/${folder}/images/* → app/images/`)
}

// 3. Each image from site images → public/ (flat)
if (fs.existsSync(siteImagesDir)) {
  const files = fs.readdirSync(siteImagesDir)
  files.forEach((file) => {
    const src = path.join(siteImagesDir, file)
    if (fs.statSync(src).isFile()) {
      copyFile(src, path.join(publicDir, file))
    }
  })
  if (folder === 'rs' && fs.existsSync(path.join(publicDir, 'logo_icon.png'))) {
    copyFile(path.join(publicDir, 'logo_icon.png'), path.join(publicDir, 'logo_dark.png'))
    copyFile(path.join(publicDir, 'logo_icon.png'), path.join(publicDir, 'logo_light.png'))
  }
  console.log(`[copy-site-assets] config/sites/${folder}/images/* → public/ (e.g. /logo_dark.png)`)
}
