import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(process.env.TEST_SITE||pathToFileURL('index.html').href)
 await page.waitForSelector('#load',{state:'detached',timeout:60000})
 const press=key=>page.keyboard.press(key)
 const settle=()=>page.evaluate(async()=>{
  for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)
 })
 const stance=()=>page.innerText('#stance')
 const title=()=>page.innerText('#hint')
 await press('2')
 await page.waitForSelector('#hint:visible')
 const standing=await title()
 assert.equal(await stance(),'Crouch')
 await press('c')
 await settle()
 const low=await title()
 assert.equal(await stance(),'Stand up')
 assert.notEqual(low,standing)
 await press('e')
 await page.waitForSelector('.imdb')
 await press('Escape')
 await page.keyboard.down('s')
 await page.waitForTimeout(300)
 await page.keyboard.up('s')
 await press('2')
 await settle()
 assert.equal(await title(),low)
 assert.equal(await stance(),'Stand up')
 await page.keyboard.down('c')
 await page.keyboard.down('c')
 await page.keyboard.up('c')
 await settle()
 assert.equal(await stance(),'Crouch')
 assert.equal(await title(),standing)
 assert.deepEqual(errors,[])
 console.log('Crouch, browse, move, return and stand verified:',standing,low,await title())
}finally{
 await browser.close()
}
