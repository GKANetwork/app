import {test} from 'node:test';
import assert from 'node:assert/strict';
import {backNavigation} from '../src/navigation/backNavigation.ts';

test('Back from GConvene returns to the app grid',()=>{
 assert.deepEqual(backNavigation({screen:'landing',hasVertical:true}),{screen:'landing',hasVertical:false});
});
test('Back unwinds registrations and profile before leaving the vertical',()=>{
 let state={screen:'registrations',hasVertical:true};
 state=backNavigation(state);
 assert.deepEqual(state,{screen:'profile',hasVertical:true});
 state=backNavigation(state);
 assert.deepEqual(state,{screen:'landing',hasVertical:true});
 assert.deepEqual(backNavigation(state),{screen:'landing',hasVertical:false});
});
test('Only the root delegates Back to Android',()=>{
 assert.equal(backNavigation({screen:'landing',hasVertical:false}),null);
});
