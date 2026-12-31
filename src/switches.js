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
