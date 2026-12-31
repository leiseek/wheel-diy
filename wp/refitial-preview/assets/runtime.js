(function(){
"use strict";
/* All coordinates use the same 1254 x 1254 front projection. The SKU is the
   stable key across translations. Image IDs identify the selected reference. */
const MODELS=[
  {
    sku:'REF-OHC-03001',id:89,controls:[290,612,190,180],switches:'e46',product:96,name:'BMW E46',title:'Carbon Fiber Steering Wheel',price:599,shape:'flat',carbon:true,suede:true,
    pad:[620,671,238,241], stripe:[625,15,114],axis:1244,
    grip:'M0 409 L55 401 Q126 382 210 372 L223 500 L209 540 C183 570 170 700 198 729 L300 941 L273 980 Q254 1090 263 1166 L0 1174Z',
    seams:['M198 381 C189 435 115 448 113 522 Q108 581 158 575','M158 722 C80 756 177 922 262 984'],
    lower:'M120 984H460L524 1103Q540 1127 574 1143L575 1176Q614 1197 652 1176L653 1143Q697 1120 705 1103L789 990H1150V1254H120Z'
  },
  {
    sku:'REF-OHC-20502',id:155,controls:[252,644,191,140],switches:'w205',product:160,name:'Mercedes W205',title:'Carbon Fiber Steering Wheel',price:499,shape:'flat',carbon:true,
    pad:[623,678,246,249],stripe:[625,20,124],axis:1247,
    grip:'M0 426 L77 390 Q165 343 262 337 L281 527 L213 562 L182 596 Q126 632 126 685 Q123 700 185 729 L255 898 L226 954 Q194 1023 205 1136 L0 1175Z',
    seams:['M248 348 C233 434 143 435 131 518 Q121 584 178 578','M177 721 Q112 749 173 885 Q192 929 218 957'],
    lower:'M120 953H1100V1254H120Z'
  },
  {
    sku:'REF-OHC-07003',id:163,controls:[281,651,231,160],switches:'golf',product:173,name:'VW Golf GTI MK7',title:'Carbon Fiber LED Steering Wheel',price:469,shape:'flat',carbon:true,display:true,
    pad:[624,674,228,236],axis:1251,
    grip:'M0 388 L80 353 Q120 335 240 334 L275 529 L232 561 C198 592 148 668 154 698 Q161 730 188 745 L283 951 L255 982 Q233 1080 231 1152 L0 1180Z',
    seams:['M227 347 C212 409 129 425 127 514 Q123 570 177 570','M173 737 Q104 769 176 901 Q197 950 246 989'],
    lens:'M625.5 14C575 14 520 21 480 33L420 53L360 78L300 109L260 138L220 181Q193 211 194 229Q196 253 219 254Q237 252 253 241L282 217L300 201L340 181L400 146L440 130Q462 122 485 121.5H625.5Z',
    lower:'M150 976H438L500 1091Q520 1119 574 1119H690Q733 1118 747 1091L801 976H1110V1254H140Z'
  },
  {
    sku:'REF-OHC-12004',id:177,controls:[290,623,209,154],switches:'audi',product:180,name:'Audi A5 / RS5',title:'Carbon Fiber LED Steering Wheel',price:489,shape:'flat',carbon:true,display:true,
    pad:[622,694,232,243],axis:1249,
    grip:'M0 454 L64 409 Q134 365 263 330 L294 523 L248 568 Q201 577 184 672 Q179 700 229 703 L276 957 L256 989 Q227 1043 211 1129 L0 1164Z',
    seams:['M248 344 C244 395 148 436 143 505 Q137 569 194 566','M188 699 C97 749 214 934 248 991'],
    lens:'M624.5 19C580 19 540 26 520 30L480 38L440 50L400 67L360 86L320 110L280 142L240 180Q214 204 214 222Q216 242 236 249Q248 250 262 241L300 211L340 184L400 153L440 138Q480 126 520 122.5T624.5 118Z',
    lower:'M152 984L460 916L481 923Q500 945 540 961Q580 973 624 974Q668 973 708 961Q748 945 767 922L788 914L1080 984V1254H152Z'
  },
  {
    sku:'REF-OHC-81006',id:188,controls:[259,692,226,244],product:193,name:'Ford Focus ST / RS',title:'Carbon Fiber LED Steering Wheel',price:549,shape:'flat',carbon:true,display:true,
    pad:[627,710,299,258],axis:1251,
    form:'M346 515 C380 450 876 450 908 515 C934 553 833 869 785 931 Q770 957 718 959 H536 Q485 957 465 931 C417 869 320 553 346 515Z',
    grip:'M0 450 L51 414 Q157 376 206 384 L263 513 L241 555 L238 595 C219 623 187 597 145 686 C123 744 242 715 247 767 L242 790 L288 988 L253 1030 Q214 1054 138 1071 L0 1112Z',
    seams:['M195 393 C182 445 140 447 111 517 Q82 593 167 587','M181 771 Q104 782 163 929 Q185 970 244 1028'],
    lens:'M625.5 12C580 12 550 17 520 24L480 33L440 49L400 66L360 83L320 104L280 132L240 166Q190 212 190 230Q192 246 210 248.5Q224 246 240 231L280 196L320 167L360 143L400 126L440 111Q480 99 520 97.5T625.5 95.5Z',
    lower:'M81 1020H438V946L468 960L524 963L537 1024L550 1103Q555 1137 580 1137H671Q696 1137 701 1103L714 1024L727 963L783 960L813 946V1020H1170V1254H81Z'
  },
  {
    sku:'REF-OHC-90007',id:196,controls:[293,658,172,158],product:205,name:'BMW E90',title:'Heated Leather Steering Wheel',price:569,shape:'round',smooth:true,heated:true,
    pad:[621,643,223,222],stripe:[624,7,126],axis:1248,
    grip:'M0 288 L173 215 Q228 261 253 296 L257 443 L184 454 L157 538 L175 578 L195 589 Q96 654 199 752 L209 761 L270 897 L332 1064 L258 1149 L0 1064Z',
    seams:['M240 297 C188 361 248 394 167 455 C110 502 114 579 170 585','M187 757 C104 789 193 937 322 1046']
  },
  {
    sku:'REF-OHC-05008',id:262,controls:[309,662,192,165],switches:'mazda',product:252,name:'Mazda MX-5 Miata',title:'Leather Steering Wheel',price:499,shape:'flat',
    pad:[621,654,195,198],stripe:[624,12,119],axis:1248,
    grip:'M0 309 L163 219 Q216 249 268 292 L308 510 L256 567 Q193 605 207 686 L223 709 L302 938 L274 979 L256 1153 L0 1176Z',
    seams:['M248 309 C239 401 149 390 135 502 Q125 574 223 561','M219 708 Q128 728 155 827 Q190 933 266 981']
  },
  {
    sku:'REF-T9-03001',id:75,controls:[322,558,212,155],switches:'tesla',product:73,name:'Tesla Model Y',title:'Heated Cyber 3.0 Square Wheel',price:499,shape:'square',smooth:true,heated:true,
    pad:[624,704,248,252],axis:1246, stripe:[626,223,323],
    form:'M413 493Q425 472 462 473Q626 459 789 473Q825 474 834 496Q850 517 836 571L761 917Q752 944 725 946H518Q491 945 482 915L407 571Q394 519 413 493Z',
    grip:'M0 354 L161 275 L239 369 L260 484 Q178 560 206 633 L276 885 L154 983 H0Z',
    seams:['M229 383 C137 426 135 499 215 487','M184 624 Q91 669 147 812 Q179 903 235 925']
  }
];
/* The cover is a separate material study, including for products without
   a photo of the OEM hub. There is no universal button or spoke layer. */
function createCover(canvas, leather, suede) {
  const ctx=canvas.getContext('2d');
  const mark=new Path2D("M28 2H98C116 2 121 11 114 27L107 42Q102 54 84 55L103 86H70L42 39H77Q81 39 83 34L86 27Q88 22 81 22H19Z M15 32H37L50 54H32L18 86H-9Z");
  function emblem(){
    ctx.save();
    ctx.translate(493,535);ctx.scale(2.47,2.47);
    ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=8;ctx.shadowOffsetY=9;
    ctx.fillStyle='#16171a';ctx.fill(mark);
    ctx.shadowColor='transparent';
    ctx.translate(0,-1.3);
    const metal=ctx.createLinearGradient(14,0,28,90);
    [[0,'#a3a4a6'],[.13,'#fcfcfc'],[.42,'#c9cdd2'],[.49,'#9ea1a4'],[.5,'#f3f4f6'],[.9,'#9ea2a6'],[1,'#777a82']].forEach(([s,c])=>metal.addColorStop(s,c));
    ctx.fillStyle=metal;ctx.fill(mark);
    ctx.strokeStyle='rgba(255,255,255,.74)';ctx.lineWidth=1.1;ctx.stroke(mark);
    ctx.restore();
  }
  let saved='';
  return function(st,m) {
    const key=m.id+st.cover+st.logo+st.stitch;
    if(key===saved) return;
    const hide=st.cover==='cover-alcantara'?suede:leather;
    ctx.clearRect(0,0,1254,1254);
    if(m.form) {
      // Cover shape and inset seam follow the trapezoidal pad on this model.
      const [x,y,w,h]=m.pad, k=586/Math.max(w,h);
      const path=new Path2D(m.form);
      ctx.save();
      ctx.translate(627,627);ctx.scale(k,k);ctx.translate(-x,-y);
      ctx.clip(path);
      ctx.drawImage(hide,210,312,834,618,x-w,y-h,w*2,h*2);
      ctx.lineWidth=19;ctx.strokeStyle='rgba(0,0,0,.38)';ctx.stroke(path);
      ctx.translate(x,y);ctx.scale(.93,.93);ctx.translate(-x,-y);
      ctx.strokeStyle='#0008';ctx.lineWidth=3.2;ctx.stroke(path);
      ctx.strokeStyle=st.stitch;ctx.lineWidth=2.1;ctx.setLineDash([7,5]);ctx.stroke(path);
      ctx.restore();
    } else {
    ctx.drawImage(hide,0,0,1254,1254);
    // The perimeter thread sits down inside the dark seam on the material.
    const count=110, step=Math.PI*2/count;
    ctx.save();
    ctx.lineCap='round';
    for(let n=0;n<count;n++){
      const t=n*step;
      ctx.save();ctx.translate(625+549*Math.cos(t),640+557*Math.sin(t));ctx.rotate(t);
      ctx.beginPath();ctx.moveTo(1,-10);ctx.quadraticCurveTo(-2,0,-1,10);
      ctx.lineWidth=8;ctx.strokeStyle='rgba(2,2,3,.78)';ctx.stroke();
      ctx.lineWidth=5.6;ctx.strokeStyle=st.stitch;ctx.globalAlpha=.79-.17*Math.sin(t+.75);ctx.stroke();
      ctx.translate(-1,0);ctx.lineWidth=1.6;ctx.strokeStyle='rgba(250,241,221,.31)';ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    }
    if(st.logo) emblem();
    canvas.setAttribute('aria-label',(hide===leather?'Nappa leather':'Alcantara')+' cover, '+(st.logo?'with':'without')+' emblem');
    saved=key;
  };
}
/* Representative fitted switches on product photos that show only an
   unfinished carrier. Layouts are in the same 1254-unit space as each plate.
   Keep original controls where the reference already includes them. */
function createSwitches(model) {
  if (!model.switches) return null;
  const scale=2, top=425, height=330;
  const layer=document.createElement('canvas');
  layer.width=1254*scale;
  layer.height=height*scale;
  const c=layer.getContext('2d');
  c.scale(scale,scale);
  c.translate(0,-top);
  c.lineJoin='round';c.lineCap='round';
  const path=d=>new Path2D(d);
  function rect(x,y,w,h,r=4) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);return p;
  }
  function circle(x,y,r) {
    const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);return p;
  }
  function gradient(x1,y1,x2,y2,...stops) {
    const g=c.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function metal(y,h) {
    return gradient(0,y,0,y+h,'#6a737a','#f2f4f5','#a9aeb2','#50565b','#888c92','#f3f6f9','#909597');
  }
  function fill(p,paint) {c.fillStyle=paint;c.fill(p);}
  function edge(p,paint,w=1) {c.lineWidth=w;c.strokeStyle=paint;c.stroke(p);}
  function cavity(p,y,h,trim=0) {
    c.save();
    c.shadowColor='#030405eb';c.shadowBlur=9;c.shadowOffsetY=5;
    edge(p,'#08090a',trim+5);fill(p,'#08090a');
    c.restore();
    if(trim) edge(p,metal(y,h),trim+2);
    fill(p,gradient(0,y,0,y+h,'#393b3e','#151719','#070809','#1d1e21'));
    edge(p,'#08090a',2.3);
  }
  // Subtle moulded grain, stable under colour and material changes.
  const grain=document.createElement('canvas');
  grain.width=grain.height=96;
  const g=grain.getContext('2d'), tile=g.createImageData(96,96);
  let seed=419;
  for(let i=0;i<tile.data.length;i+=4) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    tile.data[i]=tile.data[i+1]=tile.data[i+2]=seed>>>24;
    tile.data[i+3]=10;
  }
  g.putImageData(tile,0,0);
  const texture=c.createPattern(grain,'repeat');
  function bevel(p,y,h) {
    c.save();
    c.shadowColor='#000b';c.shadowBlur=3;c.shadowOffsetY=3.5;
    fill(p,gradient(0,y,0,y+h,'#424549','#2d3033','#202226','#131418'));
    c.restore();
    c.save();c.clip(p);
    c.translate(2,3);edge(p,gradient(0,y,0,y+h,'#c0c7ce80','#ffffff10','#0008'),4);
    c.translate(-2,-3);
    fill(p,texture);
    c.restore();
    edge(p,gradient(0,y,0,y+h,'#85888a','#3c3f41','#0b0c0d','#050607'),1.45);
  }
  function seam(d) {
    const p=path(d);
    c.save();c.translate(0,1.5);edge(p,'#ffffff40',2.6);c.restore();
    edge(p,'#060709',2.5);
  }
  const icons={
    up:'M-6 3L0 -3 6 3', down:'M-6 -3L0 3 6 -3', left:'M3 -6L-3 0 3 6',right:'M-3 -6L3 0 -3 6',
    plus:'M-7 0H7 M0 -7V7',minus:'M-7 0H7',
    next:'M-7 -5L1 0 -7 5Z M2 -5L9 0 2 5Z',prev:'M7 -5L-1 0 7 5Z M-2 -5L-9 0 -2 5Z',
    back:'M-2 -6L-8 -1 -2 4M-8 -1H3Q9 -1 8 4Q8 7 5 7H0',
    call:'M-8 -6L-5 -9 -1 -4 -3 -1Q-2 2 2 4L5 2 9 6 6 9C-2 8 -9 -2 -8 -6Z',
    end:'M-9 4L-10 0Q-1 -7 10 0L9 4 4 3 4 1Q0 -1 -4 1L-4 3Z',
    mic:'M-3 -6A3 3 0 0 1 3 -6V0A3 3 0 0 1 -3 0Z M-6 -1A6 6 0 0 0 6 -1 M0 5V9 M-3 9H3',
    speak:'M-4 8V4Q-10 3 -8 -3Q-6 -10 0 -6Q3 -4 2 -2L5 1H2V5H-1V8 M6 -4Q10 -1 7 2 M9 -7Q15 -2 10 5',
    mute:'M-9 -3H-6L-1 -7V7L-6 3H-9Z M3 -3L9 3M3 3L9 -3',
    cruise:'M-9 5A9 9 0 1 1 9 5M-6 5H6 M0 3L6 -6 M-6 0H-5M-3 -4L-2 -3M1 -5V-6',
    gap:'M-8 -1V-5H8V-1Z M-5 -5L-3 -8H3L5 -5 M-5 3H5 M-8 7H8',
    list:'M-4 -5H8M-4 0H8M-4 5H8 M-8 -5H-7M-8 0H-7M-8 5H-7',
    pages:'M-3 -7H6V4H-3Z M-6 -4H-8V8H2V6',star:'M0 -8L2 -2H8L3 1L5 8L0 4L-5 8L-3 1L-8 -2H-2Z',
    beam:'M-1 -6Q11 -6 9 1Q8 6 -1 6Q-4 0 -1 -6Z M-6 -4H-11 M-6 0H-11 M-6 4H-11',
    camera:'M-9 -5H3V5H-9Z M3 -2L9 -5V5L3 2',
    wipe:'M-10 -3Q0 -9 10 -3L5 5Q0 3 -5 5Z M0 7L5 -2',
    arrowL:'M-9 0L-2 -6V-2H9V2H-2V6Z',arrowR:'M9 0L2 -6V-2H-9V2H2V6Z'
  };
  // The plate can be reflected while all legends remain readable.
  let right=false;
  function mark(x,y,name,size=15,ink='#e6eaee') {
    if(!name)return;
    c.save();c.translate(x,y);if(right)c.scale(-1,1);
    c.shadowBlur=2.2;c.shadowColor='#ecf5ff55';
    if(icons[name]){
      c.scale(size/16,size/16);edge(path(icons[name]),ink,2.05);
    } else {
      c.textAlign='center';c.textBaseline='middle';c.font='600 '+size+'px Arial,sans-serif';
      c.fillStyle=ink;c.fillText(name,0,.6);
    }
    c.restore();
  }
  function dpad(x,y,r,center) {
    const rim=circle(x,y,r);
    cavity(rim,y-r,r*2,3);
    bevel(circle(x,y,r-2),y-r,2*r);
    for(const direction of [-1,1]){
      const l=(r-2)*.707;
      seam('M'+(x-l)+' '+(y-direction*l)+'L'+(x+l)+' '+(y+direction*l));
    }
    const pad=circle(x,y,r*.46);
    edge(pad,'#070708',6);bevel(pad,y-r*.46,r*.92);
    mark(x,y,center,center==='OK'?12:14);
    mark(x,y-r*.72,'up',13);mark(x,y+r*.72,'down',13);
    mark(x-r*.72,y,right?'right':'left',13);mark(x+r*.72,y,right?'left':'right',13);
  }
  function roller(x,y,w,h,silver) {
    const slot=rect(x-w/2-4,y-h/2-4,w+8,h+8,8);
    cavity(slot,y-h/2,h,0);
    const drum=rect(x-w/2,y-h/2,w,h,5);
    const stops=silver?['#323437','#b3b7bc','#f3f6f8','#9da3aa','#73787e','#141719']:
      ['#101113','#515458','#6d7276','#33383e','#202226','#090a0c'];
    fill(drum,gradient(0,y-h/2,0,y+h/2,...stops));
    c.save();c.clip(drum);
    for(let i=-h/2+2;i<h/2;i+=3){
      c.fillStyle='#06090da8';c.fillRect(x-w/2,y+i,w,1.25);
      c.fillStyle='#ffffff48';c.fillRect(x-w/2,y+i+1.35,w,.6);
    }
    fill(drum,gradient(x-w/2,y,x+w/2,y,'#030506a9','#ffffff10','#0000','#0000','#0009'));
    c.restore();
    edge(drum,'#060809',1.2);
  }
  // Both E46 banks follow the arc of the central pad. The two columns
  // have separate recesses, without a bright surround.
  function e46() {
    const rocker=path('M219 669Q212 668 214 656Q222 599 249 565Q262 550 293 544Q303 543 297 553Q271 597 265 661Q264 670 257 670Z');
    cavity(rocker,544,126);
    bevel(rocker,542,130);
    if(right) {
      seam('M225 617Q251 612 270 616');
      mark(263,587,'plus',18);
      mark(244,644,'minus',18);
    } else {
      seam('M229 606Q251 600 274 605M221 633Q237 636 267 633');
      mark(268,578,'plus',18);
      mark(248,619,'mute',15);
      mark(241,651,'minus',18);
    }
    const bank=path('M287 673Q279 673 280 660Q286 602 316 550Q330 525 365 521Q380 519 375 531Q343 587 335 663Q334 673 325 673Z');
    cavity(bank,521,150);
    bevel(bank,518,153);
    if(right) {
      seam('M294 600Q319 601 345 601');
      mark(332,568,'cruise',19);
      mark(313,636,'I/O',15);
    } else {
      seam('M310 561Q338 557 360 560M294 600Q319 601 345 601M285 636L338 637');
      mark(345,543,'up',16);
      mark(327,580,'down',17);
      mark(316,619,'R/T',13);
      mark(309,655,'speak',16);
    }
    seam('M193 693Q264 692 371 703');
  }
  // Tapered six-key switch packs, a raised centre rocker and slim alloy lip.
  function w205() {
    const p=path('M174 677Q180 636 203 620Q224 608 311 591Q325 589 328 601Q341 645 338 686Q338 696 325 695L187 685Q174 684 174 677Z');
    cavity(p,590,105,4);
    bevel(p,588,110);
    seam('M185 647L334 633');
    const cross=path('M192 656Q195 636 204 634L310 619Q321 617 324 627L327 649Q328 657 320 657L201 662Q191 662 192 656Z');
    edge(cross,'#060708',4);bevel(cross,618,46);
    seam('M255 607L254 690');
    mark(228,620,right?'plus':'up',15);
    mark(288,610,right?'call':'OK',14);
    mark(223,648,right?'mute':'left',15);
    mark(291,640,right?'speak':'right',16);
    mark(219,674,right?'minus':'down',15);
    mark(292,676,right?'end':'back',15);
  }
  // A broad upper switch and a finely knurled horizontal thumbwheel.
  function audi() {
    const p=path('M202 673Q192 672 199 656C224 605 249 586 291 579L374 567Q384 566 380 577Q360 627 356 667Q355 678 345 678Z');
    cavity(p,562,122,5);
    bevel(p,564,116);
    seam('M224 615Q279 602 370 601M316 605Q307 636 308 676');
    mark(302,590,right?'speak':'MODE',right?16:12);
    if(right){mark(335,635,'NAV',12);mark(335,619,'up',10);}
    roller(247,643,48,33,false);
    mark(292,617,right?'plus':'up',12);
    mark(291,639,right?'mute':'OK',right?14:12);
    mark(288,661,right?'minus':'down',12);
  }
  // Polygonal Golf pods with separate chrome-edged lower rockers.
  function golf() {
    const p=path('M177 691Q191 635 220 604Q229 595 247 594L366 586Q378 585 374 596Q362 637 360 712Q359 724 346 722L184 706Q174 705 177 691Z');
    cavity(p,584,138,4);
    bevel(p,586,124);
    seam('M182 676Q246 675 361 687');
    const bar=path('M187 677Q258 676 353 686L353 693L185 684Z');
    fill(bar,metal(676,18));edge(bar,'#14171a',1);
    seam('M271 684V714');
    mark(224,697,right?'next':'minus',15);
    mark(312,704,right?'prev':'plus',15);
    if(right) {
      seam('M262 597L250 678');
      mark(236,617,'call',15);mark(227,654,'speak',16);
      seam('M206 634H252');
      dpad(309,636,41,'OK');
    } else {
      seam('M248 597L238 678M326 590L321 682M204 637L240 635M325 633H364');
      mark(227,617,'plus',14);mark(218,655,'minus',14);
      mark(347,610,'RES',12);mark(343,657,'SET',12);
      const mid=rect(251,601,64,70,12);
      edge(mid,'#090b0c',4);bevel(mid,600,72);
      seam('M251 636H315');mark(282,618,'cruise',17);mark(282,653,'gap',16);
    }
  }
  function mazda() {
    const p=path('M218 665Q220 622 242 612Q260 605 389 586Q399 585 397 594L391 683Q390 691 381 690L229 678Q217 677 218 665Z');
    cavity(p,587,104);
    bevel(p,586,108);
    seam('M313 601L304 684');
    if(right) {
      seam('M225 643L395 636');
      mark(270,626,'ON',13);mark(262,660,'OFF / CAN',11);
      mark(354,616,'RES +',13);mark(350,661,'SET −',13);
    } else {
      seam('M229 634L395 622M219 654L393 656');
      mark(273,620,'plus',14);mark(266,644,'speak',14);mark(262,668,'minus',15);
      mark(353,608,'up',15);mark(352,639,'INFO',12);mark(349,672,'down',15);
    }
    if(!right){
      const phone=path('M247 700L391 710L390 736Q391 743 381 741L262 728Q245 726 247 700Z');
      cavity(phone,700,41);
      bevel(phone,698,42);
      seam('M321 706L318 735');
      mark(286,717,'call',15);mark(354,725,'end',15);
    }
  }
  // The Model Y uses a scroll control in each wing instead of button banks.
  function tesla() {
    const p=path('M215 593Q224 546 265 506Q275 497 307 495L434 484Q450 484 447 503L410 630Q409 642 398 642L227 611Q212 609 215 593Z');
    cavity(p,482,164,5);
    fill(p,gradient(275,491,326,628,'#383b40','#1a1c21','#0e0f13','#08090b','#17191d'));
    const wheel=rect(299,534,62,62,23);
    edge(wheel,'#030407',6);
    fill(wheel,metal(534,62));
    roller(330,565,43,47,false);
    mark(274,543,right?'wipe':'arrowL',18);
    mark(262,581,right?'camera':'arrowR',18);
    seam('M242 556L286 567');
    mark(380,535,right?'mic':'beam',17);
    if(right)mark(378,591,'call',16);
  }
  const draw=({e46,w205,golf,audi,mazda,tesla})[model.switches];
  if(!draw) throw new Error('Missing switch layout for '+model.sku);
  for(right of [false,true]) {
    c.save();
    if(right){c.translate(model.axis,0);c.scale(-1,1);}
    draw();
    c.restore();
  }
  return context=>context.drawImage(layer,0,top,1254,height);
}

// Transparent hit targets follow the actual image, even in compact layouts.
// They are preview actions only, never fields in WooCommerce's cart form.
function addSwitchZoom(parent,model,focus,language='en') {
  const labels=({
    de:['Linke Tasten vergrößern','Rechte Tasten vergrößern'],
    fr:['Agrandir les commandes de gauche','Agrandir les commandes de droite']
  })[language] || ['Zoom in on left controls','Zoom in on right controls'];
  const group=document.createElement('div');
  group.className='rfp-spokes';
  const buttons=labels.map((label,index)=>{
    const button=document.createElement('button');
    button.className='rfp-zoom';
    button.type='button';
    button.setAttribute('aria-label',label);
    group.appendChild(button);
    button.addEventListener('click',event=>{
      event.stopPropagation();
      focus(Number(button.dataset.x),Number(button.dataset.y),index);
    });
    return button;
  });
  parent.appendChild(group);
  function position(m){
    const [cx,cy,w,h]=m.controls;
    buttons.forEach((button,i)=>{
      const x=(i?m.axis-cx:cx)/1254,y=cy/1254;
      button.dataset.x=x;button.dataset.y=y;
      button.style.left=(100*x)+'%';button.style.top=(100*y)+'%';
      button.style.width=(100*w/1254)+'%';button.style.height=(100*h/1254)+'%';
    });
  }
  if(model)position(model);
  return position;
}
/*
 * Refitial 2D material renderer.
 * All paths and lengths are in the 1254 px studio plate's space. Materials are
 * shaded in linear light at twice that size, so zoomed views stay sharp.
 * The plate supplies the silhouette, trim and the broad light on the grips.
 * Every surface is built on first use. A color change only re-tints it.
 */
function createWheel(canvas, photo, samples, m) {
  'use strict';
  const N = 1254, S = 2, W = N*S;
  const {abs, sqrt, max, min, sin, cos, floor, round, atan2, asin, acos, exp, PI} = Math;
  const clamp = (v, low=0, high=1) => v<low ? low : v>high ? high : v;
  const mix = (a,b,f) => a + (b-a)*f;
  const step = (a,b,v) => { v=clamp((v-a)/(b-a)); return v*v*(3-2*v); };
  const bell = t => exp(-t*t);
  function sheet(w,h=w,read=false) {
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:read});
    g.imageSmoothingQuality='high';
    return g;
  }
  const show = canvas.getContext('2d');
  const work = sheet(N,N,true);
  function rgb(color) {
    work.fillStyle='#111111';work.fillStyle=color;
    const n=parseInt(work.fillStyle.slice(1,7),16);
    return [n>>16,(n>>8)&255,n&255];
  }
  function read(image,w=N) {
    work.clearRect(0,0,N,N);
    work.drawImage(image,0,0,w,w);
    return work.getImageData(0,0,w,w).data;
  }

  // Linear light in, display values out. Highlights bend over instead of clipping.
  const LEVELS=4095, RANGE=1.6;
  const tone=new Uint8ClampedArray(LEVELS+1);
  for(let i=0;i<=LEVELS;i++) {
    let v=i/LEVELS*RANGE;
    if(v>.62) v=.62+.38*(1-exp(-(v-.62)/.38));
    tone[i]=255*(v<=.0031308 ? v*12.92 : 1.055*v**(1/2.4)-.055);
  }
  const TONE=LEVELS/RANGE;
  const expose = v => tone[v<=0 ? 0 : v>=RANGE ? LEVELS : v*TONE|0];
  const linear = v => (v/=255)<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4;

  // Fixed dice in -.5 to .5, so every visit draws the same wheel.
  const dice=new Float32Array(65536);
  for(let i=0,h=0x2f6e2b1;i<65536;i++) {
    h^=h<<13;h^=h>>>17;h^=h<<5;
    dice[i]=(h>>>16)/65535-.5;
  }
  const random=(x,y)=>dice[x*197+y*7919&65535];
  // Repeating soft noise. Brushed patches, wrinkles and lacquer all read it.
  let cloud;
  function makeCloud() {
    cloud=new Float32Array(65536);
    [[8,.5],[16,.3],[32,.16],[64,.1]].forEach(([cells,gain],k)=>{
      for(let y=0;y<256;y++) for(let x=0;x<256;x++) {
        const a=x*cells/256,b=y*cells/256,i=a|0,j=b|0,n=(i+1)%cells,q=(j+1)%cells,f=step(0,1,a-i),g=step(0,1,b-j);
        cloud[y<<8|x]+=2*gain*mix(mix(random(i+k*97,j),random(n+k*97,j),f),mix(random(i+k*97,q),random(n+k*97,q),f),g);
      }
    });
  }
  function drift(x,y) {
    x+=65536;y+=65536;                                     // whole tiles, so |0 rounds down
    const i=x|0,j=y|0,a=x-i,b=y-j,r=(j&255)<<8,s=(j+1&255)<<8,l=i&255,n=i+1&255;
    const p=cloud[r|l],q=cloud[s|l],t=p+(cloud[r|n]-p)*a;
    return t+(q+(cloud[s|n]-q)*a-t)*b;
  }
  // Fine grain from the macro photos, without their studio light. The edges of
  // each crop are blended over each other, so the tile repeats without a seam.
  const grains=new Map();
  function grain(name) {
    if(grains.has(name)) return grains.get(name);
    const [left,top]=name==='suede'?[22,26]:[22,446];
    const w=576,h=320,atlas=read(samples), sum=new Float64Array((w+1)*(h+1)), sq=new Float64Array(sum.length);
    const px=(x,y)=>atlas[(left+x+(top+y)*N)*4+1];
    for(let y=0;y<h;y++) for(let x=0,a=0,b=0;x<w;x++) {
      const v=px(x,y);a+=v;b+=v*v;
      const i=(y+1)*(w+1)+x+1;
      sum[i]=sum[i-w-1]+a;sq[i]=sq[i-w-1]+b;
    }
    const flat=new Float32Array(w*h), R=9;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const a=max(0,x-R),b=min(w,x+R+1),c=max(0,y-R)*(w+1),d=min(h,y+R+1)*(w+1),n=(b-a)*(d-c)/(w+1);
      const mean=(sum[d+b]-sum[d+a]-sum[c+b]+sum[c+a])/n;
      const dev=sqrt(max(0,(sq[d+b]-sq[d+a]-sq[c+b]+sq[c+a])/n-mean*mean));
      flat[y*w+x]=clamp((px(x,y)-mean)/(dev+1.5),-2.4,2.6);
    }
    const tile=new Float32Array(512*256);
    for(let y=0;y<256;y++) for(let x=0;x<512;x++) {
      const f=x<64?x/64:1,g=y<64?y/64:1,p=sqrt(1-f),q=sqrt(1-g);
      let v=flat[y*w+x]*sqrt(f*g);
      if(f<1) v+=flat[y*w+x+512]*p*sqrt(g);
      if(g<1) v+=flat[(y+256)*w+x]*q*sqrt(f);
      if(f<1&&g<1) v+=flat[(y+256)*w+x+512]*p*q;
      tile[y<<9|x]=v;
    }
    grains.set(name,tile);
    return tile;
  }
  function pick(tile,x,y) {
    x+=65536;y+=65536;
    const i=x|0,j=y|0,a=x-i,b=y-j,r=(j&255)<<9,s=(j+1&255)<<9,l=i&511,n=i+1&511;
    const p=tile[r|l],q=tile[s|l],t=p+(tile[r|n]-p)*a;
    return t+(q+(tile[s|n]-q)*a-t)*b;
  }

  /* ---- Shape ---------------------------------------------------------- */
  const pixels=read(photo);
  const axis=m.axis||N;
  const solid=(x,y)=>x>=0&&y>=0&&x<N&&y<N?pixels[(floor(y)*N+floor(x))*4+3]:0;
  function mirrored(g,draw) {
    draw(g);
    g.save();g.translate(axis,0);g.scale(-1,1);draw(g,true);g.restore();
  }
  const gripPath=m.grip&&new Path2D(m.grip), rightPath=m.rightGrip?new Path2D(m.rightGrip):gripPath;
  const seamPaths=m.seams.map(d=>new Path2D(d));
  const fillGrips=g=>mirrored(g,(c,right)=>c.fill(right?rightPath:gripPath));
  // Alpha of a drawing in plate coordinates, for one box at a given scale.
  function stencil(x,y,w,h,scale,draw) {
    const g=sheet(w*scale,h*scale,true);
    g.scale(scale,scale);g.translate(-x,-y);
    draw(g);
    const data=g.getImageData(0,0,w*scale,h*scale).data, mask=new Uint8Array(w*h*scale*scale);
    for(let i=0;i<mask.length;i++) mask[i]=data[i*4+3];
    return mask;
  }
  const HALF=N/2;
  // How far a point is from the edge of the upholstery. 0 outside, 255 inside.
  let folds;
  function makeFolds() {
    folds=stencil(0,0,N,N,.5,g=>fillGrips(g));
    const soft=new Uint8Array(folds.length);
    for(let pass=0;pass<4;pass++) {
      const [from,to,by]=pass%2?[soft,folds,HALF]:[folds,soft,1];
      for(let i=3*by;i<from.length-3*by;i++) {
        to[i]=(from[i]*2+(from[i-by]+from[i+by])*2+from[i-2*by]+from[i+2*by])/8;
      }
    }
  }
  function fold(x,y) {
    x=clamp(x/2-.5,0,HALF-2);y=clamp(y/2-.5,0,HALF-2);
    const i=x|0,j=y|0,k=j*HALF+i,a=x-i,b=y-j;
    return mix(mix(folds[k],folds[k+1],a),mix(folds[k+HALF],folds[k+HALF+1],a),b)/255;
  }

  // Inflate the silhouette into a rounded relief. A screened Poisson solve gives
  // tubes a smooth oval section, and spokes and thumb rests blend in by themselves.
  const G=3, GN=N/G+1;
  let tiltX,tiltY,tiltZ;
  function inflate() {
    const level=(g,start,passes)=>{
      const n=floor(N/g)+1, cover=new Float32Array(n*n), q=g/3;
      for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
        let sum=0;
        for(let b=-1;b<2;b++) for(let a=-1;a<2;a++) sum+=solid(i*g+a*q,j*g+b*q);
        cover[j*n+i]=sum/2295;
      }
      const h=new Float32Array(n*n),cells=[];
      for(let j=1;j<n-1;j++) for(let i=1;i<n-1;i++) {
        const c=j*n+i;
        if(cover[c]<.06) continue;
        cells.push(c);
        if(!start) continue;
        const o=start.n,p=min(j>>1,o-2)*o+min(i>>1,o-2),a=i&1,b=j&1;
        h[c]=(start.h[p]+start.h[p+a]+start.h[p+b*o]+start.h[p+b*o+a])/4;
      }
      const force=g*g, screen=g*g/(95*95);
      for(let k=0;k<passes;k++) for(let odd=0;odd<2;odd++) for(let p=0;p<cells.length;p++) {
        const c=cells[p];
        if(((c/n|0)+c&1)!==odd) continue;
        const goal=(h[c-1]+h[c+1]+h[c-n]+h[c+n]+force)/(4+screen+(1-cover[c])*3);
        h[c]+=1.72*(goal-h[c]);
      }
      return {h,n};
    };
    const {h,n}=level(G,level(G*2,level(G*4,level(G*8,null,50),30),24),16);
    tiltX=new Float32Array(n*n);tiltY=new Float32Array(n*n);tiltZ=new Float32Array(n*n);
    const blank=[];
    for(let j=1;j<n-1;j++) for(let i=1;i<n-1;i++) {
      const c=j*n+i;
      if(h[c]<=0) {blank.push(c);continue;}
      const x=(h[c-1]-h[c+1])*2+h[c-n-1]-h[c-n+1]+h[c+n-1]-h[c+n+1];
      const y=(h[c-n]-h[c+n])*2+h[c-n-1]-h[c+n-1]+h[c-n+1]-h[c+n+1];
      const nx=x/(8*G),ny=y/(8*G),nz=sqrt(2*h[c]),l=1/sqrt(nx*nx+ny*ny+nz*nz);
      tiltX[c]=nx*l;tiltY[c]=ny*l;tiltZ[c]=nz*l;
    }
    // Carry the outline's tilt a little past it, so edge pixels interpolate well.
    for(let pass=0;pass<2;pass++) {
      const add=[];
      for(const c of blank) {
        if(tiltX[c]||tiltY[c]) continue;
        let x=0,y=0;
        for(const d of [c-1,c+1,c-n,c+n,c-n-1,c-n+1,c+n-1,c+n+1]) {x+=tiltX[d]||0;y+=tiltY[d]||0;}
        const l=sqrt(x*x+y*y);
        if(l) add.push([c,x/l,y/l]);
      }
      for(const [c,x,y] of add) {tiltX[c]=x;tiltY[c]=y;}
    }
  }

  // Lay cloth along the rim. Trace the outer edge, then give every point its
  // distance along that edge (u) and in from it (d). Weave, grain and punch
  // rows follow these, so they turn with flat bottoms and square corners.
  const K=360, D=6, DN=N/D+1;
  let alongMap,insetMap,depth,headX,headY,lap;
  function trace() {
    const cx=axis/2;
    let top=0,bottom=N-1;
    while(top<HALF&&solid(cx,top)<128) top++;
    while(bottom>HALF&&solid(cx,bottom)<128) bottom--;
    const cy=(top+bottom)/2, count=2*K;
    const wrap=k=>(k%count+count)%count;
    const smooth=(list,width)=>{
      const out=new Float64Array(count);
      for(let k=0;k<count;k++) {
        let sum=0,all=0;
        for(let j=-width*2;j<=width*2;j++) {const g=bell(j/width);sum+=list[wrap(k+j)]*g;all+=g;}
        out[k]=sum/all;
      }
      return out;
    };
    let radius=new Float64Array(count);
    for(let k=0;k<count;k++) {
      const t=(k-K)*PI/K,x=sin(t),y=-cos(t);
      let r=880;
      while(r>200&&solid(cx+x*r,cy+y*r)<128) r--;
      radius[k]=r;
    }
    radius=smooth(radius,4);
    const X=new Float64Array(count),Y=new Float64Array(count),along=new Float64Array(count+1);
    for(let k=0;k<count;k++) {const t=(k-K)*PI/K;X[k]=cx+sin(t)*radius[k];Y[k]=cy-cos(t)*radius[k];}
    for(let k=0;k<count;k++) along[k+1]=along[k]+Math.hypot(X[wrap(k+1)]-X[k],Y[wrap(k+1)]-Y[k]);
    const zero=along[K];lap=along[count];
    let dx=new Float64Array(count),dy=new Float64Array(count);
    for(let k=0;k<count;k++) {
      const x=X[wrap(k+1)]-X[wrap(k-1)],y=Y[wrap(k+1)]-Y[wrap(k-1)],l=Math.hypot(x,y);
      dx[k]=x/l;dy[k]=y/l;
    }
    dx=smooth(dx,17);dy=smooth(dy,17);
    depth=new Float32Array(count+1);headX=new Float32Array(count+1);headY=new Float32Array(count+1);
    for(let k=0;k<=count;k++) {
      const i=wrap(k),l=Math.hypot(dx[i],dy[i]);
      headX[k]=dx[i]/=l;headY[k]=dy[i]/=l;
      let d=45;
      while(d<260&&solid(X[i]-headY[k]*d,Y[i]+headX[k]*d)>127) d++;
      depth[k]=d<260?d:900;
    }
    // The rows look these up by length along the edge, not by angle.
    const spaced=list=>{
      const out=new Float32Array(count+1);
      for(let j=0,k=0;j<=count;j++) {
        const goal=j/count*lap;
        while(k<count-1&&along[k+1]<goal) k++;
        const t=(goal-along[k])/(along[k+1]-along[k]);
        out[j]=max(list[k],list[k+1])>800?900:mix(list[k],list[k+1],t);
      }
      return out;
    };
    depth=spaced(depth);
    const turnX=spaced(headX),turnY=spaced(headY);
    headX=turnX;headY=turnY;
    alongMap=new Float32Array(DN*DN);insetMap=new Float32Array(DN*DN);
    const at=(list,k)=>{const i=floor(k);return mix(list[wrap(i)],list[wrap(i+1)],k-i);};
    for(let j=0;j<DN;j++) for(let i=0;i<DN;i++) {
      const x=i*D,y=j*D,guess=atan2(x-cx,cy-y)*K/PI+K;
      let a=guess-90,b=guess+90;
      for(let n=0;n<13;n++) {
        const k=(a+b)/2;
        if((x-at(X,k))*at(dx,k)+(y-at(Y,k))*at(dy,k)>0) a=k; else b=k;
      }
      const k=(a+b)/2,f=floor(k),laps=floor(f/count);
      // Unwrapped: 0 at twelve o'clock, plus and minus half a lap at six.
      alongMap[j*DN+i]=mix(along[wrap(f)],along[wrap(f)+1],k-f)+laps*lap-zero;
      insetMap[j*DN+i]=-(x-at(X,k))*at(dy,k)+(y-at(Y,k))*at(dx,k);
    }
  }
  // Read one row of the surface into these buffers. The lap ends at six o'clock,
  // so the lower rim counts on past it.
  const row={u:new Float32Array(W),v:new Float32Array(W),x:new Float32Array(W),y:new Float32Array(W),z:new Float32Array(W),
    ex:new Float32Array(W),ey:new Float32Array(W)};
  const TUBE=66, LIP=34, ARC=4096;
  const arc=new Float32Array(ARC+1).map((_,i)=>acos(1-i/ARC));
  function survey(x0,y,count,lower,mask,start) {
    const j=min(y/G|0,GN-2),f=y/G-j,p=min(y/D|0,DN-2),g=y/D-p;
    for(let c=0;c<count;c++) {
      // Nothing to paint here: outside the wheel or under another part.
      row.z[c]=-1;
      if(mask&&!mask[start+c]) continue;
      const x=x0+(c+.5)/S;
      const i=x/G|0,a=x/G-i,n=j*GN+i,o=n+GN;
      if(!(tiltX[n]||tiltY[n]||tiltX[o+1]||tiltY[o+1])) continue;
      const w0=(1-a)*(1-f),w1=a*(1-f),w2=(1-a)*f,w3=a*f;
      let nx=tiltX[n]*w0+tiltX[n+1]*w1+tiltX[o]*w2+tiltX[o+1]*w3;
      let ny=tiltY[n]*w0+tiltY[n+1]*w1+tiltY[o]*w2+tiltY[o+1]*w3;
      let nz=tiltZ[n]*w0+tiltZ[n+1]*w1+tiltZ[o]*w2+tiltZ[o+1]*w3;
      const l=1/sqrt(nx*nx+ny*ny+nz*nz+1e-9);
      row.x[c]=nx*l;row.y[c]=ny*l;row.z[c]=nz*l;
      const q=x/D|0,b=x/D-q,k=p*DN+q;
      let u0=alongMap[k],u1=alongMap[k+1],u2=alongMap[k+DN],u3=alongMap[k+DN+1];
      if(lower) {u0-=u0>0?lap:0;u1-=u1>0?lap:0;u2-=u2>0?lap:0;u3-=u3>0?lap:0;}
      const u=mix(mix(u0,u1,b),mix(u2,u3,b),g);
      const d=mix(mix(insetMap[k],insetMap[k+1],b),mix(insetMap[k+DN],insetMap[k+DN+1],b),g);
      // Cloth on the rounded sides is seen at an angle. Undo that foreshortening.
      const s=(u/lap+1.5)*2*K%(2*K),t=clamp(s,0,2*K-1.001)|0;
      const inner=max(0,min(depth[t],depth[t+1])<800?mix(depth[t],depth[t+1],s-t)-d:900);
      let v=d<TUBE ? TUBE*arc[d>0?d/TUBE*ARC|0:0] : TUBE*PI/2+d-TUBE;
      if(inner<LIP) v+=LIP*(PI/2-arc[inner/LIP*ARC|0])-(LIP-inner);
      row.u[c]=u;row.v[c]=v;row.ex[c]=headX[t];row.ey[c]=headY[t];
    }
  }

  /* ---- Carbon --------------------------------------------------------- */
  // Studio seen in the lacquer. a and b are the slopes of the surface, which put
  // each lamp at a fixed place on the rim and let it taper as the rim turns.
  const edge=(v,at,soft)=>step(at-soft*2.6,at+soft*2.6,v);
  function studio(a,b) {
    // One long overhead softbox. It hangs a little askew, so the band it leaves
    // is widest on the shoulders and slims toward twelve and six o'clock.
    const turn=a*a, slip=.10*a, low=-.80-.28*min(1,turn*2.2), high=-.10+.06*min(1,turn*3);
    const c=b+slip, wide=step(-1.75,-1.05,a)*(1-step(.72,1.35,a));
    const band=step(low,low+.17,c)*(1-step(high-.10,high,c))*(.45+.55*step(high,low+.15,c));
    const core=bell((c+.52)/.15);
    // A weak, broad glow comes back from the pale floor in front.
    const glow=step(.16,.55,b)*(1-step(.75,1.7,b))*step(-1.3,-.5,a)*(1-step(.5,1.3,a));
    return wide*(band*(8+5*min(1,turn*2.5))+core*(5+5*min(1,turn*2.5)))+glow*1.0;
  }
  const TOW=6.3;
  const power=v=>{v*=v;v*=v;v*=v;v*=v*v*v;return v;};
  function carbonColor(finish) {
    const gloss=finish!=='matte';
    const [kx,ky,kz]=[-.17,-.50,.85],[fx,fy,fz]=[.30,.36,.88];
    let shade=1;
    return (c,x,y)=>{
      const nx=row.x[c],ny=row.y[c],nz=max(.02,row.z[c]);
      const p=row.u[c]/TOW+4096,q=row.v[c]/TOW,i=p|0,j=q|0,k=(i-j)&3;
      // 2 x 2 twill. Each tow passes over two and under two, one step along.
      const cross=k<2, a=p-i-.5, b=q-j-.5;
      const side=cross?a:b, run=(cross?1-k+b:k-2+a)-.5;      // run is -1..1 along the float
      const id=cross?i*131+(j-i+4096>>2)*7:j*173+(i-j>>2)*11+50000;
      // Direction along and around the rim, following the surface.
      const ex=row.ex[c],ey=row.ey[c];
      let tx,ty,tz;
      if(cross) {tx=-ey*nz;ty=ex*nz;tz=ey*nx-ex*ny;} else {tx=ex*nz;ty=ey*nz;tz=-(ex*nx+ey*ny);}
      const l=1/sqrt(tx*tx+ty*ty+tz*tz+1e-6), bow=-run*.46*l, twist=random(id,7)*.10;
      tx=tx*l*1+nx*(bow/l+twist);ty=ty*l+ny*(bow/l+twist);tz=tz*l+nz*(bow/l+twist);
      const o=1/sqrt(tx*tx+ty*ty+tz*tz);
      const key=(tx*kx+ty*ky+tz*kz)*o, fill=(tx*fx+ty*fy+tz*fz)*o;
      // Light glances off filaments in a cone, so the two directions of the
      // cloth trade places between light and dark as the rim turns away.
      const lit=max(0,(nx*kx+ny*ky+nz*kz)*.75+.25);
      const shine=power(1-key*key)*lit+power(1-fill*fill)*.28;
      const fiber=1+(random(id+((side+.5)*8.5|0)*37,3)+.45*random(id+((side+.5)*17|0)*53,run*1.4+2|0))*(gloss?.42:.26);
      const body=1-.7*side*side;                            // round section of the tow
      const leaf=abs(side)+.085*run*run*run*run+.05*run*run;
      const gap=1-step(.42,.53,leaf);
      const tone=1+random(id,11)*.34;
      const curve=nz*nz*(.40+.60*lit);
      const slope=1/nz;
      if(!(c&1)||row.z[c-1]<0) shade=1-.80*step(.02,.46,fold(x,y));
      let weave=(.0012+.0020*lit+shine*(cross?.19:.14)*fiber*body*tone)*(.20+.80*gap)*curve;
      if(!gloss) {
        // The satin coat scatters everything: no mirror, softer cloth, a grey veil.
        const A=nx*slope,B=ny*slope;
        const veil=.0052+.030*bell((B+.62)/.55)*bell(A/1.5)+.006*bell((B-.9)/.5)+.04*(1-nz)**4;
        return (weave*.74*(.8+.2*gap)+veil*(1+.10*random(x*S|0,y*S|0)))*shade*(.55+.45*sqrt(nz));
      }
      const f=1-nz, fresnel=.042+.958*f*f*f*f*f, B=ny*slope;
      weave*=1-fresnel;
      // The middle of the rim mirrors the dark side of the room.
      if(B>-.02&&B<.14) return weave*shade;
      const wave=drift(x*.42,y*.42)*.010, wave2=drift(x*.42+90,y*.42+40)*.010;
      // Lacquer sinks a little over the cloth, so the weave prints through the glare.
      const print=.86+.09*gap+min(.16,weave*1.5);
      return (weave+studio((nx+wave)*slope,B+wave2*slope)*min(fresnel,.12)*print)*shade;
    };
  }
  const plyBoxes=[[0,0,N,480],[60,900,1140,354]];
  const lensPath=m.lens&&new Path2D(m.lens);
  const carbons=new Map();
  function clipCarbon(g,part) {
    g.fillStyle='#fff';
    if(part) g.fill(new Path2D(m.lower)); else g.fillRect(0,0,N,470);
    g.globalCompositeOperation='destination-out';
    fillGrips(g);
    if(!part) {
      // Below the upholstery's upper edge there are only grips and spokes.
      g.fillRect(0,417,N,60);
      if(lensPath) mirrored(g,c=>c.fill(lensPath));
    }
  }
  function carbon(finish) {
    if(carbons.has(finish)) return carbons.get(finish);
    const shade=carbonColor(finish);
    const plies=plyBoxes.map(([x0,y0,w,h],part)=>{
      const mask=stencil(x0,y0,w,h,S,g=>clipCarbon(g,part));
      const layer=sheet(w*S,h*S), image=layer.createImageData(w*S,h*S), out=image.data;
      for(let r=0;r<h*S;r++) {
        const y=y0+(r+.5)/S;
        survey(x0,y,w*S,part===1,mask,r*w*S);
        for(let c=0;c<w*S;c++) {
          if(row.z[c]<0) continue;
          const n=r*w*S+c,i=n*4,v=shade(c,x0+(c+.5)/S,y);
          out[i]=expose(v*.985);out[i+1]=expose(v);out[i+2]=expose(v*1.03);out[i+3]=mask[n];
        }
      }
      layer.putImageData(image,0,0);
      return {canvas:layer.canvas,x:x0,y:y0,w,h};
    });
    carbons.set(finish,plies);
    return plies;
  }

  /* ---- Upholstery ----------------------------------------------------- */
  // The plate's own soft light on black leather, measured on the grips only so
  // bright trim and lacquer do not leak across a seam.
  const gripBoxes=m.photoMask?[[0,180,350,1010],[904,180,350,1010]]:[[0,190,340,1000],[914,190,340,1000]];
  const CELL=6, CN=209;
  let ambient;
  function measureLight(mask) {
    const sum=new Float32Array(CN*CN),all=new Float32Array(CN*CN);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
      const i=(y*N+x)*4;
      if(pixels[i+3]<250||mask(x,y)<250) continue;
      const c=(y/CELL|0)*CN+(x/CELL|0);
      sum[c]+=pixels[i]*.3+pixels[i+1]*.6+pixels[i+2]*.1;all[c]++;
    }
    let values=sum.map((v,i)=>all[i]>8?v/all[i]:-1);
    for(let pass=0;pass<3;pass++) {
      const next=values.slice();
      for(let i=CN+1;i<values.length-CN-1;i++) {
        if(values[i]>=0) continue;
        let v=0,n=0;
        for(const d of [-1,1,-CN,CN]) if(values[i+d]>=0) {v+=values[i+d];n++;}
        if(n) next[i]=v/n;
      }
      values=next;
    }
    ambient=values.map(v=>v<0?40:v);
  }
  function lightAt(x,y) {
    const u=clamp((x-2.5)/CELL,0,CN-1.01),v=clamp((y-2.5)/CELL,0,CN-1.01),k=(v|0)*CN+(u|0),t=u%1;
    return mix(mix(ambient[k],ambient[k+1],t),mix(ambient[k+CN],ambient[k+CN+1],t),v%1);
  }
  let gripMasks,punchMask;
  function prepareGrips() {
    if(m.photoMask) {
      measureLight((x,y)=>m.photoMask[(y*N+x)*4+3]);
      gripMasks=gripBoxes.map(([x0,y0,w,h])=>{
        const mask=new Uint8Array(w*h*S*S);
        for(let y=0;y<h*S;y++) for(let x=0;x<w*S;x++) mask[y*w*S+x]=m.photoMask[(((y/S|0)+y0)*N+(x/S|0)+x0)*4+3];
        return mask;
      });
      punchMask=(x,y)=>[[-6,0],[6,0],[0,-6],[0,6]].every(([a,b])=>(m.photoMask[((round(y)+b)*N+round(x)+a)*4+3]||0)>200);
      return;
    }
    const full=stencil(0,0,N,N,1,fillGrips);
    measureLight((x,y)=>full[y*N+x]);
    gripMasks=gripBoxes.map(([x,y,w,h])=>stencil(x,y,w,h,S,fillGrips));
    // Leave a plain margin beside the thread and the folded edges.
    const margin=stencil(0,0,N,N,.5,g=>{
      fillGrips(g);
      g.globalCompositeOperation='destination-out';
      mirrored(g,(c,right)=>{
        c.lineWidth=13;c.stroke(right?rightPath:gripPath);
        c.lineWidth=33;c.lineCap='round';seamPaths.forEach(p=>c.stroke(p));
      });
    });
    punchMask=(x,y)=>margin[(y/2|0)*HALF+(x/2|0)]>200;
  }
  // Without a calibrated outline, wrap the photo's grips around a plain circle.
  function photoRow(x0,y,count) {
    for(let c=0;c<count;c++) {
      const x=x0+(c+.5)/S,left=x<HALF,d=left?x:N-x,dy=y-625,r=sqrt((HALF-d)**2+dy*dy),angle=atan2(dy,HALF-d);
      const inset=m.squarePhoto?d-10-101*bell((abs(dy)-345)/98):624-r;
      const q=clamp(inset/68-1,-.97,1),nz=sqrt(1-q*q),out=q<0?-q:-q*.8;
      const ox=(left?-1:1)*(HALF-d)/r,oy=dy/r;
      row.u[c]=angle*556;row.v[c]=(asin(q)+PI/2)*68+max(0,inset-136);
      row.x[c]=ox*out;row.y[c]=oy*out;row.z[c]=max(.05,nz);
    }
  }
  const PITCH=9.3, RISE=PITCH*.866, HOLE=1.72;
  // For every pixel: how much dyed light (a) and how much white light (b). Kept
  // as whole numbers, so three materials stay small in a phone's memory.
  const DYED=2e4, WHITE=5e4;
  const covers=new Map();
  const bolts=gripBoxes.map(([,,w,h])=>{
    let layer,image;
    return ()=>{
      if(!layer) {layer=sheet(w*S,h*S);image=layer.createImageData(w*S,h*S);}
      return {layer,image};
    };
  });
  function upholster(material) {
    if(covers.has(material)) return covers.get(material);
    const suede=material==='alcantara', punched=material==='perf-leather';
    const tile=grain(suede?'suede':'leather');
    const done=gripBoxes.map(([x0,y0,w,h],part)=>{
      const mask=gripMasks[part], cw=w*S, ch=h*S;
      const dyed=new Uint16Array(cw*ch), white=new Uint16Array(cw*ch);
      const holes=new Map(), near=punched?new Float32Array(cw*ch):null, lit=punched?new Float32Array(cw*ch):null;
      const which=punched?new Int32Array(cw*ch):null;
      let soft=1,roll=1,lean=0;
      for(let r=0;r<ch;r++) {
        const y=y0+(r+.5)/S;
        if(m.photoMask) photoRow(x0,y,cw); else survey(x0,y,cw,false,mask,r*cw);
        for(let c=0;c<cw;c++) {
          const n=r*cw+c;
          if(!mask[n]||row.z[c]<0) continue;
          const x=x0+(c+.5)/S;
          const nx=row.x[c],ny=row.y[c],nz=row.z[c];
          const u=row.u[c],v=row.v[c];
          // Broad light and brushing change slowly. Every other pixel is enough.
          const fresh=!(c&1)||row.z[c-1]<0||!mask[n-1];
          if(fresh) {soft=clamp(lightAt(x,y)/42,.32,1.5);if(!m.photoMask) roll=fold(x,y);}
          const key=max(0,(nx*-.34+ny*-.58+nz*.74+.10)/1.10), sky=.5-.32*ny+.18*nz;
          // The cut edge of the hide rolls over where it meets carbon or trim.
          const lip=roll<.97?bell((roll-.66)/.13):0, under=roll<.70?.30+.70*step(.44,.70,roll):1;
          const slope=1/max(.12,nz),A=nx*slope,B=ny*slope,f=1-nz;
          let a,b;
          if(suede) {
            // Short nap: fibers scatter light forward, so it glows at the edge and
            // never shines. Brushing leaves patches that lean toward the light or away.
            const nap=pick(tile,u*1.9,v*1.9), fuzz=pick(tile,v*2.7+190,u*2.7+77);
            if(fresh) {
              // Wide strokes along the rim, crossed by softer thumb marks.
              const bend=drift(u*.30+40,v*.34)*16;
              const brush=drift(u*.15+bend*.4,v*.62+bend), patch=drift(u*.13+7,v*.19+130+bend*.3);
              lean=step(-.36,.36,brush*.62+patch*.85)-.5;
            }
            const velvet=f*f*(.55+.45*soft);
            a=(.03+.92*key*key+.07*sky)*(.25+.75*nz)*soft*sqrt(soft)*(1+.44*lean)*max(.4,1+(.13+.07*lean)*nap+.06*fuzz)+velvet*.80*(1+.12*nap);
            b=(.0052+.0085*lean+.0056*nap+.0028*fuzz)*soft*(.30+key)+velvet*.045*(1+.22*nap);
            b=max(.0006,b);
          } else {
            const g=pick(tile,v*2.75+u*.35,u*2.75), crease=drift(u*.33,v*.5)*.5+drift(u*1.3+60,v*1.3)*.35;
            // Satin finish: a lamp above and one on each side, spread wide by the pores.
            const lamp=bell((B+.72)/.40)*bell((A+.25)/1.0), front=bell((B-1.0)/.55)*bell(A/1.5);
            const sides=bell((A+.62)/.30)*.105+bell((A-.72)/.27)*.050;
            const gloss=lamp*.115+sides+front*.008+.0036*soft*soft+.04*f*f*f*f;
            a=(.03+1.01*key+.10*sky)*(.15+.85*soft)*(1+.085*g+.06*crease);
            b=gloss*(.35+.65*soft)*max(.12,1+.46*g+.25*crease);
          }
          b+=lip*(suede?.004:.026)*max(0,.35-ny*.65)*(suede?1:1+.3*random(c,r));
          a*=under;b*=under;
          dyed[n]=min(65535,a*DYED);white[n]=min(65535,b*WHITE);
          if(!punched) continue;
          // Rows of punched holes in the hide's own coordinates.
          const line=round(v/RISE),shift=line&1?PITCH/2:0,col=round((u-shift)/PITCH);
          const dv=v-line*RISE,du=u-shift-col*PITCH,dist=sqrt(du*du+dv*dv);
          if(dist>HOLE*2.1) continue;
          const id=(line+64)*4096+col+2048;
          const old=holes.get(id);
          if(!old||dist<old[0]) holes.set(id,[dist,x,y,nz]);
          which[n]=id;near[n]=dist;
          // Where this pixel sits in the hole, seen along the light's direction.
          const ex=row.ex[c],ey=row.ey[c],px=m.photoMask?0:du*ex-dv*ey,py=m.photoMask?-du:du*ey+dv*ex;
          lit[n]=(px*.36+py*.93)/HOLE;
        }
      }
      if(punched) {
        const open=new Set();
        // Leave out holes that would sit on the turned-away edge.
        for(const [id,[,x,y,z]] of holes) if(z>.36&&punchMask(x,y)) open.add(id);
        const blur=.5/S+.12;
        for(let n=0;n<which.length;n++) {
          if(!which[n]||!open.has(which[n])) continue;
          const dist=near[n],side=clamp(lit[n],-1.6,1.6);
          // The surface dips toward the hole, then a wall falls into shadow. The
          // wall facing the lamp keeps some light. The far lip catches it.
          const dip=bell((dist-HOLE*1.22)/(HOLE*.36)), inside=1-step(HOLE-blur,HOLE+blur,dist);
          const wall=step(HOLE*.45,HOLE,dist)*max(0,side)*.34;
          const a=dyed[n],b=white[n];
          dyed[n]=max(0,mix(a*(1+dip*side*.24-dip*.10),a*(.035+wall),inside));
          white[n]=max(0,mix(b*(1+dip*side*.85)+dip*max(0,side)*.012*WHITE,.0011*WHITE+b*wall*.5,inside));
        }
      }
      const {layer,image}=bolts[part]();
      return {canvas:layer.canvas,layer,image,mask,dyed,white,x:x0,y:y0,w,h};
    });
    covers.set(material,done);
    return done;
  }
  // Real dyes are never a pure black or a full white.
  const pigment=(color,suede)=>rgb(color).map(c=>linear(c)*(suede?.80:.86)+(suede?.0075:.0045));
  let dressed='';
  function dye(material,color) {
    const parts=upholster(material),key=material+color;
    if(key!==dressed) {
      const [r,g,b]=pigment(color,material==='alcantara').map(v=>v*TONE/DYED);
      for(const {layer,image,mask,dyed,white} of parts) {
        const out=new Uint32Array(image.data.buffer);
        for(let n=0;n<out.length;n++) {
          if(!mask[n]) continue;
          const a=dyed[n],s=white[n]*TONE/WHITE,x=a*r+s,y=a*g+s,z=a*b+s*1.02;
          out[n]=mask[n]<<24|tone[z<LEVELS?z|0:LEVELS]<<16|tone[y<LEVELS?y|0:LEVELS]<<8|tone[x<LEVELS?x|0:LEVELS];
        }
        layer.putImageData(image,0,0);
      }
      dressed=key;
    }
    return parts;
  }

  // Leather that keeps its original color still needs pores in the close views.
  let hide;
  function plainHide() {
    if(hide) return hide;
    const tile=grain('leather');
    hide=[[0,0,N,480],[60,860,1140,394]].map(([x0,y0,w,h])=>{
      const layer=sheet(w*S,h*S,true);
      layer.scale(S,S);layer.drawImage(photo,-x0,-y0,N,N);
      const image=layer.getImageData(0,0,w*S,h*S),out=image.data,skip=stencil(x0,y0,w,h,S,fillGrips);
      for(let r=0;r<h*S;r++) {
        const y=y0+(r+.5)/S;
        survey(x0,y,w*S,y0>0);
        for(let c=0;c<w*S;c++) {
          const n=r*w*S+c,i=n*4,v=out[i+1];
          if(row.z[c]<0) {out[i+3]=0;continue;}
          if(skip[n]===255||v>104||row.v[c]>172) {out[i+3]=0;continue;}
          const g=pick(tile,row.v[c]*2.75+row.u[c]*.35,row.u[c]*2.75);
          const gain=1+.17*clamp(g,-1.8,2)*(1-step(74,104,v));
          out[i]*=gain;out[i+1]*=gain;out[i+2]*=gain;out[i+3]=255-skip[n];
        }
      }
      layer.putImageData(image,0,0);
      return {canvas:layer.canvas,x:x0,y:y0,w,h};
    });
    return hide;
  }

  // The twelve o'clock mark: under the lacquer on carbon, a leather band otherwise.
  let band,bandKey;
  function stripe(color,finish) {
    const key=color+finish;
    if(key===bandKey) return band;
    const [cx,start,end]=m.stripe, x0=cx-34,y0=start-16,w=68,h=end-start+32;
    const dyes=pigment(color,false), gloss=finish==='gloss', tile=m.carbon?null:grain('leather');
    const layer=sheet(w*S,h*S),image=layer.createImageData(w*S,h*S),out=image.data;
    for(let r=0;r<h*S;r++) {
      const y=y0+(r+.5)/S;
      survey(x0,y,w*S,false);
      for(let c=0;c<w*S;c++) {
        const x=x0+(c+.5)/S,i=(r*w*S+c)*4;
        const side=23-2*clamp((y-start)*2/(end-start)-1,-1,1)-abs(x-cx);
        if(side<-5||row.z[c]<0) continue;
        const nx=row.x[c],ny=row.y[c],nz=max(.05,row.z[c]),A=nx/nz,B=ny/nz,f=1-nz;
        let a=(.22+.72*max(0,(ny*-.56+nz*.77+.2)/1.2)+.10*nz)*(.42+.58*sqrt(nz)),b;
        if(m.carbon) {
          b=gloss?studio(A+drift(x*.42,y*.42)*.010,B+drift(x*.42+90,y*.42+40)*.010)*min(.30,.042+.958*f**5)
            :.0085+.034*bell((B+.62)/.72)+.05*f**4;
          a*=1+.03*random(c,r);
        } else {
          const g=pick(tile,row.v[c]*2.75,row.u[c]*2.75);
          a*=1+.07*g;b=(.0075+.05*bell((B+.78)/.62)+.05*f**4)*max(.2,1+.4*g);
        }
        // A fine joint on both sides. Leather also turns down into it.
        const joint=m.carbon?1.5:3.4, dark=step(0,joint,side);
        a*=mix(m.carbon?.35:.22,1,dark);b*=mix(m.carbon?.8:.2,1,dark);
        for(let k=0;k<3;k++) out[i+k]=expose(dyes[k]*a+b);
        out[i+3]=255*(side>=0?1:(m.carbon?0:.55)*(1+side/5))+.5;
        if(side>=0&&side<.5) out[i+3]=255*max(.5,side*2);
        if(side<0) out[i]=out[i+1]=out[i+2]=6;
      }
    }
    layer.putImageData(image,0,0);
    bandKey=key;
    return band={canvas:layer.canvas,x:x0,y:y0,w,h};
  }

  /* ---- Thread --------------------------------------------------------- */
  // Laid at even distances along the real inner lip and mirrored around the
  // measured centerline. Each stitch crosses the joint and pulls the hide in.
  function stitchPath(d) {
    const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
    guide.setAttribute('d',d);
    const length=guide.getTotalLength(), count=round(length/8.6), points=[];
    for(let k=0;k<=count;k++) points.push(guide.getPointAtLength(k*length/count));
    const over=new Path2D(),under=new Path2D(),pins=new Path2D();
    for(let k=0;k<count;k++) {
      const a=points[k],b=points[k+1],l=Math.hypot(b.x-a.x,b.y-a.y);
      const nx=(a.y-b.y)/l,ny=(b.x-a.x)/l,at=(t,n)=>[mix(a.x,b.x,t)+nx*n,mix(a.y,b.y,t)+ny*n];
      const p=at(.06,.6),q=at(.80,9.2),c=at(.30,6.4);
      over.moveTo(...p);over.quadraticCurveTo(...c,...q);
      const s=at(.80,9.2),e=at(1.62,9.7);
      under.moveTo(...s);under.lineTo(...e);
      pins.moveTo(q[0]+1.5,q[1]);pins.arc(q[0],q[1],1.5,0,7);
    }
    return {over,under,pins,joint:new Path2D(d)};
  }
  let threads;
  function sew(g,{over,under,pins,joint},color,flip) {
    const tint=rgb(color);
    const shade=(gain,lift=0)=>{
      // Follow the wheel's own light from top to bottom.
      const paint=g.createLinearGradient(0,295,0,985);
      for(const [stop,light] of [[0,.78],[.13,1],[.33,.80],[.5,.66],[.8,.95],[1,.82]]) {
        paint.addColorStop(stop,'rgb('+tint.map(c=>round(min(255,(c*.94+9)*light*gain*1.12+lift))).join(',')+')');
      }
      return paint;
    };
    const line=(path,width,paint)=>{g.lineWidth=width;g.strokeStyle=paint;g.stroke(path);};
    g.save();
    g.lineCap='round';g.lineJoin='round';
    // The two edges of the hide meet in a dark joint with a soft puckered lip.
    g.globalCompositeOperation='source-atop';
    line(joint,15,'rgba(0,0,0,.08)');line(joint,7,'rgba(0,0,0,.22)');line(joint,2.2,'rgba(0,0,0,.72)');
    g.save();g.translate(flip?-.5:.5,1.1);line(over,4.4,'rgba(0,0,0,.42)');line(under,4.0,'rgba(0,0,0,.38)');g.restore();
    g.fillStyle='rgba(0,0,0,.62)';g.fill(pins);
    g.globalCompositeOperation='source-over';
    for(const [path,size] of [[under,.86],[over,1]]) {
      line(path,3.5*size,shade(.40));line(path,2.8*size,shade(.84));
      // Plies twist around each other. They catch the light one after another.
      g.save();g.lineCap='butt';g.setLineDash([.75,1.15]);line(path,2.5*size,shade(.60));g.restore();
      g.save();g.translate(flip?.36:-.36,-.5);line(path,.95*size,shade(1.12,46));g.restore();
    }
    g.restore();
  }

  // Remap the lower arc with a smooth transition at the lower spoke. Only
  // alternate shapes are reprojected. The catalog silhouette stays unwarped.
  let map;
  function reshape(g) {
    if(!map) {
      map=[];
      for(let c=0;c<W;c++) {
        const x=(c+.5)/S-.5, at=k=>{
          k=clamp(k,0,N-1);
          let last=N-1;
          while(last>875&&pixels[(last*N+k)*4+3]<132) last--;
          return last;
        };
        const i=floor(x),a=at(i),b=at(i+1);
        if(min(a,b)<=875) continue;
        const last=mix(a,b,x-i),dx=x-625,delta=last-1152;
        const flatten=(delta+sqrt(delta*delta+37*37))*.5;
        const target=m.shape==='flat'?628+sqrt(max(0,611**2-dx*dx)):last-flatten;
        const move=clamp(last-target,-88,90)*step(0,1,(last-875)/177);
        map.push({c,move,end:last-move});
      }
    }
    const start=804,h=(N-start)*S;
    const image=g.getImageData(0,start*S,W,h),source=new Uint8ClampedArray(image.data),out=image.data;
    for(const {c,move,end} of map) for(let r=0;r<h;r++) {
      const y=start+r/S,sy=r+S*move*step(0,1,(y-start)/(end-start)),u=floor(sy),t=sy-u;
      const n=(u*W+c)*4,o=n+W*4,i=(r*W+c)*4;
      const p=source[n+3]||0,q=source[o+3]||0,alpha=mix(p,q,t);
      out[i+3]=alpha;
      if(alpha) for(let k=0;k<3;k++) out[i+k]=((source[n+k]||0)*p*(1-t)+(source[o+k]||0)*q*t)/alpha;
    }
    g.putImageData(image,0,start*S);
  }

  /* ---- Picture -------------------------------------------------------- */
  const drawSwitches=createSwitches(m);
  const place=(g,l)=>{
    if(!m.photoMask) g.imageSmoothingEnabled=false;         // layers match the picture pixel for pixel
    g.drawImage(l.canvas,l.x,l.y,l.w,l.h);
    g.imageSmoothingEnabled=true;
  };
  let master,ready=false,last='';
  function prepare() {
    if(ready) return;
    makeCloud();
    if(!m.photoMask) {inflate();trace();makeFolds();}
    prepareGrips();
    ready=true;
  }
  function present() {
    show.setTransform(1,0,0,1,0,0);
    // Halving with plain filtering averages each 2 x 2 block exactly.
    show.imageSmoothingEnabled=true;show.imageSmoothingQuality='low';
    show.clearRect(0,0,canvas.width,canvas.height);
    show.drawImage(master.canvas,0,0,canvas.width,canvas.height);
  }
  function draw(st,pad) {
    const key=JSON.stringify(st);
    if(key===last) return;
    prepare();
    const grips=dye(st.material,st.grip);
    if(m.photoMask) {
      // Keep the customer's exact spokes, buttons, hub and display.
      show.imageSmoothingQuality='high';
      show.clearRect(0,0,N,N);show.drawImage(photo,0,0,N,N);
      grips.forEach(l=>place(show,l));
      last=key;
      return;
    }
    if(!master) {master=sheet(W);master.scale(S,S);}
    const g=master;
    g.clearRect(0,0,N,N);
    g.drawImage(photo,0,0,N,N);
    // New materials stay inside the plate's own antialiased silhouette.
    g.globalCompositeOperation='source-atop';
    (m.carbon?carbon(st.finish==='matte'?'matte':'gloss'):plainHide()).forEach(l=>place(g,l));
    if(st.stripe&&m.stripe) place(g,stripe(st.stripe,m.carbon&&st.finish!=='matte'?'gloss':'matte'));
    grips.forEach(l=>place(g,l));
    // The hub sits proud of the spokes. Its shadow stays on the wheel, while
    // switch pods and the cover may reach past the plate's outline.
    const [cx,cy,w,h]=m.pad, scale=max(w,h)/586;
    const cover=m.form ? [cx-627*scale,cy-627*scale,N*scale,N*scale] : [cx-w*1.05,cy-h*1.069,w*2.105,h*2.096];
    g.save();
    g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=9*S;g.shadowOffsetY=3*S;
    g.drawImage(pad,...cover);
    g.restore();
    g.globalCompositeOperation='source-over';
    g.imageSmoothingEnabled=false;
    drawSwitches?.(g);
    g.imageSmoothingEnabled=true;
    g.drawImage(pad,...cover);
    threads=threads||m.seams.map(stitchPath);
    mirrored(g,(c,right)=>threads.forEach(t=>sew(c,t,st.stitch,right)));
    if(st.shape!==m.shape&&m.shape!=='square') reshape(g);
    present();
    last=key;
  }
  // Show as many pixels as the current view can use. The full wheel is scaled
  // down here, because browsers thin out fine patterns when they do it in CSS.
  draw.sharpen=size=>{
    if(m.photoMask) return;
    const w=size>N*1.05?W:N;
    if(canvas.width===w) return;
    canvas.width=canvas.height=w;
    if(last) present();
  };
  draw.image=()=>(master?master.canvas:canvas);
  return draw;
}
// Conservative near-duplicate recognition. The signatures represent a particular
// camera view, not interchangeable vehicles with a similar rim silhouette.
function wheelPhotoSignature(source) {
  const width=source?.naturalWidth ?? source?.width, height=source?.naturalHeight ?? source?.height;
  if(!(Math.min(width,height)>=96)) return null;
  const size=240, canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx) return null;
  function raster(x,y,w,h,n){
    ctx.fillStyle='#fff';ctx.fillRect(0,0,n,n);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source,x,y,w,h,0,0,n,n);
    const bytes=ctx.getImageData(0,0,n,n).data;
    const gray=new Uint8Array(n*n);
    for(let i=0;i<gray.length;i++) gray[i]=(bytes[4*i]+2*bytes[4*i+1]+bytes[4*i+2])>>2;
    return gray;
  }
  // Use a robust dark-object bounding box so white padding and small
  // off-centre crops do not change the comparison.
  const a=raster(0,0,width,height,size), hist=a.slice().sort();
  const dark=hist[Math.floor(a.length*.025)], light=hist[Math.floor(a.length*.75)];
  if(light-dark<85 || light<145) return null;
  const threshold=.6*dark+.4*light;
  const rows=new Uint16Array(size), cols=new Uint16Array(size);
  for(let i=0;i<a.length;i++) if(a[i]<threshold){
    rows[Math.floor(i/size)]++;cols[i%size]++;
  }
  const bounds=counts=>{
    let low=0,high=size-1;
    while(low<size && counts[low]<6) low++;
    while(high>low && counts[high]<6) high--;
    return [low,high-low+1];
  };
  const [x,w]=bounds(cols),[y,h]=bounds(rows);
  if(Math.min(w,h)<size*.24) return null;
  const aspect=(w*width)/(h*height);
  // Average equal-area cells explicitly. Large drawImage reductions do not
  // apply the same filter on all graphics backends.
  const b=new Uint8Array(400);
  for(let row=0;row<20;row++)for(let col=0;col<20;col++){
    const left=x+col*w/20, right=x+(col+1)*w/20;
    const upper=y+row*h/20, lower=y+(row+1)*h/20;
    let sum=0;
    for(let j=Math.floor(upper);j<Math.ceil(lower);j++){
      const dy=Math.min(lower,j+1)-Math.max(upper,j);
      for(let i=Math.floor(left);i<Math.ceil(right);i++){
        const dx=Math.min(right,i+1)-Math.max(left,i);
        sum+=a[j*size+i]*dx*dy;
      }
    }
    b[row*20+col]=Math.round(sum*400/(w*h));
  }
  const sorted=b.slice().sort(), lo=sorted[20], hi=sorted[350];
  if(hi-lo<85) return null;
  const values=b.map(v=>Math.max(0,Math.min(15,Math.round(15*(v-lo)/(hi-lo)))));
  return {aspect,values};
}

function matchWheelPhoto(source) {
  let sample;
  try { sample=wheelPhotoSignature(source); } catch { return null; }
  if(!sample) return null;
  const signatures=[
    // BEGIN catalog signatures
    ["REF-T9-03001",1.5766,"//+DIiIRESbe///TEAAAAAABKu79IBequ8u7gQGt9AP///////whPdEf///////+sRuRf////u7u78IXYRQxEAARAAABFUEQAAAAAAIWERMyEZYwWIZIrFESIQFlMrqqtmQxISFcUhKquZEnxxEwz9xhV3hDvewBQO/P80ipRd79AWDf3/Y7mBbv/AKBr9/7GJYo7+kEwl/+/hMxKO7lB/MP/f8xEUrdsAv3Fe3eUQBYdRA+/TEREREAAAABv/+0IRESI0Rorv8="], // 75
    ["REF-T9-03001",1.8333,"//+odVQzIiOf///1M0RDMzIiKP//VCIRERAREBGv+DGN10REb/5AL+Mc/2MiIiO/9QiBr/QRERERGP8TQf8xEDQ0IxFoASAiERCnigNlERAgETIAdXgBSDIgIRAQASRkIAIhEUEQAAAEUhEzERNxE4mQABAXqpEGoS//4AAACbvECeEv/dQAACndwQvzHO3pAAI6/6Et+BTe/iETXP9Bbf4Qj/8xEErGIa7/YRMiEBAREiXf//ISMyESIiIr///9MjNFVVVFv/8="], // 76
    ["REF-OHC-03001",0.9957,"///+pSEBWe//////ohWaqVEq////9xfv///+cG///4Cf//////kH//wU////////YK/1C////////8E/oj7//u3e///iGlPv2FVGU2e//CUkyHQijdUhEp9iIBdjE0VmQRMzERAUQyRWc1EjQQEgZ1IUNmRBIzECUf/kE1ZlMU39BZDP/BElYwHP/AniLv+QAAAa/+Mu9hPP+QABv/wwj/0xL/8gB//BEu//wxbNMAn9UTz///1RAAABEBXf////6EIhEROO//8="], // 89
    ["REF-OHC-20502",1.0622,"////uFM0ev//////xjAkQhNL////+mBt///oFI///7cc/////9Jp//2Rz//////8R7/3Uv///////zNPswr////////BGnCv/rh1VWrf/AUw6lAAeqkQNIwSIAARJd3dhTQgATACQQPczoVmQwEwAzIG/M/JdlEAQI/tIb/9Q97pAWCO7pI1ZEnu6QSxTu7oMzON3dQJ5Aru7cqs3d2RLvogvu7d3d3bMn7+N37curvMx4HO/8UxEUVlEiQ67v/9hUVERFRWve4="], // 155
    ["REF-OHC-07003",1.0476,"7u//uHl1e////+7vxkIjISE8///u6iAnveyDAJ//7qAZ/////6AZ/+wSv//////8Ad/kF////////zBfsBz////////SG2C///+4i////Qcy7/7GOJFJvN0DEUSHM53GEAEAEgATc0q6qXEAACMAFEJLyppxAAAUIHmHSJqWInrcBWCu7qSKkxr/+wegbu7oNVOO7+Ya0xju7Wqmzu6gPtgBbd192N7pEH7dMVvtUyTe0xPe7tQjRCMzMiJd7+3chEMiMzRp7v8="], // 163
    ["REF-OHC-12004",0.9128,"///+hCmrzv//////cjRWVXrf////5BOM3tpBWe///lJN////+hN+//hXv/////+yOv/jRf//////9RO/kyj///////0gX1N//+lTWv//0hxD79lDIAAjRHIYQoMQH+IAAkESJUIQARuWIQETURRDIQGbrLgB3/kUYztzrNphAe/6FKNLoyIgAAT/+RLjR+YyEAAK//UU9zPOhBAADv/SO/syPf9xAAb+U5//giS/9QAAZln///oyV3MjRni/////62RVWK3///8="], // 177
    ["REF-OHC-81006",1.0343,"////xjMzbP//////xiABEAFs////+hBr7/62Ab///5I9/////9Mr//wy3//////+Jt/3Gf///////5Kvsh3////////BLHHP//7d3u//+xg3/tlBFoIVrf90I1MxAFy2IiNHMzMyNjg2RAAzMzMyESUiERFBIhEjQUYAAEqCETViJHK/MAAGMAXv+Siyj7IBAAEb//Yd4T3/xAIQb//CX/gU7/o+xL/9MZ//cUnIRVS9kxj///oSIyIjIiK/////6EIAACSO//8="], // 188
    ["REF-OHC-90007",1,"////pSETWv//////ogABEAA6////5gBK3e7FAX///mAb7u7d78EH/+kC3////t7+Ia/RCf/////t76A+kAv///zP/t/AGkCN//wSMq/e6QYQ5/7Ei7Yb3p0DASRjNNy8ISVBAgInU3e8ijIlRRISAiBX3cxCARADQThlOMzMJHnFBpBduoRxEzrv9xnxHNunCrSf/+A++hLcqgix7/8hn+9hKrsXov/SFv/u5QFZNoPHAW//7txxEANBASn////u22IQATfv//8="], // 196
    ["REF-OHC-05008",1.0242,"///+lCIiWe//////ogAlUwE6////9hGN///oEX///2Et//7v/9In/+oBr////u/7A6/hEu////7u/xFOkC3/////7v/SKkCv//////7v+wYhne127/53vtoCEQQie92spyAAARAFE8vtvKwwABIQGWa+7c3sd4EDMK/u7u3d7e/7BXB////Lzf7/+AjQLv/ubub//+Et9hXv7l7k//5Qb/4hLP97x//SA+/usRPeYQbtMSv/7tcBAQAAABKP///utSERESNs//8="], // 262
    // END catalog signatures
  ];
  let result=null;
  for(const [sku,ratio,packed] of signatures){
    if(Math.abs(sample.aspect/ratio-1)>.055) continue;
    const bytes=atob(packed), regions=new Uint32Array(16);
    let total=0;
    for(let i=0;i<400;i++){
      const byte=bytes.charCodeAt(i>>1);
      const diff=sample.values[i]-(i%2 ? byte&15 : byte>>4);
      total+=diff*diff;
      regions[Math.floor(i/100)*4+Math.floor((i%20)/5)]+=diff*diff;
    }
    // Reject a local mismatch (e.g. a different hub or bottom spoke) even if
    // the whole-image average is close. Ambiguous models never auto-apply.
    if(total>550 || Math.max(...regions)>95) continue;
    if(result && result!==sku) return null;
    result=sku;
  }
  return result;
}
/*
 * An uncalibrated photo can supply an actual, assembled hub but not a new
 * airbag, LED or switch map. Only the two side grips may change. The merchant
 * reviews this fit before using it. All operations stay in the browser.
 */
function fitWheelPhoto(source) {
  const w=source.naturalWidth||source.width, h=source.naturalHeight||source.height;
  if (Math.min(w,h)<440 || Math.max(w/h,h/w)>2) return {error:'size'};
  const N=1254, S=320;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=S;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S);
  ctx.drawImage(source,0,0,S,S);
  const reduced=ctx.getImageData(0,0,S,S).data;
  const luma=(data,p)=>(data[p]*3+data[p+1]*6+data[p+2])/10;
  const columns=new Uint16Array(S),rows=new Uint16Array(S);
  const subject=new Uint8Array(S*S);
  let border=0;
  for(let y=0;y<S;y++) for(let x=0;x<S;x++) {
    const lum=luma(reduced,(y*S+x)*4);
    if(lum<155)subject[y*S+x]=1;
    if((x===0||x===S-1||y===0||y===S-1) && lum<183) border++;
  }
  // Isolate the largest dark component. Detached captions and small marks
  // on the background must not displace the estimated center of the rim.
  let largest=[];
  for(let seed=0;seed<subject.length;seed++) {
    if(!subject[seed])continue;
    const group=[seed];
    subject[seed]=0;
    for(let j=0;j<group.length;j++){
      const n=group[j],x=n%S;
      for(const next of [n-1,n+1,n-S,n+S]){
        if(subject[next] && Math.abs(next%S-x)<2){
          subject[next]=0;group.push(next);
        }
      }
    }
    if(group.length>largest.length)largest=group;
  }
  for(const i of largest){columns[i%S]++;rows[Math.floor(i/S)]++;}
  const bounds=arr=>{
    let a=0,b=S-1;
    while(a<b && arr[a]<5) a++;
    while(b>a && arr[b]<5) b--;
    return [a,b];
  };
  const [left,right]=bounds(columns),[top,bottom]=bounds(rows);
  const width=(right-left+1)*w/S, height=(bottom-top+1)*h/S;
  if(border>10 || left<1 || right>S-2 || top<1 || bottom>S-2 ||
     Math.min(width,height)<375 || width<w*.48 || height<h*.48) return {error:'crop'};
  const ratio=height/width;
  const square=ratio>=.60 && ratio<=.79;
  if(!square && (ratio<.875 || ratio>1.055)) return {error:'angle'};

  // Normalize to a common width, without stretching the original silhouette.
  canvas.width=canvas.height=N;
  const factor=1200/width;
  const tx=N/2-(left+right+1)/2*w/S*factor;
  const ty=N/2-(top+bottom+1)/2*h/S*factor;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,N,N);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(source,tx,ty,w*factor,h*factor);
  const pixels=ctx.getImageData(0,0,N,N).data;
  const lum=(x,y)=>luma(pixels,(Math.round(y)*N+Math.round(x))*4);
  const fraction=(x1,y1,x2,y2,pred)=>{
    let total=0,n=0;
    for(let y=y1;y<y2;y+=5)for(let x=x1;x<x2;x+=5){total++;if(pred(lum(x,y)))n++;}
    return n/total;
  };
  // Require a light, open upper gap and a mostly dark finished center. The
  // test intentionally declines pale hubs, large center emblems and raw metal.
  if(square) {
    // Verify straight top and bottom rails and the opening above the switches.
    const crown=627-600*ratio,lower=627+600*ratio;
    if(fraction(386,crown+12,868,crown+63,l=>l<146)<.89 ||
       fraction(396,lower-58,858,lower-12,l=>l<146)<.9 ||
       fraction(390,crown+133,864,crown+197,l=>l>179)<.85)return {error:'angle'};
  } else if(fraction(424,250,830,391,l=>l>179)<.81)return {error:'angle'};
  if(fraction(458,498,796,791,l=>l>136)>.20 ||
     fraction(484,547,770,757,l=>l<137)<.83)return {error:'hub'};
  // A facing rim should have dark rubber/leather around nearly all angles.
  let arc=0,diff=0;
  for(let i=0;!square && i<96;i++) {
    const angle=i*Math.PI/48,co=Math.cos(angle),si=Math.sin(angle);
    let hits=0;
    for(let r=475;r<=610;r+=7) {
      if(lum(627+co*r,627+si*r*height/width)<151)hits++;
    }
    if(hits>=7)arc++;
  }
  for(let y=160;y<1100;y+=10) for(let x=81;x<542;x+=10){
    if((lum(x,y)<145)!==(lum(N-1-x,y)<145))diff++;
  }
  if((!square&&arc<90) || diff>505)return {error:'angle'};

  // Locate each lateral outer edge independently. Infer the width of the
  // grip from unoccluded rows above/below each spoke. Never paint the hub.
  const mask=new Uint8ClampedArray(N*N*4);
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ease=v=>(v=clamp(v),v*v*(3-2*v));
  const a=square?404:352,b=square?855:920;
  for(const flip of [false,true]) {
    const pos=d=>flip?N-1-d:d;
    const widths=[],lines=[];
    for(let y=a;y<b;y++){
      let start=0;
      while(start<171&&lum(pos(start),y)>154)start++;
      if(start>=171)continue;
      let end=start+45;
      while(end<311 && (lum(pos(end),y)<169 || lum(pos(end+4),y)<169))end++;
      if((y<520||y>(square?700:803))&&end-start>75&&end-start<183)widths.push(end-start);
      lines.push({y,start,end});
    }
    if(lines.length<b-a-16 || widths.length<44)return {error:'angle'};
    widths.sort((x,y)=>x-y);
    const thickness=Math.min(140,Math.max(86,widths[Math.floor(widths.length*.37)]));
    let coverage=0;
    for(const {y,start,end} of lines) {
      const limit=Math.min(end,start+thickness,184+Math.max(0,Math.abs(y-640)-142)*.44);
      for(let d=start;d<limit;d++){
        const x=pos(d), k=4*(y*N+x), brightness=luma(pixels,k);
        // Cut each end along a radial join instead of a horizontal band.
        const across=(d-start)/Math.max(1,limit-start);
        const join=(square?30:56)*across+5;
        const fade=ease((y-a-join)/3)*ease((b-y-join)/3);
        const strength=fade*ease((d-start)/4)*ease((limit-d)/10)*ease((165-brightness)/60);
        mask[k+3]=Math.round(255*strength);
        coverage+=strength;
      }
    }
    if(coverage<(square?25500:31800))return {error:'angle'};
  }
  return {photo:canvas, model:{photoMask:mask,squarePhoto:square,name:'Grip preview',shape:'photo',seams:[]}};
}

async function readWheelImage(url) {
  const image=new Image();
  image.crossOrigin='anonymous';
  image.src=url;
  await image.decode();
  return image;
}

// Editor and offline tester use the same fitting rules and preview renderer
// as the product page. The input is an already decoded local image.
async function inspectWheelImage(source,canvas,asset,forcePhoto=false) {
  const sku=forcePhoto?null:matchWheelPhoto(source);
  const known=MODELS.find(item=>item.sku===sku);
  const fit=known?null:fitWheelPhoto(source);
  if(fit?.error)return fit;
  const m=known||fit.model;
  const [photo,samples,leather]=await Promise.all([
    known?asset(m.id):fit.photo, asset('materials'),known?asset('nappa'):null
  ]);
  canvas.width=canvas.height=1254;
  const draw=createWheel(canvas,photo,samples,m);
  const cover=document.createElement('canvas');
  cover.width=cover.height=1254;
  const state={shape:m.shape,material:'perf-leather',grip:'#c72d2c',stitch:'#d35a38',
    finish:'gloss',logo:false,cover:'cover-leather',stripe:null};
  if(known)createCover(cover,leather,leather)(state,m);
  const paint=(grip,material)=>draw({...state,grip,material},cover);
  paint(state.grip,state.material);
  return {kind:known?'model':'photo',sku,name:m.name,paint};
}
// WordPress reuses the existing checked radios. The preview has no named fields.
window.RefitialPreview = {
  readImage: readWheelImage,
  inspect: inspectWheelImage,
  names: Object.fromEntries(MODELS.map(m=>[m.sku,m.name])),
  async mount({ root, sku, baseUrl, photoUrl }) {
    let fit;
    if (sku==='PHOTO' || sku==='AUTO') {
      if (!photoUrl) throw new Error('No featured image');
      const source=await readWheelImage(photoUrl);
      if (sku==='AUTO') {
        sku=matchWheelPhoto(source);
        if (!sku) return false;
      } else {
        fit=fitWheelPhoto(source);
        if (fit.error) return false;
      }
    }
    const m = fit?.model || MODELS.find(model => model.sku === sku);
    const box = root.closest('#refitial-customizer');
    if (!m || !box) throw new Error('No matching Refitial model or customizer');

    const locale = document.documentElement.lang.toLowerCase().split(/[-_]/)[0];
    const copy = ({
      de: ['Ansicht', 'Lenkrad', 'Griff', 'Oben', 'Kappe', 'Beheizt', 'Beispiel · Tasten je nach Ausstattung', 'Tasten antippen zum Vergrößern'],
      fr: ['Vue', 'Volant', 'Prise', 'Haut', 'Cache', 'Chauffant', 'Aperçu · Commandes selon la finition', 'Touchez les commandes pour agrandir']
    })[locale] || ['View', 'Wheel', 'Grip', 'Top', 'Cover', 'Heated', 'Installed view · Controls vary by trim', 'Tap controls to zoom'];

    const events = new AbortController();
    const options = { signal: events.signal };
    const photoCaption=({
      de:'Produktfoto · Nur Griffmaterial und -farbe in der Vorschau',
      fr:'Photo produit · Aperçu de la matière et de la couleur des poignées'
    })[locale] || 'Product photo · Preview shows grip material and color only';
    const hints = ({
      de: ['Quadratische Form in der Vorschau', 'LED-Anzeige ohne Markierung', 'Leder ohne Carbon-Finish'],
      fr: ['Aperçu du volant carré', 'Écran LED sans repère', 'Cuir sans finition carbone']
    })[locale] || ['Square wheel shown', 'LED display shown without stripe', 'Leather wheel shown without carbon'];
    let render;

    function readState() {
      const fields = {};
      for (const radio of box.querySelectorAll('input[type=radio][data-step-key]:checked:enabled')) {
        fields[radio.dataset.stepKey] = radio.dataset;
      }
      const cover = fields['airbag-cover']?.preview;
      const logo = fields['airbag-logo']?.preview ?? cover;
      const stripe = fields.stripe;
      const material = fields['grip-material']?.preview;
      return {
        shape: m.shape === 'square' ? m.shape : fields.shape?.preview || m.shape,
        material: material || (m.smooth ? 'smooth-leather' : 'alcantara'),
        grip: fields['grip-color']?.color || '#111111',
        finish: m.carbon && fields['carbon-finish']?.preview === 'matte' ? 'matte' : 'gloss',
        stitch: fields['stitching-color']?.color || '#111111',
        stripe: m.display || stripe?.preview === 'stripe-none' ? null : stripe?.color || null,
        cover: cover === 'cover-alcantara' ? cover : 'cover-leather',
        logo: logo === 'logo',
        heat: fields.heating?.preview === 'heating-on',
        stripeHidden: m.display && stripe?.color && stripe.preview !== 'stripe-none',
        finishHidden: !m.carbon && fields['carbon-finish']?.preview === 'matte'
      };
    }

    function update(event) {
      const input = event.target;
      if (input.type !== 'radio' || !input.checked) return;
      const key = input.dataset.stepKey;
      try {
        render?.(key);
      } catch (error) {
        events.abort();
        root.parentElement?.classList.remove('rfp-mounted');
        root.remove();
        console.warn('Refitial renderer stopped. Restored original preview.', error);
      }
    }
    box.addEventListener('change', update, options);

    try {
      const load = async file => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = baseUrl + file + '.webp';
        await img.decode();
        return img;
      };
      const [photo, leather, suede, samples] = fit
        ? [fit.photo, null, null, await load('materials')]
        : await Promise.all([m.id, 'nappa', 'suede', 'materials'].map(load));

      function add(parent, tag, className, text) {
        const el = document.createElement(tag);
        el.className = className;
        if (text) el.textContent = text;
        parent.append(el);
        return el;
      }
      const panel = add(root, 'div', 'rfp-panel');
      panel.dataset.shape = m.shape;
      const scene = add(panel, 'div', 'rfp-scene');
      const wheel = add(scene, 'canvas', 'rfp-wheel');
      const pad = add(scene, 'canvas', 'rfp-cover');
      for (const c of [wheel, pad]) {
        c.width = c.height = 1254;
        c.setAttribute('role', 'img');
      }
      const heated = add(scene, 'span', 'rfp-heated', copy[5]);
      const controls = add(panel, 'div', 'rfp-views');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', copy[0]);
      const views = fit ? ['full','grip'] : ['full', 'grip', 'top', 'cover'];
      const buttons = views.map((name, i) => {
        const button = add(controls, 'button', 'rfp-view', copy[i+1]);
        button.type = 'button';
        button.dataset.view = name;
        button.addEventListener('click', () => view(name), options);
        return button;
      });
      const note = add(panel, 'small', 'rfp-note', copy[6]);
      note.setAttribute('aria-live', 'polite');
      let hint;
      if (!fit) addSwitchZoom(scene,m,(x,y)=>{
        wheel.style.setProperty('--rfp-x', (50-100*x)+'%');
        wheel.style.setProperty('--rfp-y', (50-100*y)+'%');
        view('controls');
        buttons[0].focus({preventScroll:true});
      },locale);
      wheel.addEventListener('click',()=>{
        if(panel.dataset.view==='controls') view('full');
      },options);
      function caption() {
        if (fit) { note.textContent=photoCaption;return; }
        const prefix=hint || (panel.dataset.view==='full' ? copy[7] : '');
        note.textContent=prefix ? prefix+' · '+copy[6] : copy[6];
      }
      function view(name) {
        panel.dataset.view = name;
        for (const button of buttons) {
          button.setAttribute('aria-pressed', String(button.dataset.view === name));
        }
        sharpen();
        wheel.setAttribute('aria-label', m.name + ' · ' + (name==='controls'?copy[6]:copy[views.indexOf(name)+1]));
        caption();
      }
      const drawPad = fit ? null : createCover(pad, leather, suede);
      const draw = createWheel(wheel, photo, samples, m);
      render = key => {
        const state = readState();
        if (fit) {
          if (!key || key==='grip-color' || key==='grip-material') {
            draw({material:state.material,grip:state.grip});
          }
          heated.hidden=true;
          return;
        }
        hint = state.stripeHidden ? hints[1] : state.finishHidden ? hints[2] :
          m.shape === 'square' ? hints[0] : null;
        caption();
        drawPad(state, m);
        draw(state, pad);
        heated.hidden = !state.heat;
        panel.classList.toggle('rfp-heat', state.heat);
        pad.setAttribute('aria-label', m.name + ' · ' + copy[4]);
        if (key === 'airbag-cover' || key === 'airbag-logo') view('cover');
        else if (key === 'shape' || key === 'heating') view('full');
        else if (panel.dataset.view === 'cover' && key !== 'stitching-color') view('full');
        else if (panel.dataset.view === 'grip' && (key === 'carbon-finish' || key === 'stripe')) view('top');
        else if (panel.dataset.view === 'top' && (key === 'grip-color' || key === 'grip-material' || key === 'stitching-color')) view('grip');
      };
      // Keep zoomed views and dense screens crisp. The scales match bind.css.
      const zoom = { grip: 3, top: 3.2, controls: 3.5 };
      function sharpen() {
        if (wheel.clientWidth) draw.sharpen(wheel.clientWidth * (zoom[panel.dataset.view] || 1) * (window.devicePixelRatio || 1));
      }
      if (window.ResizeObserver) {
        const watcher = new ResizeObserver(sharpen);
        watcher.observe(wheel);
        events.signal.addEventListener('abort', () => watcher.disconnect());
      }
      view('full');
      render();
      return true;
    } catch (error) {
      events.abort();
      throw error;
    }
  }
};
})();