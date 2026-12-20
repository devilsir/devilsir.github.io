const paths={
 guia:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2M12 17v.2',
 passeio:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-3 6-6 3 3-6Z',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 arrastar:'M8 7l-5 5 5 5m8-10 5 5-5 5',
 retorno:'M8 4 2 10l6 6M2 10h12a7 7 0 0 1 7 7v2',
 eye:'M1 12Q12-4 23 12Q12 28 1 12ZM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 split:'M12 1v22M10 3a9 9 0 0 0 0 18M15 3a9 9 0 0 1 0 18M13 7h6m-6 5h8m-8 5h6',
 pin:'M6 3h12v18l-6-4-6 4Z',
 photo:'M3 4h18v16H3ZM3 16l5-5 5 5 3-3 5 5M17 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 arrow:'M3 12h18m-7-7 7 7-7 7',back:'M21 12H3m7-7-7 7 7 7',
 book:'M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 full:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
 settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 close:'M5 5l14 14M19 5 5 19',plus:'M4 12h16m-8-8v16',minus:'M4 12h16',
 lens:'M17 17l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 drop:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 low:'M2 19h20M6 16a6 6 0 0 1 12 0M12 3v4M3 7l3 3M21 7l-3 3',
 crystal:'M12 2 4 8v9l8 5 8-5V8ZM4 8l8 5 8-5m-8 5v9',
 play:'M6 3v18l14-9Z',pause:'M8 4v16m8-16v16',step:'M4 5v14l11-7Zm15 0v14',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',download:'M12 2v13m-5-5 5 5 5-5M3 16v5h18v-5',
 check:'M4 12l5 5L20 6', layers:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'
}
export const icone=nome=>nome?`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[nome]}"/></svg>`:''
export const botao=(a,t='',i='',cls='',label='')=>`<button type="button" data-a="${a}" class="${cls}" ${label?'title="'+label+'" aria-label="'+label+'"':''}>${i==='arrow'?t+icone(i):icone(i)+t}</button>`
