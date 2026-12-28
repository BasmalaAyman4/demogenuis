import {Phone, MessageCircle, Mail, Facebook, Instagram, Send} from 'lucide-react';
import {defaultFooter,footerGroups,configuredFooterItems,footerLink} from './footerModel.mjs';
import styles from './StoreFooter.module.css';

const icons = {phone:Phone,whatsapp:MessageCircle,email:Mail,facebook:Facebook,instagram:Instagram,telegram:Send,'social-whatsapp':MessageCircle};
const arabic = {links:'تسوق',contact:'تواصل معنا',social:'تابعنا',locations:'الفروع',services:'الخدمات',legal:'السياسات'};
const orders = {Social:['social','links','contact'], 'Store locations':['locations','contact','links'], Services:['services','links','contact']};
export default function StoreFooter({footer, locale='en', storeName='', mobile=false, preview=false, customPages=[], onNavigate}) {
  const design = {...defaultFooter,...footer};
  if (!design.visible) return null;
  const ar = locale === 'ar';
  const href = path => !preview && path.startsWith('/') && !/^\/(ar|en)(\/|$)/.test(path) ? '/'+locale+path : path;
  const renderItem = ({id,label,url}, index) => {
    const Icon = icons[id];
    const content = <>{Icon && <Icon aria-hidden="true" size={17}/>}<span>{label}</span></>;
    return <li key={id || index}>{url && (!preview || onNavigate) ? <a href={href(url)} onClick={onNavigate ? event => { event.preventDefault(); onNavigate(url); } : undefined}>{content}</a> : <span>{content}</span>}</li>;
  };
  const logo = footerLink(design.logo);
  const keys = [...new Set([...(orders[design.layout] || []),...Object.keys(footerGroups)])].filter(key => key !== 'legal' || design.layout !== 'Compact');
  const legal = design.layout==='Compact' ? configuredFooterItems(design,'legal',locale,customPages) : [];
  return <footer className={styles.root} dir={ar?'rtl':'ltr'} data-layout={design.layout === 'Newsletter' ? 'Classic' : design.layout} data-phone={design.mobile} data-preview-mobile={mobile}
    style={design.inherit ? undefined : {background:design.background,color:design.color}}>
    <div className={styles.inner}>
      <div className={styles.main}>
        {(logo || design.name || storeName || design.description) && <div className={styles.brand}>
          {logo ? <img src={logo} alt={design.name || storeName || (ar?'شعار المتجر':'Store logo')}/> : <strong>{design.name || storeName}</strong>}
          {design.description && <p>{design.description}</p>}
        </div>}
        <div className={styles.groups}>{keys.map(key => {
          const items = configuredFooterItems(design,key,locale,customPages);
          if (!items.length) return null;
          const heading = ar ? arabic[key] : footerGroups[key];
          return <section key={key} data-footer-group={key}><h2>{heading}</h2><ul>{items.map(renderItem)}</ul>
            <details><summary>{heading}</summary><ul>{items.map(renderItem)}</ul></details></section>;
        })}</div>
      </div>
      {(design.copyright || legal.length > 0) && <div className={styles.bottom}>{design.copyright && <small>{design.copyright}</small>}<ul>{legal.map(renderItem)}</ul></div>}
    </div>
  </footer>;
}
