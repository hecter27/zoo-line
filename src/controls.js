// ═══ finale: welcome ceremony at the terminus, the shiba driver steps off, salutes the train and bows ═══
const FIN=(()=>{ let on=false, t=0, built=false, D=null, M=null, cast=[], conf=null, CD=[], ban=null, done=null, hp=0, fw=0, cheer=false, bowSnd=false;
  const V=new THREE.Vector3(), T=new THREE.Vector3(), W=new THREE.Vector3(), LEN=14, NC=280, dummy=new THREE.Object3D(), FLAG=-0.05;
  const tex=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; };
  const mincho='"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
  function build(){ built=true;
    D=LP.build('shibaDriver'); scene.add(D); D.children[0].rotation.order='YXZ';
    // station master: same uniform, red cap band, a celebration flag in the right paw
    M=LP.build('shibaDriver'); scene.add(M); { const G=M.userData.lp.G, band=new THREE.Mesh(new THREE.CylinderGeometry(0.127,0.127,0.026,14,1,true),new THREE.MeshStandardMaterial({color:0xc8282e,roughness:0.6,side:THREE.DoubleSide}));
      band.position.set(0,.132,0); band.scale.set(1.3,.62,1.3); M.userData.lp.head.add(band); const arm=M.userData.lp.legs[2].g, k=1;
      const stick=new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.008,0.5,6),new THREE.MeshStandardMaterial({color:0x8a6a40,roughness:0.7})); stick.position.set(0,-0.52,0.05); arm.add(stick);
      const ft=tex(256,170,(g,w,h)=>{ g.fillStyle='#fbf8f0'; g.fillRect(0,0,w,h); g.fillStyle='#c8282e'; g.beginPath(); g.arc(w/2,h/2,58,0,7); g.fill(); g.fillStyle='#fff'; g.font='bold 78px '+mincho; g.textAlign='center'; g.textBaseline='middle'; g.fillText('祝',w/2,h/2+4); });
      const flag=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.2),new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:0.8})); flag.position.set(0,-0.67,0.05+0.15); flag.rotation.y=Math.PI/2; arm.add(flag); M.userData.flag=flag; }
    // welcome party
    const FRONT=['rabbit','cat','penguin','fox','dog','shiba','koala'].filter(k=>LP.SP[k]), BACK=['panda','bear','lion','kangaroo','deer','tiger','wolf'].filter(k=>LP.SP[k]);
    FRONT.forEach((k,i)=>{ const a=LP.build(k,{scale:0.72}); a.visible=false; scene.add(a); cast.push({a,ds:-3.7+i*0.95,lat:-4.95-0.15*Math.cos(i*1.3),ph:i*1.7,hop:i%2===0}); });
    BACK.forEach((k,i)=>{ const a=LP.build(k,{scale:0.72}); a.visible=false; scene.add(a); cast.push({a,ds:-4.2+i*1.0,lat:-5.95-0.2*Math.sin(i*1.9),ph:i*2.3+0.5,hop:i%3===0}); });
    // banner on two poles
    const bt=tex(1024,180,(g,w,h)=>{ g.fillStyle='#c8282e'; g.fillRect(0,0,w,h); g.strokeStyle='#e8c060'; g.lineWidth=10; g.strokeRect(12,12,w-24,h-24);
      g.fillStyle='#fff'; g.font='bold 104px '+mincho; g.textAlign='center'; g.textBaseline='middle'; g.fillText('祝 全線完走',w/2,h/2+6); });
    ban=new THREE.Group(); const cloth=new THREE.Mesh(new THREE.PlaneGeometry(4.6,0.8),new THREE.MeshStandardMaterial({map:bt,side:THREE.DoubleSide,roughness:0.85})); cloth.position.y=2.45; ban.add(cloth);
    for(const x of [-2.35,2.35]){ const p=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,2.9,8),new THREE.MeshStandardMaterial({color:0xd8d8d0,roughness:0.5,metalness:0.3})); p.position.set(x,1.45,0); ban.add(p); }
    ban.visible=false; scene.add(ban);
    // confetti
    const cm=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}); conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07,0.045),cm,NC); conf.frustumCulled=false; conf.visible=false;
    const PAL=['#e8403a','#f2c21a','#3a8ae0','#3ab06a','#f28ac0','#ffffff','#f28c28'], c=new THREE.Color();
    for(let i=0;i<NC;i++){ c.set(PAL[i%PAL.length]).convertSRGBToLinear(); conf.setColorAt(i,c); CD.push({s:0,l:0,y:0,sp:0.5+Math.random()*0.5,ph:Math.random()*7,r:Math.random()*7}); } scene.add(conf); }
  function seed(q,top){ q.s=hp-6+Math.random()*9; q.l=-7.2+Math.random()*4.0; q.y=PLAT_Y+(top?3.2+Math.random()*1.8:Math.random()*5); }
  function start(cb){ if(!built) build(); done=cb; on=true; t=0; cheer=false; bowSnd=false; hp=pos; fw=rotY(hp)+Math.PI; camMode='platform'; cineT=99; replayS=null;
    camera.fov=LY.port?54:43; camera.updateProjectionMatrix();
    cast.forEach(q=>{ q.a.visible=true; }); M.visible=true; D.visible=false; ban.visible=true; conf.visible=true; CD.forEach(q=>seed(q,false));
    P(hp-0.9,-7.15,PLAT_Y,ban.position); ban.rotation.y=fw-Math.PI/2; }

  function end(){ if(!on) return; on=false; [D,M,ban,conf].forEach(o=>o.visible=false); cast.forEach(q=>q.a.visible=false); { const cr=ownSet[0].userData.crew; cr.m.position.z=cr.z0; }
    window.DBG_CAM=null; camera.fov=camFov0; camera.updateProjectionMatrix(); const f=done; done=null; if(f) f(); }
  const sm=u=>{ u=clamp(u,0,1); return u*u*(3-2*u); };
  function update(dt){ if(!on) return; t+=dt; const face=fw-Math.PI/2, away=fw+Math.PI/2;
    if(!cheer&&t>0.3){ cheer=true; try{ notchFX&&0; }catch(e){} }
    // cab door slides open, the driver steps out
    { const cr=ownSet[0].userData.crew, o=sm(t/1.0); cr.m.position.z=cr.z0-.77*o; }
    let lat=-.26, ry=away, mode='stand', ph=(t*1.7)%1, pitch=0, wave=0;
    if(t<1.0){ D.visible=false; }
    else if(t<2.7){ D.visible=true; lat=-.26-3.24*sm((t-1.0)/1.7); mode='walk'; }
    else if(t<3.4){ lat=-3.5; ry=away+Math.PI*sm((t-2.7)/0.7); }
    else if(t<6.0){ lat=-3.5; ry=face; const b=t-3.6; pitch=b<0?0:b<0.6?sm(b/0.6)*0.32:b<1.7?0.32:0.32*(1-sm((b-1.7)/0.6)); }   // 一礼 to the train
    else if(t<6.8){ lat=-3.5; ry=face+Math.PI*sm((t-6.0)/0.8); }
    else { lat=-3.5; ry=away; wave=sm((t-6.8)/0.4); }                                                                      // then waves to the welcome party
    D.visible=t>=1; P(hp-0.75,lat,PLAT_Y,D.position); D.rotation.y=ry; LP.pose(D,mode,ph); D.userData.lp.G.rotation.x=pitch;
    { const arm=D.userData.lp.legs[3].g; arm.rotation.x=wave*(-2.65+0.35*Math.sin(t*7)); arm.rotation.z=-0.3*wave; }
    // station master waves the flag over his head
    P(hp-2.7,-3.15,PLAT_Y,M.position); M.rotation.y=face+0.55; LP.pose(M,'stand',0); { const arm=M.userData.lp.legs[2].g; arm.rotation.x=-2.6+0.45*Math.sin(t*6.5); arm.rotation.z=-0.25; M.userData.flag.rotation.x=0.3*Math.sin(t*6.5-0.8); }
    // the welcome party waves and hops
    cast.forEach(q=>{ const a=q.a, L=a.userData.lp; P(hp+q.ds,q.lat,PLAT_Y,a.position); a.rotation.y=face+0.25*Math.sin(t*0.7+q.ph); LP.pose(a,'stand',0);
      const w=Math.sin(t*9+q.ph); if(L.G.userData.biped&&L.legs[2]){ L.legs[2].g.rotation.x=-2.5+0.35*w; } else { const fl=L.legs.find(l=>l.front); if(fl) fl.g.rotation.x=-1.7+0.45*w; }
      if(q.hop) a.position.y+=Math.max(0,Math.sin(t*5.2+q.ph))*0.14; });
    // confetti drifts down and is recycled from the top
    for(let i=0;i<NC;i++){ const q=CD[i]; q.y-=q.sp*dt; if(q.y<PLAT_Y+0.02) seed(q,true); P(q.s+Math.sin(t*1.3+q.ph)*0.25,q.l+Math.cos(t*1.1+q.ph)*0.25,q.y,dummy.position);
      dummy.rotation.set(t*3+q.r,t*2.2+q.ph,q.r); dummy.updateMatrix(); conf.setMatrixAt(i,dummy.matrix); } conf.instanceMatrix.needsUpdate=true;
    // three shots: wide from the platform, close on the driver, rising pull-back over the line
    if(t<3.4){ const u=sm(t/3.4); P(hp+2.9-u*0.5,-2.35,PLAT_Y+1.35,V); P(hp-1.1,-3.6,PLAT_Y+1.0,T); }
    else if(t<8.8){ const u=sm((t-3.4)/5.4); P(hp+1.9-u*0.3,-2.3,PLAT_Y+1.3,V); P(hp-.88,-3.52,PLAT_Y+.99,T); }
    else { const u=sm((t-8.8)/(LEN-8.8-0.6)); P(hp+1.6+u*6.4,-2.3-u*0.3,PLAT_Y+1.2+u*1.3,V); P(hp-1.0-u*.34,-3.64-u*.93,PLAT_Y+1.0+u*0.2,T); }

    window.DBG_CAM={p:V.clone(),t:T.clone()}; if(t>=LEN) end(); }
  return {start,end,update,get on(){ return on; },get t(){ return t; },skip(){ if(on) end(); },_seek(x){ t=x; }}; })();
{ const uo2=updateOncoming; updateOncoming=function(dt){ FIN.update(dt); uo2(dt); }; }
// ═══ commemorative certificate shown after the finale, before the ranking ═══
const CERT=(()=>{ let el=null; const SEAL=`<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0.6" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="2" seed="3" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 4.25" result="mask"/><feComposite in="d" in2="mask" operator="in"/></filter></defs><g fill="#c8282e" stroke="#c8282e" filter="url(#ink)"><rect x="4" y="4" width="92" height="92" rx="3" fill="none" stroke-width="6"/><g stroke-width="0.9" stroke-linejoin="round"><path vector-effect="non-scaling-stroke" transform="matrix(0.02422 0 0 -0.02432 12.140 33.684)" d="M254 490 262 462H722C736 462 747 467 750 478C701 519 621 578 621 578L551 490ZM549 776C604 613 726 489 876 422C885 479 923 548 987 569L988 585C847 606 656 673 564 788C600 791 614 798 618 813L403 867C368 726 197 522 19 414L25 404C238 472 459 622 549 776ZM95 66 181 -98C193 -96 205 -88 212 -76C445 -21 600 19 711 55C732 14 748 -29 757 -71C916 -186 1033 142 599 236L591 230C629 189 665 139 695 86C560 80 434 75 328 72C389 135 454 216 507 289H916C931 289 942 294 945 305C892 349 804 414 804 414L727 317H75L83 289H325C311 222 288 137 267 70Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02409 0 0 -0.02499 12.335 59.384)" d="M423 488 431 460H591V-28H344L352 -56H957C971 -56 982 -51 985 -40C939 5 857 73 857 73L786 -28H741V460H940C955 460 966 465 968 476C923 520 845 585 845 585L776 488H741V798C769 802 776 812 778 827L591 844V488ZM37 649 46 621H280C240 487 142 340 11 233L18 225C70 246 119 272 164 302V-94H191C261 -94 306 -60 306 -52V397C329 360 350 316 359 277C458 210 546 386 319 436C362 485 398 537 424 589C449 592 460 595 469 605L365 720L301 659V804C328 808 336 818 337 832L167 845V649Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02646 0 0 -0.02504 10.404 85.021)" d="M388 842C335 798 275 748 221 708L83 764V-25H102C185 -25 223 6 224 15V103H473C488 103 499 108 502 119C455 164 374 231 374 231L303 131H224V409H468C483 409 494 414 497 425C452 468 375 531 375 531L307 437H224V657C299 666 393 682 465 707C482 702 494 702 503 706V-95H530C603 -95 646 -61 646 -51V698H786V188C786 176 782 169 767 169C747 169 658 174 658 174V162C706 152 723 137 738 116C752 96 757 62 759 16C910 29 931 80 931 173V675C951 680 964 688 970 697L839 798L776 726H660L503 797V721Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02390 0 0 -0.02460 38.028 33.656)" d="M334 342C328 272 318 189 310 137L325 130C362 171 400 228 430 281C451 281 464 289 468 302ZM71 345 59 342C70 285 76 209 65 144C139 51 260 212 71 345ZM27 55 106 -93C118 -90 128 -81 134 -67C301 12 409 71 479 116L477 126L300 96V381H429C436 381 442 382 446 385L451 367H608C584 179 516 36 326 -82L335 -96C605 2 701 144 736 342C751 148 786 2 875 -98C882 -31 925 22 990 62L992 77C881 122 789 196 752 367H957C972 367 982 372 985 383C943 422 872 479 872 479L810 395H744C751 454 754 517 755 585H932C946 585 957 590 960 601C919 639 850 695 850 695L789 613H756L758 801C781 805 792 814 795 830L619 846V756L477 790C475 668 453 539 420 447L433 440C480 477 519 526 550 585H620C619 517 617 454 611 395H454L456 397C419 438 351 501 351 501L300 423V530H401C415 530 425 535 428 546C390 585 324 642 324 642L266 558H133C194 615 245 682 280 746C309 707 331 665 340 636C431 567 555 741 295 777L296 778C324 779 335 788 338 801L170 856C151 750 88 578 10 478L19 471C53 491 85 515 115 541L118 530H179V409H41L49 381H179V77C114 66 61 59 27 55ZM620 729V613H564C581 648 595 686 607 727Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02417 0 0 -0.02475 37.832 59.357)" d="M585 848V759L445 794C440 728 429 659 415 598C382 636 329 689 329 689L283 613V806C311 810 318 820 320 835L143 852V600H39L47 572H132C114 427 78 269 18 156L30 146C73 185 110 227 143 274V-96H171C224 -96 283 -68 283 -57V477C299 433 312 379 311 331C371 272 445 331 416 403H536C496 256 418 104 305 3L314 -7C425 48 516 118 585 203V-92H612C664 -92 725 -58 725 -44V397C755 230 806 71 903 -8C909 61 933 117 989 164V176C886 203 792 283 744 403H957C972 403 983 408 985 419C942 461 867 525 867 525L801 431H725V603H924C938 603 949 608 952 619C910 660 838 722 838 722L774 631H725V802C753 806 760 817 762 831ZM406 431 410 415C393 448 354 481 283 506V572H397L408 574C400 542 390 512 380 487L392 479C438 511 478 552 513 603H585V431ZM585 729V631H531C549 661 566 693 580 728Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02489 0 0 -0.02502 37.495 85.151)" d="M35 79 127 -72C139 -69 149 -60 155 -46C366 41 497 104 583 154L581 165L376 131V397H529C542 397 553 401 556 411C584 240 642 90 762 -27C807 -70 901 -120 960 -67C981 -48 975 -7 937 64L963 243L953 246C932 201 900 144 882 117C871 101 863 101 850 114C727 220 689 396 680 595H944C959 595 971 600 974 611C944 636 903 667 873 689C928 728 917 840 715 816L708 810C739 782 776 733 790 687L801 682L753 623H679C677 681 678 741 679 801C705 805 713 817 715 830L530 848C530 771 531 695 535 623H31L39 595H536C540 533 546 472 555 415C507 457 429 517 429 517L358 425H61L69 397H231V108C147 94 78 84 35 79Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02447 0 0 -0.02465 63.297 33.725)" d="M610 842 611 596H527L536 568H611C610 385 600 233 546 104L348 91V156H529C544 156 554 161 557 172C521 202 468 242 453 253C501 258 529 274 529 278V515C552 519 561 525 567 534L456 618L397 551H348V620H551C566 620 577 625 579 636C536 674 464 727 464 727L401 648H348V728C401 732 450 736 491 741C522 728 546 727 559 737L443 857C349 817 165 762 26 732L28 718C90 718 158 719 225 722V648H29L37 620H225V551H187L54 601V233H76C139 233 177 252 177 261V274H225V184H45L53 156H225V84C142 80 75 77 34 76L91 -87C104 -85 116 -77 123 -64C319 -2 450 47 538 86C511 25 473 -30 422 -82L432 -95C702 50 738 265 745 568H811C805 235 796 98 766 70C757 62 748 58 734 58C715 58 675 60 649 62V50C684 40 705 26 718 6C730 -12 733 -42 732 -86C788 -86 833 -72 868 -37C924 17 935 128 942 545C964 548 978 556 985 565L870 667L799 596H745L747 798C770 801 781 810 784 826ZM348 184V274H400V252H423L445 253L389 184ZM225 399V302H177V399ZM348 399H400V302H348ZM225 427H177V523H225ZM348 427V523H400V427Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02422 0 0 -0.02473 63.401 59.409)" d="M22 318 78 161C90 165 101 176 106 189L190 237V-94H217C268 -94 323 -68 323 -58V318C374 351 415 380 447 403L445 413L323 383V574H410C389 524 366 480 341 442L351 434C432 482 499 547 552 633C528 483 453 314 347 196L355 186C516 289 629 455 681 629C655 393 556 151 356 -15L364 -24C606 97 738 299 801 524C789 266 770 117 735 87C723 77 713 73 695 73C667 73 596 77 545 81V70C597 58 635 40 655 17C673 -2 679 -36 679 -82C755 -82 802 -65 844 -26C909 36 931 208 944 608C968 612 983 620 991 629L869 738L794 662H568C588 698 606 738 621 781C645 781 657 789 662 802L483 855C474 777 455 700 431 630L371 694L323 612V810C351 814 358 824 360 838L190 855V755L53 780C55 658 45 519 24 418L38 411C76 455 106 511 130 574H190V353C117 336 56 324 22 318ZM190 729V602H141C154 641 165 683 175 726Z"/><path vector-effect="non-scaling-stroke" transform="matrix(0.02473 0 0 -0.02478 63.044 85.492)" d="M191 578 199 550H393C406 550 416 555 419 566C384 595 330 635 330 635L282 578ZM170 476 178 448H394C407 448 417 453 420 464C384 495 326 536 326 536L275 476ZM580 476 588 448H821C835 448 845 453 847 464C809 496 748 539 748 539L694 476ZM581 578 589 550H793L802 551L800 537L809 532C854 557 912 601 946 634C967 635 977 638 985 647L870 756L804 689H566V766H865C879 766 890 771 893 782C847 819 774 870 774 870L709 794H132L140 766H424V689H182C177 707 170 727 160 747L148 746C153 699 118 654 88 637C52 621 27 590 39 548C53 504 104 491 140 511C177 532 201 586 188 661H424V405H450C523 405 566 427 566 432V661H813L805 577C770 605 727 637 727 637L677 578ZM301 226H425V135H301ZM301 254V344H425V254ZM700 226V135H565V226ZM700 254H565V344H700ZM161 372V27H181C238 27 301 58 301 70V107H425V81C425 -48 453 -77 590 -77H797C926 -77 963 -44 963 6C963 29 959 33 911 54L910 140H900C880 86 868 58 858 49C848 40 835 39 806 39H601C568 39 565 41 565 74V107H700V69H725C772 69 841 96 842 105V321C863 326 876 335 882 343L753 440L690 372H310L161 429Z"/></g></g></svg>`;
  const css=`#cert{position:fixed;inset:0;z-index:60;display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:max(16px,env(safe-area-inset-top)) 14px max(20px,env(safe-area-inset-bottom));background:radial-gradient(ellipse at 50% 30%,rgba(40,30,20,.55),rgba(10,8,6,.85));-webkit-user-select:none;user-select:none}
#cert .card{position:relative;width:min(92vw,420px);margin:auto;background:#f7f0de;background-image:radial-gradient(rgba(150,120,70,.08) 1px,transparent 1.4px),linear-gradient(160deg,#fbf6e8,#efe4c8);background-size:7px 7px,100% 100%;color:#2a2018;border-radius:6px;padding:22px 20px 18px;box-shadow:0 18px 50px rgba(0,0,0,.55);font-family:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;animation:cIn .7s cubic-bezier(.2,.9,.3,1.2) both}
#cert .card:before{content:"";position:absolute;inset:7px;border:3px double #b8892c;border-radius:3px;pointer-events:none}
#cert .card:after{content:"";position:absolute;inset:13px;border:1px solid #c8282e;opacity:.55;border-radius:2px;pointer-events:none}
#cert .top{display:flex;justify-content:space-between;align-items:center;font:600 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.18em;color:#8a6a3a}
#cert h2{margin:10px 0 2px;text-align:center;font-size:30px;letter-spacing:.32em;text-indent:.32em;font-weight:800;color:#1e1810}
#cert .en{text-align:center;font:600 9px/1 ui-monospace,Menlo,monospace;letter-spacing:.3em;color:#a08050}
#cert .who{display:flex;gap:14px;align-items:center;margin:16px 4px 10px}
#cert .ph{width:92px;height:108px;flex:none;border:2px solid #b8892c;padding:3px;background:#fff8e8;box-shadow:0 2px 6px rgba(0,0,0,.18)}
#cert .ph img{width:100%;height:100%;object-fit:cover;display:block}
#cert .nm{font-size:24px;font-weight:800;border-bottom:1.5px solid #2a2018;padding:0 4px 4px;display:inline-block;min-width:8em}
#cert .nm small{font-size:15px;margin-left:.5em;font-weight:600}
#cert .rk{margin-top:8px;font-size:13px;color:#6a5030}
#cert .rk b{display:inline-block;margin-left:6px;padding:2px 10px;border-radius:3px;background:#c8282e;color:#fff;font-size:15px;letter-spacing:.15em}
#cert .body{font-size:14.5px;line-height:1.95;margin:6px 4px 12px;text-align:justify}
#cert .stats{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 2px 14px}
#cert .stats div{border:1px solid rgba(184,137,44,.6);border-radius:3px;padding:6px 8px 5px;background:rgba(255,250,236,.7)}
#cert .stats span{display:block;font-size:10.5px;color:#8a6a3a;letter-spacing:.12em}
#cert .stats b{font-size:18px;font-weight:800}
#cert .foot{display:flex;justify-content:space-between;align-items:flex-end;margin:0 4px}
#cert .dt{font-size:13px;line-height:1.7}
#cert .iss{font-size:14px;font-weight:800;margin-top:2px}
#cert .seal{width:84px;height:84px;flex:none;transform:rotate(-4deg);opacity:0;mix-blend-mode:multiply}
#cert .seal svg{width:100%;height:100%;display:block}
#cert .seal.on{animation:stamp .38s cubic-bezier(.3,1.6,.5,1) forwards}
#cert .btn{display:block;margin:16px auto 2px;padding:11px 26px;border:0;border-radius:999px;background:#1f2a44;color:#fff;font:700 15px/1 system-ui,sans-serif;letter-spacing:.08em}
@keyframes cIn{from{transform:translateY(40px) scale(.94);opacity:0}to{transform:none;opacity:1}}
@keyframes stamp{0%{transform:rotate(-4deg) scale(2.4);opacity:0}60%{opacity:.95}100%{transform:rotate(-4deg) scale(1);opacity:.93}}`;
  const reiwa=d=>{ const y=d.getFullYear()-2018; return '令和'+(y===1?'元':y)+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日'; };
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function show(d,next){ if(!el){ const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st); el=document.createElement('div'); el.id='cert'; document.body.appendChild(el); }
    const cond=[d.rain?'雨':'晴れ',d.rush?'ラッシュ':''].filter(Boolean).join('・');
    el.innerHTML=`<div class="card"><div class="top"><span>ZOO LINE</span><span>No. ${esc(d.no)}</span></div>
      <h2>乗務修了証</h2><div class="en">CERTIFICATE OF COMPLETION</div>
      <div class="who"><div class="ph">${d.photo?`<img src="${d.photo}" alt="">`:''}</div><div><div class="nm">${esc(d.name)}<small>殿</small></div><div class="rk">称号<b>${esc(d.title)}</b></div></div></div>
      <div class="body">あなたは どうぶつ電車 ZOO LINE において、青嵐駅から燈野駅まで 全${d.stations}駅・${d.km}kmの乗務を 立派にやり遂げました。その功績をたたえ、ここに証します。</div>
      <div class="stats"><div><span>総得点</span><b>${d.score.toLocaleString()} 点</b></div><div><span>PERFECT</span><b>${d.perf} / ${d.chances}</b></div><div><span>乗務条件</span><b>${cond}</b></div><div><span>倍率</span><b>×${d.mult.toFixed(2)}</b></div></div>
      <div class="foot"><div><div class="dt">${reiwa(d.date||new Date())}</div><div class="iss">ZOO LINE 運輸区長</div></div><div class="seal">${SEAL}</div></div>
      <button class="btn" type="button">ランキングへ ›</button></div>`;
    if(zh){
      el.querySelector('h2').textContent='全線乘務證書';
      el.querySelector('.body').textContent='茲證明您已駕駛環海線列車由青嵐站開往燈野站，完成全線 10 站、16.4 公里的乘務。感謝您安全送達每一位旅客。';
      el.querySelector('.iss').textContent='環海線 運務處';
      el.querySelector('.btn').textContent='前往排行榜 ›';
      el.querySelector('.nm small').textContent=' 駕駛員';
      el.querySelector('.rk').firstChild.nodeValue='稱號';
      el.querySelector('.rk b').textContent=tr(d.title);
      const stats=el.querySelectorAll('.stats div');
      stats[0].querySelector('span').textContent='總分';
      stats[0].querySelector('b').textContent=d.score.toLocaleString()+' 分';
      stats[2].querySelector('span').textContent='乘務條件';
      stats[2].querySelector('b').textContent=(d.rain?'雨天':'晴天')+(d.rush?'・尖峰':'');
    }
    el.style.display='flex'; el.scrollTop=0;
    const seal=el.querySelector('.seal'); setTimeout(()=>{ seal.classList.add('on'); if(d.onStamp) d.onStamp(); },900);
    const b=el.querySelector('.btn'); const go=e=>{ e.preventDefault(); e.stopPropagation(); el.style.display='none'; if(next) next(); }; b.addEventListener('click',go); return b; }
  return {show,hide(){ if(el) el.style.display='none'; }}; })();

// portrait of the shiba driver for the certificate, rendered once into a small render target
function driverPortrait(){ try{ const W=240,H=280, S=new THREE.Scene(); S.background=new THREE.Color('#d9cdb2');
    S.add(new THREE.HemisphereLight(0xffffff,0x667788,0.9)); const Lt=new THREE.DirectionalLight(0xffffff,0.9); Lt.position.set(2,4,3); S.add(Lt);
    const D=LP.build('shibaDriver'); S.add(D); const C=new THREE.PerspectiveCamera(30,W/H,0.05,20); C.position.set(0.45,1.45,1.23); C.lookAt(0,1.26,0);
    const rt=new THREE.WebGLRenderTarget(W,H); rt.texture.encoding=THREE.sRGBEncoding; const prev=renderer.getRenderTarget();
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(S,C); const px=new Uint8Array(W*H*4); renderer.readRenderTargetPixels(rt,0,0,W,H,px); renderer.setRenderTarget(prev); rt.dispose();
    const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'), im=g.createImageData(W,H);
    for(let y=0;y<H;y++) im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4); g.putImageData(im,0,0); return cv.toDataURL('image/jpeg',0.9); }catch(e){ return ''; } }
// ═══ opening: the shiba driver walks up the platform, points and calls, and climbs into the cab ═══
const OPEN=(()=>{ let on=false, t=0, D=null, said=false; const V=new THREE.Vector3(), T=new THREE.Vector3(), LEN=9.4;
  function start(){ CAB.center(true);if(!D){ D=LP.build('shibaDriver'); scene.add(D); } camFov0=W<H?58:48; on=true; t=0; said=false; camMode='platform'; cineT=99; replayS=null; D.visible=true;
    camera.fov=LY.port?54:43; camera.updateProjectionMatrix(); }
  function end(){ if(!on) return; on=false; if(D) D.visible=false; { const cr=ownSet[0].userData.crew; cr.m.position.z=cr.z0; } window.DBG_CAM=null; camMode='cab'; camera.fov=W<H?58:48; camera.updateProjectionMatrix(); }
  function update(dt){ if(!on) return; t+=dt; const hp=pos, fw=rotY(hp)+Math.PI; let ds=-0.75, lat=-3.0, mode='stand', ry=fw;
    if(t<4){ ds=-12+t*2.81; mode='walk'; }
    else if(t<6.4){ mode=t>4.3?'point':'stand'; if(!said&&t>4.5){ said=true; playClip('c_shuppatsu',1.0); } }
    else if(t<7.8){ const u=(t-6.4)/1.4; ry=fw-Math.PI/2*Math.min(1,u*2); lat=-3.0+Math.max(0,u-.34)/.66*2.77; mode='walk'; }
    { const cr=ownSet[0].userData.crew, o=t<6.3?0:t<6.9?(t-6.3)/0.6:t<8.1?1:t<8.7?1-(t-8.1)/0.6:0; cr.m.position.z=cr.z0-.77*o*o*(3-2*o); }
    D.visible=t<7.8; P(hp+ds,lat,PLAT_Y,D.position); D.rotation.y=ry; LP.pose(D,mode,(t*1.7)%1);
    const pt=LY.port;
    if(t<4){ P(hp-(pt?1.2:1.1),pt?-4.5:-4.3,PLAT_Y+(pt?1.3:1.1),V); P(hp+ds-0.4,lat+0.15,PLAT_Y+1.00,T); }
    else if(t<6.4){ P(hp+(pt?1.69:.54),pt?-4.35:-3.58,PLAT_Y+(pt?1.35:1.24),V); P(hp-.83,-2.9,PLAT_Y+1.245,T); }
    else if(t<7.8){ P(hp-(pt?5.4:4.4),pt?-5.0:-4.3,PLAT_Y+1.5,V); P(hp-0.7,-1.7,PLAT_Y+1.05,T); }
    else { const u=clamp((t-7.8)/(LEN-7.8),0,1), e=u*u*(3-2*u), x0=-(pt?5.4:4.4), l0=pt?-5.0:-4.3; P(hp+x0+e*((pt?9:7)-x0),l0+e*(-0.3-l0),PLAT_Y+1.15+e*0.6,V); P(hp-0.7+e*0.7,-1.7+e*1.4,PLAT_Y+1.05+e*0.6,T); }
    window.DBG_CAM={p:V.clone(),t:T.clone()}; if(t>=LEN) end(); }
  return {start,end,update,get on(){ return on; },get t(){ return t; }}; })();
{ const uo=updateOncoming, IV=new THREE.Vector3(), IT=new THREE.Vector3(); let it=0;
  updateOncoming=function(dt){ if(state==='intro'){ it+=dt; camMode='platform'; cineT=99; replayS=null; const h=pos, sw=Math.sin(it*0.12);
      P(h-16+sw*3,-4.8,PLAT_Y+1.7,IV); P(h-3+sw*2,-1.4,PLAT_Y+0.9,IT); window.DBG_CAM={p:IV.clone(),t:IT.clone()}; }
    OPEN.update(dt); uo(dt); };
  const bo=boarding; boarding=function(dt){ if(OPEN.on) return; bo(dt); }; }
// the three-page guide
{ const how=document.getElementById('how'), pgs=[...how.querySelectorAll('.pg')], show=k=>pgs.forEach((q,i)=>q.classList.toggle('on',i===k));
  const stop=e=>{ e.stopPropagation(); e.preventDefault&&e.preventDefault(); };
  const hb=document.getElementById('howBtn'), openHow=e=>{ stop(e); show(0); how.style.display='block'; how.scrollTop=0; }; hb.addEventListener('click',openHow); hb.addEventListener('touchstart',openHow,{passive:false});
  how.querySelectorAll('[data-go]').forEach(el=>{ const f=e=>{ stop(e); const g=el.dataset.go; if(g==='close') how.style.display='none'; else { show(+g); how.scrollTop=0; } }; el.addEventListener('click',f); el.addEventListener('touchstart',f,{passive:false}); }); }
// ═══ haptics: real vibration where the browser has it; iOS 18+ gets a tap from toggling a hidden switch ═══
const HAPTIC=(()=>{ const H={on:true}, can=typeof navigator.vibrate==='function';
  // iOS 18+: activating a <label> of an <input switch> gives a system haptic, but only inside a user gesture
  const tap=()=>{ try{ const l=document.createElement('label'); l.ariaHidden='true'; l.style.display='none'; const i=document.createElement('input'); i.type='checkbox'; i.setAttribute('switch','');
    l.appendChild(i); document.head.appendChild(l); l.click(); document.head.removeChild(l); }catch(e){} };
  H.play=pat=>{ if(!H.on) return; if(can){ try{ navigator.vibrate(pat); }catch(e){} return; }
    tap(); let t=pat[0]+(pat[1]||0); for(let i=2;i<pat.length;i+=2){ setTimeout(tap,t); t+=pat[i]+(pat[i+1]||0); } };
  H.tick=()=>H.play([12]); H.depart=()=>H.play([30,90,30]); H.stop=()=>H.play([45]); H.ats=()=>H.play([60,60,60,60,60]); H.eb=()=>H.play([160,50,160,50,320]);
  H.touch=n=>{ if(n===-9) H.eb(); else H.tick(); };
  return H; })();
{ let lastN=0, lastS='', lastA=false, lastE=false; const uo2=updateOncoming;
  updateOncoming=function(dt){ uo2(dt);
    if(state!==lastS){ if(state==='run'&&lastS==='boarding') HAPTIC.depart(); if(state==='stopped'&&lastS==='run') HAPTIC.stop(); lastS=state; }
    if(atsTrip&&!lastA) HAPTIC.ats(); lastA=atsTrip;
    const eb=notch===-9&&v>2&&state==='run'; if(eb&&!lastE){ if(atsTrip) HAPTIC.eb(); playClip('al_eb',0.7); } lastE=eb; }; }
// ═══ cab controls: ATS confirm, doors, cruise, headlights, wipers, PA microphone, horn ═══
const CTRL=(()=>{ const C={ackT:0,cruise:false,high:true,wiper:true,mic:false,press:{},items:[]}; let stream=null, src=null, chain=null;
  function lay(){layoutKeys(C);} function draw(){} function hit(p){return keyHit(C,p);}
  function chimeUp(){ note(1047,0,0.4,0.07); note(1319,0.24,0.6,0.07); } function chimeDn(){ note(1319,0,0.4,0.07); note(1047,0.24,0.6,0.07); }
  async function micOn(){ if(C.mic) return; C.mic=true; chimeUp(); try{ if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia) throw new Error('no media');
      stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}); if(!C.mic||document.hidden){ C.mic=false; stream.getTracks().forEach(t=>t.stop()); stream=null; return; }
      src=ac.createMediaStreamSource(stream); const hp=filt('highpass',320,0.7), lp=filt('lowpass',3600,0.7), pk=filt('peaking',1800,1.0); pk.gain.value=5; const cmp=ac.createDynamicsCompressor(); cmp.threshold.value=-28; cmp.ratio.value=6;
      const g=gn(1.4); wire(src,hp,lp,pk,cmp,g,bus); if(revSend) g.connect(revSend); chain=g; }
    catch(e){ C.mic=false; pop('マイクが使えません','#ff8a6a'); } }
  function micOff(){ if(!C.mic) return; C.mic=false; try{ if(src) src.disconnect(); if(chain) chain.disconnect(); }catch(e){} if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null; src=null; chain=null; setTimeout(chimeDn,120); }
  function press(k){ if(k==='ack'&&SHIFT.isolate())return; C.press[k]=0.18; HAPTIC.tick();
    if(k==='ack'){ if(v*3.6>effLim(pos)+0.5&&!atsTrip){ C.ackT=5; pop('ATS 確認','#ffe07a'); } }
    else if(k==='door'){ if(state==='stopped'&&camMode==='cab'&&!doorOpen) openDoors(); else if(state==='boarding'&&doorOpen&&bseq.mel){ boardT=Math.max(boardT,bseq.mel); } }
    else if(k==='cruise'){ if(state==='run'&&notch===0&&v>1){ C.cruise=!C.cruise; pop(C.cruise?'定速 ON':'定速 OFF','#8ab8ff'); } }
    else if(k==='head'){ C.high=!C.high; try{ NIGHT_FX.setHigh(C.high); }catch(e){} }
    else if(k==='wiper'){ C.wiper=!C.wiper; }
    else if(k==='mic'){ micOn(); }
    else if(k==='horn'){ horn(); hornT=0.5; } }
  function release(){ micOff(); }
  function update(dt){ for(const k in C.press) C.press[k]-=dt; if(C.ackT>0) C.ackT-=dt; if(C.cruise&&(notch!==0||state!=='run')) C.cruise=false;
    if(hornAt&&!hornAir&&performance.now()-hornAt>350){ hornAir=true; playClip('hornA',1.0); } }
  C.lay=lay; C.draw=draw; C.hit=hit; C.press_=press; C.release=release; C.update=update; return C; })();
{ const uo4=updateOncoming; updateOncoming=function(dt){ uo4(dt); CTRL.update(dt); }; }
// ═══ developer options (?dev=1): start anywhere, endless time, skip the opening ═══
const DEV=(()=>{ const D={on:/[?&]dev=1/.test(location.search),start:0,inf:false,skip:false,one:false};
  // also: tap the ZOO LINE title five times
  { let n=0, t0=0; const h1=document.querySelector('#intro h1'); if(h1){ const f=e=>{ const t=performance.now(); n=t-t0<700?n+1:1; t0=t; if(n>=5&&!D.on){ D.on=true; build(); pop&&0; } }; h1.addEventListener('click',f); } }
  if(D.on) setTimeout(build,0); return D;
  function build(){
  const box=document.createElement('div'); box.className='opts'; box.style.cssText='border:1px dashed #f0b43a;border-radius:4px;padding:6px 10px;margin-top:14px';
  box.innerHTML='<div style="font:700 10px Helvetica;letter-spacing:3px;color:#f0b43a">DEVELOPER</div><div class="opt"><span class="k">出発駅</span></div><div id="devSt" style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:2px 0 8px"></div>'+
    '<div class="opt"><span class="k">持ち時間</span><span class="row" id="devInf"><span class="b on" data-v="0">通常</span><span class="b" data-v="1">無限</span></span></div><div class="opt"><span class="k">開場</span><span class="row" id="devSk"><span class="b on" data-v="0">再生</span><span class="b" data-v="1">スキップ</span></span></div>'+
    '<div class="opt"><span class="k">範囲</span><span class="row" id="devOne"><span class="b on" data-v="0">終点まで</span><span class="b" data-v="1">1区間のみ</span></span></div>'+
    '<div class="opt"><span class="k">演出</span><span class="row"><span class="b" id="devFin">終点セレモニーを見る ›</span></span></div>';
  const intro=document.getElementById('intro'); intro.querySelector('.settings').insertBefore(box,intro.querySelector('.opts'));
  const st=box.querySelector('#devSt'), goSpan=intro.querySelector('.go span');
  STATIONS.slice(0,-1).forEach((q,i)=>{ const b=document.createElement('span'); b.className='b'+(i===0?' on':''); b.textContent=q.name; b.style.cssText='text-align:center;border:1px solid rgba(255,255,255,0.18);border-radius:3px';
    const f=e=>{ e.stopPropagation(); e.preventDefault&&e.preventDefault(); D.start=i; st.querySelectorAll('.b').forEach((x,j)=>x.classList.toggle('on',j===i)); D.label(); };
    b.addEventListener('click',f); b.addEventListener('touchstart',f,{passive:false}); st.appendChild(b); if(HAPTIC.menu) HAPTIC.menu(b,()=>HAPTIC.on); });
  for(const [id,key] of [['devInf','inf'],['devSk','skip'],['devOne','one']]){ const row=box.querySelector('#'+id); row.querySelectorAll('.b').forEach(b=>{ const f=e=>{ e.stopPropagation(); e.preventDefault&&e.preventDefault(); D[key]=b.dataset.v==='1'; row.querySelectorAll('.b').forEach(x=>x.classList.toggle('on',x===b)); }; b.addEventListener('click',f); b.addEventListener('touchstart',f,{passive:false}); if(HAPTIC.menu) HAPTIC.menu(b,()=>HAPTIC.on); }); }
  D.label=()=>{ goSpan.textContent=STATIONS[D.start].name+' → '+STATIONS[D.one?D.start+1:STATIONS.length-1].name; };
  box.querySelectorAll('#devOne .b').forEach(b=>b.addEventListener('click',()=>setTimeout(D.label,0)));
  // jump straight to the terminus and play the finale + certificate (sample score so the certificate has something to show)
  const fin=box.querySelector('#devFin'), runFin=e=>{ e.stopPropagation(); e.preventDefault&&e.preventDefault(); audioInit(); document.getElementById('intro').style.display='none';
    leg=LEGS.length-1; startLeg(); pos=L().stopS; v=0; notch=-9; total=13200; perfN=13; bank=35; state='stopped'; resultT=5; camMode='cab'; nextLeg(); };
  fin.addEventListener('click',runFin); fin.addEventListener('touchstart',runFin,{passive:false}); if(HAPTIC.menu) HAPTIC.menu(fin,()=>HAPTIC.on);
  } })();

// ═══════════════════════════════════════════════════════════════
// INPUT
// ═══════════════════════════════════════════════════════════════
function notchAt(y){ const lv=LY.lever, u=(y-(lv.y+10))/(lv.h-20); return clamp(Math.round(u*14)-9,-9,5); }
let drag=false;
function pt(e){ const q=e.touches&&e.touches[0]||e.changedTouches&&e.changedTouches[0]||e; return {x:q.clientX,y:q.clientY}; }
function down(e){ e.preventDefault&&e.preventDefault(); if(state==="intro"&&document.getElementById("intro").classList.contains("loading"))return; audioInit();
  if(state==='intro'){ SHIFT.depart(); document.getElementById('intro').style.display='none'; if(DEV.on&&DEV.start>0){ leg=DEV.start; pos=STATIONS[leg].s; } window.DBG_CAM=null; startLeg(); if(!(DEV.on&&DEV.skip)&&!SHIFT.practice&&!SHIFT.resuming) OPEN.start(); return; }
  if(OPEN.on){ OPEN.end(); return; }
  if(FIN.on){ if(FIN.t>1.5) FIN.skip(); return; }
  const p=pt(e);
  if(CAB.begin(p))return;
  { const k=CTRL.hit(p); if(k){ CTRL.press_(k); return; } }
  if(ebCine){ ebCine=null; return; }
  if(camMode==='platform'){  camMode='cab'; replayS=null; camera.fov=camFov0; camera.updateProjectionMatrix(); openDoors(); resultT=Math.max(resultT,2.7); return; }
  if(state==='stopped'&&resultT>2.6){ nextLeg(); return; } if(state==='done'||state==='over') return;
  const lv=LY.lever; if(p.x>lv.x-11 && p.y>lv.y-15){ drag=true; const n0=notch; notch=notchAt(p.y); notchFX(n0,notch); } }
function move(e){ if(CAB.dragging){e.preventDefault();CAB.move(pt(e));return;} if(!drag) return; e.preventDefault&&e.preventDefault(); const n0=notch; notch=notchAt(pt(e).y); if(!atsTrip) notchFX(n0,notch); }
function up(){ CAB.end(); drag=false; hornAt=0; if(typeof CTRL!=='undefined') CTRL.release(); }
hud.addEventListener('touchstart',down,{passive:false}); hud.addEventListener('touchmove',move,{passive:false}); hud.addEventListener('touchend',up,{passive:false});
hud.addEventListener('touchcancel',up); addEventListener('blur',up); addEventListener('mouseup',up);
hud.addEventListener('mousedown',down); hud.addEventListener('mousemove',e=>{ if(e.buttons) move(e); }); hud.addEventListener('mouseup',up);
document.querySelectorAll('#intro .b').forEach(el=>{ const pickOpt=e=>{ e.stopPropagation(); e.preventDefault&&e.preventDefault();
    const row=el.parentNode; row.querySelectorAll('.b').forEach(x=>x.classList.toggle('on',x===el));
    const k=row.dataset.k; if(k==='volume') volume=Number(el.dataset.v); else if(k==='vib'){ HAPTIC.on=el.dataset.v==='on'; HAPTIC.tick(); } else if(k==='tod') setTOD(el.dataset.v); else if(k==='wx') setWeather(el.dataset.v); else if(k==='rush') setRush(el.dataset.v==='on'); };
  el.addEventListener('click',pickOpt); el.addEventListener('touchstart',pickOpt,{passive:false}); });
document.querySelectorAll('#intro .btn').forEach(el=>el.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}
}));
const goEl=document.querySelector('#intro .go'); goEl.addEventListener('click',down); goEl.addEventListener('touchstart',down,{passive:false});
addEventListener('keydown',e=>{ if(['INPUT','TEXTAREA'].includes(e.target.tagName))return; if(state==='intro'||state==='finale'||state==='over'||state==='done')return;if(SHIFT.paused||CAB.key(e))return;const n0=notch; if(e.key==='ArrowUp'||e.key==='w') notch=Math.max(-9,notch-1); if(e.key==='ArrowDown'||e.key==='s') notch=Math.min(5,notch+1); notchFX(n0,notch); if(e.key.toLowerCase()==='h'&&!e.repeat) horn(); });
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='h')hornAt=0;});
function nextLeg(){ SHIFT.arrived(); if(SHIFT.practice){ SHIFT.practiceEnd();return; } if(bank<=0&&!(DEV.on&&DEV.inf)){ showFinal(false); state='over'; return; } if(leg<LEGS.length-1&&DEV.on&&DEV.one){ showFinal(false); state='done'; } else if(leg<LEGS.length-1){ leg++; startLeg(); } else { state='finale'; document.getElementById('hud').style.opacity='0'; FIN.start(()=>{ document.getElementById('hud').style.opacity=''; camMode='cab'; state='done'; showFinal(true); const e=finalEntry, d=new Date();
      document.getElementById('lb').style.display='none'; CERT.show({no:String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'-'+String(Math.floor(1000+Math.random()*9000)),name:e.name,title:e.title,stations:STATIONS.length,
        km:((STATIONS[STATIONS.length-1].s-STATIONS[0].s)/1000).toFixed(1),score:e.score,perf:e.perf,chances:LEGS.length*2,rain:e.wx==='rain',rush:e.rush,mult:multOf(WX,RUSH),photo:driverPortrait(),date:d,
        onStamp:()=>{ try{ notchFX(-8,-9); }catch(x){}  }},()=>{ document.getElementById('lb').style.display='flex'; }); }); } }
function resetAll(){ SHIFT.reset();CAB.center(true);CERT.hide(); pops=[]; up(); CTRL.cruise=false; notch=0; bc=0; mr=8.4; comp=false; last=0; acc=0; lifeTime=1; leg=0; pos=0; v=0; total=0; perfN=0; bank=20; finalShown=false; document.getElementById('lb').style.display='none'; people.forEach(p=>{ p.mode=p.role==='alight'?'hidden':'idle'; p.x=p.x0; p.z=p.z0; p.face=p.face0; p.drawn=false; }); EXCHANGE.reset(); startLeg(); }

// ═══════════════════════════════════════════════════════════════
