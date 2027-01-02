// One lane reservation for each pair of train and platform doors. Coordinates
// here are world metres. This part of the alignment is straight at all stations.
const EXCHANGE=(()=>{
  let revision=0,station=-1,lanes=[],elapsed=0,arrival=false,admit=false,leads=null;
  const passing=p=>p.mode==='alight'||p.mode==='lineUp'||p.mode==='board'||p.mode==='aisle';
  const occupied=()=>lanes.some(q=>q.crossing||admit&&(q.queue.length||q.out.length));
  function at(p,x,z,dt,speed){
    if(p.mode==='board'||p.mode==='alight'){
      const sill=smooth(1-Math.abs(p.x+1.67)/.65);
      speed*=1-.19*sill+.034*Math.sin(p.id*7.13);
    }
    return moveTo(p,x,z,dt,speed);
  }
  function prepare(k,origin=false){
    revision++;station=k;elapsed=0;admit=arrival=false;
    const bank=PLAT.find(q=>q.st===k&&q.side<0);
    lanes=bank.doors.map((z,i)=>({z,i,queue:[],out:[],crossing:null,retry:0}));
    const eligible=crowdsAt[k].filter(p=>p.side<0&&(!p.rush||RUSH));
    const waiting=eligible.filter(p=>p.role==='wait').sort((a,b)=>a.z-b.z);
    // Distribute queues along the whole consist. Each queue has two files
    // and leaves a clear centre lane for people getting off.
    // Place a two-file queue at the featured doorway, without adding
    // any new passengers or moving an existing queue after the train stops.
    const gate=k?CINEMA.shot(k).gate:0;
    // Distribute any extra file evenly, starting at the filmed gate.
    // Iterate in platform order so nobody needs to cross another queue.
    const base=Math.floor(waiting.length/lanes.length),extra=waiting.length%lanes.length;
    const capacity=q=>{
      const i=(q.i+lanes.length-gate)%lanes.length;
      return base+Math.ceil((i+1)*extra/lanes.length)-Math.ceil(i*extra/lanes.length);
    };
    let lane=0;
    waiting.forEach(p=>{
      while(lanes[lane].queue.length>=capacity(lanes[lane]))lane++;
      const q=lanes[lane];
      const slot=q.queue.length,delta=(slot%2?1:-1);
      p.qi=slot;p.doorZ=q.z;p.mode='toQueue';p.sideStep=delta;
      p.waitZ=q.z+delta*.98;p.waitX=-3.13-Math.floor(slot/2)*.86;
      if(origin){p.x=p.waitX;p.z=p.waitZ;p.mode='queue';p.face=-Math.PI/2;}
      q.queue.push(p);
    });
    // Set the cast when queues form. Opening the doors must not change
    // the two animals the driver has already seen waiting on the platform.
    if(k){
      const {cast}=CINEMA.shot(k);
      const visitors=eligible.filter(p=>p.role==='alight');
      const actors=k===STATIONS.length-1?visitors.slice(0,3):[visitors[0],...lanes[gate].queue.slice(0,2)];
      actors.forEach((p,i)=>p.costume=cast[i]);
    }
  }
  function start(){
    // A completed stop keeps its existing passenger assignments.
    if(station===leg&&arrival){admit=false;return;}
    prepare(leg,true);admit=true;
  }
  function open(k){
    if(station!==k)prepare(k);
    arrival=true;admit=true;elapsed=0;
    const visitors=crowdsAt[k].filter(p=>p.role==='alight'&&(!p.rush||RUSH));
    const terminal=k===STATIONS.length-1;
    const {gate,cast}=CINEMA.shot(k);
    // The front of the queue and the first person to step off share a
    // doorway. The rest of the alighters spread over the other seven cars.
    leads={k,cast,people:terminal?visitors.slice(0,3):[visitors[0],...lanes[gate].queue.slice(0,2)]};
    revision++;
    visitors.forEach((p,i)=>{
      // At the terminus three successive actors use the featured door.
      // Interleave the other cars without ever reserving a doorway twice.
      const offset=terminal?(i<3?0:1+((i-3)*7)%(lanes.length-1)):i*3;
      const lane=lanes[(gate+offset)%lanes.length];
      if(!lane.out.length)lane.retry=i?((k+i*5)%6)*.108:0;
      lane.out.push(p);p.exitTurn=false;p.mode='hidden';p.z=p.doorZ=lane.z;p.x=-.22;p.face=Math.PI/2;
    });
  }
  function tick(dt,arriving){
    if(arriving&&station!==leg+1)prepare(leg+1);
    if(station<0)return;
    const atStop=((state==='stopped'||state==='finale')&&station===leg+1&&doorsGo)||(state==='boarding'&&station===leg);
    const locked=atStop&&v<.01&&Math.abs(pos-STATIONS[station].s)<.015;
    const clear=locked&&doorOpen&&gateTarget===station&&hdOpen>.995&&ownOpen>.995;
    if((state==='boarding'&&bseq.chime)||state==='finale')admit=false;
    if(clear)elapsed+=dt;
    for(const q of lanes){
      for(const p of q.queue){
        if(p.mode==='toQueue'&&at(p,p.waitX,p.waitZ,dt,1.64)){
          p.mode='queue';p.face=-Math.PI/2;
        }
      }
      if(!clear)continue;
      if(!q.crossing&&admit&&elapsed>=q.retry){
        if(q.out.length){
          q.crossing=q.out.shift();q.crossing.mode='alight';revision++;
        }else if(q.queue[0]?.mode==='queue'){
          q.crossing=q.queue.shift();q.crossing.mode='lineUp';q.crossing.yieldTime=.08+.11*(.5+.5*Math.sin(q.crossing.id*12.7));
        }
      }
      const p=q.crossing;if(!p)continue;
      if(p.mode==='alight'){
        if(at(p,-4.36,q.z,dt,1.72)){p.mode='leave';q.crossing=null;q.retry=elapsed+.12;}
      }else if(p.mode==='lineUp'){
        if(p.yieldTime>0){p.yieldTime-=dt;continue;}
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
  const unloading=()=>lanes.some(q=>q.out.length||q.crossing?.mode==='alight');
  const complete=()=>arrival&&elapsed>0&&lanes.every(q=>!q.crossing&&!q.out.length&&!q.queue.length);
  // Skipping the door scene advances to its completed state, even if
  // tapped during the initial half-second before the leaves start moving.
  function settle(){
    if(!arrival||station!==leg+1||state!=='stopped'||!doorsGo)return;
    admit=false;
    for(const lane of lanes){
      if(lane.crossing)lane.crossing.mode='gone';
      for(const p of lane.queue)p.mode='gone';
      for(const p of lane.out)p.mode='gone';
      lane.crossing=null;lane.out.length=lane.queue.length=0;
    }
    for(const p of crowdsAt[station])if(p.mode==='leave')p.mode='gone';
    stopClock=Math.max(1,stopClock);elapsed=Math.max(1,elapsed);revision++;
    doorOpen=true;ownOpen=hdOpen=1;gateTarget=station;gateCenter=-1e6;
  }
  function reset(){leads=null;station=-1;lanes=[];admit=arrival=false;elapsed=0;ownOpen=hdOpen=0;gateTarget=-1;}
  return {tick,open,start,reset,settle,occupied,passing,complete,unloading,get clock(){return elapsed;},get leads(){return leads;},get revision(){return revision;}};
})();
