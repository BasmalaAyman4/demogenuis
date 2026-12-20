import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bannerSectionKey,
  bannersForRegion,
  contrastText,
  normalizeAppearance,
  normalizeMergedBanners,
  parsePageBuilderPayload,
  regionsOf,
  resolveBannerHref,
} from './page-builder-helpers.js';

const sampleApiPayload = {
  pageKey: 'home',
  versionNo: 10,
  schemaVersion: 1,
  content: {
    schemaVersion: 1,
    page: 'home',
    theme: 'warm',
    header: {
      order: [],
      announcement: { visible: false, text: '', background: '#234d3e', color: '#ffffff', link: '' },
      navbar: { visible: true, background: '#ffffff', color: '#253d31', storeName: 'Blablabla', items: [] },
    },
    sections: [
      {
        id: 'ae1cdd44-f2da-426b-983d-81f08c8d1dab',
        type: 'banner',
        visible: true,
        settings: { title: 'Banner', layout: 'slider', background: '#ffffff', limit: 4, presentation: 'split', width: 'center', contentBackground: '#ebf4f5', dotShape: 'bars' },
        blocks: [],
        dataSource: { kind: 'api', ref: '/Home/homeBanners' },
      },
      {
        id: 'ca36c4ff-120b-4a6d-8921-6a0c7b842d1b',
        type: 'category',
        visible: true,
        settings: { title: 'Category', layout: 'cards', background: '#ffffff', limit: 4 },
        blocks: [],
        dataSource: { kind: 'api', ref: '/ItemTypes' },
      },
      {
        id: '6b1fc78e-7fe5-4dcc-8fd0-477191b85e59',
        type: 'banner',
        visible: true,
        settings: {
          title: 'Banner',
          layout: 'slider',
          background: '#ffffff',
          limit: 4,
          width: 'full',
          presentation: 'multi',
          bannerLayout: {
            id: '8d9e3d3c-39e6-4155-8aa9-2e29ce09ad41',
            kind: 'split',
            direction: 'row',
            ratio: 49,
            children: [
              {
                id: '5f0c0254-aaa0-4a9d-8375-b919cc6326af',
                kind: 'split',
                direction: 'column',
                ratio: 50,
                children: [
                  { id: '49f8c71d-e83d-4ecc-871a-587915a68c71', kind: 'region', label: 'مساحة 3', settings: { presentation: 'image', pagination: 'arrows' } },
                  { id: 'e1069eee-1a59-474e-8b27-50c98019379c', kind: 'region', label: 'مساحة 1', settings: { presentation: 'image', pagination: 'dots' } },
                ],
              },
              { id: '997c9e0e-2c66-4bd4-acbc-d48e6e5abfdc', kind: 'region', label: 'مساحة 2', settings: { presentation: 'split', pagination: 'both' } },
            ],
          },
        },
        blocks: [],
        dataSource: { kind: 'api', ref: '/Home/homeBanners' },
      },
      { id: '55a9ac98-26c4-42cf-b92c-0908d1fc4603', type: 'deals_of_day', visible: true, settings: { title: 'Deals', layout: 'grid', background: '#ffffff', limit: 4 } },
      { id: '94326a1f-5458-4205-8534-96e287245b74', type: 'recently_arrived', visible: true, settings: { title: 'New', layout: 'grid', background: '#ffffff', limit: 4 } },
      { id: '0b1e9dfb-9089-45a7-bd69-b4bfdd5ac69b', type: 'banner', visible: true, settings: { title: 'Banner', layout: 'slider', background: '#ffffff', limit: 4, presentation: 'split' } },
      { id: 'b8fde4aa-adb8-40ed-81c7-b8ec237a02c5', type: 'best_selling', visible: true, settings: { title: 'Best', layout: 'grid', background: '#ffffff', limit: 4 } },
      { id: '8ef1cdb1-1817-4ee7-8900-1b187da0832c', type: 'banner', visible: true, settings: { title: 'Banner', layout: 'slider', background: '#ffffff', limit: 4, presentation: 'image' } },
    ],
    appearance: {
      languageMode: 'en',
      defaultLanguage: 'en',
      mode: 'light',
      defaultMode: 'light',
      usePaletteEverywhere: true,
      palettes: {
        light: { primary: '#234d3e', secondary: '#8a9d83', background: '#ffffff', text: '#253d31' },
        dark: { primary: '#8bd5b3', secondary: '#a8bba0', background: '#151c19', text: '#edf5ef' },
      },
    },
  },
  banners: [
    { id: 19, sectionKey: '1', sortOrder: 1, sliderGroupNo: 1, slideOrder: 1, picLink: 'https://example.com/19.webp', title: 'تاني بانر', description: 'تاني بانر', targetType: 'category', targetId: '2', publicLink: null, isAppDownloadLink: false },
    { id: 18, sectionKey: '1', sortOrder: 1, sliderGroupNo: 1, slideOrder: 2, picLink: 'https://example.com/18.webp', title: 'اول بانر', description: 'اول بانر', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 22, sectionKey: '2', sortOrder: 1, sliderGroupNo: 1, slideOrder: 1, picLink: 'https://example.com/22.webp', title: 'نو', description: 'نو', targetType: 'item', targetId: '601248', publicLink: null, isAppDownloadLink: false },
    { id: 20, sectionKey: '2', sortOrder: 1, sliderGroupNo: 1, slideOrder: 2, picLink: 'https://example.com/20.webp', title: 'بلابلا', description: 'بلابلا', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 21, sectionKey: '2', sortOrder: 1, sliderGroupNo: 1, slideOrder: 3, picLink: 'https://example.com/21.webp', title: 'تيست', description: 'تيست', targetType: 'category', targetId: '3', publicLink: null, isAppDownloadLink: false },
    { id: 23, sectionKey: '2', sortOrder: 2, sliderGroupNo: null, slideOrder: 1, picLink: 'https://example.com/23.webp', title: 'اااه', description: 'ااااههه', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 24, sectionKey: '2', sortOrder: 3, sliderGroupNo: 2, slideOrder: 1, picLink: 'https://example.com/24.webp', title: 'من', description: 'من', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 25, sectionKey: '2', sortOrder: 3, sliderGroupNo: 2, slideOrder: 2, picLink: 'https://example.com/25.webp', title: 'عربية', description: 'عربية', targetType: null, targetId: null, publicLink: '/new', isAppDownloadLink: false },
    { id: 28, sectionKey: '3', sortOrder: 1, sliderGroupNo: 1, slideOrder: 1, picLink: 'https://example.com/28.webp', title: 'تالت', description: 'تتنا', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 26, sectionKey: '3', sortOrder: 1, sliderGroupNo: 1, slideOrder: 2, picLink: 'https://example.com/26.webp', title: 'girls', description: 'girls', targetType: null, targetId: null, publicLink: null, isAppDownloadLink: false },
    { id: 27, sectionKey: '4', sortOrder: 1, sliderGroupNo: null, slideOrder: 1, picLink: 'https://example.com/27.webp', title: 'poo', description: 'pooo', targetType: 'category', targetId: '4', publicLink: null, isAppDownloadLink: false },
  ],
};

test('parsePageBuilderPayload extracts content and merged banners', () => {
  const parsed = parsePageBuilderPayload(sampleApiPayload);
  assert.ok(parsed);
  assert.equal(parsed.pageKey, 'home');
  assert.equal(parsed.versionNo, 10);
  assert.equal(parsed.banners?.length, 11);
  assert.equal(parsed.content?.sections?.length, 8);
});

test('accepts legacy and wrapped home payloads while preserving intentionally empty lists', () => {
  const legacy = parsePageBuilderPayload({ content: sampleApiPayload.content });
  assert.equal(legacy?.content.sections.length, 8);
  assert.equal(legacy?.banners, null);

  const empty = parsePageBuilderPayload({
    success: true,
    data: {
      content: JSON.stringify({ page: 'home', sections: [] }),
      banners: [],
    },
  });
  assert.deepEqual(empty?.content.sections, []);
  assert.deepEqual(empty?.banners, []);

  assert.equal(parsePageBuilderPayload({ success: false, data: sampleApiPayload }), null);
  assert.equal(parsePageBuilderPayload({ ...sampleApiPayload, pageKey: 'other' }), null);
  assert.equal(parsePageBuilderPayload({ content: { sections: [null] } }), null);
});

test('merged banners map to exact banner sectionKey and multi-banner regions', () => {
  const parsed = parsePageBuilderPayload(sampleApiPayload)!;
  const sections = parsed.content!.sections!;
  const banners = parsed.banners!;

  assert.equal(bannerSectionKey('ae1cdd44-f2da-426b-983d-81f08c8d1dab', sections), '1');
  assert.equal(bannerSectionKey('6b1fc78e-7fe5-4dcc-8fd0-477191b85e59', sections), '2');
  assert.equal(bannerSectionKey('0b1e9dfb-9089-45a7-bd69-b4bfdd5ac69b', sections), '3');
  assert.equal(bannerSectionKey('8ef1cdb1-1817-4ee7-8900-1b187da0832c', sections), '4');

  const sec1 = normalizeMergedBanners(banners, sections[0], sections, 'en');
  assert.deepEqual(sec1.map((b) => b.id), ['19', '18']);
  assert.equal(sec1[0].href, '/en/category/2');
  assert.equal(sec1[1].href, null);

  const sec2 = normalizeMergedBanners(banners, sections[2], sections, 'ar');
  assert.equal(sec2.length, 6);
  const tree = sections[2].settings!.bannerLayout!;
  assert.deepEqual(
    regionsOf(tree).map((r) => r.id),
    [
      '49f8c71d-e83d-4ecc-871a-587915a68c71',
      'e1069eee-1a59-474e-8b27-50c98019379c',
      '997c9e0e-2c66-4bd4-acbc-d48e6e5abfdc',
    ]
  );

  const r1 = bannersForRegion(sec2, '49f8c71d-e83d-4ecc-871a-587915a68c71', tree);
  assert.deepEqual(r1.map((b) => b.id), ['22', '20', '21']);
  assert.equal(r1[0].href, '/ar/product/601248');
  assert.equal(r1[2].href, '/ar/category/3');

  const r2 = bannersForRegion(sec2, 'e1069eee-1a59-474e-8b27-50c98019379c', tree);
  assert.deepEqual(r2.map((b) => b.id), ['23']);

  const r3 = bannersForRegion(sec2, '997c9e0e-2c66-4bd4-acbc-d48e6e5abfdc', tree);
  assert.deepEqual(r3.map((b) => b.id), ['24', '25']);
  assert.equal(r3[1].href, '/ar/new');

  const sec4 = normalizeMergedBanners(banners, sections[7], sections, 'en');
  assert.deepEqual(sec4.map((b) => b.id), ['27']);
  assert.equal(sec4[0].href, '/en/category/4');
});

test('hidden banner sections preserve sectionKey numbering for subsequent banner sections', () => {
  const parsed = parsePageBuilderPayload(sampleApiPayload)!;
  const sections = structuredClone(parsed.content!.sections!);
  sections[0].visible = false;
  const sec3 = normalizeMergedBanners(parsed.banners!, sections[5], sections, 'en');
  assert.deepEqual(sec3.map((b) => b.id), ['28', '26']);
});

test('resolveBannerHref rejects unsafe links and localizes safe paths', () => {
  assert.equal(resolveBannerHref({ publicLink: 'javascript:alert(1)' }, 'en').href, null);
  assert.equal(resolveBannerHref({ publicLink: '//evil.test' }, 'en').href, null);
  assert.equal(resolveBannerHref({ publicLink: '/offers?a=1' }, 'ar').href, '/ar/offers?a=1');
  const ext = resolveBannerHref({ publicLink: 'https://apps.apple.com/app', isAppDownloadLink: true }, 'en');
  assert.equal(ext.href, 'https://apps.apple.com/app');
  assert.equal(ext.isExternal, true);
});

test('appearance normalization and contrastText work as expected', () => {
  const parsed = parsePageBuilderPayload(sampleApiPayload)!;
  const app = normalizeAppearance(parsed.content);
  assert.equal(app.languageMode, 'en');
  assert.equal(app.usePaletteEverywhere, true);
  assert.equal(app.palettes.light.primary, '#234d3e');
  assert.equal(contrastText('#234d3e'), '#ffffff');
  assert.equal(contrastText('#8bd5b3'), '#000000');
});

test('normalizes shop-the-look products and new target types', () => {
  const sections = [{ id: 'look-1', type: 'banner', settings: { presentation: 'look' as const } }];
  const normalized = normalizeMergedBanners([
    {
      id: 99,
      sectionKey: '1',
      sortOrder: 1,
      slideOrder: 1,
      picLink: 'https://example.com/look.webp',
      title: 'اشتري اللوك',
      targetType: 'products',
      products: [
        { itemCode: '400760', itemName: 'بيجامه كريسماس', mainPic: 'https://example.com/p1.webp', price: 995 },
        { itemCode: '101666', itemName: 'تيشرت تريكو', mainPic: 'https://example.com/p2.webp', price: 1350 },
      ],
    },
  ], sections[0], sections, 'ar');
  assert.equal(normalized.length, 1);
  assert.equal(normalized[0].targetType, 'products');
  assert.equal(normalized[0].href, null);
  assert.deepEqual(normalized[0].productItemCodes, ['400760', '101666']);
  assert.equal(normalized[0].products.length, 2);
  assert.equal(normalized[0].products[0].price, 995);

  assert.equal(resolveBannerHref({ targetType: 'subcategory', targetId: '14' }, 'en').href, '/en/category/14');
  assert.equal(resolveBannerHref({ targetType: 'brand', targetId: 'beneshty' }, 'ar').href, '/ar/search?q=beneshty');
  assert.equal(resolveBannerHref({ targetType: 'products', targetId: null }, 'ar').href, null);
});
