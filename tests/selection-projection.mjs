// Check selection wrappers and their public types with a DOM-free JSX renderer.
import assert from 'node:assert/strict'
import { before } from 'node:test'
import { Module } from 'node:module'
import { resolve } from 'node:path'
import { build } from 'esbuild'
import ts from 'typescript'
import { componentTest as test } from './component-tier.mjs'
let runtime
before(async()=>{
  const result=await build({stdin:{contents:"export {Calendar,RadioGroup,Tab,TabList,Tabs,configure} from './src/index'",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'cjs',alias:{'@antadesign/anta/jsx-runtime':resolve('src/jsx-runtime')}})
  const compiled=new Module(resolve('tests/selection-projection.cjs'));compiled._compile(result.outputFiles[0].text,compiled.id);runtime=compiled.exports
})
const find=(node,type)=>node?.type===type?node:(node?.children??[]).flat(Infinity).map(child=>find(child,type)).find(Boolean)
test.fast('Selection components preserve their public callback types',()=>{
  const config=ts.readConfigFile('src/tsconfig.json',ts.sys.readFile)
  const parsed=ts.parseJsonConfigFileContent(config.config,ts.sys,resolve('src'))
  const program=ts.createProgram(['tests/selection-types.fixture.tsx'],{...parsed.options,rootDir:resolve('.'),noEmit:true})
  const diagnostics=ts.getPreEmitDiagnostics(program)
  assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{
    getCanonicalFileName:file=>file,getCurrentDirectory:ts.sys.getCurrentDirectory,getNewLine:()=> '\n',
  }))
})

const project = (type, props, ...children) => ({ type, props, children })
const configureProjection = () => runtime.configure(project, 'fragment', {
  useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}],
  useMemo: render => render(),
  useId: () => ':selection:',
})

test.fast('Tabs and TabList direct calls project their strip without a renderer pass', () => {
  configureProjection()
  const items = [
    { value: 'draft', label: 'Draft', closeLabel: 'Close Draft' },
    { value: 'saved', label: 'Saved' },
  ]
  const panel = project('a-tabpanel', { value: 'draft' }, 'Draft document')
  const types = nodes => nodes.map(node => node?.type ?? null)
  const keys = nodes => nodes.map(node => node?.props.key ?? null)
  for (const onClose of [undefined, () => {}]) {
    const root = runtime.Tabs({ options: items, value: 'draft', children: panel, onClose })
    assert.equal(root.type, 'fragment')
    assert.deepEqual(types(root.children), ['a-tabs', 'a-tabpanel', 'template'])
    const [strip, projectedPanel, end] = root.children
    assert.equal(projectedPanel, panel)
    assert.equal(end.props['data-anta-tabs-end'], '')
    assert.equal(strip.props.role, onClose ? 'group' : 'tablist')
    assert.equal(strip.children.length, 1)

    let [tabs] = strip.children
    if (onClose) {
      const layout = tabs
      assert.equal(layout.type, 'fragment')
      assert.equal(layout.children.length, 2)
      const [list, buttons] = layout.children
      assert.equal(list.type, 'a-tabs-list')
      assert.equal(list.props.role, 'tablist')
      assert.equal(list.children.length, 1)
      assert.deepEqual(types(buttons), ['button', null])
      assert.deepEqual(keys(buttons), ['draft', null])
      assert.equal(buttons[0].props['data-anta-tab-close'], 'draft')
      ;[tabs] = list.children
    }
    assert.deepEqual(types(tabs), ['a-tab', 'a-tab'])
    assert.deepEqual(keys(tabs), ['draft', 'saved'])
  }

  for (const value of ['draft', 'saved']) {
    const root = runtime.TabList({
      items,
      value,
      renderTab: (item, tabProps) => runtime.Tab({ ...tabProps, children: item.label }),
      renderAction: item => project('button', {}, `Pin ${item.label}`),
    })
    assert.equal(root.type, 'fragment')
    assert.equal(root.children[0].type, 'a-tabs')
    assert.equal(root.children[0].props.state, value)
    assert.equal(find(root, 'a-tab')?.props.value, 'draft')
    assert.equal(find(root, 'button')?.children[0], 'Pin Draft')
  }
})

for(const shim of [false,true])test.fast(`Selection value projection works without DOM access (window: ${shim})`,()=>{
  if(shim)globalThis.window={}
  try {
    configureProjection()
    for(const [name,tag] of [['Calendar','a-calendar'],['RadioGroup','a-radio-group'],['Tabs','a-tabs']]) {
      const requests=[]
      const controlled=find(runtime[name]({value:'',options:[],locale:'en-US',onStateChange:(e,d)=>requests.push(d)}),tag)
      const input='state',initial='default-state'
      assert.equal(controlled.props[input],'')
      assert.equal(controlled.props[initial],undefined)
      assert.equal('VALUE' in controlled.props,false)
      assert.equal('defaultvalue' in controlled.props,false)
      assert.equal('value' in controlled.props,false)
      const detail={next:'b',prev:'',reason:'user'}
      controlled.props.onstatechange({nativeEvent:{detail}})
      assert.deepEqual(requests,[detail])
      const uncontrolled=find(runtime[name]({defaultValue:'2026-10-08',options:[],locale:'en-US'}),tag)
      assert.equal(uncontrolled.props[input],undefined)
      assert.equal(uncontrolled.props[initial],'2026-10-08')
    }
  } finally {if(shim)delete globalThis.window}
})
