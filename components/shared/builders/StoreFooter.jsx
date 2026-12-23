import {defaultFooter,footerGroups,footerItems,footerLink} from './footerModel.mjs';
import styles from './StoreFooter.module.css';

const arabic = {links:'روابط',contact:'تواصل معنا',social:'تابعنا',locations:'الفروع',services:'الخدمات',legal:'السياسات'};
const orders = {Social:['social','links','contact'], 'Store locations':['locations','contact','links'], Services:['services','links','contact']};
export default function StoreFooter({footer, locale='en', storeName='', mobile=false, preview=false}) {
  const design = {...defaultFooter,...footer};
  if (!design.visible) return null;
  const ar = locale === 'ar';
  const href = path => !preview && path.startsWith('/') && !/^\/(ar|en)(\/|$)/.test(path) ? '/'+locale+path : path;
  const renderItem = ({label,url}, index) => <li key={index}>{url && !preview ? <a href={href(url)}>{label}</a> : label}</li>;
  const logo = footerLink(design.logo);
  const newsletter = footerLink(design.newsletter);
  const keys = [...new Set([...(orders[design.layout] || []),...Object.keys(footerGroups)])].filter(key => key !== 'legal');
  const legal = footerItems(design.groups?.legal);
  return <footer className={styles.root} dir={ar?'rtl':'ltr'} data-layout={design.layout} data-phone={design.mobile} data-preview-mobile={mobile}
    style={design.inherit ? undefined : {background:design.background,color:design.color}}>
    <div className={styles.inner}>
      {newsletter && <div className={styles.newsletter}><strong>{design.newsletterText || (ar?'اشترك في النشرة البريدية':'Join our newsletter')}</strong>
      {!preview && <a href={href(newsletter)}>{ar?'اشترك':'Subscribe'}</a>}</div>}
      <div className={styles.main}>
        {(logo || design.name || storeName || design.description) && <div className={styles.brand}>
          {logo ? <img src={logo} alt={design.name || storeName || (ar?'شعار المتجر':'Store logo')}/> : <strong>{design.name || storeName}</strong>}
          {design.description && <p>{design.description}</p>}
        </div>}
        <div className={styles.groups}>{keys.map(key => {
          const items = footerItems(design.groups?.[key]);
          if (!items.length) return null;
          const heading = ar ? arabic[key] : footerGroups[key];
          return <section key={key}><h2>{heading}</h2><ul>{items.map(renderItem)}</ul>
            <details><summary>{heading}</summary><ul>{items.map(renderItem)}</ul></details></section>;
        })}</div>
      </div>
      {(design.copyright || legal.length > 0) && <div className={styles.bottom}>{design.copyright && <small>{design.copyright}</small>}<ul>{legal.map(renderItem)}</ul></div>}
    </div>
  </footer>;
}
