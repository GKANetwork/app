import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apiErrorMessage,responseErrorMessage} from '../src/apiErrors.ts';
test('preserves actionable reason ahead of generic status',()=>{
 assert.equal(apiErrorMessage({message:'Use the email you registered with.',error:'Bad Request'},400),'Use the email you registered with.');
 assert.equal(apiErrorMessage({detail:'Wait before requesting another code.'},429),'Wait before requesting another code.');
});
test('generic labels and HTML do not hide useful fallback',async()=>{
 assert.match(apiErrorMessage({error:'Unauthorized'},401),/sign in again/);
 assert.match(apiErrorMessage({message:'<!doctype html>proxy error'},502),/temporarily unavailable/);
 assert.match(await responseErrorMessage(new Response('<html>proxy failure</html>',{status:503})),/temporarily unavailable/);
});
