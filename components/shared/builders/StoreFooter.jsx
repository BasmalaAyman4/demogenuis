import {Phone, MessageCircle, Mail, Facebook, Instagram, Send} from 'lucide-react';
import {defaultFooter,defaultCopyright,footerGroups,configuredFooterItems,footerLink} from './footerModel.mjs';
import styles from './StoreFooter.module.css';

const icons = {phone:Phone,whatsapp:MessageCircle,email:Mail,facebook:Facebook,instagram:Instagram,telegram:Send,'social-whatsapp':MessageCircle};
const arabic = {links:'تسوق',contact:'تواصل معنا',social:'تابعنا',locations:'الفروع',services:'الخدمات',legal:'السياسات'};
const orders = {Social:['social','links','contact'], 'Store locations':['locations','contact','links'], Services:['services','links','contact']};
/**
 * @param {{footer?: object, locale?: string, storeName?: string, mobile?: boolean,
 * preview?: boolean, customPages?: Array<{id: string, slug: string, title?: string, titleAr?: string}>,
 * contactInfo?: object | null, onNavigate?: (path: string) => void,
 * onCustomNavigate?: (path: string) => void}} props
 */
export default function StoreFooter({footer, locale='en', storeName='', mobile=false, preview=false, customPages=undefined, contactInfo=null, onNavigate=undefined, onCustomNavigate=undefined}) {
  const design = {...defaultFooter,...footer};
  if (!design.visible) return null;
  const ar = locale === 'ar';
  const href = path => !preview && path.startsWith('/') && !/^\/(ar|en)(\/|$)/.test(path) ? '/'+locale+path : path;
  const renderItem = ({id,label,url}, index) => {
    const Icon = icons[id];
    const content = <>{Icon && <Icon aria-hidden="true" size={17}/>}<span>{label}</span></>;
    const isExternal = /^https?:\/\//i.test(url || '');
    const isDirect = /^(tel:|mailto:)/i.test(url || '');
    const isInternal = typeof url === 'string' && url.startsWith('/');
    const targetHref = isInternal ? href(url) : url;
    const navigate = id?.startsWith('cp-') && onCustomNavigate ? onCustomNavigate : onNavigate;
    const clickable = Boolean(targetHref) && (!preview || (isInternal && navigate) || isExternal || isDirect);
    return (
      <li key={id || index}>
        {clickable ? (
          <a
            href={targetHref}
            title={preview ? targetHref : undefined}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            onClick={
              isInternal && navigate
                ? event => { event.preventDefault(); navigate(url); }
                : preview && (isExternal || isDirect)
                  ? event => event.preventDefault()
                  : undefined
            }
          >
            {content}
          </a>
        ) : (
          <span>{content}</span>
        )}
      </li>
    );
  };
  const logo = footerLink(design.logo);
  const keys = [...new Set([...(orders[design.layout] || []),...Object.keys(footerGroups)])].filter(key => key !== 'legal' || design.layout !== 'Compact');
  const legal = design.layout==='Compact' ? configuredFooterItems(design,'legal',locale,customPages,contactInfo) : [];
  return <footer className={styles.root} dir={ar?'rtl':'ltr'} data-layout={design.layout === 'Newsletter' ? 'Classic' : design.layout} data-phone={design.mobile} data-preview-mobile={mobile}
    style={design.inherit ? undefined : {background:design.background,color:design.color}}>
    <div className={styles.inner}>
      <div className={styles.main}>
        {(logo || design.name || storeName || design.description) && <div className={styles.brand}>
          {logo ? <img src={logo} alt={design.name || storeName || (ar?'شعار المتجر':'Store logo')}/> : <strong>{design.name || storeName}</strong>}
          {design.description && <p>{design.description}</p>}
        </div>}
        <div className={styles.groups}>{keys.map(key => {
          const items = configuredFooterItems(design,key,locale,customPages,contactInfo);
          if (!items.length) return null;
          const heading = ar ? arabic[key] : footerGroups[key];
          return <section key={key} data-footer-group={key}><h2>{heading}</h2><ul>{items.map(renderItem)}</ul>
            <details><summary>{heading}</summary><ul>{items.map(renderItem)}</ul></details></section>;
        })}</div>
      </div>
      <div className={styles.bottom}><small>{defaultCopyright(locale)}</small><ul>{legal.map(renderItem)}</ul></div>
    </div>
  </footer>;
}
