'use strict';
const assert=require('node:assert/strict'),check=require('../scripts/check-product-contract.cjs');assert.equal(check(),true);assert.throws(()=>check({release:true}),/remaining movement-specific/);console.log('PASS focused requirements govern development; unfinished product work cannot be called a finished release');
