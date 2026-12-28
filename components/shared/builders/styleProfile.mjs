// V2 style extension — bounded, data-only properties. No injected CSS or URL values.
export const profileChoices=Object.freeze({
 family:['atelier','runway','street','playful','market','heritage','motion','minimal','journal','studio'],
 headingFont:['serif','sans','display','humanist','mono'],bodyFont:['sans','humanist','serif','mono'],
 headingScale:['small','medium','large','oversized'],headingWeight:['regular','medium','bold','black'],headingCase:['normal','uppercase'],tracking:['tight','normal','wide'],
 headingAlign:['start','center','end'],width:['narrow','boxed','wide','full','inset'],density:['compact','balanced','comfortable','spacious','editorial'],
 button:['solid','outline','ghost','soft','pill','underline'],input:['outline','filled','underline','pill','soft'],border:['none','solid','dashed','dotted','double'],shadow:['none','soft','medium','elevated','hard','inset','glow'],
 surface:['plain','alternate','panel','contrast'],nav:['standard','slim','tall','boxed','bordered'],icons:['thin','regular','bold'],
 radius:[0,4,8,12,20,32,48],desktopColumns:[2,3,4,5,6],tabletColumns:[2,3,4],mobileColumns:[1,2,3],gap:[4,8,12,16,24,32,48],
 mobileDensity:['compact','balanced','comfortable'],mobileHeading:['small','medium','large'],heroHeight:['short','medium','tall','cinematic'],buttonSize:['xs','sm','md','lg','xl'],link:['plain','underline','hover-underline']
});
export const defaultStyleProfile={family:'minimal',headingFont:'sans',bodyFont:'sans',headingScale:'medium',headingWeight:'bold',headingCase:'normal',tracking:'normal',headingAlign:'center',width:'boxed',density:'balanced',button:'solid',input:'outline',border:'solid',shadow:'none',surface:'plain',nav:'standard',icons:'regular',radius:8,desktopColumns:4,tabletColumns:3,mobileColumns:2,gap:16,mobileDensity:'balanced',mobileHeading:'medium',heroHeight:'medium',buttonSize:'md',link:'hover-underline'};
export function normalizeStyleProfile(raw){if(!raw||typeof raw!=='object'||Array.isArray(raw))return undefined;return Object.fromEntries(Object.entries(profileChoices).map(([key,values])=>[key,values.includes(raw[key])?raw[key]:defaultStyleProfile[key]]))}
export const validStyleProfile=raw=>raw===undefined||raw!==null&&typeof raw==='object'&&!Array.isArray(raw)&&Object.keys(profileChoices).every(k=>profileChoices[k].includes(raw[k]));
export function styleAttributes(raw){let s=normalizeStyleProfile(raw);return s?Object.fromEntries(Object.entries(s).filter(([k])=>!['radius','desktopColumns','tabletColumns','mobileColumns','gap'].includes(k)).map(([k,v])=>['data-gs-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),v])):{}}
export function styleVariables(raw){let s=normalizeStyleProfile(raw);return s?{'--gs-radius':s.radius+'px','--gs-grid-desktop':String(s.desktopColumns),'--gs-grid-tablet':String(s.tabletColumns),'--gs-grid-mobile':String(s.mobileColumns),'--gs-gap':s.gap+'px'}:{}}
