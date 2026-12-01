import {Text} from '@antadesign/anta/bundle'; import '@antadesign/anta/bundle.css'
export function App(){return <main>{['Deploy preview','Review permissions','Sync completed'].map((title,i)=><article key={title}><h2>{title}</h2><Text data-feed-meta style={{color:'var(--color-text-subtle)'}}>user {i+1} · today</Text><strong>{i===1?'Review':'Done'}</strong></article>)}</main>}
