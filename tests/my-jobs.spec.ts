import { expect, test, type Page } from '@playwright/test'

const row = (page: Page, company: string) => page.getByRole('row').filter({ hasText: company })
const openJob = async (page: Page, company: string) => {
  await row(page, company).getByRole('button', { name: /open details/ }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
}
const panel = (page: Page) => page.getByRole('dialog')
const companies = (page: Page) => page.locator('.open-job').allTextContents()

test.beforeEach(async ({ page }) => {
  await page.goto('./')
})

test('primary flow: edit Microsoft, save, refresh, complete', async ({ page }) => {
  await expect(page.getByText('Prototype with made-up data')).toBeVisible()
  await openJob(page, 'Microsoft')
  await panel(page).getByLabel('My stage').selectOption('Technical interview')
  await panel(page).getByLabel('Deadline').fill('2027-01-07')
  await panel(page).getByLabel('Private notes').fill('Two questions, 90 minutes.')
  await panel(page).getByRole('button', { name: 'Save' }).click()

  const check = async () => {
    await expect(row(page, 'Microsoft')).toContainText('Technical interview')
    await expect(row(page, 'Microsoft')).toContainText('1/7/2027')
    await expect(row(page, 'Microsoft').locator('.cell-status')).toHaveText('Applied')
  }
  await check()
  await page.reload()
  await check()
  await openJob(page, 'Microsoft')
  await expect(panel(page).getByLabel('Private notes')).toHaveValue('Two questions, 90 minutes.')
  await panel(page).getByRole('button', { name: 'Cancel' }).click()

  const done = row(page, 'Microsoft').getByRole('checkbox')
  await done.check()
  await page.reload()
  await expect(done).toBeChecked()
})

test('status tabs, search and stage filter', async ({ page }) => {
  await page.getByRole('button', { name: 'Interviewing', exact: true }).click()
  expect((await companies(page)).sort()).toEqual(['Adobe', 'Capital One'])
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByLabel('Search by company or role').fill('data')
  expect((await companies(page)).sort()).toEqual(['IBM', 'Spotify'])
  await page.getByLabel('Filter by my stage').selectOption('Awaiting response')
  expect(await companies(page)).toEqual(['IBM'])
})

test('empty states for a status and for a search', async ({ page }) => {
  await page.getByRole('button', { name: 'Declined', exact: true }).click()
  await expect(page.getByText('Nothing here yet')).toBeVisible()
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await page.getByLabel('Search by company or role').fill('zzz')
  await expect(page.getByText('No jobs match your search')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.locator('.open-job')).toHaveCount(9)
})

test('deadline sort keeps open steps first and undated rows last', async ({ page, isMobile }) => {
  const ascending = await companies(page)
  expect(ascending.slice(0, 3)).toEqual(['Deloitte', 'Spotify', 'Microsoft'])
  expect(ascending.slice(-3)).toEqual(['HubSpot', 'Salesforce', 'Patagonia'])
  await expect(row(page, 'Deloitte')).toContainText('Overdue by 2 days')
  test.skip(isMobile, 'column headers are replaced by a sort menu on phones')
  await page.getByRole('button', { name: 'Deadline' }).click()
  const descending = await companies(page)
  expect(descending[0]).toBe('Capital One')
  expect(descending.slice(-3)).toEqual(['HubSpot', 'Salesforce', 'Patagonia'])
})

test('cancel discards, and Escape asks first when there are edits', async ({ page }) => {
  await openJob(page, 'IBM')
  await panel(page).getByLabel('Next step').fill('Something else')
  await panel(page).getByRole('button', { name: 'Cancel' }).click()
  await expect(row(page, 'IBM')).toContainText('Follow up with recruiter')

  await openJob(page, 'IBM')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()

  await openJob(page, 'IBM')
  await panel(page).getByLabel('Private notes').fill('Changed')
  await page.keyboard.press('Escape')
  await expect(page.getByText('Discard your changes?')).toBeVisible()
  await panel(page).getByRole('button', { name: 'Keep editing' }).click()
  await expect(panel(page).getByLabel('Private notes')).toHaveValue('Changed')
  await panel(page).getByRole('button', { name: 'Close' }).click()
  await panel(page).getByRole('button', { name: 'Discard' }).click()
  await openJob(page, 'IBM')
  await expect(panel(page).getByLabel('Private notes')).toHaveValue(/Owen Castellan/)
})

test('add a next step and deadline, then remove the deadline', async ({ page }) => {
  await page.getByRole('button', { name: 'Add next step for Salesforce' }).click()
  await expect(panel(page).getByLabel('Next step')).toBeFocused()
  await panel(page).getByLabel('Next step').fill('Send portfolio link')
  await panel(page).getByLabel('Deadline').fill('2027-01-03')
  await page.keyboard.press('Enter')
  await expect(row(page, 'Salesforce')).toContainText('Due tomorrow')
  await openJob(page, 'Salesforce')
  await panel(page).getByRole('button', { name: 'Remove deadline' }).click()
  await panel(page).getByRole('button', { name: 'Save' }).click()
  await expect(row(page, 'Salesforce').locator('.cell-deadline')).toHaveText('None')
})

test('custom stage name', async ({ page }) => {
  await openJob(page, 'Adobe')
  await expect(panel(page).getByLabel('Stage name')).toHaveValue('First-round interview')
  await panel(page).getByLabel('Stage name').fill('Portfolio review')
  await panel(page).getByRole('button', { name: 'Save' }).click()
  await expect(row(page, 'Adobe')).toContainText('Portfolio review')
})

test('undo a completed step, and reset demo data', async ({ page }) => {
  const done = row(page, 'IBM').getByRole('checkbox')
  await done.check()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(done).not.toBeChecked()
  await done.check()
  await page.getByRole('button', { name: /Account menu/ }).click()
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await expect(done).not.toBeChecked()
  await page.reload()
  await expect(done).not.toBeChecked()
})

test('corrupt saved data falls back to the demo data', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('application-next-steps:v1', '{"microsoft-swe":{"stage":42,"deadline":"soon"},"x":'))
  await page.reload()
  await expect(page.locator('.open-job')).toHaveCount(9)
})

test('keyboard: open, edit, save, and focus returns to the row', async ({ page }) => {
  await row(page, 'Microsoft').getByRole('button', { name: /open details/ }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await panel(page).getByLabel('Next step').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(row(page, 'Microsoft').getByRole('button', { name: /open details/ })).toBeFocused()
})

test('no sideways scrolling', async ({ page }) => {
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(await overflow()).toBeLessThanOrEqual(0)
  for (const width of [360, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    expect(await overflow()).toBeLessThanOrEqual(0)
  }
})

test('the bundled font survives the production build', async ({ page }) => {
  await expect(page.locator('body')).toHaveCSS('font-family', /Archivo/)
  expect(await page.evaluate(async () => (await document.fonts.load('14px "Archivo Variable"')).length)).toBeGreaterThan(0)
})
