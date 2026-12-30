import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const live=process.env.TEST_SITE
const url=live||'file://'+process.cwd()+'/index.html'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1008}})
 const response=await page.goto(url)
 if(live){
  assert.equal(response.status(),200)
  assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),new URL('friday-night.jpg',live).href)
 }
 await page.waitForSelector('#load',{state:'detached',timeout:60000})
 await page.waitForSelector('#scene:visible')
 await page.keyboard.press('h')
 await page.screenshot({path:live?'.cache/live-store.jpg':'friday-night.jpg',quality:90})
 if(live){
  await page.keyboard.press('h')
  await page.keyboard.press('2')
  await page.waitForSelector('#hint:visible')
  await page.keyboard.press('e')
  await page.waitForSelector('.imdb')
  console.log('Public store, social preview metadata and desktop movie interaction OK')
 }
 await page.close()
 const touch=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:2})
 await touch.goto(url)
 await touch.waitForSelector('#load',{state:'detached',timeout:60000})
 await touch.tap('#views')
 await touch.getByRole('button',{name:/Staff Picks/}).tap()
 await touch.waitForTimeout(500)
 await touch.tap('#action')
 assert.equal(await touch.isVisible('.imdb'),true)
 await touch.tap('[data-do="add"]')
 assert.equal(await touch.innerText('#count'),'1')
 await touch.tap('#basket')
 await touch.tap('[data-do="pay"]')
 assert.ok(await touch.isVisible('.paper'))
 await touch.tap('[data-do="share"]')
 await touch.screenshot({path:'.cache/phoneShare.jpg',quality:90})
 assert.equal(await touch.locator('.post').evaluate(e=>e.scrollWidth<=e.clientWidth),true)
 assert.ok((await touch.innerText('.post')).includes(live?new URL(live).origin:'https://comm.us/blockbuster'))
 await touch.tap('[data-do="receipt"]')
 await touch.tap('[data-do="close"]')
 await touch.tap('#find')
 await touch.fill('#query','Buckaroo')
 await touch.locator('#titles button').first().tap()
 await touch.waitForTimeout(350)
 await touch.tap('#action')
 assert.match(await touch.innerText('#panel'),/Buckaroo Banzai/)
 await touch.tap('[data-do="close"]')
 for(const [name,game] of [[/Video Games/,/SUPER NES/i],[/Sega Genesis/,/SEGA GENESIS/i]]){
  await touch.tap('#views')
  await touch.getByRole('button',{name}).tap()
  await touch.waitForTimeout(400)
  await touch.tap('#action')
  assert.match(await touch.innerText('#panel'),game)
  await touch.tap('[data-do="add"]')
 }
 assert.equal(await touch.innerText('#count'),'2')
 console.log('Touch input, movie detail, checkout and both game systems OK')
 console.log('Assertions complete')
}finally{
 await Promise.all(browser.contexts().map(context=>context.close()))
 await browser.close()
}
// Chrome can leave transport handles open on macOS after teardown.
process.exit(0)
