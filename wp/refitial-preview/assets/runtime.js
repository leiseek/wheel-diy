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
    lower:'M150 976H438L500 1091Q520 1119 574 1119H690Q733 1118 747 1091L801 976H1110V1254H140Z'
  },
  {
    sku:'REF-OHC-12004',id:177,controls:[290,623,209,154],switches:'audi',product:180,name:'Audi A5 / RS5',title:'Carbon Fiber LED Steering Wheel',price:489,shape:'flat',carbon:true,display:true,
    pad:[622,694,232,243],axis:1249,
    grip:'M0 454 L64 409 Q134 365 263 330 L294 523 L248 568 Q201 577 184 672 Q179 700 229 703 L276 957 L256 989 Q227 1043 211 1129 L0 1164Z',
    seams:['M248 344 C244 395 148 436 143 505 Q137 569 194 566','M188 699 C97 749 214 934 248 991'],
    lower:'M152 984L460 918 Q619 1036 786 915L1080 984V1254H152Z'
  },
  {
    sku:'REF-OHC-81006',id:188,controls:[259,692,226,244],product:193,name:'Ford Focus ST / RS',title:'Carbon Fiber LED Steering Wheel',price:549,shape:'flat',carbon:true,display:true,
    pad:[627,710,299,258],axis:1251,
    form:'M346 515 C380 450 876 450 908 515 C934 553 833 869 785 931 Q770 957 718 959 H536 Q485 957 465 931 C417 869 320 553 346 515Z',
    grip:'M0 450 L51 414 Q157 376 206 384 L263 513 L241 555 L238 595 C219 623 187 597 145 686 C123 744 242 715 247 767 L242 790 L288 988 L253 1030 Q214 1054 138 1071 L0 1112Z',
    seams:['M195 393 C182 445 140 447 111 517 Q82 593 167 587','M181 771 Q104 782 163 929 Q185 970 244 1028'],
    lower:'M81 1024H473L554 1115Q574 1135 603 1136H654 Q687 1136 707 1113L770 1029H1167V1254H82Z'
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
 * Refitial 2D material renderer. All paths are in the 1254 px studio plate's space.
 * Only build a surface on first use. Color changes reuse its lighting and depth maps.
 */
function createWheel(canvas, photo, samples, m) {
  'use strict';
  const N = 1254;
  const context = canvas.getContext('2d');
  const buffer = document.createElement('canvas');
  buffer.width = buffer.height = N;
  const ctx = buffer.getContext('2d', {willReadFrequently:true});
  const {abs, sqrt, max, min, sin, cos, floor, round, atan2, asin, PI} = Math;
  const clamp = (v, low=0, high=1) => max(low, min(high, v));
  const exp2 = t => Math.exp(-t*t);
  const smooth = t => (t=clamp(t), t*t*(3-2*t));
  const mix = (a,b,f) => a + (b-a)*f;
  const rgb = color => {
    ctx.fillStyle = '#111111';
    ctx.fillStyle = color;
    const n = parseInt(ctx.fillStyle.slice(1,7),16);
    return [n>>16, (n>>8)&255, n&255];
  };
  function readPlate(image, w=N) {
    ctx.clearRect(0,0,N,N);
    ctx.drawImage(image,0,0,w,w);
    return ctx.getImageData(0,0,w,w).data;
  }
  const pixels = readPlate(photo);
  const atlas = readPlate(samples);
  ctx.imageSmoothingQuality='high';
  const light = readPlate(photo,209);
  const frame = ctx.createImageData(N,N);
  const out = frame.data;

  // Only the surface grain is used from the macro photos. Remove the broad
  // studio light and mirror the samples at the edges to avoid hard tile seams.
  function mirror(u,n) { return n - abs(abs(floor(u))%(2*n)-n); }
  function micro(s,t,leather) {
    const x=mirror(s,592)+16, y=mirror(t,380)+(leather?436:17);
    const i=(x+N*y)*4;
    const local = (atlas[i-20]+atlas[i+20]+atlas[i-N*20]+atlas[i+N*20])*.25;
    return (atlas[i]-local) / (18+local*.6);
  }
  function random(x,y) {
    let h = Math.imul(x,0x1f123bb5) ^ Math.imul(y,0x53a3d35f);
    h = Math.imul(h^(h>>>16),0x45d9f3b);
    return ((h^(h>>>16)) & 65535)/65535-.5;
  }
  function noise(x,y) {
    const i=floor(x), j=floor(y), a=smooth(x-i), b=smooth(y-j);
    return mix(mix(random(i,j),random(i+1,j),a),mix(random(i,j+1),random(i+1,j+1),a),b);
  }
  function studio(x,y) {
    // Bilinear sampling prevents the low-frequency illumination from bleeding
    // pixel-sized steps through pale dyes and specular peaks.
    const u=clamp((x-2.5)/6,0,207.99), v=(y-2.5)/6;
    const k=(floor(v)*209+floor(u))*4, t=u%1;
    return mix(mix(light[k],light[k+4],t),mix(light[k+836],light[k+840],t),v%1);
  }
  function calibratedMask() {
    ctx.clearRect(0,0,N,N);
    ctx.fillStyle = '#fff';
    ctx.fill(new Path2D(m.grip));
    ctx.save();ctx.translate(m.axis,0);ctx.scale(-1,1);
    ctx.fill(new Path2D(m.rightGrip||m.grip));ctx.restore();
    return ctx.getImageData(0,0,N,N).data;
  }
  const gripMask = m.photoMask || calibratedMask();
  const land = i => gripMask[i+3]>127 && pixels[i+3]>127;
  function canPunch(x,y) {
    const i=(round(y)*N+round(x))*4;
    return land(i-32) && land(i+32) && land(i-N*32) && land(i+N*32);
  }
  const grips = new Map();
  // Unwrap the side grips around the wheel and across the rounded cross-section.
  // The local profile widens at the thumb rests and narrows behind each switch.
  function makeGrip(material) {
    const suede = material === 'alcantara', perf = material === 'perf-leather';
    const size = 2*350*1050, offsets = new Uint32Array(size);
    const diffuse = new Float32Array(size), specular = new Float32Array(size);
    let count=0;
    for(let y=180;y<1190;y++) {
      const dy=y-625;
      const span=136+28*exp2((y-380)/80)+22*exp2((y-569)/77);
      for(let side=0;side<2;side++) for(let d=0;d<350;d++) {
        const x=side?1253-d:d;
        const i=(x+y*N)*4;
        if(!pixels[i+3] || !gripMask[i+3]) continue;
        const r=sqrt((624-d)**2+dy*dy);
        const angle=atan2(dy,624-d);
        const across=m.shape==='square'||m.squarePhoto ? (d-10-101*exp2((abs(dy)-345)/98))/85-1 : (617-r)*2/span-1;
        const q=clamp(across,-1,1);
        const u=angle*556, v=(asin(q*.982)+2*(across-q))*span*.5;
        const ambient=studio(x,y);
        const base=clamp(ambient/48,.28,1.32);
        const front=sqrt(1-q*q);
        const sideLight = exp2((q+.33+.15*sin(angle*4))/.4);
        const rough = clamp(pixels[i]-ambient,-20,22);
        let a, b;
        if(suede) {
          // Short fiber contrast, direction changes and soft grazing light.
          const nap=micro(u*1.65,v*1.8,false);
          const patches=noise(u/28,v/16)*.16+noise(u/7,v/5)*.12;
          a=.15+base*.46+front*.24+patches+nap*.17+rough*.004;
          b=base*(21+sideLight*7+nap*16+patches*46)+rough*.61+4;
        } else {
          const grain=micro(v*2+u*.28,u*2,true);
          const shine=exp2((q+.41+.10*sin(angle*5))/.275);
          const band=exp2((q+.50-.15*sin(angle*4))/.09);
          const luster=(36*shine+13*sideLight+10*band)*(1+grain*.6);
          a=.06+base*.33+front*.48+grain*.083;
          b=base*(9+luster+grain*11)+random(x,y)*3;
          if(perf && abs(q)<.94) {
            // Hexagonal punch layout in curved surface coordinates. The inner
            // wall catches the key light on the opposite side to the top bevel.
            const col=round(v/12.9), dv=v-col*12.9;
            const s=u+(col&1)*7.45, du=s-round(s/14.9)*14.9;
            const radius=sqrt(du*du+dv*dv);
            const holeX=x+(side?1:-1)*(du*dy+dv*front*(624-d))/r;
            const holeY=y-(du*(624-d)-dv*front*dy)/r;
            if(radius<5.6 && canPunch(holeX,holeY)) {
              const lit=clamp((du*.87+dv*(side?-.50:.50))/3.3,-1,1);
              const wall=smooth((radius-1.80)/1.28);
              const bevel=exp2((radius-3.16)/.81);
              const cavity=clamp(.034+.042*lit+.51*wall);
              a*=mix(cavity,1,smooth((radius-2.35)/1.85));
              b=b*wall+(1-wall)*(1.8+lit*1.6)+bevel*(6+38*lit)*base;
            }
          }
        }
        if(y<420 || y>940) {
          // Narrow contact shadow where the upholstery folds under the trim.
          const border=!land(i+12)||!land(i-12)||!land(i-12*N)||!land(i+12*N);
          if(border) {a*=.61;b*=.61;}
        }
        offsets[count]=i;
        diffuse[count]=a*(.75+.27*base);
        specular[count++]=b;
      }
    }
    return {offsets, diffuse, specular, count};
  }
  const rollOff = n => n<=210 ? n : 255-45/(1+(n-210)/45);
  function drawGrip(style,color) {
    if(!grips.has(style)) grips.set(style,makeGrip(style));
    const {offsets,diffuse,specular,count}=grips.get(style);
    const dye=rgb(color).map(c=>c*.88);
    for(let k=0;k<count;k++) {
      const i=offsets[k], spec=specular[k], a=diffuse[k], alpha=gripMask[i+3]/255;
      out[i]=mix(pixels[i],rollOff(dye[0]*a+spec*.975),alpha);
      out[i+1]=mix(pixels[i+1],rollOff(dye[1]*a+spec),alpha);
      out[i+2]=mix(pixels[i+2],rollOff(dye[2]*a+spec*1.06),alpha);
    }
  }

  // A satin coat scatters the strip lights. Model an interlaced 2-over-2
  // twill, with separate filament highlights, across the two curved arcs.
  let satin;
  function makeSatin() {
    satin = new Uint8ClampedArray(N*N);
    ctx.clearRect(0,0,N,N);
    ctx.fillStyle='#fff';
    ctx.fill(new Path2D(m.lower));
    ctx.fillRect(0,0,N,417);
    if(m.display) {
      // The lens and LEDs sit above the weave and must survive a finish change.
      ctx.globalCompositeOperation='destination-out';
      ctx.fill(new Path2D('M182 0 H1070 V234 Q1045 280 998 245 C786 62 458 62 250 245 Q192 281 182 234Z'));
      ctx.globalCompositeOperation='source-over';
    }
    const carbon=ctx.getImageData(0,0,N,N).data;
    for(let y=0;y<N;y++) {
      if(y>=417 && y<900) continue;
      const top=y<417, sign=top?-1:1;
      for(let x=0;x<N;x++){
        const n=y*N+x,i=n*4;
        if(!pixels[i+3] || gripMask[i+3] || !carbon[i+3]) continue;
        const ax=x-624, ay=(y-625)*sign;
        const theta=atan2(ax,ay);
        const d=sqrt(ax*ax+ay*ay);
        const q=clamp((d-552)/74,-1,1);
        const u=top?theta*(553+q*12):ax;
        const v=top?asin(q*.964)*68*sign:y-1210+.00029*ax*ax;
        const warp=(u*.995-v*.095)/8.7, weft=(v*.995+u*.095)/8.7;
        const w=floor(warp),f=floor(weft);
        const vertical=((w+f)&3)<2;
        const across=vertical?warp-w:weft-f;
        const along=vertical?weft:warp;
        const thread=sin(across*PI);
        const glint=sin(across*28+.24*sin(along*4))*.12+random(x,y)*.17;
        const lift=.72+.28*abs(sin((along+(vertical?w:f)+.5)*PI*.5));
        const weave=(vertical?39:11)*(.52+.48*thread+glint)*lift;
        const broad=exp2((q-(top?.40:-.39))/.54);
        const exposure=clamp(.5+sqrt(1-q*q)*.51+.1*cos(theta*3.7)+.09*sin(theta*6));
        const soft = 12+weave+broad*(top?23:14)+random(x,y)*3;
        const base = pixels[i], unlit = base>106?0:.27;
        satin[n]=mix(soft*(top?exposure:(.55+.45*exp2((y-1149)/126))),base,unlit);
      }
    }
  }
  function drawCarbon() {
    if(!satin) makeSatin();
    for(let n=0;n<satin.length;n++){
      const c=satin[n],i=n*4;
      if(c) {out[i]=c*.97;out[i+1]=c;out[i+2]=c*1.05;}
    }
  }
  function drawStripe(color,gloss) {
    const dye=rgb(color);
    const [cx,start,end]=m.stripe;
    for(let y=start-4;y<end+4;y++) for(let x=cx-41;x<cx+42;x++) {
      const i=(y*N+x)*4;
      if(!pixels[i+3]) continue;
      const q=clamp((y-start)*2/(end-start)-1,-1,1);
      const edge=23-q*2-abs(x-cx);
      if(edge<-3) continue;
      const light=(.53+sqrt(1-q*q)*.49-.10*q)*(1-.4*exp2((q-.95)*9));
      const refl=gloss?clamp((pixels[i]-109)/134)*.91:exp2((q+.36)*1.86)*.13;
      for(let c=0;c<3;c++) {
        const val=light*dye[c]+6+random(x,y)*4+9*exp2((q+.56)*4);
        const coat=mix(val,246,refl);
        out[i+c]=mix(out[i+c]*(1-.64*exp2(edge/1.93)),coat,smooth(edge+1));
      }
    }
  }

  // Thread is drawn at uniform distances along the actual inner lip. The two
  // alternating passes have an inset, a dyed core and a narrow filament glint.
  // Define the two inner seams on the left in model coordinates and mirror
  // around the measured centerline. This leaves switch groups untouched.
  function stitchPath(d,side) {
    const guide=document.createElementNS('http://www.w3.org/2000/svg','path');
    guide.setAttribute('d',d);
    const len=guide.getTotalLength(), count=round(len/11);
    const path=new Path2D();
    for(let k=0;k<count;k++) {
      const pos=k*len/count;
      const a=guide.getPointAtLength(pos),b=guide.getPointAtLength(pos+len/count*.74);
      const lenAB=Math.hypot(b.x-a.x,b.y-a.y);
      const nx=(a.y-b.y)*side/lenAB,ny=(b.x-a.x)*side/lenAB;
      {
        path.moveTo(a.x+nx*1.7,a.y+ny*1.7);
        path.quadraticCurveTo((a.x+b.x)/2+nx*6,(a.y+b.y)/2+ny*6,b.x+nx*9,b.y+ny*9);
        path.moveTo(a.x+nx*9,a.y+ny*9);
        path.lineTo(b.x+nx*9,b.y+ny*9);
      }
    }
    return {path,guide:new Path2D(d)};
  }
  const threads=m.seams.map(d=>stitchPath(d,1));
  function sew({path,guide},color) {
    ctx.save();
    ctx.lineCap='round';
    ctx.strokeStyle='rgba(0,0,0,.56)';
    ctx.lineWidth=2.7;
    ctx.stroke(guide);
    ctx.lineWidth=5;
    ctx.stroke(path);
    const thread=ctx.createLinearGradient(0,295,0,985);
    const tint=rgb(color);
    for(const [stop,brightness] of [[0,.67],[.13,.97],[.33,.71],[.5,.56],[.8,.91],[1,.76]]){
      thread.addColorStop(stop,'rgb('+tint.map(c=>round(c*brightness)).join(',')+')');
    }
    ctx.strokeStyle=thread;
    ctx.lineWidth=3;
    ctx.stroke(path);
    ctx.strokeStyle='rgba(255,245,230,.32)';
    ctx.lineWidth=.76;
    ctx.translate(-.47,-.7);
    ctx.stroke(path);
    ctx.restore();
  }
  // Remap the lower arc with a smooth transition at the lower spoke. Only
  // alternate shapes are reprojected. The catalog silhouette stays unwarped.
  let map;
  function reshape() {
    if(!map) {
      map=[];
      for(let x=0;x<N;x++){
        let last=N-1;
        while(last>875 && pixels[(last*N+x)*4+3]<132) last--;
        if(last<=875) continue;
        const dx=x-625;
        const delta=last-1152;
        const flatten=(delta+sqrt(delta*delta+37*37))*.5;
        const target=m.shape==='flat' ? 628+sqrt(max(0,611**2-dx*dx)) : last-flatten;
        const move=clamp(last-target,-88,90)*smooth((last-875)/177);
        map.push({x,move,end:last-move});
      }
    }
    const start=804;
    const part=ctx.getImageData(0,start,N,N-start), source=part.data;
    const result=ctx.createImageData(N,N-start);
    result.data.set(source);
    for(const {x,move,end} of map) {
      for(let y=start;y<N;y++) {
        const sy=(y-start)+move*smooth((y-start)/(end-start));
        const u=floor(sy), n=(u*N+x)*4, dest=((y-start)*N+x)*4;
        for(let c=0;c<4;c++) result.data[dest+c]=mix(source[n+c]||0,source[n+N*4+c]||0,sy-u);
      }
    }
    ctx.putImageData(result,0,start);
  }
  const drawSwitches=createSwitches(m);
  let lastStyle='';
  return function draw(st,pad) {
    const key=JSON.stringify(st);
    if(key===lastStyle) return;
    out.set(pixels);
    drawGrip(st.material,st.grip);
    if (m.photoMask) {
      // Keep the customer's exact spokes, buttons, hub and display.
      context.putImageData(frame,0,0);
      lastStyle=key;
      return;
    }
    if(m.carbon && st.finish==='matte') drawCarbon();
    if(st.stripe && m.stripe) drawStripe(st.stripe,m.carbon && st.finish!=='matte');
    ctx.putImageData(frame,0,0);
    drawSwitches?.(ctx);
    const [cx,cy,w,h]=m.pad;
    if(m.form){
      const scale=Math.max(w,h)/586;
      ctx.drawImage(pad,cx-627*scale,cy-627*scale,N*scale,N*scale);
    } else {
      ctx.drawImage(pad,cx-w*1.05,cy-h*1.069,w*2.105,h*2.096);
    }
    threads.forEach(thread=>sew(thread,st.stitch));
    ctx.save();ctx.translate(m.axis,0);ctx.scale(-1,1);
    threads.forEach(thread=>sew(thread,st.stitch));
    ctx.restore();
    if(st.shape!==m.shape && m.shape!=='square') reshape();
    context.clearRect(0,0,N,N);
    context.drawImage(buffer,0,0);
    lastStyle=key;
  };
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