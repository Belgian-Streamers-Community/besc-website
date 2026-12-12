import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pageActions} from '../src/lib/besc-links.ts';
test('alle externe paginaknoppen gebruiken https', () => {
  for (const [slug,actions] of Object.entries(pageActions)) for (const [label,href] of actions) assert.match(href,/^https:\/\//,slug+' '+label);
});
test('de shop-pagina verwijst naar de bestaande shops', () => {
  assert.deepEqual(pageActions.merch?.map(([,href])=>new URL(href).hostname),['shop.belgianstreamerscommunity.be','www.manatee.gg']);
});
