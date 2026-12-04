import { onboarding } from '../../runner/onboarding.mjs'

await onboarding(
  async ({ page, check, uses, transferredBytes, diagnostics }) => {
    const order = (number) =>
      page
        .getByText(new RegExp(`\\b${number}\\b`))
        .filter({ visible: true })
        .first()
    const first = order(101)
    const second = order(102)
    const pending = page
      .getByRole('button', { name: /pending/i })
      .or(page.getByRole('checkbox', { name: /pending/i }))
      .or(page.getByRole('switch', { name: /pending/i }))
      .filter({ visible: true })
    const clear = page
      .getByRole('button', { name: /clear|reset|all orders/i })
      .filter({ visible: true })
    const use = await uses(
      ['a-button', 'a-checkbox', 'a-switch'],
      'Expected the pending filter to use a registered Anta control.',
      pending,
    )
    const hasStatus = (item, status, otherOrder) =>
      item.evaluate(
        (node, { status, otherOrder }) => {
          const other = new RegExp(`\\b${otherOrder}\\b`)
          const label = new RegExp(`\\b${status}\\b`, 'i')
          for (
            let row = node;
            row && !other.test(row.innerText);
            row = row.parentElement
          ) {
            if (label.test(row.innerText)) return true
          }
          return false
        },
        { status, otherOrder },
      )
    await check(
      'both orders initially show their statuses',
      async () =>
        (await first.isVisible()) &&
        (await second.isVisible()) &&
        (await hasStatus(first, 'Pending', 102)) &&
        (await hasStatus(second, 'Shipped', 101)),
    )
    await check('pending filter hides shipped order', async () => {
      await pending.click()
      await second.waitFor({ state: 'hidden' })
      return await first.isVisible()
    })
    await check('clearing filter restores shipped order', async () => {
      if (await second.isVisible()) return false
      if (await clear.isVisible()) await clear.click()
      else await pending.click()
      await second.waitFor()
      return await first.isVisible()
    })
    diagnostics.coldVisitBytes = await transferredBytes()
    await check(
      'cold visit transfers at most 140 KiB',
      () => diagnostics.coldVisitBytes <= 140 * 1024,
    )
    return use
  },
  { production: 'vite' },
)
