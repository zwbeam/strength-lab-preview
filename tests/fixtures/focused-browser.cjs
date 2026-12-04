'use strict';
const {chromium}=require('playwright');
const URL=process.env.STRENGTH_LAB_TEST_URL||'http://127.0.0.1:8765/';
async function browser(){return chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||'/usr/bin/chromium'});}
async function context(b,width=390,seed,draft){const c=await b.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce',timezoneId:'UTC'});if(seed)await c.addInitScript(({s,d})=>{if(!localStorage.getItem('sl-dev-preview-data-v33')){localStorage.setItem('sl-dev-preview-data-v33',JSON.stringify(s));if(d)localStorage.setItem('sl-dev-preview-draft-v33',JSON.stringify(d));}},{s:seed,d:draft});return c;}
async function page(c){const p=await c.newPage();await p.clock.setFixedTime(new Date('2026-06-04T12:00:00Z'));await p.goto(URL);await p.waitForFunction(()=>storageReady);return p;}
async function open(p,selector){await p.locator(selector).evaluate(el=>{for(let a=el.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;});}
module.exports={browser,context,page,open,URL};
