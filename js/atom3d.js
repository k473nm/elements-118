(() => {
 let canvas=null,ctx=null,pixelRatio=1,rotationY=.55,rotationX=.28,zoom=1,dragging=false,lastX=0,lastY=0,activeZ=1;
 const colors={dark:{line:"#37d9ef",electron:"#48eaff",nucleus:"#173f59",text:"#8da5b9"},light:{line:"#168ca4",electron:"#008da8",nucleus:"#bfe8ef",text:"#60788c"}};
 function draw(){
  if(!canvas||!ctx||!canvas.isConnected)return;
  const w=canvas.width/pixelRatio,h=canvas.height/pixelRatio,cx=w/2,cy=h/2,theme=document.documentElement.dataset.theme==="light"?"light":"dark",palette=colors[theme];
  ctx.clearRect(0,0,w,h);
  const d=window.ELEMENT_DETAILS?.[activeZ]||{},shells=d.shells||[activeZ],scale=Math.min(w,h)*.0031*zoom;
  const rot=(x,y,z)=>{const cy=Math.cos(rotationY),sy=Math.sin(rotationY),cxr=Math.cos(rotationX),sx=Math.sin(rotationX);const x1=x*cy-z*sy,z1=x*sy+z*cy;return{x:x1,y:y*cxr-z1*sx,z:y*sx+z1*cxr};};
  const project=p=>({x:cx+p.x*scale,y:cy+p.y*scale,z:p.z});
  const maxShell=Math.max(...shells),items=[];
  shells.forEach((amount,index)=>{
   const radius=26+index*25,tilt=index*.43,pointAt=t=>project(rot(Math.cos(t)*radius,Math.sin(t)*radius*.76*Math.cos(tilt),Math.sin(t)*radius*.76*Math.sin(tilt)));
   ctx.beginPath();
   for(let i=0;i<=100;i++){const t=i/100*Math.PI*2,p=pointAt(t);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
   ctx.strokeStyle=palette.line+"88";ctx.lineWidth=1.5;ctx.stroke();
   const shown=Math.min(amount,32);
   for(let j=0;j<shown;j++){const t=(j/shown)*Math.PI*2+index*.21,p=pointAt(t);items.push({x:p.x,y:p.y,z:p.z,r:Math.max(3,5-index*.18)});}
  });
  const grad=ctx.createRadialGradient(cx-9,cy-11,2,cx,cy,20);grad.addColorStop(0,theme==="light"?"#f6ffff":"#a8f7ff");grad.addColorStop(1,palette.nucleus);
  ctx.beginPath();ctx.arc(cx,cy,17,0,Math.PI*2);ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle=palette.line;ctx.stroke();
  items.sort((a,b)=>a.z-b.z).forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=palette.electron;ctx.shadowColor=palette.electron;ctx.shadowBlur=9;ctx.fill();ctx.shadowBlur=0;});
  ctx.fillStyle=palette.text;ctx.font="12px Vazirmatn, sans-serif";ctx.textAlign="center";ctx.fillText("Z = "+activeZ,cx,h-18);
 }
 function animate(){draw();frame=requestAnimationFrame(animate);}
 window.renderAtom3D=z=>{
  activeZ=z;
  canvas=document.getElementById("atomCanvas");if(!canvas)return;
  ctx=canvas.getContext("2d");if(!ctx)return;
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2);pixelRatio=ratio;
  canvas.width=Math.max(1,Math.round((rect.width||360)*ratio));canvas.height=Math.round((rect.width||360)*.58*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const width=canvas.width/ratio,height=canvas.height/ratio;
  // Draw in CSS-pixel coordinates after sizing for high-density screens.
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  draw();
 };
 document.addEventListener("pointerdown",e=>{if(e.target?.id!=="atomCanvas")return;dragging=true;lastX=e.clientX;lastY=e.clientY;e.target.setPointerCapture?.(e.pointerId);});
 document.addEventListener("pointermove",e=>{if(!dragging)return;rotationY+=(e.clientX-lastX)*.009;rotationX+=(e.clientY-lastY)*.009;lastX=e.clientX;lastY=e.clientY;draw();});
 document.addEventListener("pointerup",()=>{dragging=false;});
 document.addEventListener("wheel",e=>{if(e.target?.id!=="atomCanvas")return;zoom=Math.max(.65,Math.min(1.7,zoom+(e.deltaY<0?.08:-.08)));draw();},{passive:true});
 window.addEventListener("resize",()=>{if(canvas?.isConnected)window.renderAtom3D(activeZ);});
 document.addEventListener("click",e=>{if(e.target?.closest(".theme-toggle"))draw();});
})();