import {test} from 'node:test';import assert from 'node:assert/strict';import {calculate} from './model.js';
const base={price:1000,cost:420,packing:35,shipping:90,fee:0.12,fixedFee:20,returns:0.08,recovery:0.7,returnShipping:100,overhead:3000,orders:100,target:0.2};
test('expected return-weighted costs and period contribution',()=>{const r=calculate(base);assert.equal(r.revenue,920);assert.ok(Math.abs(r.consumedCost-396.48)<1e-8);assert.equal(r.fulfillment,153);assert.ok(Math.abs(r.net-230.12)<1e-6);assert.equal(r.breakEvenOrders,12)});
test('floor and target solve equations',()=>{let r=calculate(base);assert.ok(Math.abs(calculate({...base,price:r.priceFloor}).net)<1e-8);assert.ok(Math.abs(calculate({...base,price:r.priceTarget}).margin-base.target)<1e-8)});
test('impossible return and fee scenarios do not divide by zero',()=>{const r=calculate({...base,returns:1});assert.equal(r.margin,null);assert.equal(r.priceFloor,null);assert.equal(r.priceTarget,null);assert.equal(r.breakEvenOrders,null);assert.equal(calculate({...base,target:0.9}).priceTarget,null)});
test('reject invalid numbers',()=>assert.throws(()=>calculate({...base,orders:2.5}),RangeError));
