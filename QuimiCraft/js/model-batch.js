"use strict";

// Reúne as peças paradas de cada articulação em poucas malhas.
// Um personagem tem de 40 a 120 peças, e cada uma era uma chamada de desenho. Aqui as peças que nunca se mexem
// sozinhas viram uma malha só por articulação, com cor e tipo de acabamento gravados nos vértices.
// O que a animação usa (qualquer malha citada no rig ou em userData) fica como estava.
globalThis.QuimiCraftBatch=(()=>{
  function create(T,{soften=true}={}){
    const finish=QuimiCraftFinish;
    const lambert=new T.MeshLambertMaterial({vertexColors:true});
    const basic=new T.MeshBasicMaterial({vertexColors:true});
    const standards=new Map();
    lambert.name="Peças reunidas";
    const own=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
    const stats={before:0,after:0};

    // Caixa com quina suave: os 24 vértices de sempre, recuados, com as faces ligadas por filetes.
    const softIndex=(()=>{
      const half=1,cut=.2,at=(corner,axis)=>[0,1,2].map(i=>((corner>>i&1)*2-1)*(i===axis?half:half-cut));
      const id=(corner,axis)=>corner*3+axis,triangles=[];
      const quad=(a,b,c,d)=>triangles.push([a,b,c],[a,c,d]);
      for(let axis=0;axis<3;axis++)for(const side of [0,1]){
        const u=(axis+1)%3,v=(axis+2)%3,base=side<<axis;
        quad(...[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>id(base|i<<u|j<<v,axis)));
      }
      for(const [a,b] of [[0,1],[1,2],[0,2]]){
        const c=3-a-b;
        for(const i of [0,1])for(const j of [0,1]){
          const low=i<<a|j<<b,high=low|1<<c;
          quad(id(low,a),id(high,a),id(high,b),id(low,b));
        }
      }
      for(let corner=0;corner<8;corner++)triangles.push([id(corner,0),id(corner,1),id(corner,2)]);
      const point=n=>at(Math.floor(n/3),n%3);
      return triangles.flatMap(([a,b,c])=>{
        const [p,q,r]=[a,b,c].map(point),u=q.map((v,i)=>v-p[i]),v=r.map((w,i)=>w-p[i]);
        const out=(u[1]*v[2]-u[2]*v[1])*(p[0]+q[0]+r[0])+(u[2]*v[0]-u[0]*v[2])*(p[1]+q[1]+r[1])+(u[0]*v[1]-u[1]*v[0])*(p[2]+q[2]+r[2]);
        return out>0?[a,b,c]:[a,c,b];
      });
    })();

    // Tudo que a animação pode mexer: malhas, materiais e geometrias citados no rig ou em userData.
    function references(group,rig){
      const kept=new Set(),seen=new Set();
      function walk(value,depth){
        if(!value||typeof value!=="object"||seen.has(value)||ArrayBuffer.isView(value))return;
        seen.add(value);
        if(value.isObject3D||value.isMaterial||value.isBufferGeometry||value.isBufferAttribute){kept.add(value);return}
        if(value.isTexture||value.isColor||value.isVector3||value.isMatrix4||value.isSkeleton||depth>7)return;
        if(value instanceof Map)for(const [key,entry] of value){walk(key,depth+1);walk(entry,depth+1)}
        else if(value instanceof Set)for(const entry of value)walk(entry,depth+1);
        else for(const key of Object.keys(value))walk(value[key],depth+1);
      }
      walk(rig,0);
      group.traverse(node=>walk(node.userData,0));
      return kept;
    }

    function plain(material){
      return !material.map&&!material.alphaMap&&!material.envMap&&!material.bumpMap&&!material.normalMap&&!material.emissiveMap&&!material.aoMap&&
        !material.wireframe&&material.side===T.FrontSide&&material.depthTest&&material.depthWrite&&!material.polygonOffset&&
        !own(material,"onBeforeCompile")&&(!material.emissive||material.emissive.getHex()===0||material.emissiveIntensity===0);
    }
    // Escolhe a malha de destino. Lambert e Standard sem brilho dividem um material com cor por vértice.
    function target(material,kept){
      if(kept.has(material)||!plain(material))return {key:"m"+material.uuid,material,bake:false};
      if(material.isMeshLambertMaterial)return {key:"lambert",material:lambert,bake:true};
      if(material.isMeshBasicMaterial&&material.toneMapped&&material.fog)return {key:"basic",material:basic,bake:true};
      if(material.type==="MeshStandardMaterial"){
        const metal=material.metalness<.2?0:Math.round(material.metalness*10)/10,rough=Math.max(.1,Math.round(material.roughness*10)/10),key=metal+":"+rough;
        if(!standards.has(key))standards.set(key,new T.MeshStandardMaterial({vertexColors:true,metalness:metal,roughness:rough}));
        return {key,material:standards.get(key),bake:true};
      }
      return {key:"m"+material.uuid,material,bake:false};
    }
    function mergeable(node,kept){
      const {geometry,material}=node;
      return node.isMesh&&!node.isSkinnedMesh&&!node.isInstancedMesh&&!node.children.length&&node.visible&&!node.renderOrder&&node.frustumCulled&&
        material&&!Array.isArray(material)&&!material.transparent&&!material.isShaderMaterial&&!node.userData.ownMaterial&&!node.userData.entityEye&&
        !node.customDepthMaterial&&!kept.has(node)&&!kept.has(geometry)&&!Object.keys(geometry.morphAttributes).length&&
        geometry.attributes.position&&!geometry.attributes.position.isInterleavedBufferAttribute&&!geometry.attributes.normal?.normalized&&!geometry.attributes.color?.normalized&&!kept.has(geometry.attributes.position)&&
        geometry.drawRange.count===Infinity&&(geometry.groups.length<2||geometry.type==="BoxGeometry"||geometry.type==="ExtrudeGeometry"||geometry.type==="CylinderGeometry"||geometry.type==="ConeGeometry");
    }

    const normalMatrix=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3(),shade=new T.Color(),scale=new T.Vector3();
    function isBox(geometry){
      const size=geometry.type==="BoxGeometry"&&geometry.parameters;
      return size&&size.widthSegments===1&&size.heightSegments===1&&size.depthSegments===1&&geometry.attributes.position.count===24&&!geometry.attributes.color;
    }
    function measure(node,bake){
      const {geometry,material}=node,count=geometry.attributes.position.count,size=geometry.index?geometry.index.count:count;
      if(soften&&isBox(geometry))return {soft:true,vertices:24,indices:softIndex.length};
      const flat=bake&&material.flatShading;
      return {flat,vertices:flat?size:count,indices:size};
    }

    function bakeGroup(parent,meshes,{material,bake}){
      const plans=meshes.map(node=>measure(node,bake));
      const vertices=plans.reduce((sum,plan)=>sum+plan.vertices,0),indices=plans.reduce((sum,plan)=>sum+plan.indices,0);
      const position=new Float32Array(vertices*3),normal=new Int8Array(vertices*4),grain=new Int16Array(vertices*4);
      const colored=bake||meshes.some(node=>node.geometry.attributes.color&&node.material.vertexColors),color=colored?new Uint8Array(vertices*4):null;
      const index=vertices>65535?new Uint32Array(indices):new Uint16Array(indices);
      let v=0,at=0;
      function put(x,y,z,nx,ny,nz,gx,gy,gz,kind,cr,cg,cb){
        const a=v*3,b=v*4;
        position[a]=x;position[a+1]=y;position[a+2]=z;
        normal[b]=Math.round(nx*127);normal[b+1]=Math.round(ny*127);normal[b+2]=Math.round(nz*127);
        grain[b]=gx*1000;grain[b+1]=gy*1000;grain[b+2]=gz*1000;grain[b+3]=(kind+2)*1000;
        if(color){color[b]=Math.min(1,cr)*255+.5;color[b+1]=Math.min(1,cg)*255+.5;color[b+2]=Math.min(1,cb)*255+.5;color[b+3]=255}
        v++;
      }
      meshes.forEach((node,order)=>{
        const {geometry,material:source}=node,plan=plans[order],kind=finish.kindOf(source);
        node.updateMatrix();
        const matrix=node.matrix,mirrored=matrix.determinant()<0;
        normalMatrix.getNormalMatrix(matrix);
        scale.set(Math.abs(node.scale.x),Math.abs(node.scale.y),Math.abs(node.scale.z));
        shade.setRGB(1,1,1);
        if(bake){
          shade.copy(source.color);
          // Os materiais reunidos convertem a cor no shader; quem já vinha convertido volta para sRGB antes.
          if(source.userData.linearColor)shade.convertLinearToSRGB();
        }
        const first=v,shift=order*.173%1;
        if(plan.soft){
          const {width,height,depth}=geometry.parameters,hx=width/2,hy=height/2,hz=depth/2,wx=hx*scale.x,wy=hy*scale.y,wz=hz*scale.z;
          const cut=Math.min(.013,Math.min(wx,wy,wz)*.42),ix=1-cut/Math.max(1e-6,wx),iy=1-cut/Math.max(1e-6,wy),iz=1-cut/Math.max(1e-6,wz);
          const m=matrix.elements,k=normalMatrix.elements,code=(kind+2)*1000,r1=Math.min(1,shade.r)*255+.5,g1=Math.min(1,shade.g)*255+.5,b1=Math.min(1,shade.b)*255+.5;
          for(let corner=0;corner<8;corner++)for(let axis=0;axis<3;axis++,v++){
            const x=(corner&1?hx:-hx)*(axis===0?1:ix),y=(corner&2?hy:-hy)*(axis===1?1:iy),z=(corner&4?hz:-hz)*(axis===2?1:iz),a=v*3,b=v*4;
            position[a]=m[0]*x+m[4]*y+m[8]*z+m[12];position[a+1]=m[1]*x+m[5]*y+m[9]*z+m[13];position[a+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
            const way=corner>>axis&1?1:-1,nx=k[axis*3]*way,ny=k[axis*3+1]*way,nz=k[axis*3+2]*way,l=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
            normal[b]=Math.round(nx*l);normal[b+1]=Math.round(ny*l);normal[b+2]=Math.round(nz*l);
            grain[b]=(x*scale.x+shift)*1000;grain[b+1]=y*scale.y*1000;grain[b+2]=(z*scale.z+shift)*1000;grain[b+3]=code;
            if(color){color[b]=r1;color[b+1]=g1;color[b+2]=b1;color[b+3]=255}
          }
          for(let i=0;i<softIndex.length;i+=3){
            index[at++]=first+softIndex[i];index[at++]=first+softIndex[i+(mirrored?2:1)];index[at++]=first+softIndex[i+(mirrored?1:2)];
          }
          return;
        }
        const points=geometry.attributes.position,normals=geometry.attributes.normal,tints=source.vertexColors?geometry.attributes.color:null,order3=geometry.index;
        const tint=i=>tints?[shade.r*tints.getX(i),shade.g*tints.getY(i),shade.b*tints.getZ(i)]:[shade.r,shade.g,shade.b];
        if(plan.flat){
          for(let i=0;i<plan.indices;i+=3){
            const ids=[0,1,2].map(k=>order3?order3.getX(i+k):i+k);
            if(mirrored)ids.reverse();
            const corners=[p,q,r];
            ids.forEach((id,k)=>corners[k].fromBufferAttribute(points,id).applyMatrix4(matrix));
            const ux=q.x-p.x,uy=q.y-p.y,uz=q.z-p.z,wx=r.x-p.x,wy=r.y-p.y,wz=r.z-p.z;
            n.set(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx).normalize();
            ids.forEach((id,k)=>{
              const c=tint(id);index[at++]=v;
              put(corners[k].x,corners[k].y,corners[k].z,n.x,n.y,n.z,points.getX(id)*scale.x+shift,points.getY(id)*scale.y,points.getZ(id)*scale.z+shift,kind,...c);
            });
          }
          return;
        }
        // Caminho mais usado: contas diretas nos arranjos, sem criar objetos por vértice.
        const m=matrix.elements,k=normalMatrix.elements,src=points.array,nrm=normals?.array,pig=tints?.array,step=tints?.itemSize,code=(kind+2)*1000;
        const {x:sx,y:sy,z:sz}=scale,{r:cr,g:cg,b:cb}=shade;
        for(let i=0,s=0;i<plan.vertices;i++,s+=3,v++){
          const x=src[s],y=src[s+1],z=src[s+2],a=v*3,b=v*4;
          position[a]=m[0]*x+m[4]*y+m[8]*z+m[12];position[a+1]=m[1]*x+m[5]*y+m[9]*z+m[13];position[a+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
          if(nrm){
            const nx=nrm[s],ny=nrm[s+1],nz=nrm[s+2],ax=k[0]*nx+k[3]*ny+k[6]*nz,ay=k[1]*nx+k[4]*ny+k[7]*nz,az=k[2]*nx+k[5]*ny+k[8]*nz,l=127/(Math.sqrt(ax*ax+ay*ay+az*az)||1);
            normal[b]=Math.round(ax*l);normal[b+1]=Math.round(ay*l);normal[b+2]=Math.round(az*l);
          }else normal[b+1]=127;
          grain[b]=(x*sx+shift)*1000;grain[b+1]=y*sy*1000;grain[b+2]=(z*sz+shift)*1000;grain[b+3]=code;
          if(color){
            const c=i*step,r1=pig?cr*pig[c]:cr,g1=pig?cg*pig[c+1]:cg,b1=pig?cb*pig[c+2]:cb;
            color[b]=(r1>1?1:r1)*255+.5;color[b+1]=(g1>1?1:g1)*255+.5;color[b+2]=(b1>1?1:b1)*255+.5;color[b+3]=255;
          }
        }
        const list=order3?.array;
        for(let i=0;i<plan.indices;i+=3){
          const a=list?list[i]:i,b=list?list[i+1]:i+1,c=list?list[i+2]:i+2;
          index[at++]=first+a;index[at++]=first+(mirrored?c:b);index[at++]=first+(mirrored?b:c);
        }
      });
      const geometry=new T.BufferGeometry();
      geometry.setAttribute("position",new T.BufferAttribute(position,3));
      geometry.setAttribute("normal",new T.BufferAttribute(normal,4,true));
      geometry.setAttribute("grain",new T.BufferAttribute(grain,4));
      if(color)geometry.setAttribute("color",new T.BufferAttribute(color,4,true));
      geometry.setIndex(new T.BufferAttribute(index,1));
      const [lead]=meshes,mesh=new T.Mesh(geometry,material);
      mesh.name="Peças reunidas";
      mesh.castShadow=lead.castShadow;mesh.receiveShadow=lead.receiveShadow;
      mesh.userData.ownGeometry=true;
      if(lead.userData.noShadow)mesh.userData.noShadow=true;
      for(const node of meshes){
        parent.remove(node);
        if(node.userData.ownGeometry)node.geometry.dispose();
      }
      parent.add(mesh);
      return mesh;
    }

    // Reúne as peças de um modelo já montado. rig é a lista de partes móveis usada pela animação.
    function collapse(group,rig=null){
      const kept=references(group,rig),parents=[];
      group.traverse(node=>{if(node.children.length>1)parents.push(node)});
      for(const parent of parents){
        const buckets=new Map();
        for(const node of parent.children){
          if(!mergeable(node,kept))continue;
          const aim=target(node.material,kept),smoothed=!aim.bake&&node.material.flatShading&&node.material.vertexColors;
          if(smoothed)continue;
          // Malhas com e sem cor por vértice não podem dividir o mesmo material de cor fixa.
          const colored=!aim.bake&&node.material.vertexColors&&node.geometry.attributes.color?"c":"";
          const uv=!aim.bake&&(node.material.map||node.material.bumpMap||node.material.normalMap);
          if(uv)continue;
          const key=aim.key+colored+(node.castShadow?1:0)+(node.receiveShadow?1:0)+(node.userData.noShadow?1:0);
          const bucket=buckets.get(key)??{aim,meshes:[]};
          bucket.meshes.push(node);buckets.set(key,bucket);
        }
        for(const {aim,meshes} of buckets.values()){
          stats.before+=meshes.length;stats.after++;
          if(meshes.length>1||soften&&aim.bake&&isBox(meshes[0].geometry))bakeGroup(parent,meshes,aim);
        }
      }
      return group;
    }
    return {collapse,stats,materials:{lambert,basic,standards}};
  }
  return {create};
})();
