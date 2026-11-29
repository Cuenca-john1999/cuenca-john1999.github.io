import {REASONING_MODELS,RUNTIME} from './cv-reasoning.mjs';
let engine=null,current=null,busy=false;
self.onmessage=async({data:m})=>{
 if(m?.type!=='plan'||busy)return;busy=true;
 try{
  const model=REASONING_MODELS.find(x=>x.id===m.model);
  if(!model||!m.packet||!Array.isArray(m.packet.messages)||!m.packet.schema)throw Error('Invalid model or request');
  if(!self.navigator?.gpu)throw Error('WebGPU unavailable in this worker');
  const start=performance.now();
  if(current!==model.id){
   if(engine)await engine.unload();
   engine=null;current=null;
   const {CreateMLCEngine}=await import('https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@'+RUNTIME+'/+esm');
   engine=await CreateMLCEngine(model.id,{initProgressCallback:p=>self.postMessage({type:'progress',progress:Number.isFinite(p.progress)?Math.round(p.progress*100):null})});
   current=model.id;
  }
  const loadMs=Math.round(performance.now()-start),infer=performance.now();
  const request={messages:m.packet.messages,temperature:0,max_tokens:240,response_format:{type:'json_object',schema:JSON.stringify(m.packet.schema)}};
  if(model.thinking)request.extra_body={enable_thinking:false};
  const answer=await engine.chat.completions.create(request);
  const choice=answer.choices?.[0];
  self.postMessage({type:'result',raw:choice?.finish_reason==='stop'?choice.message?.content:null,loadMs,inferenceMs:Math.round(performance.now()-infer),usage:answer.usage||null});
 }catch(e){self.postMessage({type:'error',message:String(e?.message||e).slice(0,160)});}
 finally{busy=false;}
};
