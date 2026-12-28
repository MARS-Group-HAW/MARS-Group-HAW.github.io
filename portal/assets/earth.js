const c=document.querySelector('canvas'),g=c.getContext('2d'),im=new Image(),{sin,cos,PI}=Math,D=PI/180,R=553,pts=[]
let lon=4,lat=32*D
function point(x,y){x=(x-lon)*D;y*=D;return [R*cos(y)*sin(x),R*(sin(lat)*cos(y)*cos(x)-cos(lat)*sin(y)),sin(lat)*sin(y)+cos(lat)*cos(y)*cos(x)]}
function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill()}
function draw(){
g.setTransform(1,0,0,1,798,700);g.clearRect(-798,-700,1596,1400)
for(let r of [580,644]){g.beginPath();g.arc(0,0,r,0,PI*2);g.strokeStyle='#779ded55';g.lineWidth=1.4;g.setLineDash(r===580?[2,9]:[]);g.stroke()}
let col=g.createRadialGradient(-180,-220,40,0,0,R);col.addColorStop(0,'#ffffff');col.addColorStop(.8,'#e1edff');col.addColorStop(1,'#b1cefd');g.shadowColor='#3272ca40';g.shadowBlur=65;dot(0,0,R,col);g.shadowBlur=0
g.strokeStyle='#749fdf60';g.lineWidth=1.2;g.beginPath()
for(let i=-180;i<=180;i+=15){for(let k=0;k<2;k++){if(k&&Math.abs(i)>90)continue;let on=false;for(let t=-180;t<=180;t+=2){if(!k&&Math.abs(t)>90)continue;let [x,y,z]=k?point(t,i):point(i,t);if(z>0){on?g.lineTo(x,y):g.moveTo(x,y)}on=z>0}}}g.stroke()
for(let [a,b,v] of pts){let [x,y,z]=point(a,b);if(z>0)dot(x,y,1.35+z*1.7,v>.73?'#658fe0':v>.36?'#326ad1':'#164bb7')}
const cities=[[10,53.55],[-74,40],[-63,45],[-46,-23],[18,-34],[37,-1],[55,25],[78,28],[30,60],[-17,14],[-9,39],[31,30],[3,6],[24,38],[69,42],[-97,33],[114,22],[140,36],[152,-33],[-123,49],[103,1],[-70,-34]].map(p=>point(...p))
for(let [i,j] of [[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,9],[0,10],[0,8],[0,1],[9,3],[3,4],[5,4],[11,5],[7,6],[1,10],[8,14],[12,11],[10,12],[13,6],[1,15],[16,17],[16,18],[18,20],[19,15],[21,3],[17,19],[7,20],[14,16]]){
let [x,y,z]=cities[i],[a,b,d]=cities[j];if(z<0||d<0)continue
let h=Math.hypot(a-x,b-y)*.34;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+a)/2+Math.sign(a-x)*(b-y)*.17,(y+b)/2-h,a,b);g.strokeStyle=i?'#1856c999':'#bf7716';g.lineWidth=i?1.9:3.4;g.stroke()}
cities.forEach(([x,y,z],i)=>{if(z<=0)return;let r=i?8:14;dot(x,y,r*2.7,'#cd871d36');dot(x,y,r+3,'white');dot(x,y,r,'#c7821b')})
}
im.onload=()=>{let m=document.createElement('canvas');m.width=2400;m.height=1200;let ctx=m.getContext('2d');ctx.drawImage(im,0,0);let pixels=ctx.getImageData(0,0,2400,1200).data
for(let y=-89;y<90;y+=.85)for(let x=-180;x<180;x+=.85/cos(y*D))if(pixels[4*(Math.floor((90-y)/.15)*2400+Math.floor((x+180)/.15))])pts.push([x,y,Math.random()]);draw()}
im.src='/portal-assets/land.png'
document.querySelector('#west').onclick=()=>{lon-=30;draw()}
document.querySelector('#east').onclick=()=>{lon+=30;draw()}
let drag=null;c.onpointerdown=e=>{drag=[e.clientX,lon];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){lon=drag[1]-(e.clientX-drag[0])*180/c.clientWidth;draw()}};c.onlostpointercapture=()=>drag=null
