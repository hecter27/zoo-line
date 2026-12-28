// Static light occlusion, clipped by the same distance buckets as the station.
// Only the two light levels change with weather and time of day.
const LINE_LIGHT=(()=>{
  let canopy,dapple;
  function install(){
    const ground=new THREE.PlaneGeometry().rotateX(-Math.PI/2);
    const batch=(mat,items,range)=>{
      const m=IM(ground,mat,items.length,false,false);
      m.userData.range=range;
      items.forEach(([x,y,z,w,h,r=0],i)=>{
        dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);
        dummy.scale.set(w,1,h);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
      });
      return m;
    };
    const mat=map=>new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    canopy=mat(ctex(256,512,(g,w,h)=>{
      const dark=g.createLinearGradient(0,0,w,0);
      for(const [t,a] of [[0,0],[.12,.07],[.21,.32],[.23,.68],[.34,.42],[.68,.53],[.93,.89],[1,.72]])
        dark.addColorStop(t,'rgba(17,31,47,'+a+')');
      g.fillStyle=dark;g.fillRect(0,0,w,h);
      g.transform(1,.22,0,1,0,0);
      for(const y of [-307,-51,205,461]){
        g.fillStyle='#1c253b51';g.fillRect(19,y,237,12);
        g.fillStyle='#182c401d';g.fillRect(19,y+17,237,5);
        g.fillStyle='#17263947';g.fillRect(120,y+112,136,18);
      }
    }));
    const roofs=[],bases=[],leaves=[];
    for(const {st,side,edge,wdt} of PLAT){
      const x=d=>edge+side*d,z0=-STATIONS[st].s-PLAT_FWD,span=PLAT_BACK+PLAT_FWD;
      const from=z0+span*.08,to=from+span*.74,y=PLAT_Y+.019;
      for(let z=from;z<to;z+=10){
        const length=Math.min(10,to-z);
        roofs.push([x(.5*wdt),y,z+.5*length,wdt,length,side>0?0:Math.PI]);
        if(z+4<to)bases.push([x(wdt-.835),y,z+4,1.58,1.4]);
      }
      for(let z=z0+25;z<z0+span-8;z+=24){
        bases.push([x(3.4),y,z,1.67,3.96],[x(3.4),y,z+2.4,1.4,1.44]);
      }
    }
    for(const {x,z0,z1} of HD)bases.push([x,PLAT_Y+.021,(z0+z1)*.5,.87,1.55*(z1-z0)]);
    batch(shadeMat(.74),bases,115);batch(canopy,roofs,182);
    // Render the branching silhouettes once, with small gaps of light.
    let seed=15481;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    dapple=mat(ctex(256,256,(g,w,h)=>{
      g.translate(128,128);g.lineCap='round';
      function branch(x,y,a,len,n){
        const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len;
        g.strokeStyle='#122518dd';g.lineWidth=n*.93;
        g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
        if(n>1){
          for(const s of [-1,1])branch(u,v,a+s*(.21+rand()*.59),len*(.57+rand()*.26),n-1);
          return;
        }
        for(let i=0;i<37;i++){
          g.fillStyle=i%2?'#17292094':'#0d251879';
          g.beginPath();g.ellipse(u+(rand()-rand())*26,v+(rand()-rand())*26,2+rand()*5,1+rand()*2.3,a+rand()*3,0,Math.PI*2);g.fill();
        }
      }
      g.lineWidth=8;g.strokeStyle='#13291de0';g.beginPath();g.moveTo(-58,52);g.lineTo(0,0);g.stroke();
      for(let j=0;j<8;j++)branch(0,0,j*.785,24+rand()*11,5);
    }));
    for(const {s,lat,k} of trees){
      if(THEME.zoneAt(s)||inSea(s)||inRiver(s))continue;
      const p=P(s,lat,-.008);
      leaves.push([p.x+1.35*k,p.y,p.z+1.1*k,6.5*k,5.41*k,rand()*6.28]);
      if(rand()<.49&&!nearXing(s)&&!inStation(s)){
        const type=[5,6,7,8,9][Math.floor(rand()*5)];
        for(const dir of [-1,1]){
          const h=.34+rand()*.35;
          GROVE.bed(s+dir*(.53+rand()*.48),lat,-.015,1.85*h,h,type,true);
        }
      }
    }
    batch(dapple,leaves,98);
  }
  function update(){
    const sun=TOD==='night'?0:WX==='rain'?.15:TOD==='dusk'?.68:1;
    canopy.opacity=.13+sun*.29;dapple.opacity=.055+sun*.33;
  }
  return {install,update};
})();
