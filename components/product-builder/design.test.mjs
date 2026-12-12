import test from 'node:test';
import assert from 'node:assert/strict';
import { publishedProduct } from './design.ts';
import { productModel } from './productModel.js';
import { galleryLayouts, galleryForDevice } from './galleryModel.js';

const page = content => ({ pageKey: 'product', schemaVersion: 1, content });

test('accepts the public response and wrapped string JSON in editor order', () => {
  const design = productModel.initialDesign();
  design.sections.reverse();
  design.sections[1].visible = false;
  for (const raw of [page(design), {data:page(JSON.stringify(design))}]) {
    const result = publishedProduct(raw);
    assert.deepEqual(result.sections.map(s=>s.type), design.sections.map(s=>s.type));
    assert.equal(result.sections[1].visible, false);
    assert.deepEqual(result.settings, design.settings);
  }
});

test('falls back on missing, draft, malformed, unsupported or empty layouts', () => {
  const design = productModel.initialDesign();
  const first = design.sections[0];
  for (const raw of [null, {}, page('{'), {...page(design),pageKey:'home'},
    {...page(design),isPublished:false}, {success:false,data:page(design)},
    page({...design,schemaVersion:2}),page({...design,sections:[first,first]}),
    page({...design,sections:[{...first,visible:false}]}),
    page({...design,sections:[{...first,blocks:[{}]}]}),
    page({...design,sections:[{...first,type:'unknown'}]})]) {
    assert.equal(publishedProduct(raw),null);
  }
});

test('all editor galleries support responsive overrides and bounded settings',()=>{
  for (const layout of Object.keys(galleryLayouts)) {
    const design = productModel.initialDesign();
    design.sections[0].settings = {layout,mobileLayout:'slider',sideWidth:999};
    const settings = publishedProduct(page(design)).sections[0].settings;
    assert.equal(galleryForDevice(settings,false).layout,layout);
    assert.equal(galleryForDevice(settings,true).layout,'slider');
    assert.equal(settings.sideWidth,70);
  }
});
