// Funções de desenho copiadas literalmente de animacoes/rpg_raio_atomico/script.js.
// Isolamento dos dados de NPC e do relógio. Nenhum estado do jogo é aberto ou alterado.
const spriteCanvas=document.createElement("canvas");spriteCanvas.width=spriteCanvas.height=16;
const spriteCtx=spriteCanvas.getContext("2d");
function spriteRect(x, y, width, height, color){
  spriteCtx.fillStyle = color;
  spriteCtx.fillRect(x, y, width, height);
}
const panelOpen=()=>false;const state={settings:{reducedMotion:false}};
export function drawNpcAsset(ctx,definition,{direction="down",moving=false,time=0,phase=0}={},x=0,y=0){
  const timeSec=Number.isFinite(time)?time:0;
function drawNPCSprite(npc, screenX, screenY){
  const definition = npc.definition;
  spriteCtx.clearRect(0,0,16,16);
  const side = npc.dir === 'left' ? -1 : npc.dir === 'right' ? 1 : 0;
  const headX = 5+side;
  spriteRect(headX,2,6,6,definition.skin);
  spriteRect(4,8,8,6,definition.coat);
  const stride = npc.moving && (npc.inScene || !panelOpen()) && !state.settings.reducedMotion ? Math.floor(timeSec*7+npc.phase)%2 : 0;
  spriteRect(5,13+stride,2,2,'#786675');
  spriteRect(9,14-stride,2,2,'#786675');

  switch(definition.style){
    case 'professor':
      spriteRect(4,1,8,2,'#dce2ef');
      spriteRect(7,8,2,5,definition.accent);
      break;
    case 'assistant':
      spriteRect(4,1,8,3,'#392d2f');
      spriteRect(3,8,2,5,definition.accent);
      break;
    case 'technician':
      spriteRect(3,1,10,2,'#dca85d');
      spriteRect(11,8,2,5,definition.accent);
      spriteRect(4,10,2,2,'#473f36');
      break;
    case 'student':
      spriteRect(5,1,6,2,'#25283c');
      spriteRect(3,9,2,3,definition.accent);
      break;
    case 'researcher':
      spriteRect(3,1,10,2,'#55785f');
      spriteRect(11,3,2,2,'#55785f');
      spriteRect(6,9,4,1,definition.accent);
      break;
    case 'scientist':
      spriteRect(4,1,8,2,'#d3d6e8');
      spriteRect(4,4,2,1,'#4f5879');
      spriteRect(10,4,2,1,'#4f5879');
      spriteRect(7,8,2,5,definition.accent);
      break;
    case 'caretaker':
      spriteRect(4,1,8,3,'#6b4b3d');
      spriteRect(3,9,2,4,definition.accent);
      spriteRect(12,10,1,5,'#8d6c43');
      break;
  }

  if(npc.dir === 'up'){
    const hairColor = ['scientist','professor'].includes(definition.style) ? '#dce2ef' : '#42313a';
    spriteRect(5,3,6,4,hairColor);
    spriteRect(7,8,2,5,definition.coat);
  }else if(side){
    spriteRect(side > 0 ? headX+4 : headX+1,5,1,1,'#2d2635');
  }else{
    spriteRect(6,5,1,1,'#2d2635');
    spriteRect(9,5,1,1,'#2d2635');
  }
  ctx.drawImage(spriteCanvas,npc.inScene ? screenX : Math.round(screenX),npc.inScene ? screenY : Math.round(screenY),16,16);

}
  drawNPCSprite({definition,dir:direction,moving,inScene:true,phase},x,y);
}
export function npcRegistry(){return [...(window.GAME_DATA?.NPCS||[]),...(window.CAMPUS_RESIDENTS||[])]}
export function drawItemIcon(canvas, item){
  const iconContext = canvas.getContext('2d');
  iconContext.imageSmoothingEnabled = false;
  iconContext.clearRect(0,0,24,24);
  iconContext.fillStyle = '#0b0f1c';
  iconContext.fillRect(0,0,24,24);
  iconContext.fillStyle = item.color;
  if(item.kind.includes('Amostra')){
    iconContext.fillRect(7,3,10,17);
    iconContext.fillStyle = '#0b1b28';
    iconContext.fillRect(9,6,6,8);
    iconContext.fillStyle = '#dff8ff';
    iconContext.fillRect(10,8,4,2);
  }else if(item.kind.includes('Ferramenta')){
    iconContext.fillRect(4,5,16,12);
    iconContext.fillStyle = '#0b1b28';
    iconContext.fillRect(7,7,10,6);
    iconContext.fillStyle = '#e7eaf6';
    iconContext.fillRect(9,9,6,2);
    iconContext.fillStyle = '#565e78';
    iconContext.fillRect(9,18,6,3);
  }else if(item.kind.includes('Colecionável') || item.kind === 'Segredo'){
    iconContext.fillRect(8,3,8,18);
    iconContext.fillRect(3,8,18,8);
    iconContext.fillStyle = '#fff3bf';
    iconContext.fillRect(10,7,4,10);
  }else{
    iconContext.fillRect(4,6,16,13);
    iconContext.fillStyle = '#172033';
    iconContext.fillRect(7,9,10,3);
    iconContext.fillStyle = '#e7eaf6';
    iconContext.fillRect(16,8,2,7);
  }
}
