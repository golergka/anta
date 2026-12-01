import {useState} from 'react'
export function App(){const[open,setOpen]=useState(false);return <main><button onClick={()=>setOpen(true)}>Edit settings</button>{open&&<div role="dialog"><input aria-label="Display name"/><button onClick={()=>setOpen(false)}>Cancel</button><button onClick={()=>setOpen(false)}>Close</button><button onClick={()=>setOpen(false)}>Save</button></div>}</main>}
