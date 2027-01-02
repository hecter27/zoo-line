// The platform's service age controls wear on exposed surfaces only.
// Bake the paving, scuffs and runoff at load time, never in the frame loop.
const PATINA=(()=>{
  const age=[.035,.34,.81,.08,.24,.65,.74,.95,.14,.54];
  const tile=['#d3d7ce','#b9c5c6','#ac785a','#a7b3bd','#dfcfab','#b49f83','#9a9381','#a59682','#d1c7be','#b5b7ac'];
  const border=['#68988d','#65879d','#7e5240','#536d8f','#479898','#916439','#435443','#75473d','#8d7998','#a76553'];
  const rng=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
  function deck(i){
    const a=age[i],r=rng(21027+i*103),brick=i===2||i===7;
    const tex=ctex(512,512,(g,w,h)=>{
      const cols=brick?12:a>.4?10:8,rows=brick?24:cols,dx=w/cols,dy=h/rows;
      g.fillStyle=a>.5?'#554f45':'#777979';g.fillRect(0,0,w,h);
      for(let j=0;j<rows;j++)for(let k=-1;k<cols;k++){
        const x=dx*(k+((brick||i===5)&&(j%2)?.5:0)),y=dy*j;
        const band=k===1||k===cols-2;
        g.fillStyle=band&&(!brick||j%3===0)||(!brick&&j===0&&k%2===0)?border[i]:tile[i];
        g.fillRect(x+1,y+1,dx-1.35-.65*a,dy-1.35-.65*a);
        g.fillStyle=r()>.55?'#fcf9ec':'#312921';g.globalAlpha=r()*(.065+a*.25);
        g.fillRect(x+1,y+1,dx-1,dy-1);g.globalAlpha=1;
        g.fillStyle='#ffffff50';g.fillRect(x+1,y+1,dx-2,.92);g.fillRect(x+1,y+1,1,dy-2);
        if(r()<.35*a){
          g.fillStyle='#4c4039a3';g.beginPath();g.moveTo(x,y);g.lineTo(x+2+r()*8,y);g.lineTo(x,y+2+r()*7);g.fill();
        }
        if(a>.4&&r()<a*.096){
          g.strokeStyle='#42352e99';g.lineWidth=.95;g.beginPath();g.moveTo(x+dx*.4,y);
          for(let l=1;l<=6;l++)g.lineTo(x+dx*(.37+r()*.27),y+dy*l/6);
          g.stroke();
        }
      }
      // Drainage grates and flush utility covers outside the walking lanes.
      for(const s of [0,1]){
        g.save();if(s){g.translate(w,h);g.rotate(Math.PI);}
        g.fillStyle='#595c58';g.fillRect(2,0,12,h);
        for(let j=0;j<512;j+=5){g.fillStyle='#292c2c';g.fillRect(4,j,8,3);g.fillStyle='#9d9e92';g.fillRect(4,j+3,8,1);}
        g.fillStyle='#484943';g.fillRect(16,192,48,63);g.fillStyle='#898781';g.fillRect(18,194,44,59);
        for(let j=0;j<8;j++){g.fillStyle='#343633';g.fillRect(25,202+j*6,30,3);}
        for(const x of [20,57])for(const y of [196,248]){g.fillStyle='#24221f';g.fillRect(x,y,3,3);}
        const grad=g.createLinearGradient(0,0,48,0);grad.addColorStop(0,'rgba(38,32,24,'+(.26+a*.42)+')');grad.addColorStop(1,'rgba(38,32,24,0)');
        g.fillStyle=grad;g.fillRect(0,0,48,h);g.restore();
      }
      for(let k=0;k<18*a;k++){
        const x=r()*w,y=40+r()*(h-80),wash=g.createRadialGradient(x,y,0,x,y,14+r()*27);
        wash.addColorStop(0,'#36261550');wash.addColorStop(1,'#36261500');g.fillStyle=wash;g.fillRect(x-42,y-42,84,84);
      }
      for(let n=0;n<190;n++){
        g.fillStyle='#392c1c25';g.save();g.translate(56+r()*400,r()*h);g.rotate(r()-.5);g.fillRect(0,0,.6+r()*1.25,r()*13*a);g.restore();
      }
      const pixels=g.getImageData(0,0,w,h);
      for(let j=0;j<pixels.data.length;j+=4){
        const grit=(r()-.5)*(24+42*a);
        for(let k=0;k<3;k++)pixels.data[j+k]+=grit;
      }
      g.putImageData(pixels,0,0);
    },true);
    tex.repeat.set(1,Math.round((PLAT_BACK+PLAT_FWD)/5.64));
    return {floor:lam(0xffffff,{map:tex}),rim:lam(a>.6?0xb7ae9c:0xeeeae0),
      ceiling:lam([0xe0e4dd,0xbecdd2,0x876353,0xc2cfd7,0xeadcb8,0xb38a5a,0x805838,0x724931,0xd4cbd5,0xbbb6a6][i])};
  }
  const streak=ctex(256,256,(g,w,h)=>{
    const r=rng(17351);
    g.fillStyle='#ddd';g.fillRect(0,0,w,h);
    for(let i=0;i<80;i++){
      const x=r()*w,y=r()*h,len=12+r()*105;
      for(const dy of [-h,0]){
        const fade=g.createLinearGradient(0,y+dy,0,y+dy+len);
        fade.addColorStop(0,'#0000008d');fade.addColorStop(1,'#00000000');
        g.fillStyle=fade;g.fillRect(x,y+dy,1+r()*6,len);
      }
    }
    for(let i=0;i<8400;i++){g.fillStyle=i%2?'#11111165':'#ffffff47';g.fillRect(r()*w,r()*h,.5+r()*2,1+r()*2);}
  },true,true);
  function finish(i){
    const m=lam(0xffffff);
    m.onBeforeCompile=s=>{
      s.uniforms.runoff={value:streak};s.uniforms.serviceAge={value:age[i]};
      s.vertexShader='varying vec3 vMetres;\nvarying vec3 vTrim;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vMetres=(instanceMatrix*vec4(position,1.)).xyz;
        vTrim=position;`);
      s.fragmentShader='varying vec3 vMetres;\nvarying vec3 vTrim;\nuniform sampler2D runoff;\nuniform float serviceAge;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvWear=vec2(vMetres.x*.57+vMetres.z*.49,vMetres.y*.41+.1*vMetres.x);
        float patina=texture2D(runoff,uvWear).r;
        vec3 bands=smoothstep(vec3(.431),vec3(.497),abs(vTrim));
        float rim=clamp(bands.x+bands.y+bands.z-1.,0.,1.);
        float baseStain=1.-smoothstep(1.69,2.24,vMetres.y+.36*patina);
        float soil=serviceAge*(.59*(1.-patina)+rim*.23+baseStain*.38);
        diffuseColor.rgb*=1.-soil;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.172,.075,.027),serviceAge*(1.-smoothstep(.15,.405,patina-rim*.12))*.88);
        diffuseColor.rgb+=.036*rim*(1.-serviceAge);`);
    };
    return FINISH.surface(m,'mixed',[0x623f2b,0xc19060,0xa47147,0x97623d],[0x364850,0xdce4df,0x60696a,0x70777b]);
  }
  return {age,deck,finish};
})();
