
import JSZip from 'jszip'

const dataUrlToImage = (url:string)=> new Promise<HTMLImageElement>(res=>{ const im=new Image(); im.onload=()=>res(im); im.src=url; })

function drawToCanvas(img:HTMLImageElement){
  const canvas=document.createElement('canvas'); canvas.width=img.width; canvas.height=img.height
  const ctx=canvas.getContext('2d')!; ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0)
  return {canvas, ctx, w:canvas.width, h:canvas.height}
}

function alphaBBox(data:Uint8ClampedArray, w:number, h:number){
  let minX=w, minY=h, maxX=-1, maxY=-1
  for (let y=0; y<h; y++){
    for (let x=0; x<w; x++){
      const a = data[(y*w + x)*4 + 3]
      if (a>0){ if(x<minX)minX=x; if(y<minY)minY=y; if(x>maxX)maxX=x; if(y>maxY)maxY=y }
    }
  }
  if (maxX<0) return {x:0,y:0,w:1,h:1}
  return {x:minX, y:minY, w:maxX-minX+1, h:maxY-minY+1}
}

export async function exportPNGFromStage(stage:any, targetW:number, targetH:number, padding:number): Promise<string>{
  const dataURL = stage.toDataURL({ mimeType:'image/png', pixelRatio:2 })
  const img = await dataUrlToImage(dataURL)
  const src = drawToCanvas(img)
  const bbox = alphaBBox(src.ctx.getImageData(0,0,src.w,src.h).data, src.w, src.h)

  const cut = document.createElement('canvas'); cut.width=bbox.w + padding*2; cut.height=bbox.h + padding*2
  const cctx = cut.getContext('2d')!
  cctx.clearRect(0,0,cut.width,cut.height)
  cctx.drawImage(src.canvas, bbox.x, bbox.y, bbox.w, bbox.h, padding, padding, bbox.w, bbox.h)

  const out = document.createElement('canvas'); out.width=targetW; out.height=targetH
  const octx = out.getContext('2d')!
  octx.clearRect(0,0,targetW,targetH)

  const scale = Math.min(targetW/cut.width, targetH/cut.height)
  const dw = Math.round(cut.width*scale), dh = Math.round(cut.height*scale)
  octx.drawImage(cut, Math.round((targetW-dw)/2), Math.round((targetH-dh)/2), dw, dh)
  return out.toDataURL('image/png')
}

export async function exportSetZip(stageRefs:any[], presets:{name:string; targetSize:{w:number;h:number}; padding:number; fileName:(i:number)=>string;}[]){
  const zip = new JSZip()
  for (const preset of presets){
    const folder = zip.folder(preset.name)!
    for (let i=0;i<stageRefs.length;i++){
      const png = await exportPNGFromStage(stageRefs[i].current, preset.targetSize.w, preset.targetSize.h, preset.padding)
      const base64 = png.split(',')[1]
      folder.file(preset.fileName(i), base64, {base64:true})
    }
  }
  const blob = await zip.generateAsync({type:'blob'})
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'line-stamp-set.zip'; a.click(); URL.revokeObjectURL(a.href)
}
