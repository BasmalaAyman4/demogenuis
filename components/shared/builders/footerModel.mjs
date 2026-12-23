export const footerLayouts = ['Classic','Minimal','Luxury','Newsletter','Mega','Split','Social','Store locations','Compact','Services'];
export const footerMobileLayouts = ['Stacked','Accordion','Two columns'];
export const footerGroups = {links:'Links',contact:'Contact',social:'Follow us',locations:'Store locations',services:'Services',legal:'Policies'};
export const defaultFooter = {visible:false, layout:'Classic', mobile:'Stacked', name:'', logo:'', description:'', copyright:'', inherit:true, background:'#f5f5f5', color:'#202020', groups:{}, newsletter:'', newsletterText:''};
export function footerLink(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  return /^(https?:\/\/[^\s]+|\/(?![\/\\])[^\s\\]*|mailto:[^\s]+|tel:[+0-9-]+)$/i.test(url) ? url : '';
}
export function footerItems(value) {
  return typeof value === 'string' ? value.split('\n').map(line => {
    const [label, url] = line.split('|');
    return {label:label.trim(), url:footerLink(url)};
  }).filter(item => item.label) : [];
}
