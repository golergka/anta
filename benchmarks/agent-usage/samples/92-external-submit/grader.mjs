import { runGrader } from '../../runner/suite.mjs'
async function sample({page,check}){await page.getByRole('button',{name:'Save'}).click();await check('external Save submits labeled form',async()=>await page.getByRole('status').getByText('format=',{exact:false}).isVisible()&&await page.url().then(u=>!u.endsWith('?')));return false}await runGrader(sample)
