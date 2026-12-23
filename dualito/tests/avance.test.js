// Simula un alumno que siempre falla y otro que siempre acierta: nadie se atasca.
global.window=global;const fs=require('fs'),D=__dirname+'/../';eval(fs.readFileSync(D+'sufijos-tabla.js','utf8'));let mal=0;
for(const niv of['basica','medio','superior']){eval(fs.readFileSync(D+'data/contenido-'+niv+'.js','utf8'));
for(const modo of['falla','acierta']){const E=require(D+'estado.js');E._limpiaMemoria();const S=E.init({nivel:niv,nombre:'X '+modo,data:DUALITO_DATA[niv]}),v=[];let k;for(k=0;k<120;k++){let a=S.siguienteAyudar();if(a&&modo==='acierta'){S.ayuda(a.encargo.id,true);continue}const n=S.siguienteAprender();if(!n)break;v.push(n.concepto.id);if(n.fase==='visto'){S.marcaVisto(n.concepto.id);continue}const o=S.opciones(n.encargo,n.fase);S.responde(n.encargo.id,o.findIndex(x=>x.ok===(modo==='acierta')),n.fase)}
const c=new Set(v).size;if(c<12)mal++;console.log(niv,modo,c+' de 12 conceptos',S.nExplicados()+' explicados',k+' pasos')}}
console.log(mal?'FALLA':'OK');process.exit(mal?1:0)
