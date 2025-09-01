
import React, { useMemo, useRef } from 'react'
import { useApp } from './store'
import { CanvasStage } from './CanvasStage'
import { exportSetZip } from './exportUtils'

export default function App(){
  const { set, activeIndex, addStamp, duplicateStamp, removeStamp, setTool, tool, pen, setPenColor, setPenWidth, setPadding } = useApp()
  const stageRefs = useMemo(()=> set.stamps.map(()=> React.createRef<any>()), [set.stamps.length])

  const exportAll = async ()=>{
    await exportSetZip(stageRefs, set.presets)
  }

  return (
    <div className="layout">
      {/* left: stamp list / tools */}
      <div className="panel">
        <div className="tabs">
          {set.stamps.map((s, i)=>(
            <button key={s.id} className={"tab"+(i===activeIndex?' active':'')} onClick={()=>useApp.setState({activeIndex:i})}>{i+1}</button>
          ))}
          <button className="tab" onClick={addStamp}>＋</button>
          <button className="tab" onClick={duplicateStamp}>複製</button>
          <button className="tab" onClick={()=>removeStamp(activeIndex)}>削除</button>
        </div>

        <div className="toolbar">
          <button onClick={()=>setTool('pen')}  style={{opacity: tool==='pen'?1:.7}}>✏️ ペン</button>
          <button onClick={()=>setTool('eraser')} style={{opacity: tool==='eraser'?1:.7}}>🧽 消しゴム</button>
          <button onClick={()=>setTool('text')} style={{opacity: tool==='text'?1:.7}} onDoubleClick={()=>useApp.getState().addTextLayer()}>🔤 テキスト</button>
        </div>

        <div className="row">
          <span className="small">色</span>
          <input type="color" value={pen.color} onChange={e=>setPenColor(e.target.value)} />
          <span className="small">太さ</span>
          <input type="range" min={1} max={32} value={pen.width} onChange={e=>setPenWidth(parseInt(e.target.value))} />
          <span className="small">{pen.width}px</span>
        </div>

        <div className="row">
          <button onClick={exportAll}>ZIP一括書き出し</button>
        </div>
      </div>

      {/* center: canvas */}
      <div className="panel" style={{display:'flex', justifyContent:'center', alignItems:'center'}}>
        <CanvasStage />
      </div>

      {/* right: presets */}
      <div className="panel">
        <h3>書き出しプリセット</h3>
        <div className="list">
          {set.presets.map(p=>(
            <div key={p.name} className="grid">
              <div>{p.name} <span className="small">({p.targetSize.w}×{p.targetSize.h})</span></div>
              <div className="row">
                <span className="small">余白</span>
                <input type="number" value={p.padding} min={0} max={200} onChange={e=>setPadding(p.name, parseInt(e.target.value||'0'))} />
                <span className="small">px</span>
              </div>
            </div>
          ))}
        </div>
        <p className="small">※ 余白はオートトリム後に付与されます</p>
        <hr style={{borderColor:'#2a2f3a'}}/>
        <p className="small">テキストは右上の🔤ボタンをダブルクリックで追加（簡易）</p>
      </div>
    </div>
  )
}
