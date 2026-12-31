// Regenerates the README screenshots: npm run build && npm run preview, then node tests/screenshots.mjs
import { chromium } from '@playwright/test'
const url = process.env.BASE_URL ?? 'http://localhost:4173/'
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL })
const shot = async (name, viewport, act) => {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await act?.(page)
  await page.screenshot({ path: `docs/${name}.png` })
  await page.close()
}
const open = (page) => page.getByRole('button', { name: /Microsoft.*open details/ }).click()
await shot('my-jobs', { width: 1440, height: 800 })
await shot('details', { width: 1440, height: 860 }, open)
await shot('phone', { width: 390, height: 844 })
await shot('phone-details', { width: 390, height: 844 }, open)
await browser.close()
