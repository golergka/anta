import {useState} from 'react'
export function App(){const[o,setO]=useState(false);return <main><button>Unrelated action</button><button onFocus={()=>setO(true)} onBlur={()=>setO(false)} onMouseEnter={()=>setO(true)} onMouseLeave={()=>setO(false)}>Synced</button>{o&&<span role="tooltip">Synced from main branch</span>}<p>Last sync: 2 minutes ago</p></main>}
