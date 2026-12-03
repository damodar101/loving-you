
const screens=[...document.querySelectorAll(".screen")];
const song=document.getElementById("song");
const burst=document.getElementById("heartBurst");
const card=document.getElementById("photoCard");
const image=document.getElementById("memoryImage");
const caption=document.getElementById("photoCaption");
const number=document.getElementById("photoNumber");
const dots=document.getElementById("progressDots");

const memories=[
 {image:"photo1.jpg",text:"If I could, I'd relive this moment."},
 {image:"photo2.JPG",text:"You make ordinary days feel special."},
 {image:"photo3.jpg",text:"A thousand little reasons to miss you."},
 {image:"photo4.jpg",text:"My favourite place is beside you."},
 {image:"photo5.JPG",text:"Even the smallest moments stay with me."},
 {image:"photo6.jpg",text:"Distance can't make you less special."},
 {image:"photo7.jpg",text:"I wish you were here right now."},
 {image:"photo8.JPG",text:"Until I see you again, my Mutu. ♡"}
];

let current=0,startX=0,startY=0,dragging=false,animationFrame=null;

function show(id){
 screens.forEach(s=>s.classList.toggle("active",s.id===id));
}

function render(){
 const m=memories[current];
 image.onerror=()=>{
   image.onerror=null;
   image.src=`https://placehold.co/700x950/321b2b/ffe8ef?text=Add+${encodeURIComponent("photo"+(current+1)+".jpg")}+to+assets`;
 };
 image.src=m.image;
 caption.textContent=m.text;
 number.innerHTML=`${String(current+1).padStart(2,"0")} <i>/</i> 08`;
 dots.innerHTML=memories.map((_,i)=>`<span class="dot ${i===current?"active":""}"></span>`).join("");
}

function next(){
 if(current<7){current++;render();}
 else show("ending");
}

function prev(){
 if(current>0){current--;render();}
}

function syncMusic(){
 const t=song.paused?"PLAY":"PAUSE";
 document.getElementById("musicToggle").textContent=t;
 document.getElementById("endingMusicToggle").textContent=t;
}

async function playMusic(){
 try{await song.play();}
 catch(e){console.warn("Check that assets/song.mp3 exists and is a valid audio file.");}
 syncMusic();
}

function toggleMusic(){
 if(song.paused)playMusic();
 else{song.pause();syncMusic();}
}

document.getElementById("exploreBtn").addEventListener("click",()=>{
 burst.classList.remove("burst");
 void burst.offsetWidth;
 burst.classList.add("burst");
 playMusic();
 setTimeout(()=>{
   current=0;
   render();
   show("memories");
 },950);
});

document.getElementById("musicToggle").addEventListener("click",toggleMusic);
document.getElementById("endingMusicToggle").addEventListener("click",toggleMusic);

document.getElementById("surpriseBtn").addEventListener("click",()=>{
 show("surprise");
 startParticleReveal();
});

document.getElementById("replayBtn").addEventListener("click",()=>{
 current=0;
 render();
 show("welcome");
});

song.addEventListener("play",syncMusic);
song.addEventListener("pause",syncMusic);

// Swipe-only photo navigation
card.addEventListener("pointerdown",e=>{
 startX=e.clientX;
 startY=e.clientY;
 dragging=true;
 card.setPointerCapture(e.pointerId);
 card.style.cursor="grabbing";
});

card.addEventListener("pointerup",e=>{
 if(!dragging)return;
 const dx=e.clientX-startX;
 const dy=e.clientY-startY;
 dragging=false;
 card.style.cursor="grab";

 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.15){
   card.style.transform=`translateX(${dx>0?24:-24}px) rotate(${dx>0?3:-3}deg)`;
   setTimeout(()=>{
     card.style.transform="";
     dx<0?next():prev();
   },100);
 }
});

card.addEventListener("pointercancel",()=>{
 dragging=false;
 card.style.cursor="grab";
});

render();
syncMusic();

// Slow falling particles form I LOVE YOU MUTU
async function startParticleReveal(){

 const canvas=document.getElementById("particleCanvas");
 const ctx=canvas.getContext("2d");
 const replay=document.getElementById("replayBtn");

 replay.classList.remove("visible");

 if(animationFrame)cancelAnimationFrame(animationFrame);

 if(document.fonts?.ready)await document.fonts.ready;

 const rect=canvas.getBoundingClientRect();
 const dpr=Math.min(window.devicePixelRatio||1,2);
 const w=rect.width,h=rect.height;

 canvas.width=Math.round(w*dpr);
 canvas.height=Math.round(h*dpr);

 ctx.setTransform(dpr,0,0,dpr,0,0);

 const off=document.createElement("canvas");
 const o=off.getContext("2d");

 off.width=Math.round(w);
 off.height=Math.round(h);

 const fontSize=Math.min(w/7.2,76);

 o.fillStyle="#fff";
 o.textAlign="center";
 o.textBaseline="middle";

 o.font=`700 ${fontSize}px "DM Sans", Arial, sans-serif`;
 o.fillText("I LOVE YOU",w/2,h*.43);

 o.font=`700 ${fontSize*1.02}px "DM Sans", Arial, sans-serif`;
 o.fillText("MUTU",w/2,h*.60);

 const data=o.getImageData(0,0,off.width,off.height).data;
 const targets=[];
 const step=w<520?3:4;

 for(let y=0;y<off.height;y+=step){
   for(let x=0;x<off.width;x+=step){
     if(data[(y*off.width+x)*4+3]>80){
       targets.push({x,y});
     }
   }
 }

 const palette=["#ffe4ec","#f39ab7","#e9c7b4","#ffffff","#e8759a"];

 const particles=targets.map((t,i)=>({
   x:Math.random()*w,
   y:-Math.random()*h-Math.random()*400,
   tx:t.x,
   ty:t.y,
   delay:Math.random()*1200,
   r:1.05+Math.random()*.65,
   color:palette[i%palette.length],
   settled:false
 }));

 const extras=Array.from({length:100},()=>({
   x:Math.random()*w,
   y:Math.random()*h,
   vy:.15+Math.random()*.35,
   r:.6+Math.random()*1.1,
   a:.25+Math.random()*.45
 }));

 const start=performance.now();

 function frame(now){

   ctx.clearRect(0,0,w,h);
   const elapsed=now-start;

   for(const p of particles){

     if(elapsed>p.delay){

       const dx=p.tx-p.x;
       const dy=p.ty-p.y;
       const dist=Math.hypot(dx,dy);

       if(dist>1.2){
         p.x+=dx*.045;
         p.y+=dy*.045;
       }else{
         p.settled=true;
       }

     }else{
       // Slower falling speed
       p.y+=0.65;
     }

     ctx.globalAlpha=p.settled?1:.9;
     ctx.fillStyle=p.color;
     ctx.shadowBlur=p.settled?5:9;
     ctx.shadowColor=p.color;

     ctx.beginPath();
     ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
     ctx.fill();
   }

   ctx.shadowBlur=0;

   // Slow decorative background particles
   for(const s of extras){

     s.y+=s.vy;

     if(s.y>h+4){
       s.y=-4;
       s.x=Math.random()*w;
     }

     ctx.globalAlpha=s.a;
     ctx.fillStyle="#f6b8cb";

     ctx.beginPath();
     ctx.arc(s.x,s.y,s.r,0,Math.PI*2);
     ctx.fill();
   }

   ctx.globalAlpha=1;

   if(elapsed>3500){
     replay.classList.add("visible");
   }

   animationFrame=requestAnimationFrame(frame);
 }

 animationFrame=requestAnimationFrame(frame);
}
