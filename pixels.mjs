const paths={
 plus:'M8 2h8v2h2v6h-2v2H8v-2H6V4h2zM6 14h9v3h-2v5H2v-6h4zM18 13h3v3h3v3h-3v3h-3v-3h-3v-3h3z',
 team:'M5 4h7v2h2v5h-2v2H5v-2H3V6h2zM4 15h9v2h3v5H1v-5h3zM15 5h5v2h2v5h-2v2h-5v-2h2V7h-2zM17 16h4v1h2v5h-5v-5h-1z',
 solo:'M8 2h8v2h2v7h-2v2H8v-2H6V4h2zM6 15h12v2h3v5H3v-5h3z',
 book:'M1 4h8v1h2v15H9v-1H1zm3 3v2h5V7zm0 4v2h5v-2zm11-7h8v15h-8v1h-2V5h2zm0 3v2h5V7zm0 4v2h5v-2z',
 headset:'M8 2h8v2h4v3h2v4h1v9h-2v2h-5V11h4V8h-2V6h-3V5H9v1H6v2H4v3h4v11H3v-2H1v-9h1V7h2V4h4z',
 audio:'M1 9h5V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H1zm14-2h2v2h2v6h-2v2h-2v-3h2v-4h-2zm3-4h2v2h2v3h2v8h-2v3h-2v2h-2v-3h2v-3h2V9h-2V6h-2z',
 silent:'M1 9h5V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H1zm14-1h3v2h2V8h3v3h-2v2h2v3h-3v-2h-2v2h-3v-3h2v-2h-2z',
 gear:'M9 1h6v3h3V3h2v2h2v3h-2v2h3v5h-3v2h2v2h-2v2h-3v-2h-2v4H9v-4H7v2H4v-2H2v-2h2v-2H1v-5h3V8H2V5h2V3h2v1h3zM10 8v2H8v4h2v2h4v-2h2v-4h-2V8z',
 cross:'M3 3h4v2h2v2h2v2h2V7h2V5h2V3h4v4h-2v2h-2v2h-2v2h2v2h2v2h2v4h-4v-2h-2v-2h-2v-2h-2v2H9v2H7v2H3v-4h2v-2h2v-2h2v-2H7V9H5V7H3z',
 pause:'M5 4h5v16H5zm9 0h5v16h-5z',
 torch:'M6 2h12v6h-2v2h-1v12H9V10H8V8H6zm5 9v4h2v-4z'
}
export function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill-rule="evenodd" d="'+paths[n]+'"/></svg>'}
// Hand-cut 18-unit lettering; separate faces and extruded shadows.
const glyphs=[
 'M1 1h3v1h1v3H3V4H1zM0 6h3v1h2v3H2V9H0zM3 11h3v3H5v2H4v2H0v-3h1v-2h2zM6 2h5V1h6v3h-4v2h5v3h-5v2h4v7H6v-7h4V9H5V6h5V5H6zM9 13v2h5v-2z',
 'M3 0h4v1h1v1h3V1h1V0h4v2h2v2h-7v1h6v2h-6v1h7v2H7v1h10v7H4v-4H3v1H0v-3h2v-1h1v-1H0V8h7V7H1V5h6V4H0V2h4V1H3zM7 12v1h7v-1zM7 14v1h7v-1zM7 16v1h7v-1z',
 'M0 1h18v4h-8v2h3v1h2v1h2v1h1v4h-3v-1h-2v-1h-2v-1h-1v7H6V5H0z',
 'M0 1h6v3H5v3h1v3H5v3h1v3H4v1H0v-3h2v-4H0V7h2V4H0zM7 4h2v6H7zM9 1h2v12h-1v2H9v2H8v1H5v-2h2v-2h1v-2h1zM12 1h6v3h-2v3h2v3h-2v5h2v3h-7v-3h2v-5h-1V7h1V4h-1z'
]
export function decorate(){
 document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.i)))
 let svg='<svg viewBox="-2 -2 82 25" shape-rendering="crispEdges" aria-hidden="true">'
 for(const [y,s,c] of [[2,2,'#080e19'],[1,.8,'#080e19'],[2,0,'#a15020'],[1,0,'#db7729'],[0,0,'']])
 glyphs.forEach((d,i)=>{const col=c||(i<2?'#fff4cf':'#ffbf3b');svg+='<path transform="translate('+i*20+' '+y+')" fill="'+col+'" stroke="'+col+'" stroke-width="'+s+'" fill-rule="evenodd" d="'+d+'"/>'})
 document.querySelector('#title').innerHTML=svg+'</svg>'
}
