const canvas=document.getElementById('particleCanvas');
const ctx=canvas.getContext('2d');
let particlesArray=[];

function initCanvas(){canvas.width=window.innerWidth;canvas.height=window.innerHeight;}
window.addEventListener('resize',()=>{initCanvas();initParticles();});
initCanvas();

class Particle{
  constructor(){
    this.x=Math.random()*canvas.width;
    this.y=Math.random()*canvas.height;
    this.size=Math.random()*3+1;
    this.speedX=(Math.random()-0.5)*0.7;
    this.speedY=(Math.random()-0.5)*0.7;
    this.color=`rgba(0,255,234,${Math.random()*0.7})`;
  }
  update(){this.x+=this.speedX;this.y+=this.speedY;if(this.x>canvas.width||this.x<0)this.speedX*=-1;if(this.y>canvas.height||this.y<0)this.speedY*=-1;}
  draw(){ctx.fillStyle=this.color;ctx.shadowColor=this.color;ctx.shadowBlur=8;ctx.beginPath();ctx.arc(this.x,this.y,this.size,0,Math.PI*2);ctx.fill();}
}

function initParticles(){
  particlesArray=[];
  const numParticles=Math.floor((canvas.width*canvas.height)/10000);
  for(let i=0;i<numParticles;i++)particlesArray.push(new Particle());
}
initParticles();

function drawLines(){
  for(let i=0;i<particlesArray.length;i++){
    for(let j=i+1;j<particlesArray.length;j++){
      const dx=particlesArray[i].x-particlesArray[j].x;
      const dy=particlesArray[i].y-particlesArray[j].y;
      const distance=Math.sqrt(dx*dx+dy*dy);
      if(distance<120){
        ctx.strokeStyle=`rgba(0,255,234,${1-distance/120})`;
        ctx.lineWidth=0.5;
        ctx.beginPath();
        ctx.moveTo(particlesArray[i].x,particlesArray[i].y);
        ctx.lineTo(particlesArray[j].x,particlesArray[j].y);
        ctx.stroke();
      }
    }
  }
}

function burstParticles(x,y){
  for(let i=0;i<20;i++){
    const p=new Particle();
    p.x=x;p.y=y;p.speedX=(Math.random()-0.5)*5;p.speedY=(Math.random()-0.5)*5;p.size=Math.random()*3+2;
    particlesArray.push(p);
  }
}

function animateParticles(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particlesArray.forEach(p=>{p.update();p.draw();});
  drawLines();
  requestAnimationFrame(animateParticles);
}
animateParticles();

