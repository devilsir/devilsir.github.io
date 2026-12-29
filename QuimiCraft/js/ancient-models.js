"use strict";

globalThis.QuimiCraftAncientModels={
  create(THREE,part,beam,jointLeg){
    const gem=new THREE.OctahedronGeometry(1,0);
    // High-resolution sculpted organic geometries (shared across all Old Gods & minions)
    function makeRibbedChitin(){
      const g=new THREE.SphereGeometry(1,22,16);
      const pos=g.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const ang=Math.atan2(x,z),lat=Math.asin(Math.max(-1,Math.min(1,y)));
        const rib=1+.065*Math.cos(ang*8)*Math.cos(lat)+.038*Math.sin(lat*10)+.028*Math.cos(ang*4+y*5);
        pos.setXYZ(i,x*rib,y*(1+.035*Math.cos(ang*6)),z*rib);
      }
      g.computeVertexNormals();
      return g;
    }
    function makeVeinedFlesh(){
      const g=new THREE.SphereGeometry(1,22,16);
      const pos=g.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const ang=Math.atan2(x,z);
        const bump=1+.048*Math.sin(ang*6+y*7)+.032*Math.cos(ang*10-y*9)+.025*Math.sin(x*8+z*8);
        pos.setXYZ(i,x*bump,y*bump,z*bump);
      }
      g.computeVertexNormals();
      return g;
    }
    function makeCurvedFang(){
      const rings=7,segs=8,verts=[],idx=[];
      for(let r=0;r<=rings;r++){
        const t=r/rings;
        const rad=.36*(1-t**.92);
        const y=t-.5;
        const curveZ=-Math.sin(t*Math.PI*.75)*.22-t*t*.18;
        for(let s=0;s<segs;s++){
          const a=s*Math.PI*2/segs;
          const flute=1+.12*Math.cos(a*3)*(1-t);
          verts.push(Math.cos(a)*rad*flute,y,curveZ+Math.sin(a)*rad*.88*flute);
        }
      }
      for(let r=0;r<rings;r++){
        for(let s=0;s<segs;s++){
          const a=r*segs+s,b=r*segs+(s+1)%segs,c=(r+1)*segs+s,d=(r+1)*segs+(s+1)%segs;
          idx.push(a,b,d,a,d,c);
        }
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));
      g.setIndex(idx);g.computeVertexNormals();
      return g;
    }
    const shell=makeRibbedChitin();
    const fleshOrb=makeVeinedFlesh();
    const sphere=new THREE.SphereGeometry(1,22,16);
    const fang=makeCurvedFang();
    const bell=new THREE.CylinderGeometry(.54,1,1,18,3);
    const ringLip=new THREE.TorusGeometry(1,.23,12,28);
    const flatBlade=new THREE.BoxGeometry(1,1,1);
    const disk=new THREE.CircleGeometry(1,36),ring=new THREE.RingGeometry(.44,1,40);
    const line=new THREE.PlaneGeometry(1,1);
    const palettes=new Map();
    const dark=new THREE.MeshLambertMaterial({color:0x171122});
    const bone=new THREE.MeshStandardMaterial({color:new THREE.Color(0xe5d9c0).convertSRGBToLinear(),roughness:.36,metalness:.10});
    const eldritchGold=new THREE.MeshStandardMaterial({color:new THREE.Color(0xd2a44c).convertSRGBToLinear(),roughness:.28,metalness:.80,emissive:new THREE.Color(0x3a2206).convertSRGBToLinear(),emissiveIntensity:.24});
    QuimiCraftFinish.tag(bone,"smooth",true);QuimiCraftFinish.tag(eldritchGold,"metal",true);
    const pupilMat=new THREE.MeshBasicMaterial({color:0x040108});
    const corneaMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.04,metalness:.22,transparent:true,opacity:.26,depthWrite:false});
    const groupAt=(parent,x,y,z)=>{
      const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
    };
    function mesh(parent,geometry,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
      const m=new THREE.Mesh(geometry,mat);
      m.position.set(x,y,z);m.scale.set(sx,sy,sz);
      if(rx||ry||rz)m.rotation.set(rx,ry,rz);
      parent.add(m);return m;
    }
    function palette(profile){
      const key=profile.id;
      if(palettes.has(key))return palettes.get(key);
      const bodyCol=new THREE.Color(QuimiCraftAncients.colorNumber(profile.body)).convertSRGBToLinear();
      const darkCol=new THREE.Color(QuimiCraftAncients.colorNumber(profile.dark)).convertSRGBToLinear();
      const accentHex=QuimiCraftAncients.colorNumber(profile.accent);
      const accentCol=new THREE.Color(accentHex).convertSRGBToLinear();
      const fleshColor=bodyCol.clone().lerp(new THREE.Color(0x52112a).convertSRGBToLinear(),.48);
      const mawColor=darkCol.clone().lerp(new THREE.Color(0x28020e).convertSRGBToLinear(),.76);
      const scleraColor=new THREE.Color(0xf2e4c4).convertSRGBToLinear().lerp(accentCol,.16);
      const outerIris=accentCol.clone().lerp(darkCol,.58);
      const colors={
        carapace:new THREE.MeshStandardMaterial({color:bodyCol,roughness:.44,metalness:.28,emissive:bodyCol,emissiveIntensity:.14}),
        flesh:new THREE.MeshStandardMaterial({color:fleshColor,roughness:.58,metalness:.06,emissive:fleshColor,emissiveIntensity:.14}),
        shade:new THREE.MeshStandardMaterial({color:darkCol,roughness:.76,metalness:.14,emissive:darkCol,emissiveIntensity:.09}),
        maw:new THREE.MeshStandardMaterial({color:mawColor,roughness:.30,metalness:.06,emissive:new THREE.Color(0x420518).convertSRGBToLinear(),emissiveIntensity:.52}),
        sclera:new THREE.MeshStandardMaterial({color:scleraColor,roughness:.18,metalness:.04,emissive:accentCol,emissiveIntensity:.20}),
        irisRing:new THREE.MeshStandardMaterial({color:outerIris,roughness:.24,emissive:accentCol,emissiveIntensity:.42}),
        vein:new THREE.MeshStandardMaterial({color:accentCol,emissive:accentCol,emissiveIntensity:.62,roughness:.34}),
        sac:new THREE.MeshStandardMaterial({color:fleshColor.clone().lerp(accentCol,.38),emissive:accentCol,emissiveIntensity:.38,roughness:.22,transparent:true,opacity:.84}),
        gold:eldritchGold,
        teeth:bone,
        pupil:pupilMat,
        cornea:corneaMat,
        smallGlow:new THREE.MeshBasicMaterial({color:accentHex}),
        glow:new THREE.MeshStandardMaterial({color:accentCol,emissive:accentCol,emissiveIntensity:.95,roughness:.20}),
        accentHex
      };
      for(const [name,finish] of Object.entries({carapace:"scale",flesh:"hide",shade:"hide",maw:"smooth",sclera:"smooth",irisRing:"smooth",vein:"smooth",sac:"smooth",glow:"smooth"}))
        QuimiCraftFinish.tag(colors[name],finish,true);
      palettes.set(key,colors);
      return colors;
    }

    // GPU-friendly swirling void/spore motes aura for Old Gods & Black Empire Sovereign
    function eldritchMotes(parent,hexColor,count=42,height=4.8,radius=2.2){
      const positions=new Float32Array(count*3),seeds=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        const a=Math.random()*Math.PI*2,r=.45+Math.random()*radius,y=Math.random()*height;
        positions[i*3]=Math.cos(a)*r;positions[i*3+1]=y;positions[i*3+2]=Math.sin(a)*r;
        seeds[i*3]=a;seeds[i*3+1]=r;seeds[i*3+2]=Math.random();
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.BufferAttribute(positions,3));
      const mat=new THREE.PointsMaterial({
        color:hexColor,size:.15,transparent:true,opacity:.78,depthWrite:false,blending:THREE.AdditiveBlending
      });
      const pts=new THREE.Points(geo,mat);
      pts.userData={ownGeometry:true,ownMaterial:true,noShadow:true};
      pts.frustumCulled=false;
      parent.add(pts);
      return {pts,seeds,count,height};
    }

    // Multi-layered high-detail Eldritch Eye (chitin brow + mucosal rim + blinking lids + concentric iris + slit pupil + wet cornea!)
    function eldritchEye(parent,eyeList,colors,pos,size,rot=[0,0,0],slit=true){
      const socket=groupAt(parent,...pos);
      socket.rotation.set(...rot);
      // Outer sculpted chitinous orbital socket ridge + mucosal fleshy rim
      mesh(socket,ringLip,colors.carapace,0,0,size*.22,size*1.16,size*1.12,size*.46);
      mesh(socket,ringLip,colors.flesh,0,0,size*.08,size*1.02,size*1.02,size*.48);
      // Sculpted upper & lower chitin brow plates
      mesh(socket,shell,colors.carapace,0,size*.92,size*.06,size*.92,size*.34,size*.42,.18,0,0);
      mesh(socket,shell,colors.flesh,0,-size*.92,size*.06,size*.84,size*.28,size*.38,-.16,0,0);
      const lid=groupAt(socket,0,0,0);
      // Smooth high-res eyeball sclera
      mesh(lid,sphere,colors.sclera,0,0,0,size,size,size*.86);
      // Iris + slit pupil + glossy wet cornea pivot (organic twitch/look animation)
      const irisPivot=groupAt(lid,0,0,0);
      mesh(irisPivot,sphere,colors.irisRing,0,0,-size*.48,size*.68,size*.68,size*.46);
      mesh(irisPivot,sphere,colors.glow,0,0,-size*.58,size*.54,size*.54,size*.42);
      mesh(irisPivot,sphere,colors.pupil,0,0,-size*.86,slit?size*.15:size*.30,slit?size*.48:size*.30,size*.20);
      // Twin bright specular corneal reflections
      mesh(irisPivot,sphere,colors.smallGlow,size*.18,size*.19,-size*.90,size*.095,size*.095,size*.07);
      mesh(irisPivot,sphere,colors.smallGlow,-size*.15,-size*.14,-size*.90,size*.05,size*.05,size*.04);
      // Glossy wet translucent cornea dome
      const cor=mesh(irisPivot,sphere,colors.cornea,0,0,-size*.05,size*1.03,size*1.03,size*.92);
      cor.userData.noShadow=true;
      eyeList.push({lid,iris:irisPivot,phase:pos[0]*2.1+pos[1]*1.7+pos[2]*1.3+size*5,slit});
      return socket;
    }

    // Ringed or hinged Eldritch Maw packed with 3-tier curved fangs, fleshy gum ridges, glowing pharynx & writhing tongue!
    function toothyMaw(parent,mawList,colors,pos,rx,ry,rot=[0,0,0],teethCount=12,ringMode=false){
      const mouth=groupAt(parent,...pos);
      mouth.rotation.set(...rot);
      // Deep dark bloody-void cavity behind teeth
      mesh(mouth,sphere,colors.maw,0,0,rx*.20,rx*.98,ry*.98,rx*.52);
      // Glowing veined inner pharynx deep in gullet
      const tScale=[rx*.36,ry*.36,rx*.18];
      const throat=mesh(mouth,sphere,colors.glow,0,0,rx*.30,...tScale);
      // Writhing segmented eldritch tongue flicking out from inside the maw!
      const tonguePivot=groupAt(mouth,0,-ry*.12,rx*.14);
      const tLen=Math.max(rx,ry)*.68;
      mesh(tonguePivot,fleshOrb,colors.flesh,0,0,-tLen*.38,rx*.16,ry*.12,tLen*.46);
      mesh(tonguePivot,fang,colors.vein,0,0,-tLen*.86,rx*.14,tLen*.54,rx*.14,-Math.PI/2,0,0);
      if(ringMode){
        // Circular toothed horror maw with outer chitin ring + inner fleshy gum lip + 2 concentric curved fang rings!
        mesh(mouth,ringLip,colors.carapace,0,0,rx*.04,rx*1.14,ry*1.14,rx*.46);
        mesh(mouth,ringLip,colors.flesh,0,0,-rx*.06,rx*1.02,ry*1.02,rx*.48);
        const outerRing=groupAt(mouth,0,0,-rx*.12);
        const innerRing=groupAt(mouth,0,0,rx*.03);
        for(let i=0;i<teethCount;i++){
          const a=i*Math.PI*2/teethCount;
          const tx=Math.cos(a)*rx*.92,ty=Math.sin(a)*ry*.92;
          const tooth=mesh(outerRing,fang,colors.teeth,tx,ty,0,rx*.24,rx*.60,rx*.22);
          tooth.rotation.set(-.32,0,a+Math.PI/2);
          if(i%2===0){
            const inner=mesh(innerRing,fang,colors.teeth,tx*.64,ty*.64,0,rx*.19,rx*.44,rx*.18);
            inner.rotation.set(-.22,0,a+Math.PI/2+.16);
          }
        }
        mawList.push({ring:outerRing,inner:innerRing,throat,tongue:tonguePivot,throatScale:tScale,phase:pos[0]*1.9+pos[1]*2.3+pos[2],mode:"ring"});
      }else{
        // Hinged upper & lower jaws with sculpted gum arches & double-row curved razor fangs
        const upper=groupAt(mouth,0,ry*.32,-rx*.04);
        const lower=groupAt(mouth,0,-ry*.32,-rx*.04);
        mesh(upper,shell,colors.carapace,0,ry*.52,.06,rx*1.20,ry*.38,rx*.44);
        mesh(upper,fleshOrb,colors.flesh,0,ry*.36,-.02,rx*1.08,ry*.28,rx*.34);
        mesh(lower,shell,colors.carapace,0,-ry*.52,.06,rx*1.14,ry*.36,rx*.42);
        mesh(lower,fleshOrb,colors.flesh,0,-ry*.36,-.02,rx*1.04,ry*.26,rx*.32);
        const perRow=Math.max(4,Math.round(teethCount/2));
        for(let i=0;i<perRow;i++){
          const t=perRow===1?0:(i/(perRow-1))*2-1;
          const arch=Math.cos(t*Math.PI*.48);
          const x=t*rx*.92,z=-arch*rx*.34-.08;
          const sizeScale=.88+arch*.38+(i%2?.15:-.05);
          mesh(upper,fang,colors.teeth,x,-ry*.06,z,rx*.22*sizeScale,ry*.78*sizeScale,rx*.20*sizeScale,Math.PI-.16,0,t*.24);
          mesh(lower,fang,colors.teeth,x*.94,ry*.06,z*.94,rx*.21*sizeScale,ry*.72*sizeScale,rx*.19*sizeScale,.16,0,-t*.22);
          if(i>0&&i<perRow-1){
            mesh(upper,fang,colors.teeth,x*.74,0,z+.18,rx*.15,ry*.54,rx*.15,Math.PI-.08,0,t*.16);
            mesh(lower,fang,colors.teeth,x*.70,0,z+.18,rx*.14,ry*.50,rx*.14,.08,0,-t*.14);
          }
        }
        mawList.push({upper,lower,throat,tongue:tonguePivot,throatScale:tScale,phase:pos[0]*1.7+pos[1]*2.1+pos[2],mode:"jaw"});
      }
      return mouth;
    }

    // Sculpted chitin-plated multi-segment tentacle with double-row suckers, bone barbs & detailed tip
    function tendril(parent,segments,eyeList,colors,origin,length,bend,opts={}){
      const count=opts.count??6,baseWidth=opts.width??.32,tipKind=opts.tip??"glow";
      const splay=opts.splay??0;
      let anchor=groupAt(parent,...origin);
      if(opts.yaw)anchor.rotation.y=opts.yaw;
      if(opts.pitch)anchor.rotation.x=opts.pitch;
      for(let i=0;i<count;i++){
        const frac=i/(count-1);
        const width=baseWidth*(1-frac*.72);
        const segLen=length*(1-frac*.15);
        const joint=groupAt(anchor,0,i?segLen:0,0);
        const restZ=bend*(.25+frac*.45);
        const restX=splay?(i===0?splay:i<3?-splay*.22:-splay*.30):0;
        joint.rotation.z=restZ;
        joint.rotation.x=restX;
        beam(joint,i%2?colors.carapace:colors.flesh,[0,-.05,0],[0,segLen+.07,0],width);
        // Overlapping sculpted dorsal chitin scale plate + double-row fleshy suckers!
        if(i>0&&i<count-1){
          mesh(joint,shell,colors.carapace,0,segLen*.52,-width*.46,width*.78,segLen*.54,width*.34,.14,0,0);
          for(const sSide of [-1,1]){
            mesh(joint,ringLip,colors.flesh,sSide*width*.32,segLen*.48,width*.52,width*.22,width*.22,width*.20,0,sSide*.35,0);
            mesh(joint,sphere,i%2?colors.glow:colors.shade,sSide*width*.32,segLen*.48,width*.56,width*.14,width*.14,width*.12);
          }
          if(opts.spikes)mesh(joint,fang,colors.teeth,0,segLen*.58,-width*.66,width*.40,width*1.02,width*.40,-Math.PI*.44,0,0);
        }
        if(i===count-1){
          if(tipKind==="eye"){
            mesh(joint,shell,colors.carapace,0,segLen*.90,width*.24,width*1.78,width*1.68,width*1.58);
            mesh(joint,fleshOrb,colors.flesh,0,segLen*.92,0,width*1.56,width*1.52,width*1.56);
            eldritchEye(joint,eyeList,colors,[0,segLen*1.02,-width*1.12],width*1.28,[0,0,0],true);
          }else if(tipKind==="fang"){
            mesh(joint,fang,colors.teeth,0,segLen*1.32,0,width*1.48,width*3.3,width*1.48);
            mesh(joint,ringLip,colors.flesh,0,segLen*.82,0,width*1.05,width*1.05,width*.42,Math.PI/2,0,0);
          }else{
            mesh(joint,fleshOrb,colors.sac,0,segLen*.96,0,width*1.15,width*1.62,width*1.15);
            mesh(joint,gem,colors.glow,0,segLen*.96,0,width*.72,width*1.22,width*.72);
          }
        }
        segments.push({joint,rest:restZ,restX,phase:origin[0]*.9+origin[2]*.7+i*.72,index:i,amp:opts.amp??1});
        anchor=joint;
      }
    }

    function build(data,profile,g,r){
      const colors=palette(profile),{carapace,flesh,shade,smallGlow,glow,teeth}=colors;
      r.ancient={roots:[],pulses:[],eyes:[],maws:[]};
      const {roots,pulses,eyes,maws}=r.ancient;

      // 1. FACELESS ONE / N'RAQI (WoW Old God General)
      if(data.form==="faceless"){
        const body=groupAt(g,0,1.35,0);r.body=body;
        mesh(body,shell,shade,0,.04,0,.52,.66,.35);
        mesh(body,shell,flesh,0,.18,-.07,.58,.46,.34);
        // Glowing chest fissure + embedded chest eyes
        for(let i=0;i<3;i++)part(body,i===1?smallGlow:glow,[0,-.05+i*.14,-.37],[.16+i*.06,.036,.028],[0,0,(i-1)*.18]);
        eldritchEye(body,eyes,colors,[0,.24,-.38],.095,[0,0,0],true);
        // Spiked shoulder carapace pauldrons with eyes
        for(const side of [-1,1]){
          mesh(body,shell,carapace,side*.46,.42,0,.26,.22,.28,0,0,-side*.32);
          eldritchEye(body,eyes,colors,[side*.48,.46,-.22],.075,[0,-side*.38,0],true);
          mesh(body,fang,teeth,side*.56,.60,0,.12,.32,.12,0,0,-side*.45);
        }
        // Iconic N'raqi / Cthulhu tentacle-bearded head
        const head=groupAt(g,0,2.04,-.05);r.head=head;
        mesh(head,shell,flesh,0,.04,0,.32,.39,.31);
        mesh(head,bell,carapace,0,.22,.05,.28,.34,.25,.24,0,0);
        // 4 asymmetrical glowing eyes on the brow
        eldritchEye(head,eyes,colors,[-.14,.12,-.25],.078,[0,.24,0],true);
        eldritchEye(head,eyes,colors,[.14,.14,-.25],.085,[0,-.24,0],true);
        eldritchEye(head,eyes,colors,[-.05,.24,-.26],.056,[-.15,.08,0],true);
        eldritchEye(head,eyes,colors,[.08,.03,-.27],.052,[.08,-.15,0],true);
        // Fanged mouth slit + 5 dangling face tentacles
        toothyMaw(head,maws,colors,[0,-.11,-.27],.14,.09,[0,0,0],6,false);
        for(let t=0;t<5;t++){
          const ox=(t-2)*.075;
          tendril(head,roots,eyes,colors,[ox,-.15,-.22],.13,ox*.9,{count:4,width:.048,pitch:Math.PI*.88,amp:.7});
        }
        for(const side of [-1,1]){
          jointLeg(g,r,side*.22,.02,.82,.82,.15,shade,dark,side<0?0:Math.PI);
          const arm=groupAt(g,side*.46,1.60,0);arm.userData.side=side;r.arms.push(arm);
          mesh(arm,shell,carapace,side*.08,.03,0,.26,.27,.27);
          beam(arm,flesh,[side*.08,.04,0],[side*.19,-.52,-.12],.23);
          mesh(arm,shell,carapace,side*.19,-.59,-.14,.17,.24,.17);
          for(let finger=0;finger<3;finger++)beam(arm,teeth,[side*.19+(finger-1)*.08,-.62,-.19],
            [side*.21+(finger-1)*.11,-.86,-.31],.066);
        }
        return;
      }

      // 2. AQIR / SILITHID INSECTOID
      if(data.form==="beetle"){
        const body=groupAt(g,0,.50,.12);r.body=body;
        mesh(body,shell,shade,0,-.04,0,.49,.31,.64);
        mesh(body,shell,flesh,0,.14,.18,.38,.25,.42);
        // Dorsal eyes + 2 writhing back tendrils
        for(const side of [-1,1]){
          mesh(body,shell,carapace,side*.19,.13,.02,.26,.28,.54,0,side*.13,0);
          eldritchEye(body,eyes,colors,[side*.22,.27,-.08],.065,[-.5,-side*.35,0],true);
          tendril(body,roots,eyes,colors,[side*.16,.28,.16],.20,side*.32,{count:4,width:.065,tip:"fang",amp:.85});
          for(let i=0;i<3;i++){
            const z=(i-1)*.31;
            const leg=groupAt(g,side*.24,.44,z);
            leg.userData={side,phase:i*1.5+(side<0?Math.PI:0)};
            beam(leg,carapace,[0,0,0],[side*.34,.17,z*.8],.095);
            beam(leg,shade,[side*.34,.17,z*.8],[side*.54,-.42,z*1.18],.074);
            roots.push({joint:leg,rest:0,phase:leg.userData.phase,index:1,amp:.9});
          }
        }
        const head=groupAt(g,0,.48,-.45);r.head=head;
        mesh(head,shell,flesh,0,0,0,.31,.27,.30);
        // Fanged mouth + 6 clustered spider-like eldritch eyes + mandibles
        toothyMaw(head,maws,colors,[0,-.07,-.26],.15,.09,[0,0,0],6,false);
        for(const side of [-1,1]){
          eldritchEye(head,eyes,colors,[side*.16,.09,-.21],.068,[0,-side*.28,0],false);
          eldritchEye(head,eyes,colors,[side*.08,.15,-.24],.045,[-.18,-side*.15,0],false);
          eldritchEye(head,eyes,colors,[side*.23,.03,-.16],.042,[0,-side*.55,0],false);
          beam(head,teeth,[side*.21,-.08,-.12],[side*.33,-.12,-.39],.086);
          beam(head,teeth,[side*.33,-.12,-.39],[side*.10,-.13,-.52],.068);
          beam(head,carapace,[side*.17,.16,-.03],[side*.40,.36,-.25],.046);
        }
        return;
      }

      // 3. EYE / MAW TENTACLE (WoW C'Thun & Yogg-Saron Tentacle)
      if(data.form==="tentacle"){
        // Fleshy crater base ringed with jagged teeth
        mesh(g,shell,flesh,0,.15,0,.64,.27,.64);
        mesh(g,ringLip,carapace,0,.18,0,.56,.56,.26,Math.PI/2,0,0);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          mesh(g,fang,teeth,Math.sin(a)*.52,.28,Math.cos(a)*.52,.13,.30,.13,.34*Math.cos(a),0,-.34*Math.sin(a));
        }
        tendril(g,roots,eyes,colors,[0,.18,0],.52,-.20,{count:6,width:.33,tip:"eye",spikes:true,amp:1.15});
        return;
      }

      // 4. MINDFLAYER — DEVORADOR DE MENTES (WoW C'Thraxxi / Faceless Mindflayer Caster)
      if(data.form==="mindflayer"){
        const floatRoot=groupAt(g,0,.22,0);pulses.push({pivot:floatRoot,rock:.05});
        // Billowing shadow-flesh robes tapering downward
        mesh(floatRoot,bell,shade,0,.85,0,.56,1.18,.48);
        mesh(floatRoot,shell,flesh,0,1.38,-.04,.46,.52,.36);
        // Chest void-fissure eye
        eldritchEye(floatRoot,eyes,colors,[0,1.42,-.36],.13,[0,0,0],true);
        // Hovering tentacles under robe hem
        for(let i=0;i<5;i++){
          const a=i*Math.PI*2/5;
          tendril(floatRoot,roots,eyes,colors,[Math.sin(a)*.28,.34,Math.cos(a)*.28],.14,.2,{count:3,width:.08,pitch:Math.PI*.92,amp:.85});
        }
        // Bulbous ribbed brain-cranium + 6 glowing eyes + fanged maw + 6 writhing face tentacles!
        const head=groupAt(floatRoot,0,1.98,-.04);r.head=head;
        mesh(head,shell,flesh,0,.12,.06,.38,.44,.42);
        mesh(head,shell,carapace,0,.28,.12,.34,.32,.40);
        for(const side of [-1,1]){
          eldritchEye(head,eyes,colors,[side*.16,.16,-.32],.085,[0,-side*.26,0],true);
          eldritchEye(head,eyes,colors,[side*.26,.04,-.24],.065,[0,-side*.52,0],true);
          eldritchEye(head,eyes,colors,[side*.10,.30,-.30],.058,[-.2,-side*.16,0],true);
        }
        toothyMaw(head,maws,colors,[0,-.08,-.32],.18,.12,[0,0,0],8,false);
        for(let t=0;t<6;t++){
          const ox=(t-2.5)*.075;
          tendril(head,roots,eyes,colors,[ox,-.14,-.28],.16,ox*1.1,{count:4,width:.052,pitch:Math.PI*.84,tip:t===0||t===5?"glow":"fang",amp:1.05});
        }
        // Clawed caster arms holding crackling void orbs
        for(const side of [-1,1]){
          const arm=groupAt(floatRoot,side*.46,1.56,0);arm.userData.side=side;r.arms.push(arm);
          mesh(arm,shell,carapace,side*.08,.04,0,.22,.20,.24);
          beam(arm,flesh,[side*.08,.02,0],[side*.18,-.48,-.24],.16);
          mesh(arm,gem,glow,side*.20,-.54,-.36,.12,.16,.12);
        }
        return;
      }

      // 5. GAZER — OLHO DA FENDA (WoW Floating Bloodshot Eldritch Eye with Under-Maw & Trailing Tentacles)
      if(data.form==="gazer"){
        const orb=groupAt(g,0,1.28,0);r.body=orb;pulses.push({pivot:orb,beat:.05,rock:.07});
        // Colossal hovering fleshy-chitinous eyeball shell
        mesh(orb,sphere,flesh,0,0,.06,.66,.64,.62);
        mesh(orb,shell,carapace,0,.28,.12,.60,.44,.58);
        // Giant central blinking slit-pupil Great Eye
        eldritchEye(orb,eyes,colors,[0,.06,-.32],.52,[0,0,0],true);
        // Ring of 4 smaller watching eyes + bone crown spines
        for(let i=0;i<4;i++){
          const a=(i+.5)*Math.PI/2;
          eldritchEye(orb,eyes,colors,[Math.sin(a)*.56,.26,Math.cos(a)*.52],.14,[-.25,Math.atan2(-Math.sin(a),-Math.cos(a)),0],true);
          mesh(orb,fang,teeth,Math.sin(a)*.48,.58,Math.cos(a)*.48,.11,.36,.11,.25*Math.cos(a),a,-.25*Math.sin(a));
        }
        // Fanged circular under-maw!
        toothyMaw(orb,maws,colors,[0,-.46,-.26],.34,.24,[.45,0,0],10,true);
        // 5 Trailing writhing tentacles dangling below the floating eye
        for(let i=0;i<5;i++){
          const a=i*Math.PI*2/5;
          tendril(orb,roots,eyes,colors,[Math.sin(a)*.38,-.44,Math.cos(a)*.38],.26,Math.sin(a)*.3,{
            count:5,width:.11,pitch:Math.PI*.88,tip:i%2===0?"eye":"fang",amp:1.2
          });
        }
        return;
      }

      // 6. C'THRAXXI COLOSSUS — COLOSSO C'THRAXXI (WoW Mythrax / General Vezax Juggernaut!)
      if(data.form==="kthir"){
        // WoW K'thir Void Prophet: tall robed body, 6 facial tentacles, 4 eyes & floating void crown
        r.body=part(g,colors.shade,[0,1.22,0],[.72,1.16,.52]);
        part(g,colors.carapace,[0,1.52,-.26],[.54,.54,.10]);
        for(const s of [-1,1]){
          jointLeg(g,r,s*.20,0,.78,.80,.20,colors.shade,colors.carapace,s>0?Math.PI:0);
          const arm=groupAt(g,s*.52,1.66,0);arm.userData.side=s;r.arms.push(arm);
          part(arm,colors.shade,[0,-.32,0],[.22,.72,.22]);
          part(arm,colors.carapace,[s*.08,.08,0],[.38,.28,.40],[0,0,-s*.24]);
          tendril(arm,roots,eyes,colors,[0,-.64,-.06],.16,s*.25,{count:3,width:.06,tip:"fang"});
        }
        const head=groupAt(g,0,2.08,-.04);r.head=head;
        mesh(head,shell,colors.flesh,0,.08,0,.38,.44,.40);
        // Floating Void Halo Crown above head!
        const crown=mesh(head,ringLip,colors.glow,0,.58,0,.38,.38,.22,Math.PI/2,0,0);
        pulses.push({pivot:crown,spin:1.6,beat:.08});
        eldritchEye(head,eyes,colors,[-.14,.16,-.32],.095,[0,.2,0],true);
        eldritchEye(head,eyes,colors,[.14,.16,-.32],.095,[0,-.2,0],true);
        eldritchEye(head,eyes,colors,[-.22,.02,-.28],.075,[0,.35,0],true);
        eldritchEye(head,eyes,colors,[.22,.02,-.28],.075,[0,-.35,0],true);
        // 6 writhing facial beard-tentacles
        for(let i=0;i<6;i++){
          const x=(i-2.5)*.095;
          tendril(head,roots,eyes,colors,[x,-.14,-.28],.16,(i-2.5)*.14,{count:4,width:.055,tip:"sucker",amp:1.25});
        }
        return;
      }
      if(data.form==="aqir"){
        // WoW Aqir / Silithid Goliath: 4-legged armored obsidian-violet horror with snapping fanged mandibles
        r.body=part(g,colors.carapace,[0,.98,.16],[1.14,.74,1.42]);
        mesh(g,shell,colors.flesh,0,1.24,.46,.54,.44,.64);
        for(let i=0;i<4;i++){
          mesh(g,fang,colors.glow,0,1.52,-.26+i*.34,.11,.36,.11,-.25,0,0);
        }
        for(const s of [-1,1])for(const z of [-.34,.52]){
          jointLeg(g,r,s*.64,z,.76,.78,.22,colors.shade,colors.carapace,(s>0)===(z>0)?0:Math.PI);
        }
        const head=groupAt(g,0,1.16,-.76);r.head=head;
        mesh(head,shell,colors.carapace,0,0,0,.46,.38,.44);
        toothyMaw(head,maws,colors,[0,-.08,-.34],.34,.22,[0,0,0],10,false);
        for(const [ex,ey] of [[-.22,.16],[.22,.16],[-.12,.22],[.12,.22]]){
          eldritchEye(head,eyes,colors,[ex,ey,-.36],.085,[0,0,0],true);
        }
        for(const s of [-1,1]){
          const arm=groupAt(g,s*.68,1.18,-.48);arm.userData.side=s;r.arms.push(arm);
          beam(arm,colors.carapace,[0,0,0],[s*.22,-.32,-.44],.16);
          mesh(arm,fang,colors.teeth,s*.22,-.34,-.66,.14,.48,.14,-1.25,0,0);
        }
        return;
      }
      if(data.form==="voidhorror"){
        // Swirling Eldritch Void Manifestation with orbiting blinking eyes, central maw & flailing tendrils
        const core=groupAt(g,0,1.45,0);r.body=core;
        pulses.push({pivot:core,rock:.09,beat:.09});
        mesh(core,shell,colors.shade,0,0,0,.64,.76,.62);
        mesh(core,gem,colors.glow,0,.04,0,.42,.56,.42);
        toothyMaw(core,maws,colors,[0,-.10,-.52],.38,.36,[0,0,0],12,true);
        eldritchEye(core,eyes,colors,[0,.38,-.48],.20,[0,0,0],true);
        const orbit=groupAt(core,0,.18,0);
        pulses.push({pivot:orbit,spin:1.35});
        for(let i=0;i<5;i++){
          const a=i*Math.PI*2/5;
          eldritchEye(orbit,eyes,colors,[Math.sin(a)*.86,Math.sin(i*1.7)*.22,Math.cos(a)*.86],.13,[0,-a,0],true);
        }
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          tendril(core,roots,eyes,colors,[Math.sin(a)*.42,-.48,Math.cos(a)*.42],.24,(i%2?1:-1)*.32,{count:5,width:.09,tip:i%2?"eye":"fang",amp:1.45});
        }
        return;
      }
      if(data.form==="cthraxxi"){
        const body=groupAt(g,0,1.76,0);r.body=body;pulses.push({pivot:body,beat:.04});
        mesh(body,shell,shade,0,.06,0,.86,.92,.58);
        mesh(body,shell,carapace,0,.24,-.10,.92,.64,.52);
        // Gaping toothed belly maw!
        toothyMaw(body,maws,colors,[0,-.22,-.52],.52,.36,[0,0,0],12,false);
        // 4 writhing dorsal tentacles splaying from its back
        for(let i=0;i<4;i++){
          const s=i<2?-1:1,hi=i%2;
          const rt=groupAt(body,s*(.42+hi*.18),.35+hi*.24,.44);
          rt.rotation.y=s*(.45+hi*.35);
          tendril(rt,roots,eyes,colors,[0,0,0],.38,s*.2,{count:5,width:.20,splay:.92,tip:hi?"eye":"fang",spikes:true,amp:1.15});
        }
        // Multi-eye horned juggernaut head + face tentacles
        const head=groupAt(g,0,2.78,-.16);r.head=head;
        mesh(head,shell,flesh,0,0,0,.42,.44,.42);
        mesh(head,bell,carapace,0,.26,.06,.38,.42,.36,.22,0,0);
        eldritchEye(head,eyes,colors,[0,.14,-.36],.14,[0,0,0],true);
        for(const s of [-1,1]){
          eldritchEye(head,eyes,colors,[s*.22,.08,-.30],.095,[0,-s*.36,0],true);
          eldritchEye(head,eyes,colors,[s*.16,.28,-.28],.08,[-.2,-s*.25,0],true);
          mesh(head,fang,teeth,s*.34,.36,.04,.14,.46,.14,-.1,0,-s*.45);
        }
        for(let t=0;t<4;t++){
          const ox=(t-1.5)*.095;
          tendril(head,roots,eyes,colors,[ox,-.18,-.30],.16,ox,{count:4,width:.065,pitch:Math.PI*.86,amp:.9});
        }
        // Heavy legs + colossal crushing claw arms WITH TOOTHED SHOULDER MAWS!
        for(const side of [-1,1]){
          jointLeg(g,r,side*.36,0,1.04,1.04,.26,shade,dark,side<0?0:Math.PI);
          const arm=groupAt(g,side*.84,2.14,0);arm.userData.side=side;r.arms.push(arm);
          // Massive armored shoulder bearing its OWN fanged mouth + eye!
          mesh(arm,shell,carapace,side*.12,.14,0,.44,.42,.44);
          toothyMaw(arm,maws,colors,[side*.20,.14,-.34],.24,.18,[0,-side*.32,0],8,true);
          eldritchEye(arm,eyes,colors,[side*.24,.38,-.18],.10,[-.2,-side*.45,0],true);
          beam(arm,flesh,[side*.12,.04,0],[side*.26,-.82,-.18],.32);
          // Giant lobster-claw pincers
          beam(arm,carapace,[side*.26,-.82,-.18],[side*.44,-1.28,-.42],.20);
          beam(arm,teeth,[side*.26,-.82,-.18],[side*.08,-1.22,-.46],.16);
        }
        return;
      }

      // 7. BLACK EMPIRE SOVEREIGN (XAL'THOS, PROFETA DO IMPÉRIO NEGRO — Faction Leader!)
      if(data.form==="sovereign"){
        const floatRoot=groupAt(g,0,.32,0);r.body=floatRoot;pulses.push({pivot:floatRoot,rock:.04,beat:.03});
        // Billowing obsidian-chitin sovereign vestments + gilded Black Empire obelisk trim
        mesh(floatRoot,bell,shade,0,1.08,0,.68,1.52,.56);
        mesh(floatRoot,shell,carapace,0,1.62,-.06,.66,.74,.48);
        mesh(floatRoot,flatBlade,colors.gold,0,1.22,-.46,.22,1.18,.08);
        // Blazing Vertical Chest Eye framed in gilded Black Empire collar!
        eldritchEye(floatRoot,eyes,colors,[0,1.68,-.48],.22,[0,0,0],true);
        // 6 Writhing abyssal robe tentacles floating underneath
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          tendril(floatRoot,roots,eyes,colors,[Math.sin(a)*.38,.42,Math.cos(a)*.34],.20,Math.sin(a)*.22,{count:4,width:.11,pitch:Math.PI*.90,tip:i%2?"glow":"fang",amp:1.15});
        }
        // 6 Sweeping Winged Obsidian-Chitin Seraph-Void Wings studded with watching eyes!
        for(const side of [-1,1]){
          for(let w=0;w<3;w++){
            const wing=groupAt(floatRoot,side*.46,1.94-w*.26,.28+w*.04);
            wing.rotation.set(.10,side*(.35+w*.14),side*(.34-w*.28));
            pulses.push({pivot:wing,rock:.07});
            const len=1.28-w*.18;
            beam(wing,carapace,[0,0,0],[side*len,.36-w*.16,.18],.14-w*.02);
            mesh(wing,fang,shade,side*len*.68,.26-w*.12,.14,.28,len*.86,.12,0,0,-side*(Math.PI*.44-w*.10));
            eldritchEye(wing,eyes,colors,[side*len*.56,.22-w*.08,-.04],.12-w*.015,[0,-side*.25,0],true);
          }
        }
        // Counter-rotating Double Gilded Black Empire Halo Crown behind head!
        const halo=groupAt(floatRoot,0,2.46,.32);pulses.push({pivot:halo,spin:.85});
        mesh(halo,ringLip,colors.gold,0,0,0,.88,.88,.18,0,0,0);
        mesh(halo,ringLip,glow,0,0,0,.68,.68,.12,0,0,0);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          mesh(halo,gem,i%2?glow:colors.gold,Math.sin(a)*.92,Math.cos(a)*.92,0,.11,.24,.09,0,0,-a);
        }
        // Sovereign Head: 6-eyed cephalopod prophet with gilded Black Empire obelisk crown & 6 face tendrils!
        const head=groupAt(floatRoot,0,2.38,-.06);r.head=head;
        mesh(head,fleshOrb,flesh,0,.08,0,.42,.48,.42);
        mesh(head,shell,carapace,0,.28,.08,.38,.36,.42);
        // Gilded Black Empire Obelisk Tiara
        mesh(head,fang,colors.gold,0,.78,.02,.20,.72,.18);
        for(const s of [-1,1]){
          mesh(head,fang,colors.gold,s*.24,.64,.04,.14,.52,.14,0,0,-s*.28);
          eldritchEye(head,eyes,colors,[s*.16,.16,-.36],.10,[0,-s*.22,0],true);
          eldritchEye(head,eyes,colors,[s*.28,.04,-.28],.078,[0,-s*.46,0],true);
          eldritchEye(head,eyes,colors,[s*.12,.32,-.32],.068,[-.20,-s*.16,0],true);
        }
        toothyMaw(head,maws,colors,[0,-.10,-.36],.19,.13,[0,0,0],8,false);
        for(let t=0;t<6;t++){
          const ox=(t-2.5)*.082;
          tendril(head,roots,eyes,colors,[ox,-.16,-.32],.18,ox*1.1,{count:4,width:.058,pitch:Math.PI*.84,tip:t===0||t===5?"eye":"glow",amp:1.1});
        }
        // Articulated Sovereign Arms: Right holds Eternal-Eye Black Empire Greatstaff, Left channels Void Singularity!
        for(const side of [-1,1]){
          const arm=groupAt(floatRoot,side*.62,1.86,0);arm.userData.side=side;r.arms.push(arm);
          mesh(arm,shell,carapace,side*.12,.14,0,.38,.32,.38,0,0,-side*.25);
          mesh(arm,fang,colors.gold,side*.24,.34,0,.11,.36,.11,0,0,-side*.45);
          beam(arm,shade,[side*.10,.02,0],[side*.18,-.66,-.16],.18);
          if(side===1){
            // Staff of the Eternal Eye
            const staff=groupAt(arm,.20,-.70,-.24);staff.rotation.x=.22;
            beam(staff,colors.gold,[0,-1.05,0],[0,1.42,0],.065);
            mesh(staff,ringLip,colors.gold,0,1.72,0,.34,.34,.18,0,0,0);
            eldritchEye(staff,eyes,colors,[0,1.72,-.04],.24,[0,0,0],true);
            for(const p of [-1,1])mesh(staff,fang,carapace,p*.28,1.94,0,.09,.44,.09,0,0,-p*.25);
          }else{
            // Swirling Void Singularity Orb in left hand
            const orb=groupAt(arm,-.22,-.74,-.28);pulses.push({pivot:orb,spin:2.4,beat:.12});
            mesh(orb,sphere,shade,0,0,0,.18,.18,.18);
            mesh(orb,ringLip,glow,0,0,0,.28,.28,.12,.6,0,.4);
          }
        }
        r.ancient.motes=eldritchMotes(floatRoot,colors.accentHex,38,3.4,1.35);
        return;
      }

      // 8. BLACK EMPIRE ZEALOT (FANÁTICO DO IMPÉRIO NEGRO — Ancient Faction Soldier!)
      if(data.form==="zealot"){
        const body=groupAt(g,0,1.26,0);r.body=body;
        mesh(body,shell,carapace,0,.08,0,.48,.60,.34);
        mesh(body,flatBlade,colors.gold,0,.12,-.30,.18,.52,.08);
        mesh(body,gem,glow,0,.18,-.36,.09,.14,.05);
        const head=groupAt(g,0,1.94,-.03);r.head=head;
        mesh(head,shell,shade,0,.04,0,.28,.32,.28);
        mesh(head,fang,colors.gold,0,.42,0,.12,.38,.14,-.14,0,0);
        eldritchEye(head,eyes,colors,[0,.12,-.25],.072,[0,0,0],true);
        eldritchEye(head,eyes,colors,[-.12,.02,-.24],.052,[0,.24,0],true);
        eldritchEye(head,eyes,colors,[.12,.02,-.24],.052,[0,-.24,0],true);
        for(let t=-1;t<=1;t++)tendril(head,roots,eyes,colors,[t*.07,-.14,-.22],.10,t*.35,{count:3,width:.042,pitch:Math.PI*.88,amp:.8});
        for(const side of [-1,1]){
          jointLeg(g,r,side*.20,0,.78,.78,.16,shade,carapace,side<0?0:Math.PI);
          const arm=groupAt(g,side*.46,1.56,0);arm.userData.side=side;r.arms.push(arm);
          mesh(arm,shell,carapace,side*.08,.08,0,.28,.24,.28,0,0,-side*.25);
          if(side<0)eldritchEye(arm,eyes,colors,[side*.14,.12,-.24],.095,[0,side*.32,0],true);
          else mesh(arm,fang,teeth,side*.16,.28,0,.10,.36,.10,0,0,-side*.45);
          beam(arm,flesh,[side*.06,.02,0],[side*.12,-.58,-.10],.14);
          if(side===1){
            // Curved Jagged Void-Glaive
            const glaive=groupAt(arm,.12,-.60,-.16);glaive.rotation.x=-.32;
            beam(glaive,colors.gold,[0,0,.55],[0,0,-1.35],.045);
            mesh(glaive,fang,glow,0,0,-1.68,.14,.64,.09,-Math.PI/2,0,0);
            mesh(glaive,fang,carapace,0,.12,-1.28,.09,.36,.07,-Math.PI*.32,0,0);
          }else{
            // Living Chitin Eye-Shield!
            const shield=groupAt(arm,-.24,-.42,-.18);shield.rotation.y=.38;
            mesh(shield,shell,carapace,0,0,0,.10,.56,.42);
            mesh(shield,ringLip,colors.gold,-.06,0,0,.38,.52,.10,0,Math.PI/2,0);
            eldritchEye(shield,eyes,colors,[-.12,0,0],.18,[0,Math.PI/2,0],true);
          }
        }
        return;
      }

      // 9. TWILIGHT CULTIST (CULTISTA DO CREPÚSCULO — Ancient Faction Peaceful Citizen!)
      if(data.form==="cultist"){
        const body=groupAt(g,0,1.02,0);r.body=body;
        mesh(body,bell,shade,0,-.18,0,.44,1.24,.40);
        mesh(body,flatBlade,colors.gold,0,.10,-.30,.12,.72,.05);
        mesh(body,ringLip,carapace,0,.48,0,.38,.38,.18,Math.PI/2,0,0);
        const head=groupAt(g,0,1.72,-.02);r.head=head;
        mesh(head,bell,shade,0,.12,.04,.32,.44,.32,-.18,0,0);
        mesh(head,sphere,dark,0,0,-.06,.22,.24,.20);
        for(const s of [-1,1])mesh(head,sphere,smallGlow,s*.075,.02,-.24,.035,.028,.02);
        for(const side of [-1,1]){
          jointLeg(g,r,side*.16,0,.56,.56,.12,shade,dark,side<0?0:Math.PI);
          const arm=groupAt(g,side*.36,1.38,0);arm.userData.side=side;r.arms.push(arm);
          beam(arm,shade,[side*.04,0,0],[side*.08,-.46,-.12],.12);
          if(side===1){
            // Swinging Glowing Eye-Censer
            const censer=groupAt(arm,.08,-.50,-.16);pulses.push({pivot:censer,rock:.14});
            beam(censer,colors.gold,[0,0,0],[0,-.28,0],.020);
            mesh(censer,gem,colors.gold,0,-.38,0,.13,.16,.13);
            mesh(censer,sphere,glow,0,-.38,0,.09,.09,.09);
          }else{
            // Whispering Void Grimoire
            mesh(arm,flatBlade,carapace,-.10,-.42,-.18,.22,.28,.07,.24,.32,0);
            mesh(arm,sphere,glow,-.10,-.42,-.23,.05,.07,.02);
          }
        }
        return;
      }

      // ============================================================
      // COLOSSAL REFINED OLD GOD BOSSES (3D GEOMETRY & ORGANIC DETAIL OVERHAUL)
      // ============================================================
      const body=groupAt(g,0,0,0);
      // Multi-tiered sculpted veined abyssal crater mound ringed with curved bone fangs & glowing subterranean veins!
      mesh(body,shell,shade,0,.34,0,2.14,.56,1.98);
      mesh(body,fleshOrb,flesh,0,.66,0,1.74,.62,1.62);
      mesh(body,ringLip,carapace,0,.48,0,1.76,1.72,.38,Math.PI/2,0,0);
      for(let i=0;i<14;i++){
        const a=i*Math.PI*2/14;
        mesh(body,fang,i%2?carapace:teeth,Math.sin(a)*1.78,.56,Math.cos(a)*1.68,.24,.76,.22,.48*Math.cos(a),a,-.48*Math.sin(a));
        if(i%2===0){
          beam(body,colors.vein,[Math.sin(a)*1.12,.52,Math.cos(a)*1.06],[Math.sin(a)*2.08,.14,Math.cos(a)*1.96],.075);
        }
      }

      // 1) SARVAZ — C'THUN (Colossal Cyclopean Great Eye + Armor Calyx + 3 Fanged Maws + 10 Tentacles + Double Halo)
      if(data.form==="prism"){
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,root=groupAt(g,Math.sin(a)*1.50,.28,Math.cos(a)*1.44);
          root.rotation.y=a;
          tendril(root,roots,eyes,colors,[0,0,0],.60,i%2?.15:-.15,{
            count:7,width:.35,splay:.98,tip:i%2===0?"eye":"fang",spikes:i%2===1,amp:1.18
          });
        }
        const core=groupAt(body,0,2.62,0);pulses.push({pivot:core,beat:.045});
        mesh(body,bell,flesh,0,1.52,0,1.26,1.64,1.16);
        mesh(body,shell,carapace,0,1.92,0,1.44,.88,1.34);
        // 12 Sculpted Curved Calyx Armor Ribs cradling the stalk & Great Eye!
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6;
          mesh(body,fang,i%2?carapace:colors.gold,Math.sin(a)*1.42,1.98,Math.cos(a)*1.34,.22,1.18,.20,.28*Math.cos(a),a,-.28*Math.sin(a));
        }
        // Colossal ringed fanged maw directly below the Great Eye + 2 flanking maws!
        toothyMaw(body,maws,colors,[0,1.36,-1.14],.86,.62,[.14,0,0],16,true);
        for(const side of [-1,1]){
          toothyMaw(body,maws,colors,[side*1.16,1.28,-.52],.48,.34,[.08,-side*.88,0],10,true);
        }
        // C'Thun's Giant Cyclopean Great Eye framed by sweeping chitinous ocular focus eyelids!
        const greatEye=groupAt(core,0,.84,0);pulses.push({pivot:greatEye,rock:.06});
        mesh(greatEye,shell,carapace,0,0,.22,1.28,1.32,1.12);
        mesh(greatEye,ringLip,colors.gold,0,0,-.12,1.14,1.14,.28,0,0,0);
        eldritchEye(greatEye,eyes,colors,[0,0,-.34],1.06,[0,0,0],true);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          mesh(greatEye,fang,i%2?carapace:teeth,Math.cos(a)*1.24,Math.sin(a)*1.24,.06,.38,1.08,.34,0,0,a-Math.PI/2);
        }
        // Ring of 8 watching perimeter eyes on sculpted fleshy sockets
        for(let i=0;i<8;i++){
          const a=(i+.5)*Math.PI/4;
          eldritchEye(body,eyes,colors,[Math.sin(a)*1.34,2.14,Math.cos(a)*1.26],.27,[0,Math.atan2(-Math.sin(a),-Math.cos(a)),0],true);
        }
        // Double Counter-Rotating Void-Gold Crown Halo above the Great Eye!
        const crown=groupAt(body,0,4.55,0);pulses.push({pivot:crown,spin:.48});
        mesh(crown,ringLip,colors.gold,0,0,0,1.18,1.18,.14,Math.PI/2,0,0);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          mesh(crown,gem,i%2?glow:colors.gold,Math.sin(a)*1.12,Math.sin(i*1.7)*.16,Math.cos(a)*1.12,.22,.58,.22);
        }
        const innerCrown=groupAt(body,0,4.48,0);pulses.push({pivot:innerCrown,spin:-.76});
        mesh(innerCrown,ringLip,glow,0,0,0,.78,.78,.10,Math.PI/2+.22,0,0);
        r.ancient.motes=eldritchMotes(body,colors.accentHex,44,5.2,2.2);
      }
      // 2) MORMUR — YOGG-SARON (Fiend of a Thousand Mouths: 9 Maws + 16 Frost Eyes + 10 Spiked Crusher Tentacles + 8 Bone Spires!)
      else if(data.form==="chimes"){
        for(let i=0;i<10;i++){
          const a=i*Math.PI*2/10,root=groupAt(g,Math.sin(a)*1.50,.26,Math.cos(a)*1.46);
          root.rotation.y=a;
          tendril(root,roots,eyes,colors,[0,0,0],.62,i%2?.15:-.15,{
            count:7,width:.36,splay:1.04,tip:i%3===0?"eye":"fang",spikes:true,amp:1.22
          });
        }
        const torso=groupAt(body,0,2.34,0);pulses.push({pivot:torso,beat:.055});
        mesh(torso,fleshOrb,flesh,0,0,0,1.66,1.80,1.52);
        mesh(torso,shell,carapace,0,.90,.12,1.34,1.26,1.24);
        // Sculpted frost-chitin dorsal armor arches & glowing cryogenic veins
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3;
          beam(torso,colors.vein,[Math.sin(a)*1.24,-1.05,Math.cos(a)*1.16],[Math.sin(a)*1.08,1.58,Math.cos(a)*1.02],.075);
        }
        // Colossal central gaping maw + roaring crown maw + 6 flanking/cheek/rear maws = 9 gnashing mouths!
        toothyMaw(torso,maws,colors,[0,-.05,-1.38],1.04,.74,[0,0,0],18,false);
        toothyMaw(torso,maws,colors,[0,1.32,-.82],.68,.50,[-.42,0,0],14,true);
        for(const [ang,yOff,rx,ry] of [[-.92,.46,.56,.40],[.92,.46,.56,.40],[-1.85,-.20,.52,.38],[1.85,-.20,.52,.38],[-.68,-.88,.42,.30],[.68,-.88,.42,.30]]){
          const rDist=1.42;
          toothyMaw(torso,maws,colors,[Math.sin(ang)*rDist,yOff,-Math.cos(ang)*rDist],rx,ry,[0,-ang,0],10,true);
        }
        toothyMaw(torso,maws,colors,[0,.40,1.42],.70,.52,[0,Math.PI,0],12,true);
        // 16 Peering icy-blue eldritch eyes clustered between the maws!
        const eyeSpots=[
          [-.60,.82,-1.28,.22],[.60,.82,-1.28,.23],[0,.94,-1.36,.26],
          [-.98,.04,-1.12,.18],[.98,.04,-1.12,.18],[-.38,-.90,-1.30,.17],[.38,-.90,-1.30,.17],
          [-1.20,.96,-.56,.20],[1.20,.96,-.56,.20],[-.76,1.66,-.44,.18],[.76,1.66,-.44,.18],
          [-.58,1.02,1.16,.19],[.58,1.02,1.16,.19],[0,1.82,-.14,.22],[-1.36,-.44,.22,.16],[1.36,-.44,.22,.16]
        ];
        for(const [ex,ey,ez,es] of eyeSpots){
          eldritchEye(torso,eyes,colors,[ex,ey,ez],es,[0,Math.atan2(-ex,-ez),0],true);
        }
        // 8 Jagged cathedral bone-chime spires arcing out from the crown!
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          mesh(torso,fang,i%2?carapace:teeth,Math.sin(a)*1.46,1.32,Math.cos(a)*1.42,.30,1.42,.28,.38*Math.cos(a),a,-.38*Math.sin(a));
          mesh(torso,gem,glow,Math.sin(a)*1.62,1.86,Math.cos(a)*1.58,.11,.26,.11);
        }
        r.ancient.motes=eldritchMotes(body,colors.accentHex,46,5.2,2.3);
      }
      // 3) NACREON — N'ZOTH (Layered Cephalopod Hood + 15-Eye Constellation + Twin Oral Feelers + 10 Abyssal Tentacles)
      else if(data.form==="shell"){
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,root=groupAt(g,Math.sin(a)*1.48,.24,Math.cos(a)*1.44);
          root.rotation.y=a;
          tendril(root,roots,eyes,colors,[0,0,0],.66,i%2?.15:-.15,{
            count:7,width:.34,splay:1.10,tip:i%2?"eye":"glow",amp:1.28
          });
        }
        const mantle=groupAt(body,0,2.58,0);pulses.push({pivot:mantle,rock:.07,beat:.04});
        // Iconic layered N'Zoth hooded cephalopod carapace (5 overlapping curved dorsal armor tiers!)
        mesh(mantle,shell,carapace,0,.58,.28,1.76,2.04,1.18,-.18,0,0);
        for(let tier=0;tier<4;tier++){
          mesh(mantle,shell,tier%2?carapace:shade,0,1.44-tier*.48,.34+tier*.08,1.62-tier*.12,.54,1.08,-.22,0,0);
        }
        mesh(mantle,fleshOrb,flesh,0,-.12,-.16,1.42,1.46,1.14);
        // Sweeping serrated carapace hood-horns & glowing nacreous fin crests + twin pairs of oral cheek-feelers!
        for(const side of [-1,1]){
          mesh(mantle,fang,carapace,side*1.48,1.22,.16,.44,1.86,.40,-.16,0,-side*.46);
          mesh(mantle,fang,teeth,side*1.70,.36,-.12,.36,1.38,.34,.12,0,-side*.78);
          mesh(mantle,fang,glow,side*1.12,1.76,.22,.20,1.12,.18,-.24,0,-side*.28);
          tendril(mantle,roots,eyes,colors,[side*.88,-.72,-.86],.34,side*.34,{count:5,width:.18,pitch:Math.PI*.78,tip:"glow",amp:1.15});
          tendril(mantle,roots,eyes,colors,[side*1.12,-.36,-.72],.28,side*.42,{count:5,width:.14,pitch:Math.PI*.72,tip:"eye",amp:1.2});
        }
        // Grand Central Vertical Eye of N'Zoth + 14-eye sweeping bioluminescent constellation!
        eldritchEye(mantle,eyes,colors,[0,.84,-.96],.64,[-.08,0,0],true);
        for(const side of [-1,1]){
          eldritchEye(mantle,eyes,colors,[side*.58,1.24,-.76],.28,[-.16,-side*.28,0],true);
          eldritchEye(mantle,eyes,colors,[side*.98,.80,-.66],.33,[-.05,-side*.46,0],true);
          eldritchEye(mantle,eyes,colors,[side*.68,.40,-.94],.24,[.04,-side*.30,0],true);
          eldritchEye(mantle,eyes,colors,[side*1.24,.18,-.48],.26,[.08,-side*.62,0],true);
          eldritchEye(mantle,eyes,colors,[side*.38,1.70,-.54],.22,[-.28,-side*.20,0],true);
          eldritchEye(mantle,eyes,colors,[side*.82,1.52,-.46],.19,[-.24,-side*.42,0],true);
          eldritchEye(mantle,eyes,colors,[side*1.04,-.24,-.68],.18,[.14,-side*.54,0],true);
        }
        toothyMaw(mantle,maws,colors,[0,-.68,-1.04],.98,.60,[.08,0,0],16,false);
        toothyMaw(body,maws,colors,[0,.92,-1.26],.58,.40,[.18,0,0],12,true);
        r.ancient.motes=eldritchMotes(body,colors.accentHex,46,5.4,2.3);
      }
      // 4) VELTRIO — Y'SHAARJ (Beating Crimson Heart + Bone Ribcage + TRUE 7 JAWS: 5 Roaring Hydra Heads + Chest Maw + Belly Maw!)
      else if(data.form==="heart"){
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,root=groupAt(g,Math.sin(a)*1.52,.26,Math.cos(a)*1.46);
          root.rotation.y=a;
          tendril(root,roots,eyes,colors,[0,0,0],.62,i%2?.15:-.15,{
            count:7,width:.36,splay:1.00,tip:i%2===0?"fang":"eye",spikes:true,amp:1.22
          });
        }
        // Central beating eldritch heart encased in curved bone-carapace thoracic ribcage & crimson pulsing veins!
        const heart=groupAt(body,0,2.04,0);pulses.push({pivot:heart,beat:.11});
        mesh(heart,fleshOrb,flesh,0,0,0,1.38,1.54,1.26);
        mesh(heart,gem,glow,0,.06,-.66,.58,.96,.56);
        // Maw #6 (Chest Maw) & Maw #7 (Belly Maw)!
        toothyMaw(heart,maws,colors,[0,.06,-1.16],.82,.60,[0,0,0],14,false);
        toothyMaw(body,maws,colors,[0,.96,-1.28],.56,.40,[.18,0,0],10,true);
        for(const side of [-1,1]){
          for(let k=0;k<4;k++){
            mesh(heart,fang,k%2?carapace:teeth,side*(1.20-k*.06),-.62+k*.46,-.24,.26,1.02,.24,.22,0,-side*(1.18-k*.10));
          }
          eldritchEye(heart,eyes,colors,[side*.78,.62,-.98],.24,[0,-side*.38,0],true);
          eldritchEye(heart,eyes,colors,[side*1.02,-.32,-.78],.20,[0,-side*.55,0],true);
        }
        // 5 Towering Snapping Hydra-Heads (Maws #1–#5) = TRUE SEVEN JAWS OF VELTRIO!
        const heads=[
          {x:0,y:4.24,z:-.24,scale:1.12,yaw:0},
          {x:-1.38,y:3.64,z:-.20,scale:.88,yaw:.34},
          {x:1.38,y:3.64,z:-.20,scale:.88,yaw:-.34},
          {x:-1.92,y:2.56,z:-.12,scale:.74,yaw:.62},
          {x:1.92,y:2.56,z:-.12,scale:.74,yaw:-.62}
        ];
        for(const h of heads){
          const midX=h.x*.56,midY=2.12+(h.y-2.12)*.52,midZ=h.z*.5;
          beam(body,flesh,[h.x*.28,2.10,0],[midX,midY,midZ],.44*h.scale);
          beam(body,carapace,[midX,midY,midZ],[h.x,h.y-.30,h.z],.38*h.scale);
          const head=groupAt(body,h.x,h.y,h.z);
          head.rotation.y=h.yaw;
          pulses.push({pivot:head,beat:.07,rock:.09});
          mesh(head,shell,carapace,0,.18,.14,.78*h.scale,.72*h.scale,.84*h.scale);
          mesh(head,fang,teeth,0,.84,.28,.24*h.scale,.72*h.scale,.24*h.scale,-.32,0,0);
          for(const s of [-1,1])mesh(head,fang,carapace,s*.48*h.scale,.58*h.scale,.22,.16*h.scale,.54*h.scale,.16*h.scale,-.2,0,-s*.48);
          toothyMaw(head,maws,colors,[0,-.12,-.62*h.scale],.56*h.scale,.42*h.scale,[.06,0,0],10,false);
          eldritchEye(head,eyes,colors,[-.34*h.scale,.26*h.scale,-.58*h.scale],.19*h.scale,[0,.26,0],true);
          eldritchEye(head,eyes,colors,[.34*h.scale,.26*h.scale,-.58*h.scale],.19*h.scale,[0,-.26,0],true);
          eldritchEye(head,eyes,colors,[0,.44*h.scale,-.56*h.scale],.16*h.scale,[-.18,0,0],true);
        }
        r.ancient.motes=eldritchMotes(body,colors.accentHex,48,5.4,2.4);
      }
      // 5) FERMENTO — G'HUUN / ROT-FLESH OLD GOD (Armored Spore-Cap + Glowing Acid Gills + 6 Translucent Pustule Maws + 10 Bile Tentacles)
      else{
        for(let i=0;i<10;i++){
          const a=i*Math.PI/5,root=groupAt(g,Math.sin(a)*1.48,.24,Math.cos(a)*1.44);
          root.rotation.y=a;
          tendril(root,roots,eyes,colors,[0,0,0],.60,i%2?.15:-.15,{
            count:7,width:.35,splay:1.02,tip:i%2===0?"eye":"glow",amp:1.22
          });
        }
        const stalk=groupAt(body,0,2.34,0);pulses.push({pivot:stalk,beat:.065});
        mesh(stalk,bell,flesh,0,-.30,0,1.02,2.24,1.02);
        // Sculpted segmented fungal-chitin cap + glowing acid-bile lamellae gills underneath!
        const cap=groupAt(stalk,0,1.32,0);pulses.push({pivot:cap,rock:.08});
        mesh(cap,shell,carapace,0,.26,0,1.88,.96,1.76);
        mesh(cap,fleshOrb,flesh,0,-.14,0,1.58,.72,1.50);
        for(let gIdx=0;gIdx<12;gIdx++){
          const ga=gIdx*Math.PI/6;
          mesh(cap,flatBlade,colors.vein,Math.sin(ga)*1.08,-.32,Math.cos(ga)*1.02,.08,.36,.78,0,ga,0);
        }
        // Massive central spore-maw packed with triple-ring teeth
        toothyMaw(stalk,maws,colors,[0,.24,-1.14],.94,.66,[.12,0,0],16,true);
        // 6 Bloated translucent pulsing spore-pustule sacs, each bearing its own snapping maw & compound eyes!
        for(let i=0;i<6;i++){
          const a=(i+.5)*Math.PI/3,sx=Math.sin(a)*1.28,sz=Math.cos(a)*1.24;
          const sac=groupAt(stalk,sx,-.24+(i%2)*.52,sz);
          pulses.push({pivot:sac,beat:.10});
          mesh(sac,fleshOrb,colors.sac,0,0,0,.68,.60,.68);
          mesh(sac,sphere,glow,0,0,0,.38,.34,.38);
          const yaw=Math.atan2(-sx,-sz);
          toothyMaw(sac,maws,colors,[Math.sin(a)*.56,-.04,Math.cos(a)*.56],.38,.30,[0,yaw,0],8,true);
          eldritchEye(sac,eyes,colors,[Math.sin(a+.28)*.58,.28,Math.cos(a+.28)*.58],.16,[-.2,yaw+.25,0],false);
          eldritchEye(sac,eyes,colors,[Math.sin(a-.26)*.56,.24,Math.cos(a-.26)*.56],.13,[-.18,yaw-.25,0],false);
        }
        // 9 Glowing bulging compound eyes studding the upper fungal cap dome
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          eldritchEye(cap,eyes,colors,[Math.sin(a)*1.48,.42,Math.cos(a)*1.38],.24,[-.28,Math.atan2(-Math.sin(a),-Math.cos(a)),0],true);
        }
        eldritchEye(cap,eyes,colors,[0,1.08,-.22],.42,[-.85,0,0],true);
        r.ancient.motes=eldritchMotes(body,colors.accentHex,48,5.2,2.3);
      }
    }

    function pose(r,time,phase,stride,charge){
      const {roots,pulses,eyes,maws,motes}=r.ancient;
      // Writhing sinusoidal S-wave tentacles
      for(const seg of roots){
        const wave=Math.sin(time*(2.8+stride*7+charge*3.2)+phase+seg.phase);
        const sway=Math.cos(time*(2.1+charge*2.4)+seg.phase*.8);
        const amp=(.11+stride*.22+charge*.16)*(seg.amp??1)*(1+(seg.index??0)*.09);
        seg.joint.rotation.z=seg.rest+wave*amp;
        seg.joint.rotation.x=(seg.restX??0)+sway*(.09+charge*.14)*(seg.amp??1);
      }
      // Pulsing flesh / spinning shards / breathing organs
      for(const [i,{pivot,spin,rock,beat}] of pulses.entries()){
        if(spin)pivot.rotation.y=time*spin+phase;
        if(rock)pivot.rotation.z=Math.sin(time*2.2+phase+i)*rock*(1+charge*.8);
        if(beat)pivot.scale.setScalar(1+Math.sin(time*(4.6+charge*3)+phase+i*1.7)*beat+charge*.09);
      }
      // Organic blinking & darting Eldritch Eyes
      for(const eye of eyes){
        const blinkCycle=(time*.65+eye.phase*1.3)%4.7;
        const blink=blinkCycle<.16?Math.sin((blinkCycle/.16)*Math.PI):0;
        const openScale=charge>.25?1+charge*.14:Math.max(.08,1-blink*.92);
        eye.lid.scale.y=openScale;
        const dart=Math.sin(time*1.9+eye.phase*3.1)*Math.cos(time*.7+eye.phase);
        eye.iris.rotation.y=dart*.28;
        eye.iris.rotation.x=Math.sin(time*1.3+eye.phase*2.2)*.18;
      }
      // Gnashing / snapping fanged Maws + writhing tongues
      for(const maw of maws){
        const chomp=.5+.5*Math.sin(time*(3.4+charge*5.5)+phase+maw.phase);
        const open=Math.min(1,chomp*.55+charge*.68);
        if(maw.mode==="ring"){
          const stretch=1+open*.22;
          maw.ring.scale.set(stretch,stretch,1);
          maw.ring.rotation.z=Math.sin(time*1.8+maw.phase)*.16;
          maw.inner.scale.set(1+open*.15,1+open*.15,1);
          maw.inner.rotation.z=-time*(.45+charge*1.4);
        }else{
          maw.upper.rotation.x=-(.08+open*.48);
          maw.lower.rotation.x=.08+open*.52;
        }
        if(maw.tongue){
          maw.tongue.rotation.y=Math.sin(time*5.2+maw.phase)*.36;
          maw.tongue.rotation.x=Math.cos(time*4.1+maw.phase)*.22;
          maw.tongue.scale.z=.65+open*.58;
        }
        const ts=maw.throatScale,gPulse=.86+open*.28;
        maw.throat.scale.set(ts[0]*gPulse,ts[1]*gPulse,ts[2]*gPulse);
      }
      // Swirling eldritch void-mote particles
      if(motes){
        const pos=motes.pts.geometry.attributes.position,s=motes.seeds;
        for(let i=0;i<motes.count;i++){
          const life=(s[i*3+2]+time*(.16+charge*.14))%1;
          const a=s[i*3]+time*(.55+charge*.65)+life*2.4;
          const r=s[i*3+1]*(1-life*.28);
          pos.setXYZ(i,Math.cos(a)*r,life*motes.height,Math.sin(a)*r);
        }
        pos.needsUpdate=true;
      }
      if(r.head)r.head.rotation.x=Math.sin(time*4+phase)*stride*.12-charge*.24;
      if(r.arms.length)for(const arm of r.arms){
        const sw=Math.sin(time*8*stride+arm.userData.side);
        arm.rotation.x=sw*stride*.34+charge*1.15;
        if(arm.userData.lower)arm.userData.lower.rotation.x=Math.max(0,sw)*stride*.32+charge*.45;
      }
    }

    // Visual corruption attachment for ANY corrupted nearby mob (writhing tentacles + glowing eyes + void halo)
    function corruptEntity(entity,profile){
      if(entity.corruptVisual)return;
      const colors=palette(profile);
      const root=new THREE.Group();
      root.name="Corrupção Ancestral";
      const radius=Math.max(.34,entity.dimensions?.radius??.48);
      const height=Math.max(.75,entity.dimensions?.height??1.35);
      const cy=height*.54;
      const anim={roots:[],eyes:[],maws:[],halo:null};

      // 3-4 writhing dark tentacles sprouting from the mob's back/flanks
      const tCount=radius>.65?4:3;
      for(let i=0;i<tCount;i++){
        const a=-Math.PI*.65+i*(Math.PI*1.3/(tCount-1));
        const tx=Math.sin(a)*radius*.55,tz=Math.cos(a)*radius*.45;
        const base=groupAt(root,tx,cy+height*.14,tz);
        base.rotation.y=a;
        tendril(base,anim.roots,anim.eyes,colors,[0,0,0],Math.min(.36,.16+height*.12),i%2?.32:-.32,{
          count:4,width:Math.min(.14,.055+radius*.08),tip:i===1?"eye":"fang",amp:1.15
        });
      }
      // 4 glowing eldritch eyes clustered asymmetrically on the mob's body
      const eyeScale=Math.min(.13,.055+radius*.08);
      const spots=[
        [radius*.72,cy+.12,-radius*.25,-Math.PI*.42],
        [-radius*.72,cy+.06,-radius*.18,Math.PI*.42],
        [radius*.42,cy+.28,radius*.48,-Math.PI*.78],
        [-radius*.44,cy+.22,radius*.44,Math.PI*.78]
      ];
      for(const [ex,ey,ez,ry] of spots){
        eldritchEye(root,anim.eyes,colors,[ex,ey,ez],eyeScale,[0,ry,0],true);
      }
      // Subtle glowing corruption aura halo around the corrupted mob
      if(globalThis.QuimiCraftSpectral?.halo){
        anim.halo=QuimiCraftSpectral.halo(THREE,root,colors.accentHex,[0,cy,0],radius*2.9,height*1.35,.22);
      }
      root.traverse(node=>{
        if(node.isMesh){node.castShadow=false;node.receiveShadow=false}
      });
      entity.group.add(root);
      entity.corruptVisual={root,anim,profile};
    }

    function poseCorrupted(entity,time){
      const cv=entity.corruptVisual;
      if(!cv)return;
      const {roots,eyes}=cv.anim;
      const phase=entity.phase||0;
      for(const seg of roots){
        seg.joint.rotation.z=seg.rest+Math.sin(time*4.2+phase+seg.phase)*.22*(1+(seg.index??0)*.1);
        seg.joint.rotation.x=Math.cos(time*3.1+seg.phase)*.14;
      }
      for(const eye of eyes){
        const blinkCycle=(time*.8+eye.phase*1.7)%4.2;
        const blink=blinkCycle<.15?Math.sin((blinkCycle/.15)*Math.PI):0;
        eye.lid.scale.y=Math.max(.08,1-blink*.92);
        eye.iris.rotation.y=Math.sin(time*2.6+eye.phase*2.3)*.32;
      }
    }

    function warning(parent,zones,profile){
      const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({
        color:QuimiCraftAncients.colorNumber(profile.accent),transparent:true,opacity:.27,depthWrite:false,side:THREE.DoubleSide,
        polygonOffset:true,polygonOffsetFactor:-3
      });
      for(const zone of zones){
        const pivot=groupAt(group,zone.x,zone.y+.035,zone.z);
        if(zone.r){
          mesh(pivot,zone.inner?ring:disk,material,0,0,0,zone.r,zone.r,1).rotation.x=-Math.PI/2;
        }else{
          mesh(pivot,line,material,0,0,0,zone.width,zone.length,1).rotation.x=-Math.PI/2;
          pivot.rotation.y=zone.angle;
        }
      }
      parent.add(group);
      return {update:t=>{material.opacity=.24+t*.48},remove:()=>{parent.remove(group);material.dispose()}};
    }
    return {build,pose,warning,corruptEntity,poseCorrupted};
  }
};
