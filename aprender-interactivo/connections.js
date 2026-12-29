/* Explicit, locally validated cross-module routes. No account or network API calls. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./expansion.js'):root.MUPracticeExpansion);if(typeof module==='object'&&module.exports)module.exports=api;else root.MULabConnections=api;})(globalThis,function(Expansion){
'use strict';
function invitation(search){
 if(typeof search!=='string'||search.length>2048)return null;
 const q=new URLSearchParams(search),models=q.getAll('modelo'),levels=q.getAll('nivel');
 if(models.length!==1||levels.length!==1||!Object.hasOwn(Expansion.families,models[0])||!['0','1','2'].includes(levels[0]))return null;
 const concept=models[0],area=Expansion.families[concept].area;
 return {area,concept,level:Number(levels[0])};
}
function same(target,current){return !!(target&&current&&target.area===current.area&&target.concept===current.concept&&target.level===current.level);}
const routes={
 linear:['es-mat','Función lineal','Linear functions'],
 growth:['un-edo','Crecimiento exponencial','Exponential growth'],
 acceleration:['un-mec','Movimiento acelerado','Accelerated motion'],
 ohm:['un-ele','Ley de Ohm','Ohm’s law'],
 normal:['un-normal','Distribución normal','Normal distribution'],
 binomial:['un-est','Valor esperado','Expected value',[0]],
 gas:['un-termo','Gas ideal y termodinámica','Ideal gas and thermodynamics'],
 heat:['un-termo','Calor y termodinámica','Heat and thermodynamics'],
 expansion:['un-res','Dilatación y materiales','Thermal expansion and materials'],
 pores:['un-mat','Densidad aparente','Bulk density',[0]]
};
const teacher={
 linear:['lin','Función lineal','Linear function'],
 acceleration:['mrua','Movimiento acelerado','Accelerated motion'],
 ohm:['ohm','Ley de Ohm','Ohm’s law'],
 normal:['zscore','Estandarización z (concepto previo)','z-score standardization (prerequisite)'],
 gas:['idealgas','Gas ideal','Ideal gas'],
 heat:['sensibleheat','Calor sensible','Sensible heat'],
 expansion:['thermalexp','Dilatación térmica','Thermal expansion']
};
function related(concept,level,lang='es'){
 if(!Object.hasOwn(Expansion.families,concept)||![0,1,2].includes(level))return [];
 const n=lang==='en'?2:1,out=[];
 if(Object.hasOwn(routes,concept)){const [id,,,levels]=routes[concept];if(!levels||levels.includes(level))out.push({type:'route',href:'/rutas-aprendizaje/?tema='+encodeURIComponent(id)+'#rutas',label:(lang==='en'?'Study route: ':'Ruta de estudio: ')+routes[concept][n]});}
 if(Object.hasOwn(teacher,concept)){const id=teacher[concept][0];out.push({type:'teacher',href:'/docentes/?plantilla='+encodeURIComponent(id),label:(lang==='en'?'Teacher workshop: ':'Taller docente: ')+teacher[concept][n]});}
 return out;
}
return {invitation,same,related};
});
