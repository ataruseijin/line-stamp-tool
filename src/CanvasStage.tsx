
import React, { useRef, useState } from 'react'
import { Stage, Layer as KLayer, Line, Group, Rect, Text } from 'react-konva'
import type { StampDoc, Layer, VectorLayer } from './types'
import { useApp } from './store'

export const CanvasStage: React.FC = ()=>{
  const stageRef = useRef<any>(null)
  const { getActive, tool, pen, updateDoc } = useApp()
  const doc: StampDoc = getActive()
  const [isDrawing, setDrawing] = useState(false)

  const activeVecIndex = doc.layers.findIndex(l=>l.type==='vector')
  const pointer = ()=> stageRef.current?.getPointerPosition?.()

  const start = (e:any)=>{
    const ev = e.evt as PointerEvent
//    if (ev.pointerType !== 'pen' && tool!=='eraser') {
//      // ペン以外は描画しない（指は別用途）
//      if (tool==='pen') return
//    }
    if (tool!=='pen' && tool!=='eraser') return
    const p = pointer(); if (!p) return
    updateDoc((d)=>{
      const v = d.layers[activeVecIndex] as VectorLayer
      v.strokes.push({ points:[p.x,p.y], color: pen.color, width: pen.width, mode: tool==='eraser'?'erase':'draw' })
    })
    setDrawing(true)
  }
  const move = ()=>{
    if (!isDrawing) return
    const p = pointer(); if (!p) return
    updateDoc((d)=>{
      const v = d.layers[activeVecIndex] as VectorLayer
      const last = v.strokes[v.strokes.length-1]
      last.points.push(p.x,p.y)
    })
  }
  const end = ()=> setDrawing(false)

  return (
    <div className="stageWrap">
      <Stage
        ref={stageRef}
        width={doc.width} height={doc.height}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        style={{ touchAction:'none', background:'transparent' }}
      >
        <KLayer>
          {doc.bg!=='transparent' && <Rect x={0} y={0} width={doc.width} height={doc.height} fill={doc.bg} />}
          {/* ガイド：キャンバス外枠 */}
          <Rect x={0} y={0} width={doc.width} height={doc.height} stroke="#2a2f3a" />
          {doc.layers.map((layer:Layer)=>{
            if (!layer.visible) return null
            return (
              <Group key={layer.id}
                opacity={layer.opacity}
                rotation={layer.transform.rot}
                x={layer.transform.x} y={layer.transform.y}
                scaleX={layer.transform.scale} scaleY={layer.transform.scale}
              >
                {layer.type==='vector' && (layer as VectorLayer).strokes.map((s,i)=>(
                  <Line key={i} points={s.points}
                    stroke={s.mode==='erase' ? 'rgba(0,0,0,1)' : s.color}
                    globalCompositeOperation={s.mode==='erase' ? 'destination-out' : 'source-over'}
                    strokeWidth={s.width} lineCap="round" lineJoin="round" />
                ))}
                {layer.type==='text' && (
                  <Text text={layer.text} fontSize={layer.fontSize} fill={layer.color}
                    stroke={layer.stroke} strokeWidth={layer.strokeWidth||0}
                    x={layer.transform.x} y={layer.transform.y} />
                )}
              </Group>
            )
          })}
        </KLayer>
      </Stage>
    </div>
  )
}
