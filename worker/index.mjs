import {RoomDO} from './room.mjs'
export {RoomDO}

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function genCode(){
 const buf=new Uint8Array(6)
 crypto.getRandomValues(buf)
 return Array.from(buf,b=>alphabet[b%alphabet.length]).join('')
}

export default {
 async fetch(req,env){
  const url=new URL(req.url)
  const headers={'Access-Control-Allow-Origin':env.ALLOWED_ORIGIN||'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'}
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(url.pathname==='/ping')return new Response('ok',{headers})
  if(url.pathname==='/ws'||url.pathname==='/sync'){
   let code=(url.searchParams.get('code')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)
   if(!code&&url.searchParams.get('create')==='1')code=genCode()
   if(code.length!==6)return Response.json({error:'找不到房间，请核对六位房间码'},{headers})
   const id=env.ROOMS.idFromName(code)
   const stub=env.ROOMS.get(id)
   const forwarded=new Request(req,{headers:new Headers(req.headers)})
   forwarded.headers.set('X-Room-Code',code)
   return stub.fetch(forwarded)
  }
  return new Response('Clock Out Alive room worker',{headers})
 }
}
