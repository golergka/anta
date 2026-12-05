import { runGrader } from '../../runner/suite.mjs'
import { waitForContent } from '../../runner/locators.mjs'

const control = (page, name) =>
  page
    .getByRole('tab', { name })
    .or(page.getByRole('button', { name }))
    .filter({ visible: true })
const focused = (locator) =>
  locator.evaluate((el) => el.getRootNode().activeElement === el)
async function selected(session, name) {
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  return nodes.some(
    (node) =>
      !node.ignored &&
      ['tab', 'button'].includes(node.role?.value) &&
      node.name?.value === name &&
      node.properties?.some(
        ({ name: property, value }) =>
          ['selected', 'pressed', 'current'].includes(property) &&
          [true, 'true', 'page'].includes(value.value),
      ),
  )
}
async function disabledState(locator) {
  return locator.evaluate(
    (el) => el.disabled || el.getAttribute('aria-disabled') === 'true',
  )
}

async function sample({ page, session, check }) {
  const profile = control(page, 'Profile'),
    notifications = control(page, 'Notifications'),
    billing = control(page, 'Billing')
  const heading = (name) => page.getByRole('heading', { name, exact: true })
  await waitForContent(profile)
  await check('Notifications is visibly disabled', () =>
    disabledState(notifications),
  )
  await check(
    'Profile is selected initially and its heading is shown',
    async () =>
      (await selected(session, 'Profile')) &&
      (await page
        .getByRole('heading', { name: 'Profile', exact: true })
        .isVisible()),
  )
  await check('Billing can be selected', async () => {
    await billing.click()
    await heading('Billing').waitFor({ timeout: 1200 })
    return (
      (await selected(session, 'Billing')) &&
      (await page
        .getByRole('heading', { name: 'Billing', exact: true })
        .isVisible())
    )
  })
  await check(
    'ArrowRight from Billing skips disabled Notifications and wraps to Profile',
    async () => {
      await billing.click()
      await heading('Billing').waitFor({ timeout: 1200 })
      await billing.focus()
      await page.keyboard.press('ArrowRight')
      await heading('Profile').waitFor({ timeout: 1200 })
      await profile.and(page.locator(':focus')).waitFor({ timeout: 1200 })
      return (await focused(profile)) && (await selected(session, 'Profile'))
    },
  )
  await check(
    'ArrowLeft from Profile skips disabled Notifications and wraps to Billing',
    async () => {
      await profile.click()
      await heading('Profile').waitFor({ timeout: 1200 })
      await profile.focus()
      await page.keyboard.press('ArrowLeft')
      await heading('Billing').waitFor({ timeout: 1200 })
      await billing.and(page.locator(':focus')).waitFor({ timeout: 1200 })
      return (await focused(billing)) && (await selected(session, 'Billing'))
    },
  )
  await check(
    'ArrowRight from Profile skips disabled Notifications to Billing',
    async () => {
      await profile.click()
      await heading('Profile').waitFor({ timeout: 1200 })
      await profile.focus()
      await page.keyboard.press('ArrowRight')
      await heading('Billing').waitFor({ timeout: 1200 })
      await billing.and(page.locator(':focus')).waitFor({ timeout: 1200 })
      return (await focused(billing)) && (await selected(session, 'Billing'))
    },
  )
  await check(
    'ArrowLeft from Billing skips disabled Notifications to Profile',
    async () => {
      await billing.click()
      await heading('Billing').waitFor({ timeout: 1200 })
      await billing.focus()
      await page.keyboard.press('ArrowLeft')
      await heading('Profile').waitFor({ timeout: 1200 })
      await profile.and(page.locator(':focus')).waitFor({ timeout: 1200 })
      return (await focused(profile)) && (await selected(session, 'Profile'))
    },
  )
  return null
}
await runGrader({
  behavior: sample,
  use: async ({ page, requireAnta }) =>
    requireAnta(
      page
        .locator('a-tabs')
        .filter({ has: page.getByRole('tab', { name: 'Profile' }) }),
      'a-tabs',
      'Anta Profile tabs',
    ),
})
