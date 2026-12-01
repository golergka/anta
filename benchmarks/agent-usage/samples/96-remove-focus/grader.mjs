import { runGrader } from '../../runner/suite.mjs'; import { labeledInput } from '../../runner/input-field.mjs'
const active=page=>page.evaluate(()=>{let e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return e?.getAttribute('aria-label')||e?.name||''})
async function sample({page,check}){await page.getByRole('button',{name:'Remove Work'}).click();await check('Home remains and regains focus',async()=>await labeledInput(page,/Home Street/i).isVisible()&&/home street/i.test(await active(page)));return false}await runGrader(sample)
