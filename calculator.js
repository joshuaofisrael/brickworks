// Brick calculator for Brickworks. Original code.
// Material-quantity estimates only. Fails closed on unknown/invalid inputs.
// Structural footing/mix/design outputs are held via LEGAL_HOLD_STRUCTURAL (HTML).
(function(){'use strict';
var P={uk:[215,102.5,65,10],usm:[193.7,92.1,57.2,9.5],de:[240,115,71,10],au:[230,110,76,10],ukb:[440,100,215,10],ukb140:[440,140,215,10],cmu:[396.9,193.7,193.7,9.5]};
var $=function(id){return document.getElementById(id);};
var FT2=0.09290304, M3FT3=35.3147, KGLB=2.20462;
function preset(){var p=P[$('std').value];if(!p)return;$('bl').value=p[0];$('bw').value=p[1];$('bh').value=p[2];$('jt').value=p[3];}
function raw(id){var el=$(id);if(!el)return NaN;var v=parseFloat(el.value);return v;}
function fmt(x,d){return x.toLocaleString(undefined,{maximumFractionDigits:d,minimumFractionDigits:0});}
function clearOut(msg){
 $('o-area').textContent='–';$('o-per').textContent='–';$('o-net').textContent='–';
 $('o-buy').textContent='–';$('o-mortar').textContent='–';$('o-cem').textContent='–';$('o-sand').textContent='–';
 $('math').textContent=msg||'Cannot estimate: enter complete, known sizes (fail closed on unknown inputs).';
}
function calc(){
 var std=$('std').value;
 if(std!=='custom'&&!P[std]){clearOut('Cannot estimate: unknown brick standard.');return;}
 var imp=$('units').value==='ft',L=raw('len'),H=raw('hgt'),O=raw('open');
 if(!isFinite(L)||L<0||!isFinite(H)||H<0||!isFinite(O)||O<0){clearOut('Cannot estimate: wall length, height and openings must be known non-negative numbers.');return;}
 var area=Math.max(L*H-O,0); var areaM2=imp?area*FT2:area;
 var bl=raw('bl')/1000,bw=raw('bw')/1000,bh=raw('bh')/1000,j=raw('jt')/1000;
 if(!isFinite(bl)||!isFinite(bw)||!isFinite(bh)||!isFinite(j)||bl<=0||bw<=0||bh<=0||j<0){clearOut('Cannot estimate: brick length, width and height must be known and greater than zero; joint must be a known non-negative number.');return;}
 if((bl+j)<=0||(bh+j)<=0){clearOut('Cannot estimate: brick face plus joint must be greater than zero.');return;}
 var waste=raw('waste');
 if(!isFinite(waste)||waste<0||waste>50){clearOut('Cannot estimate: waste allowance must be a known number from 0 to 50%.');return;}
 var r=parseFloat($('mix').value);
 if(!(r===3||r===4||r===5||r===6)){clearOut('Cannot estimate: unknown cement:sand split.');return;}
 var t=$('thk').value;
 if(t!=='1'&&t!=='2'&&t!=='c'){clearOut('Cannot estimate: unknown wall thickness option.');return;}
 var per=1/((bl+j)*(bh+j)), leaves=t==='1'?1:2;
 var thick=t==='2'?2*bw+j:leaves*bw;
 var bricks=per*leaves*areaM2, buy=Math.ceil(bricks*(1+waste/100));
 var mort=Math.max(areaM2*thick-bricks*bl*bw*bh,0)*(1+waste/100);
 var dry=mort*1.3,cem=dry/(1+r)*1440,sand=dry*r/(1+r)*1600;
 $('o-area').textContent=imp?fmt(area,1)+' sq ft':fmt(area,2)+' m²';
 $('o-per').textContent=imp?fmt(per*leaves*FT2,2)+' / sq ft':fmt(per*leaves,1)+' / m²';
 $('o-net').textContent=fmt(Math.ceil(bricks),0);
 $('o-buy').textContent=fmt(buy,0);
 $('o-mortar').textContent=imp?fmt(mort*M3FT3,1)+' cu ft':fmt(mort,3)+' m³';
 $('o-cem').textContent=imp?fmt(cem*KGLB,0)+' lb':fmt(cem,0)+' kg ('+fmt(Math.ceil(cem/25),0)+' × 25 kg bags)';
 $('o-sand').textContent=imp?fmt(sand*KGLB,0)+' lb':fmt(sand,0)+' kg';
 $('math').textContent='Quantity estimate (not structural design): 1 ÷ (('+fmt(bl*1000,1)+' + '+fmt(j*1000,1)+' mm) × ('+fmt(bh*1000,1)+' + '+fmt(j*1000,1)+' mm)) = '+fmt(per,2)+' bricks per m² per leaf, × '+leaves+(leaves>1?' leaves':' leaf')+' × '+fmt(areaM2,2)+' m² = '+fmt(bricks,1)+' bricks, plus '+waste+'% waste. Cement:sand split 1:'+r+' is for material quantities only.';
}
$('std').addEventListener('change',function(){preset();calc();});
['bl','bw','bh','jt'].forEach(function(id){$(id).addEventListener('input',function(){$('std').value='custom';calc();});});
['units','len','hgt','open','thk','waste','mix'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc);});
var PB=[].slice.call(document.querySelectorAll('#presets .pre'));
function load(b){$('units').value=b.dataset.u;$('len').value=b.dataset.l;$('hgt').value=b.dataset.h;$('open').value=b.dataset.o;$('std').value=b.dataset.s;preset();$('thk').value=b.dataset.t;$('waste').value=b.dataset.w;calc();var f=$('f');if(f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'start'});}
[].forEach.call(document.querySelectorAll('.pre'),function(b){b.addEventListener('click',function(){load(b.dataset.idx!=null?PB[+b.dataset.idx]:b);});});
preset();calc();})();
(function(){var g=function(i){return document.getElementById(i);};
var SZ={uk:[[1,'1 brick (215 × 215 mm)',2],[1.5,'1½ brick (327.5 × 327.5 mm)',4.5],[2,'2 brick (440 × 440 mm)',8]],us:[[1,'8 × 8 in nominal',2],[1.5,'12 × 12 in nominal',4.5],[2,'16 × 16 in nominal',8]]};
function pier(sys,idx,h,count,waste){var per=SZ[sys][idx][2];var courses=sys==='uk'?Math.ceil(h*1000/75-1e-9):Math.ceil(h*12*3/8-1e-9);var each=courses*per;var net=each*count;return {per:per,courses:courses,each:each,net:net,buy:Math.ceil(net*(1+waste/100)-1e-9)};}
if(!g('p-sys'))return;
function fill(){var s=g('p-sys').value,sel=g('p-size'),v=sel.value||'1';sel.innerHTML='';SZ[s].forEach(function(r,i){var o=document.createElement('option');o.value=i;o.textContent=r[1];sel.appendChild(o);});sel.value=v;g('p-hl').textContent=s==='uk'?'Pier height (m)':'Pier height (ft)';}
function run(){
 var s=g('p-sys').value;
 if(s!=='uk'&&s!=='us'){g('p-out').textContent='Cannot estimate: unknown brick system.';return;}
 var i=+g('p-size').value;
 if(!SZ[s][i]){g('p-out').textContent='Cannot estimate: unknown pier size.';return;}
 var h=parseFloat(g('p-h').value),c=parseInt(g('p-n').value,10),w=parseFloat(g('p-w').value);
 if(!isFinite(h)||h<=0||!isFinite(c)||c<0||!isFinite(w)||w<0||w>50){g('p-out').textContent='Cannot estimate: pier height, count and waste must be known valid numbers (fail closed).';return;}
 var r=pier(s,i,h,c,w);
 g('p-out').textContent='Brick-count estimate (not structural design): '+r.courses+' courses × '+r.per+' bricks per course = '+r.each+' bricks per pier; '+r.net+' for '+c+(c===1?' pier':' piers')+', '+r.buy+' to order with '+w+'% waste. Does not size reinforcement, cores or footings.';
}
g('p-sys').addEventListener('change',function(){fill();run();});['p-size','p-h','p-n','p-w'].forEach(function(id){g(id).addEventListener('input',run);g(id).addEventListener('change',run);});
fill();run();})();
