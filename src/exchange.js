// One lane reservation for each pair of train and platform doors. Coordinates
// here are world metres. This part of the alignment is straight at all stations.
const EXCHANGE=(()=>{
  let revision=0,station=-1,lanes=[],elapsed=0,arrival=false,admit=false;
  const passing=p=>p.mode==='alight'||p.mode==='lineUp'||p.mode==='board'||p.mode==='aisle';
  const occupied=()=>lanes.some(q=>q.crossing);
  const at=(p,x,z,dt,v)=>moveTo(p,x,z,dt,v);
  function prepare(k,origin=false){
    revision++;station=k;elapsed=0;admit=arrival=false;
    const bank=PLAT.find(q=>q.st===k&&q.side<0);
    lanes=bank.doors.map((z,i)=>({z,i,queue:[],out:null,crossing:null,retry:0}));
    const eligible=crowdsAt[k].filter(p=>p.side<0&&(!p.rush||RUSH));
    const waiting=eligible.filter(p=>p.role==='wait').sort((a,b)=>a.z-b.z);
    // Distribute queues along the whole consist. Each queue has two files
    // and leaves a clear centre lane for people getting off.
    waiting.forEach((p,i)=>{
      const q=lanes[Math.min(lanes.length-1,Math.floor(i*lanes.length/waiting.length))];
      const slot=q.queue.length,delta=(slot%2?1:-1);
      p.qi=slot;p.doorZ=q.z;p.mode='toQueue';p.sideStep=delta;
      p.waitZ=q.z+delta*.98;p.waitX=-3.13-Math.floor(slot/2)*.86;
      if(origin){p.x=p.waitX;p.z=p.waitZ;p.mode='queue';p.face=-Math.PI/2;}
      q.queue.push(p);
    });
  }
  function start(){
    // A skipped replay may still have someone between the gates. Retain
    // their reservation until they can get clear of the moving leaves.
    if(station===leg&&arrival){admit=false;return;}
    prepare(leg,true);admit=true;
  }
  function open(k){
    if(station!==k)prepare(k);
    arrival=true;admit=true;elapsed=0;
    const visitors=crowdsAt[k].filter(p=>p.role==='alight');
    visitors.forEach((p,i)=>{
      const lane=lanes[[1,4,6,9,12,15,19,22,26,30][i]];
      lane.out=p;p.exitTurn=false;p.mode='hidden';p.z=p.doorZ=lane.z;p.x=-.22;p.face=Math.PI/2;
      lane.retry=(i%3)*.21;
    });
  }
  function tick(dt,arriving){
    if(arriving&&station!==leg+1)prepare(leg+1);
    if(station<0)return;
    const atStop=((state==='stopped'||state==='finale')&&station===leg+1&&doorsGo)||(state==='boarding'&&station===leg);
    const locked=atStop&&v<.01&&Math.abs(pos-STATIONS[station].s)<.015;
    const clear=locked&&doorOpen&&gateTarget===station&&hdOpen>.995&&ownOpen>.995;
    if((state==='boarding'&&boardT>1.48)||state==='finale')admit=false;
    if(clear)elapsed+=dt;
    for(const q of lanes){
      for(const p of q.queue){
        if(p.mode==='toQueue'&&at(p,p.waitX,p.waitZ,dt,1.64)){
          p.mode='queue';p.face=-Math.PI/2;
        }
      }
      if(!clear)continue;
      if(!q.crossing&&admit&&elapsed>=q.retry){
        if(q.out){
          q.crossing=q.out;q.out=null;q.crossing.mode='alight';revision++;
        }else if(q.queue[0]?.mode==='queue'&&elapsed<6.22){
          q.crossing=q.queue.shift();q.crossing.mode='lineUp';
        }
      }
      const p=q.crossing;if(!p)continue;
      if(p.mode==='alight'){
        if(at(p,-4.36,q.z,dt,1.72)){p.mode='leave';q.crossing=null;q.retry=elapsed+.12;}
      }else if(p.mode==='lineUp'){
        // Do all longitudinal movement on the safe side of the screen.
        if(at(p,-3.08,q.z,dt,1.62)){p.mode='board';p.face=-Math.PI/2;}
      }else if(p.mode==='board'){
        if(at(p,-.153,q.z,dt,1.58))p.mode='aisle';
      }else if(p.mode==='aisle'){
        // Vanish only once the passenger has turned out of sight in the car.
        if(at(p,-.153,q.z+1.58*p.sideStep,dt,1.54)){
          p.mode='gone';revision++;q.crossing=null;q.retry=elapsed+.15;
        }
      }
    }
    if(!arrival)return;
    for(const p of crowdsAt[station]){
      if(p.mode!=='leave')continue;
      // Keep the lengthwise walk between the last queue and the seats.
      if(!p.exitTurn)p.exitTurn=at(p,-4.36,p.stairZ,dt,1.36);
      else if(at(p,-6.46,p.stairZ,dt,1.36))p.mode='gone';
    }
  }
  function reset(){station=-1;lanes=[];admit=arrival=false;elapsed=0;ownOpen=hdOpen=0;gateTarget=-1;}
  return {tick,open,start,reset,occupied,passing,get revision(){return revision;}};
})();
