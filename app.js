import{inertia,initialMomentum,rotation,radius,MIN_RADIUS}from'./physics.js';
import{createView}from'./view3d.js?v=10';
const $=id=>document.getElementById(id);let openness=.75,rpm=60,L=initialMomentum(openness,rpm),angle=0,running=true,demo=false,demoTime=0,last=0;
const fmt=x=>x.toFixed(1);
function readouts(){const s=rotation(openness,L);$('opening').textContent=(openness*100).toFixed(0)+'%';$('initialRpm').textContent=rpm+' rpm';$('arms').value=openness;for(const[id,v]of [['speed',s.rpm],['inertia',s.I],['omega',s.omega],['momentum',s.L]])$(id).textContent=fmt(v);$('omegaRpm').textContent='（'+fmt(s.rpm)+' rpm）';$('inertiaBar').style.width=(s.I/inertia(1)*100)+'%';$('omegaBar').style.width=(s.omega/(L/inertia(0))*100)+'%';$('equation').textContent=`I × ω ＝ ${fmt(s.I)} × ${fmt(s.omega)} ≈ ${fmt(s.L)} kg·m²/s（一定）`;$('play').textContent=running?'一時停止':'再生';$('status').textContent=demo?'腕を自動で開閉中':running?'回転中':'一時停止';$('demo').textContent=demo?'腕の自動開閉を止める':'腕の開閉を自動で試す';draw(s);}
const view=createView($('scene'),()=>readouts());
function draw(s){view.draw(angle,radius(openness),running);$('scene').setAttribute('aria-label',`視点をドラッグで変更できる立体スケーター。腕の開き${Math.round(openness*100)}%、回転速度${fmt(s.rpm)} rpm、角運動量${fmt(s.L)} kg·m²/s`);}
$('viewReset').onclick=()=>view.reset();
function reset(){view.clearTrails();openness=.75;L=initialMomentum(openness,rpm);angle=0;demo=false;demoTime=0;readouts();}
$('arms').oninput=()=>{demo=false;openness=$('arms').valueAsNumber;readouts();};$('rpm').oninput=()=>{rpm=$('rpm').valueAsNumber;reset();};$('play').onclick=()=>{running=!running;readouts();};$('reset').onclick=reset;$('demo').onclick=()=>{demo=!demo;if(demo){demoTime=0;openness=1;running=true;}readouts();};
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(running){if(demo){demoTime+=dt;openness=(1+Math.cos(demoTime*Math.PI/4))/2;}angle=(angle+rotation(openness,L).omega*dt)%(Math.PI*2);}readouts();requestAnimationFrame(frame);}document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;readouts();}});new ResizeObserver(readouts).observe($('scene'));readouts();requestAnimationFrame(frame);
