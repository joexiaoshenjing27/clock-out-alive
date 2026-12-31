const paths={
 plus:'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
 team:'M9 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm6 1a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM4 18c0-3 2.5-5 5-5s5 2 5 5v1H4zm11-4c2.2 0 5 1.5 5 4v1h-4.5v-1c0-1.5-.6-2.9-1.6-3.9.4-.1.7-.1 1.1-.1z',
 solo:'M12 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm-6 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5v1H6z',
 book:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 12.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm1-2.5h-2v-.5c0-1.3 1-1.9 1.8-2.4.7-.4 1.2-.8 1.2-1.6a2 2 0 0 0-4 0H8a4 4 0 0 1 8 0c0 1.6-.9 2.4-1.8 3-.7.4-1.2.8-1.2 1.5z',
 headset:'M12 4a7 7 0 0 0-7 7v7h3v-6H6.5v-1a5.5 5.5 0 0 1 11 0v1H16v6h3v-7a7 7 0 0 0-7-7z',
 audio:'M4 9h4l5-4v14l-5-4H4zm12.5-1.5a5 5 0 0 1 0 9l-1-1.2a3.5 3.5 0 0 0 0-6.6z',
 silent:'M4 9h4l5-4v14l-5-4H4zm11.5.5L18 12l2.5-2.5 1 1L19 13l2.5 2.5-1 1L18 14l-2.5 2.5-1-1L17 13l-2.5-2.5z',
 gear:'M10.5 3h3l.5 2.3a6.5 6.5 0 0 1 1.8.8l2-1.2 2.1 2.1-1.2 2a6.5 6.5 0 0 1 .8 1.8l2.3.5v3l-2.3.5a6.5 6.5 0 0 1-.8 1.8l1.2 2-2.1 2.1-2-1.2a6.5 6.5 0 0 1-1.8.8l-.5 2.3h-3l-.5-2.3a6.5 6.5 0 0 1-1.8-.8l-2 1.2-2.1-2.1 1.2-2a6.5 6.5 0 0 1-.8-1.8L2.2 13.5v-3l2.3-.5a6.5 6.5 0 0 1 .8-1.8l-1.2-2 2.1-2.1 2 1.2a6.5 6.5 0 0 1 1.8-.8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 cross:'M6 6l12 12M18 6L6 18',
 pause:'M7 5h3v14H7zm7 0h3v14h-3z',
 torch:'M9 3h6v4l-1.5 2v12h-3V9L9 7zm2.2 8v3.5h1.6V11z',
 cam:'M4 7h3l1.5-2h7L17 7h3v12H4zm8 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
 hide:'M3 5h18v14H3zm3 3v2h12V8zm0 5v2h12v-2z',
 exit:'M5 4h9v3h-2V6H7v12h5v-1h2v3H5zm9 4 5 4-5 4v-2.5H9v-3h5z',
 gate:'M4 4h2v16H4zm5 0h2v16H9zm5 0h2v16h-2zm4 0h2v16h-2zM4 11h16v2H4z',
 lift:'M12 4l6 6h-4v4h-4v-4H6zm-6 13h12v2H6z',
 rescue:'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
 eye:'M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 wave:'M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14',
 lock:'M7 10V7a5 5 0 0 1 10 0v3h2v10H5V10zm2 0h6V7a3 3 0 0 0-6 0z',
 bell:'M12 3a6 6 0 0 0-6 6v4l-2 2v1h16v-1l-2-2V9a6 6 0 0 0-6-6zm-2 15a2 2 0 0 0 4 0z',
 bag:'M7 7V6a5 5 0 0 1 10 0v1h3v13H4V7zm2 0h6V6a3 3 0 0 0-6 0z',
 phone:'M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.3 1l-2.2 2.2z',
 clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-1 2v6l4.5 2.5.8-1.4-3.8-2.1V7z',
 tape:'M3 6h18v12H3V6zm2 2v8h14V8H5zm3.5 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
 pry:'M18.5 3.5 20.5 5.5 9.5 16.5l-4 1.5 1.5-4L18.5 3.5zM4 19h16v2H4v-2z',
 uv:'M12 2l2.2 5.4L20 9.5l-4.5 3.6 1.5 5.9L12 15.8 7 19l1.5-5.9L4 9.5l5.8-2.1z',
 seal:'M5 3h14v18H5V3zm3 4v2h8V7H8zm0 4v2h8v-2H8zm0 4v2h5v-2H8z'
}
export function icon(n){
 if(n==='cross'||n==='wave')return '<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" d="'+paths[n]+'"/></svg>'
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+paths[n]+'"/></svg>'
}
export function decorate(){
 document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
 document.querySelector('#title').innerHTML='<div class="rec"><i aria-hidden="true"></i>REC 02:17 · CH-07</div><h1>活著<span>下班</span></h1>'
}
