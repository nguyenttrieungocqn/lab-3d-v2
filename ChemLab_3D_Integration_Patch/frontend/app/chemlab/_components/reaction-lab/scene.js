// Client-only Three.js adapter, shared by both reactions. All allocations belong to this view.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(host, kind, parameters) {
  const fes = kind === 'fes';
  const scene = new THREE.Scene();
  scene.sortObjects = true; // compatibility marker; renderer.sortObjects is the actual switch.
  scene.background = new THREE.Color('#0b1b2c');
  let renderer, controls, observer, disposed = false;
  const geometry = new Set(), materials = new Set(), textures = new Set();
  const own = (g, m) => { geometry.add(g); materials.add(m); return new THREE.Mesh(g, m); };
  const add = (g,m,order=0) => {const mesh=own(g,m); mesh.renderOrder=order; scene.add(mesh); return mesh;};
  const translucent = {transparent:true, depthWrite:false, depthTest:true, side:THREE.DoubleSide};
  function dispose() {
    if(disposed) return;
    disposed=true; observer?.disconnect(); controls?.dispose();
    for(const mat of materials) for(const value of Object.values(mat)) if(value?.isTexture) textures.add(value);
    for(const tex of textures) tex.dispose();
    for(const g of geometry) g.dispose(); for(const m of materials) m.dispose();
    scene.clear(); geometry.clear(); materials.clear(); textures.clear();
    if(renderer) {renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();}
  }
  try {
    renderer=new THREE.WebGLRenderer({antialias:true, alpha:false}); renderer.sortObjects=true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.2;
    renderer.domElement.className='block w-full h-full'; renderer.domElement.setAttribute('aria-label','Mô hình bình phản ứng 3D');
    host.appendChild(renderer.domElement);
    const camera=new THREE.PerspectiveCamera(40,1,.1,50);
    camera.position.set(fes?4.3:4,fes?4:3.5,fes?9:6);
    controls=new OrbitControls(camera,renderer.domElement); controls.target.set(fes?1.65:0,1.35,0);
    controls.enableDamping=true; controls.enablePan=false; controls.minDistance=fes?5:4; controls.maxDistance=fes?20:11; controls.maxPolarAngle=Math.PI*.49;
    scene.add(new THREE.HemisphereLight(0xd7f4ff,0x253344,2.5));
    const lamp=new THREE.DirectionalLight(0xffffff,3.5); lamp.position.set(4,7,5); scene.add(lamp);
    const floor=add(new THREE.CircleGeometry(fes?4.45:2.6,64),new THREE.MeshStandardMaterial({color:0x20394c,roughness:.8})); floor.rotation.x=-Math.PI/2; floor.position.set(fes?1.9:0,-.02,0);
    const glass=new THREE.MeshPhysicalMaterial({...translucent,color:0xb6edf7,opacity:.14,roughness:.2});
    const shape=[[0,.04],[.9,.04],[1.12,.12],[1.2,.3],[1.17,.7],[1.05,1.03],[.75,1.45],[.4,1.8],[.36,1.95],[.36,2.65]].map(([x,y])=>new THREE.Vector2(x,y));
    add(new THREE.LatheGeometry(shape,64),glass,30);
    const rim=add(new THREE.TorusGeometry(.36,.027,10,64),new THREE.MeshStandardMaterial({...translucent,color:0xb6edf7,opacity:.65}),31); rim.rotation.x=Math.PI/2; rim.position.y=2.65;
    const start=new THREE.Color(fes?'#f3f7f7':'#2ba8da'), end=new THREE.Color('#9ec7aa');
    const liquidMat=new THREE.MeshPhysicalMaterial({...translucent,color:start,opacity:.22,roughness:.28});
    const liquid=add(new THREE.CylinderGeometry(1.07,1.09,.65,64,1,true),liquidMat,20); liquid.position.y=.475;
    const surface=add(new THREE.CircleGeometry(1.07,64),new THREE.MeshBasicMaterial({...translucent,color:start,opacity:.18}),21); surface.rotation.x=-Math.PI/2; surface.position.y=.8;
    const rockMat=new THREE.MeshStandardMaterial({color:fes?'#10141a':'#e2dfbe',roughness:.95});
    const rocks=[]; const count=parameters.diameter>=5?5:parameters.diameter>=2?12:parameters.diameter>=1?22:45;
    const radius=Math.cbrt(parameters.mass/2/count)*.52;
    for(let i=0;i<count;i++) {
      const g=new THREE.IcosahedronGeometry(radius,1); const pos=g.attributes.position;
      for(let j=0;j<pos.count;j++){const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);const f=1+.12*Math.sin(47*x+31*y+23*z);pos.setXYZ(j,x*f,y*f,z*f);} g.computeVertexNormals();
      const rock=add(g,rockMat,10); const a=i*2.39996, r=Math.sqrt((i+.5)/count)*.78;
      rock.position.set(Math.cos(a)*r,.15+radius,Math.sin(a)*r); rocks.push(rock);
    }
    let piston=null;
    if(fes) {
      const fitting=new THREE.MeshStandardMaterial({color:'#6a929f',roughness:.42}), dark=new THREE.MeshStandardMaterial({color:'#26303a'}), marks=new THREE.MeshBasicMaterial({color:'#c6ebf4'});
      const cylinder=(r,l,m,x,y,horizontal=false)=>{const mesh=own(new THREE.CylinderGeometry(r,r,l,32),m);mesh.position.set(x,y,0);if(horizontal)mesh.rotation.z=Math.PI/2;return mesh;};
      scene.add(cylinder(.34,.18,dark,0,2.62));
      const path=new THREE.CatmullRomCurve3([[0,2.65,0],[0,2.96,0],[.27,3.15,0],[1.45,2.6,0],[1.55,1.15,0],[1.77,1.02,0],[2.05,1.02,0]].map(v=>new THREE.Vector3(...v)));
      add(new THREE.TubeGeometry(path,64,.042,10),fitting);
      scene.add(cylinder(.12,.22,fitting,2.07,1.02,true));
      const barrel=add(new THREE.CylinderGeometry(.26,.26,2.15,48,1,true),glass,30); barrel.rotation.z=Math.PI/2; barrel.position.set(3.125,1.02,0);
      const flange=add(new THREE.TorusGeometry(.26,.028,10,48),fitting); flange.rotation.y=Math.PI/2; flange.position.set(4.2,1.02,0);
      for(let i=0;i<=10;i++){const h=i%5===0?.135:.074;const mark=add(new THREE.BoxGeometry(.012,h,.014),marks); mark.position.set(2.16+1.93*i/10,1.02+h/2,.27);}
      piston=new THREE.Group(); piston.add(cylinder(.239,.085,dark,0,0,true),cylinder(.035,2.15,fitting,1.075,0,true),cylinder(.19,.05,fitting,2.15,0,true)); scene.add(piston);
    }
    // Pools prevent continuous allocation/disposal of short-lived particles.
    const bubbleG=new THREE.SphereGeometry(1,10,8), bubbleM=new THREE.MeshPhysicalMaterial({...translucent,color:0xddffff,opacity:.65,roughness:.1});
    const ringG=new THREE.RingGeometry(.025,.037,24);
    const bubbles=Array.from({length:160},()=>{const mesh=add(bubbleG,bubbleM,40); mesh.visible=false; return {mesh,speed:0};});
    const rings=Array.from({length:160},()=>{const mesh=add(ringG,new THREE.MeshBasicMaterial({...translucent,color:0xc3faff,opacity:.55}),50); mesh.rotation.x=-Math.PI/2;mesh.visible=false;return {mesh,age:0};});
    let acc=0;
    function sync(fraction, conversion, volume) {
      const scale=Math.cbrt(Math.max(0,fraction));
      for(const rock of rocks){rock.scale.setScalar(scale);rock.position.y=.15+radius*scale;rock.visible=scale>0;}
      if(fes){liquidMat.color.lerpColors(start,end,conversion);surface.material.color.copy(liquidMat.color);liquidMat.opacity=.16+.13*conversion;surface.material.opacity=.12+.10*conversion;}
      if(piston) piston.position.set(2.16+1.93*Math.min(volume/500,1),1.02,0);
    }
    function tick(dt, delta) {
      acc+=Math.max(0,delta)*18000; const n=Math.floor(acc);acc-=n;
      let emitted=0;
      for(const b of bubbles){if(emitted>=n)break;if(b.mesh.visible)continue;const rock=rocks[Math.floor(Math.random()*rocks.length)];if(!rock.visible)continue; b.mesh.position.copy(rock.position);b.mesh.position.y=Math.min(.77,b.mesh.position.y+radius*rock.scale.x);b.mesh.scale.setScalar(.025+Math.random()*.02);b.speed=.3+Math.random()*.4;b.mesh.visible=true;emitted++;}
      for(const b of bubbles){if(!b.mesh.visible)continue;b.mesh.position.y+=b.speed*dt;if(b.mesh.position.y>=.8){const ring=rings.find(r=>!r.mesh.visible);if(ring){ring.age=0;ring.mesh.position.set(b.mesh.position.x,.805,b.mesh.position.z);ring.mesh.scale.setScalar(1);ring.mesh.material.opacity=.55;ring.mesh.visible=true;}b.mesh.visible=false;}}
      for(const r of rings){if(!r.mesh.visible)continue;r.age+=dt;r.mesh.scale.setScalar(1+4*r.age);r.mesh.material.opacity=Math.max(0,.55*(1-r.age/.7));if(r.age>=.7)r.mesh.visible=false;}
    }
    let w=0,h=0;
    function resize(){const nw=Math.round(host.clientWidth),nh=Math.round(host.clientHeight);if(!nw||!nh||(nw===w&&nh===h))return;w=nw;h=nh;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(Math.PI/9)*Math.max(1,(fes?1.4:1)/camera.aspect)));camera.updateProjectionMatrix();}
    observer=new ResizeObserver(resize);observer.observe(host);resize();
    return {canvas:renderer.domElement,sync,tick,render(){if(disposed)return;resize();controls.update();renderer.render(scene,camera);},dispose};
  } catch(error) {dispose();throw error;}
}
