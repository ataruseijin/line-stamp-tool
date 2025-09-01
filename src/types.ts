
export type Blend = 'normal'|'multiply'|'screen'|'overlay'|'darken'|'lighten'
export type Transform = { x:number; y:number; scale:number; rot:number }
export type LayerBase = {
  id:string; name:string; visible:boolean; locked:boolean;
  opacity:number; blend:Blend; transform:Transform;
}
export type Stroke = { points:number[]; color:string; width:number; mode?:'draw'|'erase' }
export type VectorLayer = LayerBase & { type:'vector'; strokes: Stroke[] }
export type ImageLayer  = LayerBase & { type:'image'; src:string; w:number; h:number }
export type TextLayer   = LayerBase & { type:'text'; text:string; fontSize:number; color:string; fontFamily?:string; stroke?:string; strokeWidth?:number }
export type Layer = VectorLayer | ImageLayer | TextLayer

export type StampDoc = {
  id:string; width:number; height:number; bg:'transparent'|string; layers:Layer[]
}

export type ExportPreset = {
  name:string; targetSize:{ w:number; h:number }; padding:number; fileName:(index:number)=>string;
}

export type StampSet = {
  id:string; title:string; stamps:StampDoc[]; presets:ExportPreset[];
}
