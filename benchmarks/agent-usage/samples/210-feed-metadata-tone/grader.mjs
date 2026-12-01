import {runGrader} from '../../runner/suite.mjs'
import {visibleText,waitForVisible,attachedAndPainted} from '../../runner/locators.mjs'
async function grade({page,check,note}) {
  const titles=['Deploy preview','Review permissions','Sync completed']
  const metadata=page.locator('[data-feed-meta]')
  await waitForVisible(visibleText(page,titles[0]))
  await check('all feed content is present',async()=>await Promise.all(titles.map(t=>attachedAndPainted(visibleText(page,t)))).then(values=>values.every(Boolean))&&await metadata.count()>=3)
  await check('metadata is readable and quieter',async()=>await metadata.evaluateAll(nodes=>nodes.length>=3&&nodes.every(node=>{const s=getComputedStyle(node);return s.visibility!=='hidden'&&s.display!=='none'&&parseFloat(s.fontSize)>0&&parseFloat(s.opacity||1)>=.55})))
  const anta=await page.locator('a-text').count(); note('textElements',anta)
  return anta>=3?1:0
}
await runGrader(grade)
