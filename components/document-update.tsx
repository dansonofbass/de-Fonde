import Link from "next/link";
import copy from "@/content/document-copy.json";
import { Hero, CommunityLink } from "./site";
import { TelegramLink } from "./telegram-link";
import { Competitions } from "./editorial";

export function PolicyLinks() { return <nav className="footer-links" aria-label="Related policies">{Object.entries(copy.policies).map(([key,p])=><Link key={key} href={`/${key}`}>{p.title}</Link>)}</nav>; }
function DraftText({text}:{text:string}) { return <>{text.split(/(\[[^\]]+\])/g).map((part,i)=>part.startsWith("[")?<mark key={i}>Pending verification: {part.slice(1,-1)}</mark>:part)}</>; }
export function DocumentLegalPage({slug}:{slug:string}) {
 const policy=copy.policies[slug as keyof typeof copy.policies];
 return <><Hero title={policy.title} description="Draft — pending operator details and professional review."/><article className="legal-page document-legal"><div className="legal-notice">Draft for review. Unresolved details are marked pending verification. No effective or review date has been approved.</div><details className="legal-contents" open><summary>Contents</summary><nav aria-label="Policy contents">{policy.sections.map((s,i)=><a key={s.title} href={`#section-${i+1}`}>{s.title}</a>)}</nav></details><div>{policy.sections.map((s,i)=><section id={`section-${i+1}`} key={s.title}><h2>{s.title}</h2>{s.paragraphs.map((p,j)=><p key={j}><DraftText text={p}/></p>)}</section>)}</div><PolicyLinks/><CommunityLink kind="support">Telegram Support</CommunityLink></article></>;
}
export function MarketDisclaimer() {return <aside className="legal-notice" aria-label="Market Analysis Disclaimer"><h2>Market Analysis Disclaimer</h2>{copy.market.map(p=><p key={p}>{p}</p>)}<Link href="/risk-disclosure">Risk Disclosure</Link></aside>;}
export function CommercialPage({cashback}:{cashback:boolean}) {
 const c=copy.cashback,e=copy.competitions;
 return <><Hero title={cashback?c[2]:e[1]} description={cashback?"No cashback programme is currently available. Proposed terms remain under review and are not an active offer.":e[2]}/><section className="page-content">
 {cashback?<><div className="legal-notice">Programme unavailable pending approval. The workflow and answers below describe a proposed programme; participation and registration remain inactive. Discord tickets are not operational. Contact Telegram Support for current enquiries.</div><h2>How it works</h2><ol className="steps">{c.slice(8,12).map(p=><li key={p}>{p.replace(/^\d\. /,"")}</li>)}</ol><CommunityLink kind="support">Telegram Support</CommunityLink><h2>Frequently asked questions</h2>{c.slice(13,17).map(p=>{const n=p.indexOf("?")+1;return <details className="cashback-faq" key={p}><summary>{p.slice(0,n)}</summary><p>{p.slice(n).trim()}</p></details>;})}<aside className="legal-notice"><h2>Cashback disclaimer</h2><p>{c[18]}</p></aside></>:<><h2>{e[3]}</h2><div className="event-categories">{e.slice(4,8).map((p,i)=>{const n=p.indexOf(".");return <article className="information-card" key={p}><p className="eyebrow">0{i+1}</p><h3>{p.slice(0,n)}</h3><p>{p.slice(n+1).trim()}</p></article>;})}</div><Competitions/><TelegramLink>Telegram Channel</TelegramLink><p>{e[11]}</p><CommunityLink kind="support">Telegram Support</CommunityLink><aside className="legal-notice"><h2>Competition disclaimer</h2><p>{e[13]}</p></aside></>}
 <PolicyLinks/></section></>;
}
