// Offline asset builder. Evaluate this file on a loaded game page. Save
// the two returned WebP data URLs in assets/detail under the indicated names.
// No cameras or render targets from this script run during normal play.
(async()=>{
  const {actor,staff,views,columns}=PLATFORM_CAST;
  const stage=new THREE.Scene();
  stage.add(new THREE.HemisphereLight(0xfffbf5,0xb7b2ad,1.38));
  const key=new THREE.DirectionalLight(0xfff4e2,1.64);
  key.position.set(-3,5,4);stage.add(key);
  const cam=new THREE.OrthographicCamera(-.75,.75,1.94,-.06,.1,9);
  cam.position.set(0,0,4);
  const r=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  r.setSize(2048,2048);r.setClearColor(0,0);
  r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;
  r.toneMappingExposure=.94;r.autoClear=false;r.clear();
  r.setScissorTest(true);
  for(let k=0;k<=staff;k++){
    const root=actor(k),q=root.userData.lp;
    stage.add(root);
    LP.pose(root,'stand',0);
    q.G.rotation.set(0,0,0);
    if(q.head)q.head.rotation.set(0,0,0);
    if(q.eyes?.morphTargetInfluences)q.eyes.morphTargetInfluences.fill(0);
    const middle=(q.front-q.back)*.5;
    for(let n=0;n<views;n++){
      const cell=k*views+n,x=cell%columns*96,y=2048-(1+Math.floor(cell/columns))*128;
      if(y<0)throw Error('Too many costumes');
      root.rotation.y=n*Math.PI*2/views;
      root.position.set(-middle*Math.sin(root.rotation.y),0,-middle*Math.cos(root.rotation.y));
      r.setViewport(x,y,96,128);r.setScissor(x,y,96,128);r.render(stage,cam);
    }
    stage.remove(root);
  }
  const reduced=document.createElement('canvas');reduced.width=reduced.height=1024;
  const g=reduced.getContext('2d');g.imageSmoothingQuality='high';
  g.drawImage(r.domElement,0,0,1024,1024);
  const urls={'passengers.webp':r.domElement.toDataURL('image/webp',.945),
    'passengers-mobile.webp':reduced.toDataURL('image/webp',.949)};
  r.dispose();r.forceContextLoss();return urls;
})()
