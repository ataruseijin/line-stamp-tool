
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { StampSet, StampDoc, Layer, VectorLayer, ExportPreset } from './types'

const newVectorLayer = (name='Draw'): VectorLayer => ({
  id: crypto.randomUUID(), type:'vector', name, visible:true, locked:false,
  opacity:1, blend:'normal', transform:{x:0,y:0,scale:1,rot:0},
  strokes:[]
})

const newDoc = (w=1024, h=1024): StampDoc => ({
  id: crypto.randomUUID(), width:w, height:h, bg:'transparent', layers:[newVectorLayer()]
})

const defaultPresets: ExportPreset[] = [
  { name:'stickers', targetSize:{w:512,h:512}, padding:24, fileName:(i)=>`sticker_${String(i+1).padStart(2,'0')}.png` },
  { name:'tab', targetSize:{w:96,h:74}, padding:8, fileName:(_)=>`tab.png` },
  { name:'main', targetSize:{w:240,h:240}, padding:16, fileName:(_)=>`main.png` },
]

type Tool = 'pen'|'eraser'|'move'|'text'

type State = {
  set: StampSet
  activeIndex: number
  activeLayerId: string
  tool: Tool
  pen: { color:string; width:number }
  addStamp: () => void
  duplicateStamp: () => void
  removeStamp: (i:number) => void
  updateDoc: (fn:(d:StampDoc)=>void) => void
  addTextLayer: () => void
  setTool: (t:Tool)=>void
  setPenColor: (c:string)=>void
  setPenWidth: (w:number)=>void
  setPadding: (name:string, pad:number)=>void
  getActive: () => StampDoc
}

export const useApp = create<State>()(immer((set, get)=> ({
  set: { id:'default', title:'My LINE Stamps', stamps:[newDoc()], presets: defaultPresets },
  activeIndex: 0,
  activeLayerId: '', // will set to first vector
  tool: 'pen',
  pen: { color:'#000000', width:6 },
  addStamp: ()=> set(s=>{ s.set.stamps.push(newDoc()); s.activeIndex = s.set.stamps.length-1 }),
  duplicateStamp: ()=> set(s=>{
    const src = s.set.stamps[s.activeIndex]
    const copy = JSON.parse(JSON.stringify(src)) as StampDoc
    copy.id = crypto.randomUUID()
    s.set.stamps.splice(s.activeIndex+1,0,copy)
    s.activeIndex += 1
  }),
  removeStamp: (i)=> set(s=>{
    if (s.set.stamps.length<=1) return
    s.set.stamps.splice(i,1)
    s.activeIndex = Math.max(0, s.activeIndex-1)
  }),
  updateDoc: (fn)=> set(s=>{ fn(s.set.stamps[s.activeIndex]) }),
  addTextLayer: ()=> set(s=>{
    const d = s.set.stamps[s.activeIndex]
    const t = { id:crypto.randomUUID(), type:'text', name:'Text', visible:true, locked:false,
      opacity:1, blend:'normal', transform:{x:100,y:100,scale:1,rot:0},
      text:'こんにちは', fontSize:72, color:'#000', stroke:'#fff', strokeWidth:6 } as any
    d.layers.push(t)
  }),
  setTool: (t)=> set(s=>{ s.tool = t }),
  setPenColor: (c)=> set(s=>{ s.pen.color = c }),
  setPenWidth: (w)=> set(s=>{ s.pen.width = w }),
  setPadding: (name, pad)=> set(s=>{
    const p = s.set.presets.find(p=>p.name===name); if (p) p.padding = pad
  }),
  getActive: ()=> get().set.stamps[get().activeIndex]
})))
