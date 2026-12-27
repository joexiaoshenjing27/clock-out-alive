const paths={
 plus:'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
 team:'M9 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm6 1a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM4 18c0-3 2.5-5 5-5s5 2 5 5v1H4zm11-4c2.2 0 5 1.5 5 4v1h-4.5v-1c0-1.5-.6-2.9-1.6-3.9.4-.1.7-.1 1.1-.1z',
 solo:'M12 5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm-6 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5v1H6z',
 book:'M4 5h6.5c1.1 0 1.5.5 1.5 1.5V19c-.6-.7-1.4-1-2.5-1H4zm16 0h-6.5c-1.1 0-1.5.5-1.5 1.5V19c.6-.7 1.4-1 2.5-1H20z',
 headset:'M12 4a7 7 0 0 0-7 7v7h3v-6H6.5v-1a5.5 5.5 0 0 1 11 0v1H16v6h3v-7a7 7 0 0 0-7-7z',
 audio:'M4 9h4l5-4v14l-5-4H4zm12.5-1.5a5 5 0 0 1 0 9l-1-1.2a3.5 3.5 0 0 0 0-6.6z',
 silent:'M4 9h4l5-4v14l-5-4H4zm11.5.5L18 12l2.5-2.5 1 1L19 13l2.5 2.5-1 1L18 14l-2.5 2.5-1-1L17 13l-2.5-2.5z',
 gear:'M10.5 3h3l.5 2.3a6.5 6.5 0 0 1 1.8.8l2-1.2 2.1 2.1-1.2 2a6.5 6.5 0 0 1 .8 1.8l2.3.5v3l-2.3.5a6.5 6.5 0 0 1-.8 1.8l1.2 2-2.1 2.1-2-1.2a6.5 6.5 0 0 1-1.8.8l-.5 2.3h-3l-.5-2.3a6.5 6.5 0 0 1-1.8-.8l-2 1.2-2.1-2.1 1.2-2a6.5 6.5 0 0 1-.8-1.8L2.2 13.5v-3l2.3-.5a6.5 6.5 0 0 1 .8-1.8l-1.2-2 2.1-2.1 2 1.2a6.5 6.5 0 0 1 1.8-.8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
 cross:'M6 6l12 12M18 6L6 18',
 pause:'M7 5h3v14H7zm7 0h3v14h-3z',
 torch:'M9 3h6v4l-1.5 2v12h-3V9L9 7zm2.2 8v3.5h1.6V11z'
}
export function icon(n){
 if(n==='cross')return '<svg aria-hidden="true" viewBox="0 0 24 24"><path stroke="currentColor" stroke-width="2" fill="none" d="'+paths[n]+'"/></svg>'
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+paths[n]+'"/></svg>'
}
export function decorate(){
 document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
 document.querySelector('#title').innerHTML='<div class="rec"><i aria-hidden="true"></i>REC 02:17 · CH-07</div><h1>活著<span>下班</span></h1>'
}
