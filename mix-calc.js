// Volume mix calculator for Mortar Smash. Original code.
(function(){'use strict';
var MIX={
  m:{c:1,l:0.25,sMin:3.125,sMax:3.75,label:'Type M cement-lime'},
  s:{c:1,l:0.5,sMin:3.75,sMax:4.5,label:'Type S cement-lime'},
  n:{c:1,l:1,sMin:5,sMax:6,label:'Type N cement-lime'},
  o:{c:1,l:2,sMin:7.5,sMax:9,label:'Type O cement-lime'},
  k:{c:1,l:4,sMin:15,sMax:15,label:'Type K (repointing appendix / BIA)'}
};
function $(id){return document.getElementById(id);}
function num(id){var x=parseFloat($(id).value);return isFinite(x)&&x>0?x:0;}
function fmt(x){return x.toLocaleString(undefined,{maximumFractionDigits:2,minimumFractionDigits:0});}
function calc(){
  var key=$('mix-type').value, m=MIX[key], parts=num('mix-parts');
  if(!parts){$('mix-out-c').textContent='0';$('mix-out-l').textContent='0';$('mix-out-s').textContent='0';$('mix-note').textContent='Enter a cement volume greater than zero.';return;}
  var cement=parts*m.c, lime=parts*m.l, sandMin=parts*m.sMin, sandMax=parts*m.sMax;
  $('mix-out-c').textContent=fmt(cement);
  $('mix-out-l').textContent=fmt(lime);
  $('mix-out-s').textContent=sandMin===sandMax?fmt(sandMin):fmt(sandMin)+' to '+fmt(sandMax);
  $('mix-note').textContent=m.label+'. Volumes are parts, same unit as the cement you entered (bucket, shovel, or cubic foot). Sand is damp and loose. This is a proportion aid, not a property-specification lab mix.';
}
['mix-type','mix-parts'].forEach(function(id){$(id).addEventListener('input',calc);$(id).addEventListener('change',calc);});
calc();
})();
