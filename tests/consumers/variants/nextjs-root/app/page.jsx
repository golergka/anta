'use client';
import * as React from 'react';
import '@antadesign/anta/elements/a-button';
import '@antadesign/anta/elements/a-tabs';
import '@antadesign/anta/elements/a-tab';
import '@antadesign/anta/elements/a-tabpanel';
import { Button, Title, Tag, Steps, TabPanel, configure } from '@antadesign/anta';

configure(React.createElement, React.Fragment, React, { hydratingEvents: true });
const options=[
 {value:'build',label:'Build',state:'completed'},
 {value:'review',label:'Review',state:'loading'},
 {value:'deploy',label:'Deploy',state:'incomplete'},
];
export default function Page() {
 const [count,setCount]=React.useState(0);
 const [phase,setPhase]=React.useState('review');
 return <main>
  <Title level={1}>Anta consumer test</Title>
  <div><Tag tone="success" label="Browser JSX" /></div>
  <div><Button tone="brand" priority="primary" label={`Count: ${count}`} onClick={()=>setCount(value=>value+1)} /></div>
  <Steps fill priority="primary" tone="brand" label="Deployment progress" value={phase} options={options} onStateChange={(_event,{next})=>next&&setPhase(next)}>
   <TabPanel value="build">Build output is ready.</TabPanel>
   <TabPanel value="review">Review the result.</TabPanel>
   <TabPanel value="deploy">Deploy the release.</TabPanel>
  </Steps>
  <output aria-live="polite">Phase: {phase}</output>
 </main>;
}
