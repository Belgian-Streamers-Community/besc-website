import assert from 'node:assert/strict';
import test from 'node:test';
import {articleParts} from '../src/lib/article-body.ts';
import {f2BodySchema,safePublicationHtml} from '../src/lib/contract.ts';
const m=(n:number)=>({public_media_id:`00000000-0000-4000-8000-00000000000${n}`,alt:`beeld ${n}`,credit:''});
test('beeldmarkeringen plaatsen het juiste beeld; ongebruikte beelden blijven bovenaan',()=>{
 const r=articleParts('<p>a</p><p>[[beeld:2]]</p><p>b</p><p> [[beeld:9]] </p><p>c [[beeld:1]]</p><p>[[beeld:2]]</p>',[m(1),m(2),m(3)]);
 assert.deepEqual(r.lead.map(x=>x.alt),['beeld 1','beeld 3']);
 assert.deepEqual(r.parts.map(p=>p.kind==='media'?'M'+p.number:p.html),['<p>a</p>','M2','<p>b</p>','<p>c </p>']);
});
test('tabellen krijgen een scrollbare regio',()=>{
 const r=articleParts('<table><tbody><tr><td>x</td></tr></tbody></table>',[]);
 assert.deepEqual(r.parts,[{kind:'html',html:'<div class="table-scroll" role="region" aria-label="Tabel" tabindex="0"><table><tbody><tr><td>x</td></tr></tbody></table></div>'}]);
});
test('contract laat kale tabellen en tussenkopjes toe, maar geen attributen of afbeeldingen',()=>{
 const ok='<h2>T</h2><h3>S</h3><table><caption>C</caption><thead><tr><th>a</th></tr></thead><tbody><tr><td>b</td></tr></tbody></table>';
 assert.equal(safePublicationHtml(ok),ok);assert.equal(f2BodySchema.safeParse({format:'sanitized_html',value:ok}).success,true);
 for(const bad of ['<table style="x"><tbody><tr><td>a</td></tr></tbody></table>','<p><img src="https://example.invalid/a.png"></p>','<h1>x</h1>','<td onclick="x">a</td>'])assert.equal(f2BodySchema.safeParse({format:'sanitized_html',value:bad}).success,false,bad);
});
test('links: enkel https, openen veilig in een nieuw tabblad',()=>{
 const ok='<p>Zie <a href="https://gamegear.be/x?a=1&amp;b=2">de winkel</a>.</p>';
 assert.equal(safePublicationHtml(ok),ok);assert.equal(f2BodySchema.safeParse({format:'sanitized_html',value:ok}).success,true);
 assert.deepEqual(articleParts(ok,[]).parts,[{kind:'html',html:'<p>Zie <a href="https://gamegear.be/x?a=1&amp;b=2" target="_blank" rel="noopener noreferrer">de winkel</a>.</p>'}]);
 for(const bad of ['<a href="http://x.example">x</a>','<a href="javascript:alert(1)">x</a>','<a href="https://x.example" target="_blank">x</a>','<a>x</a>','<a href="/intern">x</a>'])assert.equal(f2BodySchema.safeParse({format:'sanitized_html',value:bad}).success,false,bad);
});
