function compose({add,label,line,shader,W,H,mono}){
 const bg='radial-gradient(ellipse at 73% 53%,#e0ffbc 0%,#73dcb3 24%,transparent 58%),radial-gradient(ellipse at 12% 78%,#088579,transparent 65%),linear-gradient(130deg,#031e2f,#008d91 56%,#a7eea2)'
 add('Ambient light',0,0,W,H,{background:bg})
 add('Display',84,176,1272,728,{borderRadius:18,backgroundColor:'#061416',boxShadow:'0 62px 78px -18px #021b24cc,0 20px 26px #00181a66'})
 shader(add('Aurora',96,188,1248,704,{borderRadius:9,background:bg}),5)
 add('Notch',653,184,134,21,{backgroundColor:'#061416',borderRadius:'0 0 14px 14px'})
 line(702,194,34,3,'#41575b')
 label('ORBIT',147,231,26,'white',900,-.07)
 ;['Overview','Optics','Studio','Support'].forEach((s,i)=>label(s,480+128*i,233,16,'white',600,0))
 label('EN   /   01',1181,233,15,'#082825',700,0,mono)
 label('DESKTOP SERIES   /   01',190,391,17,'#b8ffdb',700,.035,mono)
 label('PARALLAX',186,462,82,'white',900,-.075)
 label('SPATIAL CAM',186,541,67,'white',900,-.07)
 label('Two lenses. One field of view.',191,659,21,'white',400,-.02)
 label('Capture depth from your desktop.',191,685,21,'white',400,-.02)
 add('Camera',659,341,639,328,{transform:'rotate(-7deg)'})
 add('Contact',752,718,450,35,{background:'radial-gradient(ellipse,#06373877,transparent 70%)',filter:'blur(12px)'})
 label('023',148,818,19,'white',700,0,mono)
 label('01   CLIP ON',432,819,16,'white',700,.02,mono)
 label('02   CALIBRATE',665,819,16,'white',700,.02,mono)
 add('Explore',1062,795,218,57,{borderRadius:40,backgroundColor:'#092e31'})
 label('Explore camera   ↗',1091,807,18,'#dcffdc',600,0)
}

const W=1440, H=1080, layers=[], mono='Courier New'
const poster=document.querySelector('article')
function add(name,x,y,w,h,style={}){
 const el=document.createElement('div')
 el.dataset.layer=name
 for(const [key,val] of Object.entries({left:x,top:y,width:w,height:h,...style})){
 el.style[key]=typeof val==='number' && !['opacity','fontWeight'].includes(key)?val+'px':val
 }
 if(name==='Camera'){const image=new Image();image.src='optic.png';image.alt='Spatial camera';el.append(image)}
 layers.push(el)
 return el
}
function label(s,x,y,size,color='#fff',fontWeight=700,tracking=-.04,fontFamily='Arial',textAlign='left',width=900){
 const el=add(s,x,y,width,size+12,{color,fontSize:size,fontWeight,fontFamily,textAlign,letterSpacing:size*tracking,lineHeight:size+12+'px',whiteSpace:'nowrap'})
 el.textContent=s
 return el
}
function line(x,y,w,h,backgroundColor){return add('Rule',x,y,w,h,{backgroundColor})}
function group(name,start){
 const children=layers.splice(start)
 const el=add(name,0,0,W,H)
 el.append(...children)
 return el
}
// Warp the silhouette first, then mask the monochrome grain to its alpha.
function shader(el,amount,distortion=0,contrast=100,saturation=100,blur=0){
 const grain=amount/100
 
    const warp = distortion ? `<feTurbulence baseFrequency="0.005" numOctaves="2" seed="8" type="fractalNoise" result="flow"/>
      <feDisplacementMap in="SourceGraphic" in2="flow" scale="${distortion}" xChannelSelector="R" yChannelSelector="G" result="warped"/>` : "";
    const source = distortion ? "warped" : "SourceGraphic";
    const texture = grain ? `<feTurbulence type="fractalNoise" baseFrequency=".43" seed="23" result="noise"/>
      <feColorMatrix in="noise" type="saturate" values="0"/>
      <feComponentTransfer result="mono"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
      <feComposite in="mono" in2="${source}" operator="in" result="masked"/>
      <feComposite color-interpolation-filters="sRGB" in="${source}" in2="masked" operator="arithmetic" k2="1" k3="${grain * 2}" k4="${-1.47 * grain}"/>
      <feComponentTransfer><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
      <feComposite in2="${source}" operator="in"/>` : "";
    
 const svg='<svg xmlns="http://www.w3.org/2000/svg"><filter id="fx" x="-20%" y="-20%" width="140%" height="140%">'+warp+texture+'</filter></svg>'
 el.style.filter='blur('+blur+'px) saturate('+saturation+'%) contrast('+contrast+'%) url("data:image/svg+xml,'+encodeURIComponent(svg)+'#fx")'
 return el
}
compose({add,label,line,shader,group,layers,W,H,mono})
poster.append(...layers)
new ResizeObserver(([entry])=>poster.style.transform='scale('+entry.contentRect.width/W+')').observe(poster.parentElement)
