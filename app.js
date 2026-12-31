
'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ATTRS=['Agilidade','Força','Intelecto','Presença','Vigor'];
const SKILLS=[['Acrobacia','Agilidade'],['Adestramento','Presença'],['Artes','Presença'],['Atletismo','Força'],['Atualidades','Intelecto'],['Ciências','Intelecto'],['Crime','Agilidade'],['Diplomacia','Presença'],['Enganação','Presença'],['Fortitude','Vigor'],['Furtividade','Agilidade'],['Iniciativa','Agilidade'],['Intimidação','Presença'],['Intuição','Presença'],['Investigação','Intelecto'],['Luta','Força'],['Medicina','Intelecto'],['Ocultismo','Intelecto'],['Percepção','Presença'],['Pilotagem','Agilidade'],['Pontaria','Agilidade'],['Profissão','Intelecto'],['Reflexos','Agilidade'],['Religião','Intelecto'],['Sobrevivência','Intelecto'],['Tática','Intelecto'],['Tecnologia','Intelecto'],['Vontade','Presença']];
const ORIGINS={"Acadêmico":["Ciências","Investigação","Saber é Poder"],"Agente de Saúde":["Intuição","Medicina","Técnica Medicinal"],"Amnésico":["Escolha do mestre","Escolha do mestre","Vislumbres do Passado"],"Artista":["Artes","Enganação","Magnum Opus"],"Atleta":["Acrobacia","Atletismo","110%"],"Chef":["Fortitude","Profissão","Ingrediente Secreto"],"Criminoso":["Crime","Furtividade","O Crime Compensa"],"Cultista Arrependido":["Ocultismo","Religião","Traços do Outro Lado"],"Desgarrado":["Fortitude","Sobrevivência","Calejado"],"Engenheiro":["Profissão","Tecnologia","Ferramenta Favorita"],"Executivo":["Diplomacia","Profissão","Processo Otimizado"],"Investigador":["Investigação","Percepção","Faro para Pistas"],"Lutador":["Luta","Reflexos","Mão Pesada"],"Magnata":["Diplomacia","Pilotagem","Patrocinador da Ordem"],"Mercenário":["Iniciativa","Intimidação","Posição de Combate"],"Militar":["Pontaria","Tática","Para Bellum"],"Operário":["Fortitude","Profissão","Ferramenta de Trabalho"],"Policial":["Percepção","Pontaria","Patrulha"],"Religioso":["Religião","Vontade","Acalentar"],"Servidor Público":["Intuição","Vontade","Espírito Cívico"],"Teórico da Conspiração":["Investigação","Ocultismo","Eu Já Sabia"],"T.I.":["Investigação","Tecnologia","Motor de Busca"],"Trabalhador Rural":["Adestramento","Sobrevivência","Desbravador"],"Trambiqueiro":["Crime","Enganação","Impostor"],"Universitário":["Atualidades","Investigação","Dedicação"],"Vítima":["Reflexos","Vontade","Cicatrizes Psicológicas"]};
const CLASS={Combatente:{pv:20,pe:2,san:12,inc:[4,2,3],prof:'Armas simples, armas táticas e proteções leves.',fixedGroups:[['Luta','Pontaria'],['Fortitude','Reflexos']],free:()=>1},Especialista:{pv:16,pe:3,san:16,inc:[3,3,4],prof:'Armas simples e proteções leves.',fixedGroups:[],free:i=>7+i},Ocultista:{pv:12,pe:4,san:20,inc:[2,4,5],prof:'Armas simples.',fixed:['Ocultismo','Vontade'],fixedGroups:[],free:i=>3+i}};
let sheets=[],current=null,wiz=0,cAttrs={Agilidade:1,Força:1,Intelecto:1,Presença:1,Vigor:1},cClass='Combatente',cOrigin='Acadêmico',cSkillPicks=[],groupPicks=['',''],cTrail='',cPowers=[],cRituals=[],cGear={},cVersatilityChoice='',cVersatilityTrail='',cVersatilityAbility='';
function toast(s){$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',2200)}
function load(){try{sheets=JSON.parse(localStorage.getItem('ordo_sheets_v03')||'[]');let migrated=false;sheets.forEach(x=>{if(x.trail==='Médico'){x.trail='Médico de Campo';migrated=true;}});let id=localStorage.getItem('ordo_current_v03');current=sheets.find(x=>x.id===id)||null;if(current&&current.klass==='Ocultista'&&current.ritualsPending==null){const steps=current.nex===99?19:Math.floor((current.nex-5)/5);current.ritualsPending=Math.max(0,3+steps-(current.rituals||[]).length);migrated=true;}if(migrated)persist()}catch(e){sheets=[];current=null}renderHome();renderLibrary()}
function persist(){localStorage.setItem('ordo_sheets_v03',JSON.stringify(sheets));localStorage.setItem('ordo_current_v03',current?.id||'')}
function go(p){if(p==='create'&&wiz===0){cTrail='';cPowers=[];cRituals=[];cGear={};cVersatilityChoice='';cVersatilityTrail='';cVersatilityAbility='';}document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));$('page-'+p).classList.add('active');if(p==='library')renderLibrary();if(p==='sheet')renderSheet();if(p==='home')renderHome();}
function renderHome(){$('homeCount').textContent=sheets.length;$('homeNex').textContent=current?current.nex+'%':'—';if(!current){$('homeCurrent').innerHTML='Nenhuma ficha aberta.';return}$('homeCurrent').innerHTML=`<b>${esc(current.name)}</b><div class="meta">${esc(current.klass)} • NEX ${current.nex}% • ${esc(current.origin)}</div><div class="actions"><button class="btn primary small" onclick="openSheet('${current.id}')">Abrir ficha</button></div>`}
function renderLibrary(){if(!sheets.length){$('sheetList').innerHTML='<div class="empty" style="grid-column:1/-1"><b>Biblioteca vazia</b><p>Crie seu primeiro agente para começar.</p><button class="btn primary" onclick="go(\'create\')">Criar agente</button></div>';return}$('sheetList').innerHTML=sheets.map(s=>{const r=resources(s);return `<article class="sheetcard"><span class="badge">${esc(s.klass)} • NEX ${s.nex}%</span><h3>${esc(s.name)}</h3><div class="meta">${esc(s.origin||'Origem não definida')} • ${esc(s.player||'Jogador não informado')}</div><div class="resourcegrid"><div class="resource"><b>${r.pv.max}</b><small>PV</small></div><div class="resource"><b>${r.pe.max}</b><small>PE</small></div><div class="resource"><b>${r.san.max}</b><small>SAN</small></div></div><div class="actions"><button class="btn primary small" onclick="openSheet('${s.id}')">Abrir</button><button class="btn small" onclick="renameSheet('${s.id}')">Renomear</button><button class="btn danger small" onclick="deleteSheet('${s.id}')">Excluir</button></div></article>`}).join('')}
function renameSheet(id){const s=sheets.find(x=>x.id===id);const n=prompt('Nome do agente:',s?.name||'');if(n?.trim()){s.name=n.trim();persist();renderLibrary();renderHome()}}
function deleteSheet(id){const s=sheets.find(x=>x.id===id);if(!s||!confirm('Excluir '+s.name+'?'))return;sheets=sheets.filter(x=>x.id!==id);if(current?.id===id)current=null;persist();renderLibrary();renderHome();toast('Ficha excluída.')}
function openSheet(id){current=sheets.find(x=>x.id===id)||null;persist();go('sheet')}
function openCurrent(){if(!current){go('library');return}go('sheet')}
function resourceMax(klass,nex,attrs){const c=CLASS[klass],steps=Math.max(0,Math.floor((nex-5)/5));return {pv:c.pv+(attrs.Vigor||0)+steps*(c.inc[0]+(attrs.Vigor||0)),pe:c.pe+(attrs.Presença||0)+steps*(c.inc[1]+(attrs.Presença||0)),san:c.san+steps*c.inc[2]}}
function resources(s){const m=resourceMax(s.klass,s.nex,s.attrs);return {pv:{max:m.pv,cur:s.current?.pv??m.pv},pe:{max:m.pe,cur:s.current?.pe??m.pe},san:{max:m.san,cur:s.current?.san??m.san}}}
function usedPoints(a){return ATTRS.reduce((n,k)=>n+(a[k]-1),0)}function budget(a){return 4}
function attrHtml(a,edit=false,handler='editCreateAttr'){return ATTRS.map(k=>`<div class="attr ${handler==='changeAgentAttr'?'attr-rollable':''}" ${handler==='changeAgentAttr'?`role="button" tabindex="0" onclick="rollAttribute('${k}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();rollAttribute('${k}')}">`:''}><small>${k}</small><b>${a[k]}</b>${edit?`<button onclick="event.stopPropagation();${handler}('${k}',-1)">−</button> <button onclick="event.stopPropagation();${handler}('${k}',1)">+</button>`:''}${handler==='changeAgentAttr'?'<span class="attr-roll-hint">Rolar atributo</span>':''}</div>`).join('')}
function renderCreateAttrs(){$('createAttrs').innerHTML=attrHtml(cAttrs,true);$('createPoints').textContent=budget(cAttrs)-usedPoints(cAttrs);$('previewAttrs').innerHTML=attrHtml(cAttrs);updatePreview()}
function editCreateAttr(k,d){const v=cAttrs[k]+d;if(v<0||v>3)return;const before=budget(cAttrs)-usedPoints(cAttrs);cAttrs[k]=v;const after=budget(cAttrs)-usedPoints(cAttrs);if(after<0){cAttrs[k]-=d;return}if(ATTRS.filter(x=>cAttrs[x]===0).length>1){cAttrs[k]-=d;return}renderCreateAttrs()}
function chosenClass(){return document.querySelector('input[name="cClass"]:checked')?.value||cClass}
function updatePreview(){const cl=chosenClass(),n=Number($('cNex')?.value||5),m=resourceMax(cl,n,cAttrs);$('previewName').textContent=$('cName').value.trim()||'Agente sem nome';$('previewMeta').textContent=cl+' • NEX '+n+'%';$('previewPV').textContent=m.pv;$('previewPE').textContent=m.pe;$('previewSAN').textContent=m.san}
function renderClassPreview(){const cl=chosenClass(),r=CLASS[cl];$('classPreview').innerHTML=`<b>${cl}</b><br>Recursos iniciais: ${r.pv} PV + Vigor, ${r.pe} PE + Presença e ${r.san} SAN.<br><b>Perícias:</b> ${cl==='Combatente'?'Luta ou Pontaria; Fortitude ou Reflexos; 1 + Intelecto à escolha.':cl==='Especialista'?'7 + Intelecto à escolha.':'Ocultismo, Vontade e 3 + Intelecto à escolha.'}<br><b>Proficiências:</b> ${r.prof}`}
function renderOrigin(){const o=ORIGINS[cOrigin];$('originInfo').innerHTML=`<b>${cOrigin}</b><br>Perícias: ${o[0]} e ${o[1]}.<br>Benefício: ${o[2]}. <span class="muted">${cOrigin==='Amnésico'?'As duas perícias ficam pendentes de escolha do mestre.':''}</span>`;renderClassSkillPicks()}
function classSkillCount(){const cl=chosenClass(),i=cAttrs.Intelecto,originSkills=cOrigin==='Amnésico'?[]:ORIGINS[cOrigin].slice(0,2);const duplicates=cl==='Combatente'?groupPicks.filter(x=>x&&originSkills.includes(x)).length:cl==='Ocultista'?['Ocultismo','Vontade'].filter(x=>originSkills.includes(x)).length:0;return (cl==='Combatente'?1+i:cl==='Especialista'?7+i:3+i)+duplicates}
function renderClassSkillPicks(){const cl=chosenClass(),base=ORIGINS[cOrigin].slice(0,2),opts=SKILLS.map(x=>x[0]).filter(x=>!base.includes(x));let html='';if(cl==='Combatente'){html+=`<div class="field"><label>Escolha 1: Luta ou Pontaria</label><select id="group0" onchange="groupPicks[0]=this.value;renderClassSkillPicks()"><option value="">Selecione</option>${['Luta','Pontaria'].map(x=>`<option ${groupPicks[0]===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field" style="margin-top:8px"><label>Escolha 2: Fortitude ou Reflexos</label><select id="group1" onchange="groupPicks[1]=this.value;renderClassSkillPicks()"><option value="">Selecione</option>${['Fortitude','Reflexos'].map(x=>`<option ${groupPicks[1]===x?'selected':''}>${x}</option>`).join('')}</select></div>`}if(cl==='Ocultista')base.push('Ocultismo','Vontade');let n=classSkillCount();html+=`<div class="field" style="margin-top:10px"><label>Escolhas livres (${n})</label><select id="pickSkill"><option value="">Adicionar perícia...</option>${opts.filter(x=>!groupPicks.includes(x)&&!base.includes(x)&&!cSkillPicks.includes(x)).map(x=>`<option>${x}</option>`).join('')}</select><button class="btn" style="margin-top:6px" onclick="pickClassSkill()">Adicionar selecionada</button></div><div class="hint" style="margin-top:7px">${cSkillPicks.length}/${n} escolhas livres selecionadas.</div><div>${cSkillPicks.map(x=>`<span class="condition">${x}<button class="btn small" onclick="removePick('${x}')">×</button></span>`).join('')}</div>`;$('classSkillChoices').innerHTML=html;}
function pickClassSkill(){const v=$('pickSkill').value;if(!v)return;if(cSkillPicks.length>=classSkillCount()){toast('Limite de escolhas atingido.');return}cSkillPicks.push(v);renderClassSkillPicks()}
function removePick(x){cSkillPicks=cSkillPicks.filter(y=>y!==x);renderClassSkillPicks()}
function wizardShow(){document.querySelectorAll('.wizard').forEach(x=>x.classList.toggle('active',+x.dataset.w===wiz));document.querySelectorAll('.step').forEach(x=>{const n=+x.dataset.step;x.classList.toggle('active',n===wiz);x.classList.toggle('done',n<wiz)});const bar=$('creationProgressBar');if(bar)bar.style.width=((wiz+1)/6*100)+'%';$('backStep').disabled=wiz===0;$('nextStep').textContent=wiz===5?'Concluir ficha':'Continuar';if(wiz===1)renderClassPreview();if(wiz===3)renderOrigin();if(wiz===4){renderCreateLoadout();selectLoadoutTab('trail')}if(wiz===5)buildReview()}
function moveWizard(d){if(d>0&&wiz===0&&!$('cName').value.trim()){toast('Informe o nome do agente.');return}if(d>0&&wiz===2&&(budget(cAttrs)-usedPoints(cAttrs)!==0)){toast('Distribua todos os pontos de atributo.');return}if(d>0&&wiz===3){const cl=chosenClass();if(cl==='Combatente'&&groupPicks.some(x=>!x)){toast('Escolha as duas perícias obrigatórias do Combatente.');return}if(cSkillPicks.length!==classSkillCount()){toast('Complete as escolhas de perícias da classe.');return}}if(wiz===5&&d>0){finishCreate();return}wiz=Math.max(0,Math.min(5,wiz+d));wizardShow()}
function createPowerSlots(n){return [15,30,45,60,75,90].filter(x=>n>=x).length+(n>=50&&cVersatilityChoice==='power'?1:0)}
function selectCreateTrail(name){const normalized=normalizeTrailName(name);const err=trailPrerequisiteError(normalized,true);if(err){toast(err);cTrail='';renderCreateLoadout();return;}cTrail=normalized;renderCreateLoadout();}
function renderCreateLoadout(){const cl=chosenClass(),n=Number($('cNex').value||5),trails=Object.keys(TRAILS[cl]||{}),powers=CLASS_POWER_CATALOG[cl]||[],ritualLimit=ritualCircleLimit(n),ritualSlots=cl==='Ocultista'?3+occultistAdvances(n):0,slots=createPowerSlots(n);if(cPowers.length>slots)cPowers=cPowers.slice(0,slots);if(cl!=='Ocultista')cRituals=[];else if(cRituals.length>ritualSlots)cRituals=cRituals.slice(0,ritualSlots);const versatilityBlock=n>=50?`<div class="panel"><h3>Versatilidade — NEX 50%</h3><div class="field"><label>Escolha o benefício</label><select id="createVersatility" onchange="cVersatilityChoice=this.value;cPowers=cPowers.slice(0,createPowerSlots(Number($('cNex').value||5)));renderCreateLoadout()"><option value="">Escolha uma opção</option><option value="power" ${cVersatilityChoice==='power'?'selected':''}>Receber um poder de ${esc(cl)}</option><option value="trail" ${cVersatilityChoice==='trail'?'selected':''}>Receber a primeira habilidade de outra trilha</option></select></div>${cVersatilityChoice==='trail'?`<div class="field" style="margin-top:8px"><label>Outra trilha</label><select id="createVersatilityTrail" onchange="cVersatilityTrail=this.value;cVersatilityAbility='';renderCreateLoadout()"><option value="">Selecione</option>${trails.filter(t=>t!==cTrail&&trailAbilityOptions(t,10).length).map(t=>`<option value="${esc(t)}" ${cVersatilityTrail===t?'selected':''}>${esc(t)}</option>`).join('')}</select></div>${cVersatilityTrail&&trailAbilityOptions(cVersatilityTrail,10).length?`<div class="field"><label>Primeira habilidade da trilha</label><select id="createVersatilityAbility" onchange="cVersatilityAbility=this.value"><option value="">Selecione</option>${trailAbilityOptions(cVersatilityTrail,10).map(o=>`<option value="${esc(o.value)}" ${cVersatilityAbility===o.value?'selected':''}>${esc(o.label)}</option>`).join('')}</select></div>`:''}<p class="hint">Somente trilhas com habilidade inicial cadastrada e validada aparecem nesta lista.</p>`:''}</div>`:'';const trailBlock=n>=10?`<div class="panel"><h3>Trilha (${n}% NEX)</h3><div class="field"><label>Escolha sua trilha</label><select id="createTrail" onchange="selectCreateTrail(this.value)"><option value="">Selecione uma trilha</option>${trails.map(t=>`<option value="${esc(t)}" ${cTrail===t?'selected':''} ${trailPrerequisiteError(t,true)?'disabled':''}>${esc(t)}${t==='Médico de Campo'?' (requer Medicina)':''}</option>`).join('')}</select></div><p class="hint">${esc(cTrail?TRAILS[cl][cTrail]:'A primeira habilidade da trilha é liberada em NEX 10%.')}</p></div>`:`<div class="notice">A trilha será liberada em NEX 10%. Ela poderá ser escolhida na aba Trilha após criar a ficha.</div>`;const powerBlock=`<div class="panel"><div class="row"><h3>Habilidades de ${esc(cl)}</h3><span class="badge">${cPowers.length}/${slots} escolhas</span></div><p class="hint">Quantidade de escolhas liberadas pelo NEX inicial. Requisitos de atributos, perícias e poderes são indicados abaixo.</p><div class="cards">${powers.map((p,i)=>{const count=cPowers.filter(x=>x.name===p[0]).length,req=p[3]||{},blocked=(req.nex&&n<req.nex)||(req.attr&&(cAttrs[req.attr]||0)<req.min)||(req.skill&&!([...ORIGINS[cOrigin].slice(0,2),...cSkillPicks,...groupPicks].includes(req.skill)))||(req.skills&&req.skills.some(x=>![...ORIGINS[cOrigin].slice(0,2),...cSkillPicks,...groupPicks].includes(x)))||(req.anySkills&&!req.anySkills.some(x=>[...ORIGINS[cOrigin].slice(0,2),...cSkillPicks,...groupPicks].includes(x)));return `<div class="itemcard"><b>${esc(p[0])}</b><p>${esc(p[1])}</p><div class="hint">${esc(p[2]||'Sem pré-requisito')}</div><div class="actions"><button class="btn small" onclick="openCatalogDetail('power',${JSON.stringify(p[0])})">Detalhes</button><button class="btn ${count?'danger':'primary'} small" ${blocked||(!p[3]?.repeat&&count>0)||(!count&&cPowers.length>=slots)?'disabled':''} onclick="toggleCreatePower(${i})">${count?'Remover':'Selecionar'}</button>${count?`<span class="badge neutral">Selecionado ×${count}</span>`:''}${blocked?'<span class="hint">Pré-requisito não atendido</span>':''}</div></div>`}).join('')}</div></div>`;const ritualBlock=cl==='Ocultista'?`<div class="panel"><div class="row"><h3>Rituais iniciais</h3><span class="badge">${cRituals.length}/${ritualSlots}</span></div><p class="hint">Selecione até ${ritualSlots} ritual(is) que seu agente conhece no NEX ${n}%. Círculo máximo disponível: ${ritualLimit}º.</p><input class="search" id="createRitualSearch" placeholder="Buscar ritual..." oninput="filterCreateRituals()"><div id="createRitualChoices" class="cards" style="margin-top:9px">${renderCreateRitualCards('')}</div></div>`:`<div class="notice">Rituais são exclusivos de Ocultistas, salvo habilidades específicas que os concedam.</div>`;const gearBlock=`<div class="panel"><div class="row"><h3>Equipamentos iniciais</h3><span class="badge">${Object.values(cGear).reduce((a,b)=>a+b,0)} itens</span></div><p class="hint">Adicione armas, proteções, munições e equipamentos ao inventário inicial. Use os controles de quantidade; categoria e crédito devem ser conferidos com o mestre.</p><input class="search" id="createGearSearch" placeholder="Buscar equipamento..." oninput="filterCreateGear()"><div id="createGearChoices" class="cards" style="margin-top:9px">${renderCreateGearCards('')}</div></div>`;$('createLoadout').innerHTML=`<div class="loadout-summary"><span>Trilha: ${cTrail?esc(cTrail):'pendente'}</span><span>Habilidades: ${cPowers.length}/${slots}</span><span>Rituais: ${cRituals.length}/${ritualSlots}</span><span>Equipamentos: ${Object.values(cGear).reduce((a,b)=>a+b,0)}</span></div><div class="loadout-nav"><button type="button" data-loadout="trail" onclick="selectLoadoutTab('trail')">01 • Trilha</button><button type="button" data-loadout="powers" onclick="selectLoadoutTab('powers')">02 • Poderes</button><button type="button" data-loadout="rituals" onclick="selectLoadoutTab('rituals')">03 • Rituais</button><button type="button" data-loadout="gear" onclick="selectLoadoutTab('gear')">04 • Equipamentos</button></div><section class="loadout-section active" data-loadout-panel="trail">${trailBlock}</section><section class="loadout-section" data-loadout-panel="powers">${versatilityBlock}${powerBlock}</section><section class="loadout-section" data-loadout-panel="rituals">${ritualBlock}</section><section class="loadout-section" data-loadout-panel="gear">${gearBlock}</section><p class="hint">Você pode alternar entre as etapas sem perder as escolhas. Ao concluir a criação, tudo será registrado na ficha.</p>`;selectLoadoutTab(window.ordoLoadoutTab||'trail')}
function selectLoadoutTab(name){window.ordoLoadoutTab=name;document.querySelectorAll('[data-loadout-panel]').forEach(x=>x.classList.toggle('active',x.dataset.loadoutPanel===name));document.querySelectorAll('[data-loadout]').forEach(x=>x.classList.toggle('active',x.dataset.loadout===name))}
function toggleCreatePower(i){const p=(CLASS_POWER_CATALOG[chosenClass()]||[])[i];if(!p)return;const found=cPowers.findIndex(x=>x.name===p[0]);if(found>=0){cPowers.splice(found,1)}else{if(cPowers.length>=createPowerSlots(Number($('cNex').value||5)))return toast('Todas as escolhas de habilidade liberadas pelo NEX já foram usadas.');cPowers.push({name:p[0],desc:p[1],source:'classe',requirement:p[2]||''})}renderCreateLoadout()}
function renderCreateRitualCards(q){return RITUALS.filter(r=>r.circle<=ritualCircleLimit(Number($('cNex').value||5))&&(r.name+' '+r.element+' '+r.summary).toLowerCase().includes(q.toLowerCase())).map(r=>{const chosen=cRituals.some(x=>x.catalogId===r.id);return `<div class="itemcard ritual-card element-${ritualElementSlug(r.element)}"><div class="row"><b>${esc(r.name)}</b><span class="badge ritual-element element-${ritualElementSlug(r.element)}">${esc(r.element)} • ${r.circle}º</span></div><p>${esc(r.summary)}</p><div class="actions"><button class="btn small" onclick="openCatalogDetail('ritual','${r.id}')">Detalhes</button><button class="btn ${chosen?'danger':'primary'} small" ${!chosen&&cRituals.length>=(chosenClass()==='Ocultista'?3+occultistAdvances(Number($('cNex').value||5)):0)?'disabled':''} onclick="toggleCreateRitual('${r.id}')">${chosen?'Remover':'Selecionar'}</button></div></div>`}).join('')||'<div class="empty">Nenhum ritual encontrado.</div>'}
function toggleCreateRitual(id){const r=RITUALS.find(x=>x.id===id);if(!r)return;const i=cRituals.findIndex(x=>x.catalogId===id);if(i>=0)cRituals.splice(i,1);else{const max=3+occultistAdvances(Number($('cNex').value||5));if(cRituals.length>=max)return toast('Limite de rituais iniciais atingido.');cRituals.push({catalogId:r.id,name:r.name,desc:r.summary,element:r.element,circle:r.circle,source:'Classe'})}renderCreateLoadout()}
function filterCreateRituals(){const box=$('createRitualChoices');if(box)box.innerHTML=renderCreateRitualCards($('createRitualSearch').value||'')}
function renderCreateGearCards(q){return GEAR.filter(x=>(x[0]+' '+x[1]+' '+(x[8]||'')).toLowerCase().includes(q.toLowerCase())).map(x=>{const qty=cGear[x[0]]||0;return `<div class="itemcard"><div class="row"><b>${esc(x[0])}</b><span class="badge neutral">${esc(x[1])} • Cat. ${romanCat(x[2])}</span></div><p>${esc(x[8]||'Equipamento')} • ${x[3]} espaço(s)</p><div class="actions"><button class="btn small" onclick="changeCreateGear('${esc(x[0])}',-1)">−</button><b>${qty}</b><button class="btn primary small" onclick="changeCreateGear('${esc(x[0])}',1)">＋ Adicionar</button></div></div>`}).join('')||'<div class="empty">Nenhum equipamento encontrado.</div>'}
function changeCreateGear(name,d){cGear[name]=Math.max(0,Math.min(20,(cGear[name]||0)+d));if(!cGear[name])delete cGear[name];renderCreateLoadout()}
function filterCreateGear(){const box=$('createGearChoices');if(box)box.innerHTML=renderCreateGearCards($('createGearSearch').value||'')}
function buildReview(){const cl=chosenClass(),n=Number($('cNex').value||5),gearNames=Object.entries(cGear).filter(([k,v])=>v>0).map(([k,v])=>k+' ×'+v);$('review').innerHTML=`<div class="panel"><h3>Identidade</h3><div class="listrow"><span>Nome</span><b>${esc($('cName').value)}</b></div><div class="listrow"><span>NEX inicial</span><b>${n}%</b></div><div class="listrow"><span>Classe / origem</span><b>${cl} • ${cOrigin}</b></div><div class="listrow"><span>Trilha</span><b>${esc(cTrail||'Ainda não liberada/selecionada')}</b></div><div class="listrow"><span>Habilidades</span><b>${cPowers.length?cPowers.map(x=>esc(x.name)).join(', '):'Nenhum selecionado'}</b></div><div class="listrow"><span>Rituais</span><b>${cRituals.length?cRituals.map(x=>esc(x.name)).join(', '):'Nenhum selecionado'}</b></div><div class="listrow"><span>Equipamentos</span><b>${gearNames.length?gearNames.map(esc).join(', '):'Nenhum selecionado'}</b></div><div class="listrow"><span>Perícias</span><b>${[...new Set([...(cOrigin==='Amnésico'?[]:ORIGINS[cOrigin].slice(0,2)),...(cl==='Ocultista'?['Ocultismo','Vontade']:[]),...groupPicks,...cSkillPicks])].join(', ')}</b></div><div class="listrow"><span>Atributos</span><b>${ATTRS.map(k=>k.slice(0,3)+' '+cAttrs[k]).join(' • ')}</b></div></div><div class="panel"><h3>Preparação do agente</h3><p class="hint">Confira as escolhas antes de concluir. Você poderá ajustar a ficha depois.</p><div class="listrow"><span>Recursos máximos</span><b>${resourceMax(cl,n,cAttrs).pv} PV • ${resourceMax(cl,n,cAttrs).pe} PE • ${resourceMax(cl,n,cAttrs).san} SAN</b></div></div>`}
function finishCreate(){const cl=chosenClass(),initialNex=Number($('cNex').value||5);cTrail=normalizeTrailName(cTrail);const trailError=trailPrerequisiteError(cTrail,true);if(trailError)return toast(trailError);if(initialNex>=50&&cVersatilityChoice==='trail'){const valid=Object.prototype.hasOwnProperty.call(TRAILS[cl]||{},cVersatilityTrail)&&cVersatilityTrail!==cTrail&&trailAbilityOptions(cVersatilityTrail,10).some(o=>o.value===cVersatilityAbility);if(!valid)return toast('Selecione uma trilha diferente e sua primeira habilidade disponível para Versatilidade.');}if(initialNex>=50&&!['power','trail'].includes(cVersatilityChoice))return toast('Escolha o benefício de Versatilidade antes de concluir.');const max=resourceMax(cl,initialNex,cAttrs),origin=ORIGINS[cOrigin];const originSkills=cOrigin==='Amnésico'?[]:origin.slice(0,2);const trained=[...new Set([...originSkills,...(cl==='Ocultista'?['Ocultismo','Vontade']:[]),...groupPicks.filter(Boolean),...cSkillPicks])].map(name=>({name,rank:'Treinada'}));const items=[];for(const [name,qty] of Object.entries(cGear)){if(qty<=0)continue;const x=GEAR.find(g=>g[0]===name);if(!x)continue;const item={uid:'gear-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:x[0],spaces:x[3],qty,category:romanCat(x[2]),gearType:x[1],damage:x[4]||'',critical:x[5]||'',range:x[6]||'',damageType:x[7]||'',description:x[8]||'',catalog:true,equipped:false,mods:[]};if(x[1]==='Munições'){item.ammoScenesLeft=ammoSceneDuration(x[0]);item.caliberGross=false;}items.push(item)}const agent={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),name:$('cName').value.trim(),player:$('cPlayer').value.trim(),age:$('cAge').value,concept:$('cConcept').value.trim(),klass:cl,nex:initialNex,origin:cOrigin,originBenefit:origin[2],attrs:{...cAttrs},trained,current:{pv:max.pv,pe:max.pe,san:max.san},trail:cTrail,powers:[...cPowers.map(x=>({...x})),...(cVersatilityChoice==='trail'&&cVersatilityTrail&&cVersatilityAbility?[{name:cVersatilityAbility,desc:'Primeira habilidade da trilha '+cVersatilityTrail+' recebida por Versatilidade.',source:'versatilidade',trail:cVersatilityTrail}]:[])],rituals:cRituals.map(x=>({...x})),ritualsPending:cl==='Ocultista'?Math.max(0,3+occultistAdvances(initialNex)-cRituals.length):0,items,conditions:[],diary:'',defBonus:0,defPenalty:0,createdAt:new Date().toISOString()};sheets.push(agent);current=agent;persist();wiz=0;cAttrs={Agilidade:1,Força:1,Intelecto:1,Presença:1,Vigor:1};cSkillPicks=[];groupPicks=['',''];cTrail='';cPowers=[];cRituals=[];cGear={};cVersatilityChoice='';cVersatilityTrail='';cVersatilityAbility='';$('cName').value='';$('cPlayer').value='';$('cAge').value='';$('cConcept').value='';$('cNex').value='5';renderCreateAttrs();wizardShow();renderHome();renderLibrary();go('sheet');toast('Agente criado com as escolhas iniciais.')}
const COMMON_MILESTONES={
  10:['Habilidade de trilha','Escolha/registre a habilidade da sua trilha.'],
  15:['Habilidade de classe','Escolha um poder da sua classe.'],
  20:['Aumento de atributo','Aumente um atributo em +1 (máximo 5).'],
  30:['Habilidade de classe','Escolha um poder da sua classe.'],
  35:['Grau de treinamento','Aprimore perícias treinadas.'],
  40:['Habilidade de trilha','Escolha/registre a habilidade da sua trilha.'],
  45:['Habilidade de classe','Escolha um poder da sua classe.'],
  50:['Aumento de atributo e versatilidade','Aumente um atributo e escolha versatilidade.'],
  60:['Habilidade de classe','Escolha um poder da sua classe.'],
  65:['Habilidade de trilha','Escolha/registre a habilidade da sua trilha.'],
  70:['Grau de treinamento','Aprimore perícias treinadas/veteranas.'],
  75:['Habilidade de classe','Escolha um poder da sua classe.'],
  80:['Aumento de atributo','Aumente um atributo em +1 (máximo 5).'],
  90:['Habilidade de classe','Escolha um poder da sua classe.'],
  95:['Aumento de atributo','Aumente um atributo em +1 (máximo 5).'],
  99:['Habilidade de trilha','Escolha/registre a habilidade final da sua trilha.']
};
function milestoneFor(s,n){
 const base=COMMON_MILESTONES[n]; let label=base?.[0]||'',desc=base?.[1]||'';
 if(n===10){label='Escolher trilha';desc='Escolha uma trilha da sua classe e receba sua primeira habilidade.'}
 if(n===5){if(s.klass==='Combatente'){label='Ataque Especial';desc='Habilidade básica da classe Combatente.'}else if(s.klass==='Especialista'){label='Eclético e Perito';desc='Eclético; Perito (2 PE, +1d6).'}else{label='Escolhido pelo Outro Lado';desc='Acesso a rituais de 1º círculo.'}}
 if(s.klass==='Especialista'&&[25,55,85].includes(n)){label='Perito';desc=`Perito (${n===25?3:n===55?4:5} PE; dado adicional conforme a tabela da classe).`}
 if(s.klass==='Especialista'&&n===40){label='Engenhosidade (veterano) + trilha';desc='Aprimoramento de Eclético e habilidade de trilha.'}
 if(s.klass==='Especialista'&&n===75){label='Engenhosidade (expert) + poder';desc='Aprimoramento de Eclético e poder de Especialista.'}
 if(s.klass==='Ocultista'&&[25,55,85].includes(n)){label='Escolhido pelo Outro Lado';desc=`Acesso a rituais de ${n===25?2:n===55?3:4}º círculo.`}
 if(s.klass==='Combatente'&&[25,55,85].includes(n)){label='Poder de combatente';desc='Escolha um poder de Combatente.'}
 if(s.klass==='Ocultista'&&n===40){label='Habilidade de trilha';desc='Escolha/registre a habilidade da sua trilha.'}
 if(s.klass==='Ocultista'&&n===65){label='Habilidade de trilha';desc='Escolha/registre a habilidade da sua trilha.'}
 if(s.klass==='Ocultista'&&n===75){label='Poder de ocultista';desc='Escolha um poder de Ocultista.'}
 return label?[label,desc]:null;
}
function allMilestones(s){return [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99].map(n=>{let m=milestoneFor(s,n);return m?{n,label:m[0],desc:m[1]}:null}).filter(Boolean)}
const TRAILS={
 Combatente:{'Aniquilador':'Especialista em eficiência com armas.','Comandante de Campo':'Liderança e coordenação dos aliados em combate.','Guerreiro':'Versatilidade no combate corpo a corpo.','Operações Especiais':'Mobilidade, furtividade e precisão tática.','Tropa de Choque':'Resistência e proteção na linha de frente.'},
 Especialista:{'Atirador de Elite':'Precisão e neutralização de ameaças à distância.','Infiltrador':'Infiltração, furtividade e ataques oportunos.','Médico de Campo':'Atendimento e suporte à equipe.','Negociador':'Influência, leitura social e negociação.','Técnico':'Conhecimento técnico e soluções improvisadas.'},
 Ocultista:{'Conduíte':'Ampliação e controle da conjuração de rituais.','Flagelador':'Uso da própria vitalidade como catalisador paranormal.','Graduado':'Estudo aprofundado e maior repertório de rituais.','Intuitivo':'Resistência mental e domínio dos próprios limites.','Lâmina Paranormal':'Combate corpo a corpo aliado à conjuração.'}
 };
// Catálogo de nomes das habilidades de trilha do livro-base. Mantém apenas opções
// confirmadas; trilhas sem dados cadastrados não oferecem campos de texto livres.
const TRAIL_ABILITY_CATALOG={
 'Aniquilador':{10:['A Favorita'],40:['Técnica Secreta'],65:['Técnica Sublime'],99:['Máquina de Matar']},
 'Comandante de Campo':{10:['Inspirar Confiança'],40:['Estrategista'],65:['Brecha na Guarda'],99:['Oficial Comandante']},
 'Guerreiro':{10:['Revidar'],40:['Golpe Poderoso'],65:['Força Opressora'],99:['Potência Máxima']},
 'Operações Especiais':{10:['Iniciativa Aprimorada'],40:['Surto de Adrenalina'],65:['Ataque Extra'],99:['Sempre Alerta']},
 'Tropa de Choque':{10:['Casca Grossa'],40:['Cai Dentro'],65:['Duro de Matar'],99:['Inquebrável']},
 // Trilhas de suporte e conjuração já conferidas no livro-base.
 'Médico de Campo':{10:['Paramédico'],40:['Equipe de Trauma'],65:['Resgate'],99:['Reanimação']},
 'Negociador':{10:['Eloquência'],40:['Discurso Motivador'],65:['Eu Conheço um Cara'],99:['Truque de Mestre']},
 'Técnico':{10:['Inventário Otimizado'],40:['Remendão'],65:['Improvisar'],99:['Preparado para Tudo']},
 'Conduíte':{10:['Ampliar Ritual'],40:['Acelerar Ritual'],65:['Anular Ritual'],99:['Canalizar o Medo']},
 'Flagelador':{10:['Poder do Flagelo'],40:['Abraçar a Dor'],65:['Absorver Agonia'],99:['Medo Tangível']},
 'Graduado':{10:['Saber Ampliado'],40:['Grimório Ritualístico'],65:['Rituais Eficientes'],99:['Conhecendo o Medo']},
 'Intuitivo':{10:['Mente Sã'],40:['Presença Poderosa'],65:['Inabalável'],99:['Presença do Medo']}
};
function trailAbilityOptions(trail,n){return (TRAIL_ABILITY_CATALOG[trail]?.[n]||[]).map(name=>({value:name,label:name}));}
function normalizeTrailName(name){return name==='Médico'?'Médico de Campo':name||'';}
function hasAgentSkill(name){return (current?.trained||[]).some(x=>x.name===name);}
function hasCreationSkill(name){const originSkills=cOrigin==='Amnésico'?[]:(ORIGINS[cOrigin]||[]).slice(0,2);return [...originSkills,...(chosenClass()==='Ocultista'?['Ocultismo','Vontade']:[]),...groupPicks,...cSkillPicks].includes(name);}
function trailPrerequisiteError(trail,creation=false){if(trail==='Médico de Campo'&&!(creation?hasCreationSkill('Medicina'):hasAgentSkill('Medicina')))return 'Médico de Campo exige treinamento em Medicina.';return '';}
// Catálogo resumido dos poderes de classe do livro-base v1.3.
// Descrições são paráfrases funcionais; consulte o livro para o texto integral.
const CLASS_POWER_CATALOG={
 Combatente:[
  ['Armamento Pesado','Recebe proficiência com armas pesadas.', 'Força 2', {attr:'Força',min:2}],
  ['Artista Marcial','Aprimora ataques desarmados; o dano aumenta em NEX 35% e 70%.','—',{}],
  ['Ataque de Oportunidade','Pode reagir quando um inimigo sai voluntariamente de espaço adjacente.','—',{}],
  ['Combater com Duas Armas','Permite atacar com as duas armas ao usar Agredir, com penalidade nos ataques.','Agilidade 3; treinado em Luta ou Pontaria',{attr:'Agilidade',min:3,anySkills:['Luta','Pontaria']}],
  ['Combate Defensivo','Troca precisão ofensiva por bônus de Defesa até o próximo turno.','Intelecto 2',{attr:'Intelecto',min:2}],
  ['Golpe Demolidor','Aumenta o dano contra objetos e ao usar a manobra quebrar.','Força 2; treinado em Luta',{attr:'Força',min:2,skill:'Luta'}],
  ['Golpe Pesado','Aumenta em um dado o dano de arma corpo a corpo empunhada.','—',{}],
  ['Incansável','Uma vez por cena, permite uma ação adicional de investigação usando Força ou Agilidade.','—',{}],
  ['Presteza Atlética','Permite usar Força ou Agilidade em facilitar a investigação, com benefício ao próximo aliado.','—',{}],
  ['Proteção Pesada','Recebe proficiência com proteções pesadas.','NEX 30%',{nex:30}],
  ['Reflexos Defensivos','Recebe +2 em Defesa e testes de resistência.','Agilidade 2',{attr:'Agilidade',min:2}],
  ['Saque Rápido','Sacar ou guardar itens passa a ser ação livre; também facilita recarga opcional.','Treinado em Iniciativa',{skill:'Iniciativa'}],
  ['Segurar o Gatilho','Permite ataques extras sucessivos com arma de fogo, pagando PE crescentes.','NEX 60%',{nex:60}],
  ['Sentido Tático','Analisa o ambiente para ganhar bônus defensivos e em resistência.','Intelecto 2; Percepção e Tática treinadas',{attr:'Intelecto',min:2,skills:['Percepção','Tática']}],
  ['Tanque de Guerra','Aprimora Defesa e resistência a dano de proteção pesada.','Proteção Pesada',{power:'Proteção Pesada'}],
  ['Tiro Certeiro','Soma Agilidade ao dano com armas de disparo e ignora penalidade específica.','Treinado em Pontaria',{skill:'Pontaria'}],
  ['Tiro de Cobertura','Dispara para restringir o movimento e prejudicar ataques de um alvo.','—',{}],
  ['Transcender','Escolhe um poder paranormal; não recebe a Sanidade do aumento de NEX. Pode repetir.','Escolha paranormal; repetível',{repeat:true}],
  ['Treinamento em Perícia','Treina duas perícias; em NEX 35%/70% pode aprimorar graus. Pode repetir.','Escolha duas perícias; repetível',{repeat:true}]
 ],
 Especialista:[
  ['Artista Marcial','Ataques desarmados causam dano maior, podem ser letais e contam como ágeis.','—',{}],
  ['Balística Avançada','Recebe proficiência com armas táticas de fogo e bônus de dano com armas de fogo.','—',{}],
  ['Conhecimento Aplicado','Pode usar Intelecto como atributo-base em testes de perícia (exceto Luta e Pontaria).','Intelecto 2',{attr:'Intelecto',min:2}],
  ['Hacker','Melhora testes de Tecnologia para invadir sistemas e reduz o tempo necessário.','Treinado em Tecnologia',{skill:'Tecnologia'}],
  ['Mãos Rápidas','Pode realizar testes de Crime como ação livre pagando PE.','Agilidade 3; treinado em Crime',{attr:'Agilidade',min:3,skill:'Crime'}],
  ['Mochila de Utilidades','Um item escolhido (exceto arma) fica mais barato em categoria e ocupa menos espaço.','Escolha um item; repetição conforme regra',{}],
  ['Movimento Tático','Pode gastar PE para ignorar penalidades de deslocamento por terreno difícil e escalada.','Treinado em Atletismo',{skill:'Atletismo'}],
  ['Na Trilha Certa','Ao obter sucesso procurando pistas, pode investir PE para bônus cumulativo no próximo teste.','—',{}],
  ['Nerd','Uma vez por cena, usa Atualidades para obter uma informação útil sobre a situação.','—',{}],
  ['Ninja Urbano','Recebe proficiências com armas táticas corpo a corpo e de disparo (exceto armas de fogo), além de bônus de dano.','—',{}],
  ['Pensamento Ágil','Uma vez por rodada em investigação, pode gastar PE para procurar pistas novamente.','—',{}],
  ['Perito em Explosivos','Aprimora a DT dos próprios explosivos e permite excluir alvos da área.','—',{}],
  ['Primeira Impressão','Recebe bônus no primeiro teste social indicado que fizer em cada cena.','—',{}],
  ['Transcender','Escolhe um poder paranormal; não recebe a Sanidade do aumento de NEX. Pode repetir.','Escolha paranormal; repetível',{repeat:true}],
  ['Treinamento em Perícia','Treina duas perícias; em NEX 35%/70% pode aprimorar graus. Pode repetir.','Escolha duas perícias; repetível',{repeat:true}]
 ],
 Ocultista:[
  ['Camuflar Ocultismo','Esconde símbolos e permite conjurar sem componentes e gestos mediante custo adicional.','—',{}],
  ['Criar Selo','Permite fabricar selos de rituais conhecidos durante interlúdios.','Conhecer o ritual a selar',{}],
  ['Envolto em Mistério','Recebe bônus em Enganação e Intimidação contra pessoas não treinadas em Ocultismo.','—',{}],
  ['Especialista em Elemento','Aumenta a DT para resistir aos rituais de um elemento escolhido.','Escolha um elemento',{}],
  ['Ferramentas Paranormais','Reduz categoria de item paranormal e facilita sua ativação sem custo de PE.','—',{}],
  ['Fluxo de Poder','Permite sustentar dois efeitos de rituais com uma ação livre.','NEX 60%',{nex:60}],
  ['Guiado pelo Paranormal','Uma vez por cena, pode gastar PE para realizar investigação adicional.','—',{}],
  ['Identificação Paranormal','Recebe bônus em Ocultismo para identificar criaturas, objetos ou rituais.','—',{}],
  ['Improvisar Componentes','Pode buscar componentes ritualísticos improvisados durante uma cena.','Investigação; DT 15',{}],
  ['Intuição Paranormal','Ao facilitar investigação, pode somar Intelecto ou Presença ao teste.','—',{}],
  ['Mestre em Elemento','Reduz o custo de rituais do elemento escolhido.','Especialista em Elemento no mesmo elemento; NEX 45%',{nex:45,power:'Especialista em Elemento'}],
  ['Ritual Potente','Soma Intelecto ao dano ou à cura de seus rituais.','Intelecto 2',{attr:'Intelecto',min:2}],
  ['Ritual Predileto','Escolhe um ritual conhecido e reduz seu custo de PE.','Conhecer o ritual escolhido',{}],
  ['Tatuagem Ritualística','Reduz custo de rituais pessoais que tenham o próprio ocultista como alvo.','—',{}],
  ['Transcender','Escolhe um poder paranormal; não recebe a Sanidade do aumento de NEX. Pode repetir.','Escolha paranormal; repetível',{repeat:true}],
  ['Treinamento em Perícia','Treina duas perícias; em NEX 35%/70% pode aprimorar graus. Pode repetir.','Escolha duas perícias; repetível',{repeat:true}]
 ]
};
function classPowerSlots(s){return [15,30,45,60,75,90].filter(n=>s.nex>=n).length+(s.progressionClaims?.[50]?.versatility==='classe'?1:0)}
function powerRequirement(p){const r=p[3]||{};if(r.nex&&current.nex<r.nex)return `Requer NEX ${r.nex}%`;if(r.attr&&((current.attrs[r.attr]||0)<r.min))return `Requer ${r.attr} ${r.min}`;const trained=(current.trained||[]).map(x=>x.name);if(r.skill&&!trained.includes(r.skill))return `Requer treinamento em ${r.skill}`;if(r.skills){const missing=r.skills.filter(x=>!trained.includes(x));if(missing.length)return `Requer treinamento em ${missing.join(' e ')}`;}if(r.anySkills&&!r.anySkills.some(x=>trained.includes(x)))return `Requer treinamento em ${r.anySkills.join(' ou ')}`;if(r.power&&!(current.powers||[]).some(x=>x.name===r.power))return `Requer ${r.power}`;return ''}
function renderClassPowerCatalog(){
 if(!current||!$('classPowerCatalog'))return;
 const list=CLASS_POWER_CATALOG[current.klass]||[],query=($('powerSearch')?.value||'').toLocaleLowerCase('pt-BR'),filter=$('powerFilter')?.value||'all',selected=current.powers||[],slots=classPowerSlots(current),classSelected=selected.filter(x=>x.source==='classe'),remaining=Math.max(0,slots-classSelected.length);
 $('classPowerSlots').textContent=`${classSelected.length}/${slots} escolhas de habilidade de classe registradas • ${remaining} disponível(is) pelo NEX atual.`;
 $('classPowerCatalog').innerHTML=list.filter(p=>{
  const count=selected.filter(x=>x.name===p[0]&&x.source==='classe').length,req=powerRequirement(p),repeat=!!p[3]?.repeat;
  if(filter==='available'&&(req||remaining<=0||(!repeat&&count>0)))return false;
  if(filter==='selected'&&!count)return false;
  return (p[0]+' '+p[1]+' '+p[2]).toLocaleLowerCase('pt-BR').includes(query);
 }).map(p=>{
  const count=selected.filter(x=>x.name===p[0]&&x.source==='classe').length,req=powerRequirement(p),repeat=!!p[3]?.repeat,blocked=!!req||remaining<=0;
  const controls=count?`<button class="btn danger small" onclick="toggleClassPower('${esc(p[0])}','remove')">Remover um</button>${repeat?`<button class="btn primary small" ${blocked?'disabled':''} onclick="toggleClassPower('${esc(p[0])}','add')">Adicionar outra vez</button>`:''}`:`<button class="btn primary small" ${blocked?'disabled':''} onclick="toggleClassPower('${esc(p[0])}','add')">${blocked?'Indisponível':'Selecionar'}</button>`;
  return `<article class="itemcard"><div class="row"><b>${esc(p[0])}</b><span class="badge neutral">${count?'Selecionado ×'+count:'Classe'}</span></div><p>${esc(p[1])}</p><div class="hint">${esc(p[2]||'Sem pré-requisito adicional informado.')}</div>${req?`<div class="hint" style="color:#e4ad78;margin-top:7px">${esc(req)}</div>`:''}<div class="actions"><button class="btn small" onclick="openCatalogDetail('power',${JSON.stringify(p[0])})">Detalhes</button>${controls}</div></article>`;
 }).join('')||'<div class="empty" style="grid-column:1/-1">Nenhum poder corresponde ao filtro atual.</div>';
}
function toggleClassPower(name,action='toggle'){
 if(!current)return;const list=CLASS_POWER_CATALOG[current.klass]||[],p=list.find(x=>x[0]===name);if(!p)return;current.powers=current.powers||[];
 const matches=current.powers.map((x,i)=>({x,i})).filter(v=>v.x.name===name&&v.x.source==='classe'),repeat=!!p[3]?.repeat;
 if(action==='remove'||(action==='toggle'&&matches.length)){if(!matches.length)return;current.powers.splice(matches[matches.length-1].i,1);}
 else{const req=powerRequirement(p);if(req)return toast(req);const used=current.powers.filter(x=>x.source==='classe').length,slots=classPowerSlots(current);if(used>=slots)return toast('Você já registrou todas as escolhas de habilidade liberadas pelo NEX.');if(matches.length&&!repeat)return toast('Este poder já foi selecionado.');current.powers.push({name,desc:p[1],source:'classe',requirement:p[2]||''});}
 persist();renderEntries('powers');renderClassPowerCatalog();
}
function renderTrail(){if(!current||!$('trailSelect'))return;const options=TRAILS[current.klass]||{};const chosen=normalizeTrailName(current.trail||'');current.trail=chosen;$('trailSelect').innerHTML='<option value="">Selecione uma trilha</option>'+Object.keys(options).map(t=>`<option value="${esc(t)}" ${trailPrerequisiteError(t,false)?'disabled':''}>${esc(t)}${t==='Médico de Campo'?' (requer Medicina)':''}</option>`).join('');$('trailSelect').value=chosen;$('trailSelect').disabled=current.nex<10;if(current.nex<10){$('trailInfo').textContent='A escolha de trilha será liberada em NEX 10%.'}else if(chosen){const catalog=TRAIL_ABILITY_CATALOG[chosen]||{};const available=[10,40,65,99].filter(n=>(catalog[n]||[]).length).length;$('trailInfo').innerHTML=`<b>${esc(chosen)}</b><br>${esc(options[chosen]||'Trilha selecionada.')}<br>${chosen==='Médico de Campo'?'<span class="hint">Pré-requisito: treinamento em Medicina.</span><br>':''}<span class="hint">Catálogo de habilidades: ${available}/4 marcos cadastrados. Os catálogos disponíveis foram conferidos com o livro-base; trilhas ainda não integradas permanecem bloqueadas, sem cadastro manual.</span>`}else{$('trailInfo').textContent='Escolha uma trilha para registrar a progressão do agente.'}
 const marks=[10,40,65,99];$('trailMilestones').innerHTML=marks.map((n,i)=>{const unlocked=current.nex>=n,claimed=!!current.trailClaims?.[n],hasOptions=trailAbilityOptions(chosen,n).length>0;const labels=claimed?current.trailClaims[n]:'Habilidade de trilha';const action=claimed?'<span class="badge neutral">Registrada</span>':!chosen?'<span class="badge neutral">Escolha a trilha</span>':!unlocked?'<span class="badge neutral">Bloqueada</span>':hasOptions?`${trailAbilityOptions(chosen,n).map(o=>`<button class="btn small" onclick="openCatalogDetail('trail',${JSON.stringify(o.value)},${JSON.stringify(chosen)},${n})">Detalhes: ${esc(o.label)}</button>`).join('')}<button class="btn primary small" onclick="claimTrail(${n})">Escolher habilidade</button>`:'<span class="badge neutral">Catálogo em integração</span>';return `<div class="listrow"><div><b>NEX ${n}%</b><div class="hint">${claimed?esc(labels):i===0?'Primeira habilidade da trilha':'Nova habilidade da trilha'}</div></div><div>${action}</div></div>`}).join('');}
function openTrailProgression(){if(!current)return;switchTab('trail');renderTrail();$('tab-trail')?.scrollIntoView({block:'start',behavior:'smooth'});}
function selectTrail(name){if(!current)return;name=normalizeTrailName(name);const trailError=trailPrerequisiteError(name,false);if(trailError){toast(trailError);renderTrail();return;}if(current.nex<10){toast('A trilha é liberada em NEX 10%.');renderTrail();return;}if(name&&!Object.prototype.hasOwnProperty.call(TRAILS[current.klass],name)){toast('Trilha inválida para esta classe.');return;}if(current.trail&&current.trail!==name&&Object.keys(current.trailClaims||{}).length){if(!confirm('Trocar a trilha apaga os registros das habilidades da trilha atual. Deseja continuar?')){renderTrail();return;}current.trailClaims={};}current.trail=name;persist();renderTrail();renderProgression();if(name&&current.nex>=10&&!current.trailClaims?.[10]){const opts=trailAbilityOptions(name,10);if(opts.length){claimTrail(10);return;}toast('Trilha selecionada. O catálogo de habilidades desta trilha ainda está sendo integrado; a escolha manual foi desativada para evitar registros incorretos.');return;}toast(name?'Trilha selecionada.':'Trilha removida.');}
function claimTrail(n){if(!current||!current.trail||current.nex<n)return;current.trailClaims=current.trailClaims||{};if(current.trailClaims[n])return toast('Esta habilidade já foi registrada.');const options=trailAbilityOptions(current.trail,n);if(!options.length)return toast('O catálogo desta trilha ainda está sendo integrado. Nenhum registro manual será solicitado.');openProgressModal({type:'trail',n,title:`Habilidade de ${current.trail}`,desc:`Selecione a habilidade correspondente ao marco de NEX ${n}%.`,fields:[{id:'trailAbility',label:'Habilidade disponível',kind:'select',options}]});}
let activeProgressChoice=null;
function openCatalogDetail(kind,key,trail='',nex=0){
 let title=String(key||'Detalhes'),meta='',body='',summary='',requirement='';
 if(kind==='ritual'){
  const savedRitual=(current?.rituals||[]).find(x=>x.catalogId===key||x.name===key);
  const r=RITUALS.find(x=>x.id===key||(x.name===key&&(!savedRitual||!savedRitual.element||x.element===savedRitual.element)));
  if(!r&&!savedRitual)return toast('Não foi possível localizar esse ritual no catálogo.');
  const ritual=r||savedRitual;
  title=ritual.name;meta=`${ritual.element} • ${ritual.circle}º círculo • Custo-base indicado: ${{1:1,2:3,3:6,4:10}[ritual.circle]} PE`;
  summary=ritual.summary||ritual.desc||'Resumo ainda não cadastrado.';body=`<h3>O que o ritual faz</h3><p>${esc(summary)}</p><p class="hint">O custo, alcance, alvo, duração, resistência e aprimoramentos podem variar conforme a versão e as condições da conjuração; confira esses campos no livro-base antes de resolver a cena.</p>`;
 }else if(kind==='power'){
  const activeClass=current?.klass||chosenClass();const list=CLASS_POWER_CATALOG[activeClass]||[];const p=list.find(x=>x[0]===key);const saved=(current?.powers||[]).find(x=>x.name===key);
  if(!p&&!saved)return toast('Não foi possível localizar esse poder no catálogo.');
  title=key;summary=p?.[1]||saved?.desc||'Sem resumo cadastrado.';requirement=p?.[2]||saved?.requirement||'Não informado';meta=`Habilidade de ${activeClass||'classe'} • ${saved?.source==='versatilidade'?'Obtido por Versatilidade':saved?.source==='classe'?'Habilidade de classe':'Catálogo de habilidades'}`;
  body=`<h3>Descrição</h3><p>${esc(summary)}</p><h3>Pré-requisitos</h3><p>${esc(requirement||'Sem pré-requisito adicional informado.')}</p>`;
  if(p?.[3]?.nex)body+=`<p class="hint">Disponível a partir do NEX ${p[3].nex}%.</p>`;
  if(p?.[3]?.repeat)body+=`<p class="hint">Este poder pode ser escolhido mais de uma vez, conforme as regras indicadas.</p>`;
 }else if(kind==='trail'){
  title=key;const options=trailAbilityOptions(trail,nex);if(!options.some(x=>x.value===key))return toast('Habilidade não encontrada para essa trilha e marco.');
  meta=`Trilha ${trail} • Habilidade de NEX ${nex}%`;
  const known=TRAIL_ABILITY_DESCRIPTIONS[trail]?.[key];
  body=known?`<h3>Descrição resumida</h3><p>${esc(known)}</p>`:`<h3>Descrição detalhada</h3><p>O nome desta habilidade já está cadastrado, mas a explicação mecânica completa ainda não foi validada e integrada nesta versão. Para evitar uma regra incorreta, o Ordo não inventa seu efeito.</p>`;
 }else return;
 $('catalogDetailTitle').textContent=title;$('catalogDetailMeta').textContent=meta;$('catalogDetailBody').innerHTML=body;const detailModal=$('catalogDetailModal');detailModal.hidden=false;detailModal.classList.add('open');detailModal.style.display='flex';detailModal.setAttribute('aria-hidden','false');detailModal.querySelector('.modal-card')?.scrollTo(0,0);
}
function closeCatalogDetail(){const m=$('catalogDetailModal');m.classList.remove('open');m.style.display='none';m.setAttribute('aria-hidden','true');}
const TRAIL_ABILITY_DESCRIPTIONS={};
function openProgressModal(config){activeProgressChoice=config;const modal=$('progressModal');$('progressModalTitle').textContent=config.title;$('progressModalDesc').textContent=config.desc||'';$('progressModalBody').innerHTML=(config.fields||[]).map(f=>{if(f.kind==='select')return `<div class="modal-field"><label>${esc(f.label)}</label><select id="choice_${f.id}"><option value="">Selecione uma opção</option>${f.options.map(o=>`<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('')}</select></div>`;if(f.kind==='checks')return `<div class="modal-field"><label>${esc(f.label)} <span class="hint">(máximo ${f.max})</span></label><div class="modal-options">${f.options.map(o=>`<label class="modal-option"><input type="checkbox" name="choice_${f.id}" value="${esc(o.value)}"><span><b>${esc(o.label)}</b>${o.desc?`<small>${esc(o.desc)}</small>`:''}</span></label>`).join('')}</div></div>`;return `<div class="modal-field"><label>${esc(f.label)}</label><input id="choice_${f.id}" type="text" placeholder="${esc(f.placeholder||'')}"></div>`}).join('');modal.classList.add('open');modal.setAttribute('aria-hidden','false');}
function closeProgressModal(){const m=$('progressModal');m.classList.remove('open');m.setAttribute('aria-hidden','true');activeProgressChoice=null;}
function openMilestoneChoice(n){if(!current||current.nex<n)return;if(n===10){switchTab('trail');if(!current.trail)return toast('Escolha sua trilha na aba Trilha. A primeira habilidade será escolhida pelo catálogo disponível.');return toast('A escolha da trilha e da primeira habilidade é feita na aba Trilha.');}current.progressionClaims=current.progressionClaims||{};if(current.progressionClaims[n])return toast('Este marco já foi registrado.');const m=milestoneFor(current,n);if(!m)return;const label=m[0],fields=[];let desc=m[1];
 if(label.includes('Aumento de atributo')){const valid=ATTRS.filter(k=>current.attrs[k]<5);if(!valid.length)return toast('Todos os atributos já estão no limite 5.');fields.push({id:'attribute',label:'Atributo que receberá +1',kind:'select',options:valid.map(k=>({value:k,label:`${k} (${current.attrs[k]} → ${current.attrs[k]+1})`}))});if(n===50){const classChoices=(CLASS_POWER_CATALOG[current.klass]||[]).filter(p=>!powerRequirement(p)&&((p[3]||{}).repeat||!(current.powers||[]).some(x=>x.name===p[0]&&x.source==='classe')));const otherTrailChoices=Object.entries(TRAIL_ABILITY_CATALOG).filter(([t])=>t!==current.trail&&Object.prototype.hasOwnProperty.call(TRAILS[current.klass]||{},t)).flatMap(([t,marks])=>(marks[10]||[]).map(a=>({value:t+'::'+a,label:t+' — '+a})));const versatilityOptions=[];if(classChoices.length)versatilityOptions.push({value:'classe',label:'Receber um habilidade de classe'});if(otherTrailChoices.length)versatilityOptions.push({value:'outra_trilha',label:'Receber a primeira habilidade de outra trilha'});fields.push({id:'versatility',label:'Versatilidade — escolha uma opção',kind:'select',options:versatilityOptions});if(classChoices.length)fields.push({id:'versatilityPower',label:'Habilidade de classe',kind:'select',options:classChoices.map(p=>({value:p[0],label:p[0]+' — '+p[1]}))});if(otherTrailChoices.length)fields.push({id:'otherTrailAbility',label:'Primeira habilidade da outra trilha',kind:'select',options:otherTrailChoices});}}
 else if(label==='Grau de treinamento'){const from=n===35?'Treinada':'Veterana',to=n===35?'Veterana':'Expert',eligible=(current.trained||[]).filter(t=>t.rank===from);if(!eligible.length)return toast('Não há perícias elegíveis para avançar neste marco.');const limit=(current.klass==='Especialista'?5:current.klass==='Ocultista'?3:2)+(current.attrs.Intelecto||0);fields.push({id:'skills',label:`Perícias para avançar de ${from} para ${to}`,kind:'checks',max:limit,options:eligible.map(t=>({value:t.name,label:t.name,desc:`${from} → ${to}`}))});}
 else if(label.toLowerCase().includes('poder')){const catalog=CLASS_POWER_CATALOG[current.klass]||[],eligible=catalog.filter(p=>!powerRequirement(p)&&((p[3]||{}).repeat||!(current.powers||[]).some(x=>x.name===p[0]&&x.source==='classe')));if(!eligible.length)return toast('Nenhum poder elegível encontrado para esta escolha.');fields.push({id:'power',label:'Habilidade de classe',kind:'select',options:eligible.map(p=>({value:p[0],label:p[0]+' — '+p[1]}))});}
 else if(label==='Habilidade de trilha'){const opts=trailAbilityOptions(current.trail,n);if(!opts.length)return toast('O catálogo desta trilha ainda está sendo integrado. Nenhum registro manual será solicitado.');fields.push({id:'ability',label:'Habilidade disponível',kind:'select',options:opts});}
 else if(label==='Escolhido pelo Outro Lado'){desc+=' O círculo será liberado automaticamente; os rituais aprendidos ficam disponíveis no grimório.';}
 else {fields.push({id:'detail',label:'Registrar escolha recebida (se aplicável)',kind:'text',placeholder:'Nome da escolha ou habilidade'});}
 openProgressModal({type:'milestone',n,label,title:`NEX ${n}% — ${label}`,desc,fields});}
function confirmProgressChoice(){if(!activeProgressChoice||!current)return;const c=activeProgressChoice,get=id=>$(`choice_${id}`)?.value||'',checks=id=>[...document.querySelectorAll(`input[name="choice_${id}"]:checked`)].map(x=>x.value);if(c.type==='trail'){const title=get('trailAbility');if(current.nex<c.n||![10,40,65,99].includes(c.n)||!current.trail||!title||!trailAbilityOptions(current.trail,c.n).some(x=>x.value===title))return toast('Selecione uma habilidade válida e disponível para o NEX atual.');current.trailClaims=current.trailClaims||{};current.trailClaims[c.n]=title;current.progressionClaims=current.progressionClaims||{};current.progressionClaims[c.n]={note:`Trilha ${current.trail} • ${title}`,at:new Date().toISOString()};persist();closeProgressModal();renderTrail();renderProgression();toast(c.n===10?'Trilha e primeira habilidade aplicadas!':'Habilidade de trilha registrada e marco concluído.');return;}
 const n=c.n,m=milestoneFor(current,n),label=m[0];let note='',versatility='';let oldMax=null;
 if(label.includes('Aumento de atributo')){const key=get('attribute');if(!key||!(key in current.attrs)||current.attrs[key]>=5)return toast('Selecione um atributo válido.');oldMax=resourceMax(current.klass,current.nex,current.attrs);current.attrs[key]++;note=key+' +1';if(n===50){versatility=get('versatility');if(versatility==='outra_trilha'){const choice=get('otherTrailAbility'),parts=choice.split('::'),trail=parts[0],ability=parts.slice(1).join('::'),valid=Object.prototype.hasOwnProperty.call(TRAILS[current.klass]||{},trail)&&trail!==current.trail&&trailAbilityOptions(trail,10).some(x=>x.value===ability);if(!valid){current.attrs[key]--;return toast('Selecione uma primeira habilidade disponível de outra trilha.');}current.powers=current.powers||[];current.powers.push({name:ability,desc:'Primeira habilidade da trilha '+trail+' recebida por Versatilidade.',source:'versatilidade'});note+=' • Versatilidade: '+trail+' — '+ability;}else if(versatility==='classe'){const powerName=get('versatilityPower'),power=(CLASS_POWER_CATALOG[current.klass]||[]).find(x=>x[0]===powerName);if(!power||powerRequirement(power)){current.attrs[key]--;return toast('Selecione um habilidade de classe disponível para Versatilidade.');}current.powers=current.powers||[];current.powers.push({name:power[0],desc:power[1],source:'classe',requirement:power[2]||''});note+=' • Versatilidade: '+power[0];}else{current.attrs[key]--;return toast('Selecione uma opção de Versatilidade.');}}}
 else if(label==='Grau de treinamento'){const picks=checks('skills'),from=n===35?'Treinada':'Veterana',to=n===35?'Veterana':'Expert',limit=(current.klass==='Especialista'?5:current.klass==='Ocultista'?3:2)+(current.attrs.Intelecto||0);if(!picks.length||picks.length>limit)return toast(`Selecione de 1 até ${limit} perícias.`);for(const name of picks){const t=(current.trained||[]).find(x=>x.name===name&&x.rank===from);if(!t)return toast('Uma das perícias não atende ao grau exigido.');}picks.forEach(name=>current.trained.find(x=>x.name===name).rank=to);note=picks.join(', ')+' → '+to;}
 else if(label.toLowerCase().includes('poder')){const name=get('power'),p=(CLASS_POWER_CATALOG[current.klass]||[]).find(x=>x[0]===name);if(!p)return toast('Selecione um poder válido.');if(classPowerSlots(current)<=((current.powers||[]).filter(x=>x.source==='classe').length))return toast('Não há espaço de poder disponível.');current.powers=current.powers||[];current.powers.push({name:p[0],desc:p[1],source:'classe',requirement:p[2]||''});note='Poder adicionado: '+p[0];}
 else if(label==='Habilidade de trilha'){const ability=get('ability');if(!ability)return toast('Selecione uma habilidade disponível.');current.trailClaims=current.trailClaims||{};current.trailClaims[n]=ability;note=ability;}
 else if(label==='Escolhido pelo Outro Lado'){current.circleUnlocks=current.circleUnlocks||[];const circle=n===5?1:n===25?2:n===55?3:4;if(!current.circleUnlocks.includes(circle))current.circleUnlocks.push(circle);note=`Acesso a rituais de ${circle}º círculo`;}
 else {note=get('ability').trim()||get('detail').trim()||label;}
 if(oldMax){const newMax=resourceMax(current.klass,current.nex,current.attrs);for(const k of ['pv','pe','san']){const delta=newMax[k]-oldMax[k];if(delta>0)current.current[k]=(current.current[k]??oldMax[k])+delta;}}
 current.progressionClaims=current.progressionClaims||{};current.progressionClaims[n]={note,versatility,at:new Date().toISOString()};persist();closeProgressModal();renderSheet();switchTab('progression');toast('Marco aplicado! A ficha e os recursos foram atualizados automaticamente.');}
function renderProgression(){if(!current||!$('progressionList'))return;const claims=current.progressionClaims||{};const rows=allMilestones(current).filter(x=>x.n<=current.nex);const done=rows.filter(x=>claims[x.n]).length;const pending=rows.filter(x=>!claims[x.n]);$('progressCount').textContent=done+' / '+rows.length+' marcos registrados';const ritualShortcut=current.klass==='Ocultista'&&(current.ritualsPending||0)>0?`<div class="notice"><b>${current.ritualsPending} aprendizado(s) de ritual disponível(is).</b><br>Abra o grimório e escolha entre os rituais liberados pelo seu NEX.<div class="actions"><button class="btn primary small" onclick="openRitualLearning()">Escolher rituais no catálogo</button></div></div>`:'';const trailPending=current.trail?[10,40,65,99].filter(n=>current.nex>=n&&!current.trailClaims?.[n]&&trailAbilityOptions(current.trail,n).length).length:0;const trailShortcut=current.trail&&trailPending?`<div class="notice"><b>${trailPending} habilidade(s) de trilha aguardando escolha.</b><br>As opções cadastradas aparecem na aba Trilha; habilidades sem validação não podem ser registradas manualmente.<div class="actions"><button class="btn primary small" onclick="openTrailProgression()">Abrir habilidades da trilha</button></div></div>`:'';const pendingBox=(pending.length?`<div class="notice"><b>${pending.length} marco(s) aguardando escolha.</b><br>Selecione Registrar para aplicar cada benefício. Atributos, perícias, poderes e demais escolhas serão atualizados diretamente na ficha. Recursos máximos e atuais também acompanham os aumentos de NEX e atributos.</div>`:'<div class="notice">Tudo em dia! Não há marcos pendentes para o NEX atual.</div>')+ritualShortcut+trailShortcut;$('progressionList').innerHTML=pendingBox+rows.map(x=>{const unlocked=current.nex>=x.n,claimed=!!claims[x.n];return `<div class="listrow"><div style="min-width:0"><b>NEX ${x.n}% — ${esc(x.label)}</b><div class="hint">${esc(x.desc)}</div>${claimed?`<div class="hint" style="color:var(--green)">Aplicado na ficha: ${esc(claims[x.n].note||'Concluído')}</div>`:''}</div><div>${claimed?'<span class="badge neutral">Aplicado</span>':unlocked?`<button class="btn primary small" onclick="claimMilestone(${x.n})">Escolher e aplicar</button>`:'<span class="badge neutral">Bloqueado</span>'}</div></div>`}).join('')}
function claimMilestone(n){openMilestoneChoice(n);}

// Catálogo resumido de rituais do livro-base Ordem Paranormal RPG v1.3.
// Amaldiçoar Arma aparece em quatro elementos; as demais entradas seguem a lista por círculo.
const RITUALS = [
['Amaldiçoar Arma','Conhecimento',1,'Imbui arma ou munição com dano adicional do elemento escolhido.'],['Compreensão Paranormal','Conhecimento',1,'Permite compreender idiomas e formas de comunicação.'],['Enfeitiçar','Conhecimento',1,'Torna o alvo mais receptivo e prestativo.'],['Perturbação','Conhecimento',1,'Impõe uma ordem simples ao alvo.'],['Ouvir os Sussurros','Conhecimento',1,'Busca informações por meio de vozes do Outro Lado.'],['Tecer Ilusão','Conhecimento',1,'Cria uma ilusão visual ou sonora.'],['Terceiro Olho','Conhecimento',1,'Permite perceber manifestações paranormais.'],
['Amaldiçoar Arma','Energia',1,'Imbui arma ou munição com dano adicional do elemento escolhido.'],['Amaldiçoar Tecnologia','Energia',1,'Aprimora um acessório ou arma de fogo.'],['Coincidência Forçada','Energia',1,'Concede bônus em testes de perícia.'],['Eletrocussão','Energia',1,'Dispara uma descarga elétrica contra o alvo.'],['Embaralhar','Energia',1,'Cria duplicatas que confundem inimigos e ajudam na Defesa.'],['Luz','Energia',1,'Faz um objeto emitir luz.'],['Polarização Caótica','Energia',1,'Atrai ou repele objetos metálicos.'],
['Amaldiçoar Arma','Morte',1,'Imbui arma ou munição com dano adicional do elemento escolhido.'],['Cicatrização','Morte',1,'Acelera a recuperação de ferimentos.'],['Consumir Manancial','Morte',1,'Absorve energia vital do ambiente para gerar PV temporários.'],['Decadência','Morte',1,'Acelera o desgaste interno do corpo do alvo.'],['Definhar','Morte',1,'Enfraquece o alvo com condições debilitantes.'],['Espirais da Perdição','Morte',1,'Prejudica ataques de inimigos.'],['Nuvem de Cinzas','Morte',1,'Cria uma nuvem que oferece camuflagem.'],
['Amaldiçoar Arma','Sangue',1,'Imbui arma ou munição com dano adicional do elemento escolhido.'],['Arma Atroz','Sangue',1,'Fortalece uma arma corpo a corpo.'],['Armadura de Sangue','Sangue',1,'Reveste o conjurador com uma proteção de sangue.'],['Corpo Adaptado','Sangue',1,'Adapta o corpo a condições ambientais extremas.'],['Distorcer Aparência','Sangue',1,'Altera a aparência de um ou mais alvos.'],['Fortalecimento Sensorial','Sangue',1,'Aprimora os sentidos e a percepção.'],['Ódio Incontrolável','Sangue',1,'Amplifica capacidades físicas e agressividade.'],['Cinerária','Medo',1,'Cria uma névoa que fortalece rituais conjurados em sua área.'],
['Aprimorar Mente','Conhecimento',2,'Aprimora Intelecto ou Presença do alvo.'],['Detecção de Ameaças','Conhecimento',2,'Detecta ameaças e armadilhas na área.'],['Esconder dos Olhos','Conhecimento',2,'Torna o alvo invisível à visão comum.'],['Invadir Mente','Conhecimento',2,'Produz uma rajada mental ou estabelece comunicação telepática.'],['Localização','Conhecimento',2,'Indica a direção de um ser ou objeto escolhido.'],
['Chamas do Caos','Energia',2,'Manipula fogo e calor de diferentes maneiras.'],['Contenção Fantasmagórica','Energia',2,'Prende o alvo com laços de energia.'],['Dissonância Acústica','Energia',2,'Cria uma área em que sons não podem ser ouvidos.'],['Sopro do Caos','Energia',2,'Manipula o ar de formas anormais.'],['Tela de Ruído','Energia',2,'Cria uma película protetora que absorve dano.'],
['Desacelerar Impacto','Morte',2,'Reduz a velocidade de uma queda e amortece impactos.'],['Eco Espiral','Morte',2,'Repete dano sofrido pelo alvo ao longo das rodadas.'],['Paradoxo','Morte',2,'Cria uma área de distorção temporal.'],['Miasma Entrópico','Morte',2,'Produz uma nuvem nociva que afeta os alvos.'],['Velocidade Mortal','Morte',2,'Acelera o alvo, permitindo ações adicionais.'],
['Aprimorar Físico','Sangue',2,'Aprimora Agilidade ou Força do alvo.'],['Descarnar','Sangue',2,'Causa dano e provoca hemorragia.'],['Flagelo de Sangue','Sangue',2,'Força o alvo a obedecer a uma ordem.'],['Hemofagia','Sangue',2,'Causa dano e recupera vida a partir do sangue do alvo.'],['Transfusão Vital','Sangue',2,'Transfere vida do conjurador para curar outro ser.'],['Proteção contra Rituais','Medo',2,'Concede resistência contra efeitos e criaturas paranormais.'],['Rejeitar Névoa','Medo',2,'Dificulta a conjuração de rituais em uma área.'],
['Alterar Memória','Conhecimento',3,'Altera ou apaga memórias recentes do alvo.'],['Contato Paranormal','Conhecimento',3,'Barganha com o Outro Lado para obter auxílio.'],['Mergulho Mental','Conhecimento',3,'Permite vasculhar pensamentos de um alvo.'],['Vidência','Conhecimento',3,'Permite observar e ouvir um alvo à distância.'],
['Convocação Instantânea','Energia',3,'Teletransporta um objeto marcado para as mãos do conjurador.'],['Salto Fantasma','Energia',3,'Teletransporta o conjurador e outros seres.'],['Transfigurar Água','Energia',3,'Controla água e gelo de modo paranormal.'],['Transfigurar Terra','Energia',3,'Controla rochas, lama e areia de modo paranormal.'],
['Âncora Temporal','Morte',3,'Dificulta que o alvo se afaste de um ponto.'],['Poeira da Podridão','Morte',3,'Cria poeira que apodrece aquilo que toca.'],['Tentáculos de Lodo','Morte',3,'Invoca tentáculos que atacam e agarram seres.'],['Zerar Entropia','Morte',3,'Desacelera ou paralisa o alvo.'],
['Ferver Sangue','Sangue',3,'Aquece o sangue do alvo, causando dano e fraqueza.'],['Forma Monstruosa','Sangue',3,'Transforma o conjurador em uma criatura monstruosa.'],['Purgatório','Sangue',3,'Cria uma área de sangue que pune e enfraquece quem a atravessa.'],['Vomitar Pestes','Sangue',3,'Invoca um enxame de pequenas criaturas de Sangue.'],['Dissipar Ritual','Medo',3,'Cancela efeitos de rituais em um alvo ou área.'],
['Controle Mental','Conhecimento',4,'Permite controlar a mente de outra pessoa.'],['Inexistir','Conhecimento',4,'Apaga um alvo da existência.'],['Possessão','Conhecimento',4,'Transfere a consciência do conjurador para o corpo do alvo.'],
['Alterar Destino','Energia',4,'Permite escolher um resultado favorável para um teste próximo.'],['Deflagração de Energia','Energia',4,'Libera uma explosão de energia bruta.'],['Teletransporte','Energia',4,'Teletransporta o conjurador e outros seres.'],
['Convocar o Algoz','Morte',4,'Manifesta o maior medo do alvo como perseguidor.'],['Distorção Temporal','Morte',4,'Permite agir livremente por um breve período.'],['Fim Inevitável','Morte',4,'Abre uma ruptura espacial que suga o que está ao redor.'],
['Capturar o Coração','Sangue',4,'Manipula emoções e vontades do alvo.'],['Invólucro de Carne','Sangue',4,'Cria um clone de carne e sangue do alvo.'],['Vínculo de Sangue','Sangue',4,'Vincula o dano sofrido pelo alvo ao conjurador.'],
['Canalizar o Medo','Medo',4,'Transfere parte do poder paranormal do conjurador.'],['Conhecendo o Medo','Medo',4,'Manifesta medo absoluto na mente do alvo.'],['Lâmina do Medo','Medo',4,'Ataca com uma lâmina formada por Medo puro.'],['Medo Tangível','Medo',4,'Concede imunidades por meio de uma manifestação do Medo.'],['Presença do Medo','Medo',4,'Assume uma forma impossível dentro da Realidade.']
].map((r,i)=>({id:'ritual-'+i,name:r[0],element:r[1],circle:r[2],summary:r[3]}));
function occultistAdvances(nex){return nex===99?19:Math.max(0,Math.floor((nex-5)/5))}
function ritualCircleLimit(nex){return nex>=85?4:nex>=55?3:nex>=25?2:1}
function ritualKnown(r){return (current.rituals||[]).some(x=>x.catalogId===r.id||(x.name||'').trim().toLocaleLowerCase('pt-BR')===r.name.trim().toLocaleLowerCase('pt-BR'))}
function openRitualLearning(){if(!current)return;if(current.klass!=='Ocultista')return toast('O aprendizado automático de rituais por NEX é exclusivo de Ocultistas.');if((current.ritualsPending||0)<=0)return toast('Não há aprendizados pendentes.');if($('ritualElement'))$('ritualElement').value='Todos';if($('ritualCircle'))$('ritualCircle').value='0';if($('ritualAvailability'))$('ritualAvailability').value='unknown';if($('ritualSearch'))$('ritualSearch').value='';switchTab('rituals');renderRitualCatalog();}
function learnRitual(id){if(!current)return;if(current.klass!=='Ocultista')return toast('A seleção automática de rituais está configurada para Ocultistas. Para outras classes, use Aprender Ritual e confira os limites do livro.');const r=RITUALS.find(x=>x.id===id);if(!r)return;if(ritualKnown(r))return toast('Esse ritual já está no grimório.');if(r.circle>ritualCircleLimit(current.nex))return toast('Seu NEX ainda não libera esse círculo.');if((current.ritualsPending||0)<=0)return toast('Não há novos aprendizados de ritual pendentes. Avance o NEX ou confira habilidades que concedem rituais adicionais.');current.rituals=current.rituals||[];current.rituals.push({catalogId:r.id,name:r.name,desc:r.summary,element:r.element,circle:r.circle,source:'Classe'});current.ritualsPending--;persist();renderRitualCatalog();renderEntries('rituals');toast(r.name+' adicionado ao grimório.')}
function ritualElementSlug(e){return ({'Conhecimento':'knowledge','Energia':'energy','Sangue':'blood','Morte':'death','Medo':'fear'})[e]||'fear'}
function renderRitualCatalog(){if(!current||!$('ritualCatalog'))return;const q=($('ritualSearch').value||'').toLocaleLowerCase('pt-BR'),el=$('ritualElement').value,circle=Number($('ritualCircle').value),availability=$('ritualAvailability').value,limit=ritualCircleLimit(current.nex);let list=RITUALS.filter(r=>(!q||(r.name+' '+r.summary+' '+r.element).toLocaleLowerCase('pt-BR').includes(q))&&(el==='Todos'||r.element===el)&&(!circle||r.circle===circle));list=list.filter(r=>availability==='available'?r.circle<=limit:availability==='locked'?r.circle>limit:availability==='known'?ritualKnown(r):availability==='unknown'?!ritualKnown(r):true);$('ritualCatalogCount').textContent=list.length+' opção(ões) • círculo máximo '+limit+'º';$('ritualCatalog').innerHTML=list.length?list.map(r=>{const known=ritualKnown(r),locked=r.circle>limit||current.klass!=='Ocultista'||(current.ritualsPending||0)<=0;return `<div class="itemcard ritual-card element-${ritualElementSlug(r.element)}"><div class="row"><b>${esc(r.name)}</b><span class="badge ritual-element element-${ritualElementSlug(r.element)}">${esc(r.element)} • ${r.circle}º</span></div><p>${esc(r.summary)}</p><div class="row"><span class="hint">Custo-base: ${{1:1,2:3,3:6,4:10}[r.circle]} PE</span><button class="btn small" onclick="openCatalogDetail('ritual','${r.id}')">Ver descrição</button>${known?'<span class="badge neutral">Conhecido</span>':locked?`<span class="badge neutral">${r.circle>limit?'NEX insuficiente':current.klass!=='Ocultista'?'Aprendizado de Ocultista':'Sem aprendizados pendentes'}</span>`:`<button class="btn primary small" onclick="learnRitual('${r.id}')">＋ Aprender</button>`}</div></div>`}).join(''):'<div class="empty" style="grid-column:1/-1">Nenhum ritual encontrado com esses filtros.</div>';if($('ritualKnownCount'))$('ritualKnownCount').textContent=(current.rituals||[]).length+' conhecido(s)'+(current.klass==='Ocultista'?' • '+(current.ritualsPending||0)+' aprendizado(s) pendente(s)':'')}

function renderSheet(){if(!current){go('library');return}const r=resources(current);$('agentName').textContent=current.name;$('agentMeta').textContent=`${current.klass} • NEX ${current.nex}% • Origem: ${current.origin} • ${current.player||'Jogador não informado'}`;['pv','pe','san'].forEach(k=>{$(k+'Value').textContent=`${r[k].cur} / ${r[k].max}`;updateResourceTone(k,r[k].cur,r[k].max)});renderRecoveryMarks();const sheetPage=$('page-sheet');if(sheetPage){sheetPage.classList.toggle('permadead',!!current.permadead);sheetPage.classList.toggle('madness-final',!!current.madness?.permadead)}const photo=$('agentPhoto');if(photo){photo.src=current.photo||'';photo.hidden=!current.photo;} $('sheetAttrs').innerHTML=attrHtml(current.attrs,true,'changeAgentAttr');$('agentNex').innerHTML=[5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99].filter(n=>n<=current.nex).map(n=>`<option value="${n}">${n}%</option>`).join('');$('agentNex').value=current.nex;$('defBonus').value=current.defBonus||0;$('defPenalty').value=current.defPenalty||0;$('diaryText').value=current.diary||'';updateDefense();$('loadLimit').textContent=(current.attrs.Força*5)+' espaços';renderSkills();renderProgression();renderTrail();renderAttacks();renderEntries('powers');renderClassPowerCatalog();renderRitualCatalog();renderEntries('rituals');renderItems();renderGearCatalog();renderAttackWeaponSelect();renderConditions();renderCombatState();if($('attackRollResult'))$('attackRollResult').innerHTML=current.attackResultHtml||'Escolha uma arma para começar.';if($('damageRollResult'))$('damageRollResult').innerHTML=current.damageResultHtml||'O dano aparecerá aqui sem apagar o ataque.'}
function changeNex(){
 if(!current)return;
 const previous=Number(current.nex),nextNex=Number($('agentNex').value);
 if(!Number.isFinite(nextNex)||nextNex<5)return;
 if(nextNex===previous)return;
 const oldMax=resourceMax(current.klass,previous,current.attrs);
 if(current.klass==='Ocultista'){
  const gained=occultistAdvances(nextNex)-occultistAdvances(previous);
  // Ao reduzir NEX, devolve apenas aprendizados ainda não gastos; rituais
  // já aprendidos permanecem no grimório. Isso evita duplicar pendências
  // caso o NEX seja reduzido e depois restaurado.
  current.ritualsPending=Math.max(0,(current.ritualsPending||0)+gained);
 }
 current.nex=nextNex;
 const next=resourceMax(current.klass,current.nex,current.attrs);
 for(const k of ['pv','pe','san']){
  const delta=next[k]-oldMax[k];
  if(delta>0)current.current[k]=(current.current[k]??oldMax[k])+delta;
  else current.current[k]=Math.min(current.current[k]??next[k],next[k]);
 }
 persist();
 // Re-render the sheet, force the sheet page visible, then activate Progressão.
 go('sheet');
 renderSheet();
 document.querySelectorAll('#sheetTabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.tab==='progression'));
 document.querySelectorAll('.subpage').forEach(x=>x.classList.toggle('active',x.id==='tab-progression'));
 const progression=document.getElementById('tab-progression');
 if(progression)progression.scrollIntoView({block:'start',behavior:'smooth'});
 renderHome();
 if(nextNex>previous){
  const pending=allMilestones(current).filter(x=>x.n<=nextNex&&!current.progressionClaims?.[x.n]).length;
  toast(`NEX aumentado para ${nextNex}%. A aba Progressão foi aberta com ${pending} marco(s) aguardando escolha.`);
 }else{
  toast(`NEX ajustado para ${nextNex}%. A aba Progressão foi aberta para revisar os marcos disponíveis.`);
 }
}
function changeAgentAttr(k,d){if(!current)return;const v=current.attrs[k]+d;if(v<0||v>5)return;const oldMax=resourceMax(current.klass,current.nex,current.attrs);current.attrs[k]=v;const next=resourceMax(current.klass,current.nex,current.attrs);for(const r of ['pv','pe','san']){const delta=next[r]-oldMax[r];if(delta>0)current.current[r]=(current.current[r]??oldMax[r])+delta;else current.current[r]=Math.min(current.current[r]??next[r],next[r]);}persist();renderSheet()}
function setResource(k,value){if(!current)return;current.current=current.current||{};const r=resources(current)[k],next=Math.max(0,Math.min(r.max,Number(value)||0));const previous=r.cur;current.current[k]=next;if(k==='pv'&&previous>0&&next===0&&current.combat?.active&&!current.permadead){current.combat.used=Math.min(3,(current.combat.used||0)+1);if(current.combat.used>=3)current.permadead=true;toast(current.permadead?'Terceira queda: personagem em morte definitiva.':`Queda registrada: tentativa ${current.combat.used}/3.`);}if(k==='san'&&next===0){current.madness=current.madness||{used:0,permadead:false};current.madness.active=true;}if(k==='san'&&next>0&&current.madness)current.madness.active=false;persist();renderSheet();}
function resourceChange(k,d){if(!current)return;const r=resources(current)[k];setResource(k,r.cur+d)}
function fillResource(k){if(!current)return;setResource(k,resources(current)[k].max)}
function zeroResource(k){if(!current)return;setResource(k,0)}
function resourceTone(cur,max){if(cur<=0)return 'empty';const ratio=cur/Math.max(1,max);if(ratio>=.999)return 'full';if(ratio>=.5)return 'mid';if(ratio>=.25)return 'low';return 'critical'}
function mixResourceColor(ratio){const start=[75,145,91],end=[185,74,80],t=Math.max(0,Math.min(1,1-ratio));return '#'+start.map((v,i)=>Math.round(v+(end[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function blendHex(a,b,t){const A=a.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16)),B=b.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16));return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function updateResourceTone(k,cur,max){const el=$(k+'Value')?.closest('.resource');if(el){const ratio=Math.max(0,Math.min(1,cur/Math.max(1,max)));const starts={pv:'#4caf68',pe:'#e99545',san:'#8176d8'};const start=starts[k]||'#4caf68';const color=ratio<=0?(k==='pe'?'#080a0b':'#b3262d'):blendHex('#b3262d',start,ratio);el.dataset.tone=resourceTone(cur,max);el.dataset.resource=k;el.style.setProperty('--resource-pct',(ratio*100)+'%');el.style.setProperty('--resource-color',color);el.setAttribute('aria-label',k.toUpperCase()+' '+cur+' de '+max)}}
function editMax(k){if(!current)return;const r=resources(current)[k],v=prompt('Valor máximo de '+k.toUpperCase()+':',r.max);if(v===null)return;const n=Number(v);if(!Number.isFinite(n)||n<1)return toast('Valor inválido.');current.manualMax=current.manualMax||{};current.manualMax[k]=n;persist();renderSheet()}
// Supports manual maximum overrides while retaining book-derived defaults.
const _resources=resources;resources=function(s){const base=_resources(s);for(const k of ['pv','pe','san'])if(s.manualMax?.[k])base[k].max=s.manualMax[k];base.pv.cur=Math.min(base.pv.cur,base.pv.max);base.pe.cur=Math.min(base.pe.cur,base.pe.max);base.san.cur=Math.min(base.san.cur,base.san.max);return base};
function ensureItemIds(){
 if(!current)return;
 current.items=current.items||[];
 current.items.forEach((it,i)=>{if(!it.uid)it.uid='gear-'+current.id+'-'+i+'-'+Math.random().toString(36).slice(2,7);});
}
function hasPower(name){return (current?.powers||[]).some(p=>(p.name||'').toLowerCase()===name.toLowerCase());}
function isHeavyArmor(it){return it?.name==='Proteção pesada'||it?.name==='Escudo';}
function armorProficient(it){
 if(!it||!isHeavyArmor(it))return true;
 return hasPower('Proteção Pesada');
}
function loadStats(){
 if(!current)return {used:0,limit:0,effective:0,over:false,blocked:false};
 ensureItemIds();
 const used=current.items.reduce((n,x)=>n+Math.max(0,(Number(x.spaces)||0)+(itemMods(x).includes('Discreta')||itemMods(x).includes('Discreto')?-1:0)+(itemMods(x).includes('Blindada')||itemMods(x).includes('Reforçada')?1:0))*(Number(x.qty)||1),0);
 const backpack=current.items.some(x=>x.name==='Mochila militar');
 const limit=(current.attrs.Força||0)*5+(backpack?2:0);
 return {used,limit,effective:limit,over:used>limit,blocked:used>limit*2};
}
function protectionBonus(){
 if(!current)return {total:0,parts:[],unproficient:false};
 ensureItemIds();
 const parts=[];
 current.items.forEach(it=>{
  if(!it.equipped)return;
  if(it.name==='Proteção leve')parts.push({name:it.name,value:5+(itemMods(it).includes('Reforçada')?2:0)});
  else if(it.name==='Proteção pesada')parts.push({name:it.name,value:10+(itemMods(it).includes('Reforçada')?2:0)});
  else if(it.name==='Escudo')parts.push({name:it.name,value:2});
 });
 const armor=parts.filter(p=>p.name!=='Escudo').sort((a,b)=>b.value-a.value)[0];
 const shield=parts.find(p=>p.name==='Escudo');
 const chosen=[armor,shield].filter(Boolean);
 const unproficient=current.items.some(it=>it.equipped&&isHeavyArmor(it)&&!armorProficient(it));
 return {total:chosen.reduce((n,p)=>n+p.value,0),parts:chosen,unproficient};
}
function updateDefense(){
 if(!current)return;
 const eq=protectionBonus(),load=loadStats(),manual=Number($('defBonus').value||0),manualPenalty=Math.abs(Number($('defPenalty').value||0));
 const loadPenalty=load.over?5:0;
 const v=10+current.attrs.Agilidade+eq.total+manual-manualPenalty-loadPenalty;
 current.defBonus=manual;current.defPenalty=Number($('defPenalty').value||0);
 $('defValue').textContent=v;$('defBig').textContent=v;
 let notes=eq.parts.length?eq.parts.map(p=>p.name+' +'+p.value).join(' • '):'Nenhuma proteção equipada';
 if(eq.unproficient)notes+=' • não proficiente: –2d20 em testes de Força/Agilidade';
 if(load.over)notes+=' • sobrecarregado: –5 Defesa e perícias afetadas';
 if($('equippedDefenseInfo'))$('equippedDefenseInfo').textContent=notes;
 if($('loadLimit'))$('loadLimit').textContent=load.limit+' espaços'+(load.over?' • SOBRECARREGADO':'');
 persist();
}
function accessoryBonus(skill){
 if(!current)return {value:0,source:'',detail:[]};
 ensureItemIds();
 const candidates=[];
 current.items.forEach(it=>{
  if(it.name==='Utensílio'&&it.equipped&&it.bonusSkill===skill)candidates.push({value:applyAccessoryMods(it).bonus,source:'item',name:it.name});
  if(it.name==='Utensílio'&&it.equipped&&applyAccessoryMods(it).extra===skill)candidates.push({value:2,source:'item',name:it.name+' (função adicional)'});
  if(it.name==='Vestimenta'&&it.equipped&&it.bonusSkill===skill)candidates.push({value:applyAccessoryMods(it).bonus,source:'item',name:it.name});
  if(it.name==='Vestimenta'&&it.equipped&&applyAccessoryMods(it).extra===skill)candidates.push({value:2,source:'item',name:it.name+' (função adicional)'});
  if($('itemConditionApplies')?.checked&&it.name==='Binóculos'&&it.bonusSkill==='Percepção'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'observar coisas distantes'});
  if($('itemConditionApplies')?.checked&&it.name==='Equipamento de sobrevivência'&&it.bonusSkill==='Sobrevivência'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'acampar ou orientar-se'});
  if($('itemConditionApplies')?.checked&&it.name==='Máscara de gás'&&it.bonusSkill==='Fortitude'&&it.equipped)candidates.push({value:10,source:'item',name:it.name,condition:'efeitos que dependam de respiração'});
  if($('itemConditionApplies')?.checked&&it.name==='Arpéu'&&it.bonusSkill==='Atletismo'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'subir com corda'});
  if($('itemConditionApplies')?.checked&&it.name==='Corda'&&it.bonusSkill==='Atletismo'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'descer/subir com corda'});
  if($('itemConditionApplies')?.checked&&it.name==='Pé de cabra'&&it.bonusSkill==='Atletismo'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'arrombar portas'});
  if($('itemConditionApplies')?.checked&&it.name==='Traje hazmat'&&it.bonusSkill==='Fortitude'&&it.equipped)candidates.push({value:5,source:'item',name:it.name,condition:'efeitos ambientais'});
 });
 const best=candidates.sort((a,b)=>b.value-a.value)[0];
 return best?{value:best.value,source:best.name,detail:candidates}:{value:0,source:'',detail:[]};
}
function kitPenalty(skill,required){
 if(!required)return 0;
 const kit=(current.items||[]).some(it=>(it.name==='Kit de perícia'&&it.kitSkill===skill)||applyAccessoryMods(it).instrumental===skill);
 return kit?0:-5;
}
function skillRollPenalty(skill,attr){
 let penalty=0,notes=[];
 const load=loadStats();
 if(load.over&&['Força','Agilidade'].includes(attr)){penalty-=5;notes.push('sobrecarga –5');}
 const unprof=current.items.some(it=>it.equipped&&isHeavyArmor(it)&&!armorProficient(it));
 if(unprof&&['Força','Agilidade'].includes(attr)){notes.push('proteção sem proficiência: 2d20 menor');}
 const kit=kitPenalty(skill,$('kitRequired')?.checked);
 if(kit){penalty+=kit;notes.push('sem kit –5');}
 return {penalty,notes,disadvantage:unprof&&['Força','Agilidade'].includes(attr)};
}
function skillTrainingValue(t){if(!t)return 0;if(Number.isFinite(Number(t.value)))return Math.max(0,Math.min(20,Number(t.value)));return ({Treinada:5,Veterana:10,Expert:15,Especialista:20}[t.rank]||5)}
function setSkillTraining(name,value){if(!current)return;current.trained=Array.isArray(current.trained)?current.trained:[];const n=Math.max(0,Math.min(20,Number(value)||0));let t=current.trained.find(x=>x.name===name);if(n===0){current.trained=current.trained.filter(x=>x.name!==name)}else{const rank=({5:'Treinada',10:'Veterana',15:'Expert',20:'Especialista'})[n];if(t){t.value=n;t.rank=rank}else current.trained.push({name,rank,value:n});}persist();renderSkills();}
function cycleTraining(name){const t=(current?.trained||[]).find(x=>x.name===name),v=skillTrainingValue(t);setSkillTraining(name,v>=20?0:v+5)}
function removeTraining(name){setSkillTraining(name,0)}
function chooseSkillTraining(name){if(!current)return;const t=(current.trained||[]).find(x=>x.name===name),v=skillTrainingValue(t),next=v>=20?0:v+5;setSkillTraining(name,next);toast(name+': '+(next?('treinamento +'+next):'sem treinamento'));}
function renderSkills(){
 if(!current)return;
 const q=($('skillSearch')?.value||'').toLocaleLowerCase('pt-BR');
 current.trained=Array.isArray(current.trained)?current.trained:[];
 const trained=current.trained;
 $('skillCount').textContent=trained.length+' treinadas';
 $('skillList').innerHTML=SKILLS.filter(([n])=>n.toLocaleLowerCase('pt-BR').includes(q)).map(([n,a])=>{
  const t=trained.find(x=>x.name===n),value=skillTrainingValue(t),rank=value?({5:'Treinado',10:'Veterano',15:'Expert',20:'Especialista'}[value]):'Não treinado';
  return `<div class="skillrow ${value?'skill-trained':''}"><div class="skillidentity"><div class="skill-name"><b>${value?'★ ':''}${n}</b><small>${a} • ${rank}</small></div></div><div class="skillactions"><button class="skill-value ${value?'is-trained':''}" onclick="chooseSkillTraining('${n}')" title="Alterar treinamento">${value?'+':''}${value}</button><button class="btn primary small skill-roll-inline" onclick="rollSkill('${n}','${a}')">Rolar</button></div></div>`;
 }).join('');
}
function rollSkill(n,a){
 $('skillRollPanel')?.classList.remove('is-closed');$('skillRollPanel')?.classList.add('is-open');
 const attr=current.attrs[a]||0,pen=skillRollPenalty(n,a),equip=accessoryBonus(n);
 const baseQty=attr===0?2:attr;
 let dice=Array.from({length:baseQty},()=>1+Math.floor(Math.random()*20)),chosen=attr===0?Math.min(...dice):Math.max(...dice),mode=attr===0?'menor':baseQty>1?'maior':'normal';
 if(pen.disadvantage){dice=Array.from({length:2},()=>1+Math.floor(Math.random()*20));chosen=Math.min(...dice);mode='menor por não proficiência';}
 const t=current.trained.find(x=>x.name===n),training=t?skillTrainingValue(t):0;
 const mod=Number($('rollMod').value||0),gear=equip.value||0,penalty=pen.penalty,total=chosen+training+mod+gear+penalty;
 const details=[...pen.notes];if(equip.source)details.push(`${equip.source} +${gear}`);
 $('rollResult').innerHTML=`<div class="muted">${n} • ${a} • ${dice.length}d20 ${mode==='normal'?'': '('+mode+')'}</div><div class="rolltotal ${chosen===20?'natural-20':''}">${total}</div><div class="dice">${dice.map(v=>`<span class="die" style="${v===chosen?'border-color:var(--gold);color:var(--gold)':''}">d20 ${v}${v===chosen?' ✓':''}</span>`).join('')}</div><div class="hint">Dado escolhido ${chosen} • Treinamento +${training} • Itens +${gear} • Modificador ${mod>=0?'+':''}${mod} • Penalidades ${penalty}</div><b>Total: ${chosen} + ${training} + ${gear} + (${mod}) + (${penalty}) = ${total}</b>${details.length?`<div class="hint" style="margin-top:7px">${details.join(' • ')}</div>`:''}`;
}
function closeSkillRoll(){const p=$('skillRollPanel');if(p){p.classList.remove('is-open');p.classList.add('is-closed')}if($('rollResult'))$('rollResult').textContent='Selecione uma perícia e pressione Rolar.'}
function switchTab(tab){document.querySelectorAll('#sheetTabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));document.querySelectorAll('.subpage').forEach(x=>x.classList.toggle('active',x.id==='tab-'+tab))}
document.querySelectorAll('#sheetTabs .tab').forEach(x=>x.addEventListener('click',()=>switchTab(x.dataset.tab)));
function weaponItems(){
 ensureItemIds();
 return (current?.items||[]).filter(it=>it.gearType==='Armas');
}
function selectedWeapon(){
 const id=$('attackWeapon')?.value;
 return weaponItems().find(it=>it.uid===id)||null;
}
function selectAttackWeapon(id){
 const it=weaponItems().find(x=>x.uid===id);
 if(!it){$('weaponReady').textContent='Sem arma selecionada';return;}
 const desc=(it.description||'').toLowerCase();
 $('attackSkill').value=(desc.includes('disparo')||desc.includes('fogo'))?'Pontaria':'Luta';
 $('weaponReady').textContent=it.equipped?'Equipado':'No inventário';
 updateAdvancedWeaponControls(it);
 const st=weaponStats(it);$('attackRollResult').textContent=it.name+' • Dano '+(st.damage||'não cadastrado')+' • Crítico '+(st.margin+'/x'+st.mult)+' • Alcance '+st.range;renderAmmoStatus();
}
function renderAttackWeaponSelect(){
 if(!$('attackWeapon'))return;
 const list=weaponItems(),sel=$('attackWeapon'),previous=sel.value;
 sel.innerHTML='<option value="">Selecione uma arma do inventário</option>'+list.map(it=>`<option value="${esc(it.uid)}">${esc(it.name)}${it.equipped?' • equipada':''}</option>`).join('');
 if(list.some(it=>it.uid===previous))sel.value=previous;
 else if(current.activeWeaponUid&&list.some(it=>it.uid===current.activeWeaponUid))sel.value=current.activeWeaponUid;
 else if(list.length)sel.value=list[0].uid;
 if(sel.value){current.activeWeaponUid=sel.value;selectAttackWeapon(sel.value);}
 else {$('weaponReady').textContent='Sem arma selecionada';$('attackRollResult').textContent='Adicione uma arma ao inventário para usar esta área.';updateAdvancedWeaponControls(null);renderAmmoStatus();}
}
function isAutomaticWeapon(it){return ['Fuzil de assalto','Submetralhadora','Metralhadora'].includes(it?.name)||itemMods(it||{}).includes('Ferrolho Automático');}
function isAgileWeapon(it){return ['Faca','Punhal','Cajado','Nunchaku','Florete','Katana'].includes(it?.name);}
function updateAdvancedWeaponControls(it){
 const auto=isAutomaticWeapon(it),machine=it?.name==='Metralhadora',saw=it?.name==='Motosserra';
 const set=(id,show)=>{const el=$(id);if(el)el.style.display=show?'block':'none';};
 set('burstField',auto);set('supportField',machine);set('chainsawField',saw);
 if(!auto&&$('attackMode'))$('attackMode').value='single';
 if(!machine&&$('machineSupported'))$('machineSupported').checked=false;
 if(!saw&&$('chainsawOn'))$('chainsawOn').checked=false;
}
function weaponProficiency(it){
 const desc=(it.description||'').toLowerCase();
 if(desc.includes('pesada'))return false;
 if(desc.includes('tática')){
  if(current.klass==='Combatente')return true;
  if(hasPower('Balística Avançada')&&(desc.includes('fogo')||desc.includes('disparo')))return true;
  return false;
 }
 return true;
}
function weaponCritical(it){
 const c=String(it.critical||'20/x2').toLowerCase();
 const marginMatch=c.match(/(18|19|20)/),multMatch=c.match(/x([234])/);
 return {margin:marginMatch?Number(marginMatch[1]):20,mult:multMatch?Number(multMatch[1]):2};
}
function rollWeaponAttack(){
 const it=selectedWeapon();if(!it)return toast('Selecione uma arma do inventário.');
 const ammo=selectedAmmo(),wstatsCheck=weaponStats(it);if(wstatsCheck.caliberGross&&!ammo?.caliberGross)return toast('Esta arma exige um pacote de munição de calibre grosso.');if(!wstatsCheck.caliberGross&&ammo?.caliberGross)return toast('Munição de calibre grosso exige uma arma com a modificação Calibre Grosso.');
 const desc=(it.description||'').toLowerCase(),skill=(desc.includes('corpo a corpo')?'Luta':'Pontaria'),agile=isAgileWeapon(it),attr=skill==='Luta'?(agile?'Agilidade':'Força'):'Agilidade';
 $('attackSkill').value=skill;
 const proficient=weaponProficiency(it),attrValue=current.attrs[attr]||0;
 const qty=proficient?(attrValue===0?2:attrValue):2;
 const dice=Array.from({length:qty},()=>1+Math.floor(Math.random()*20));
 const chosen=proficient?(attrValue===0?Math.min(...dice):Math.max(...dice)):Math.min(...dice);
 const t=(current.trained||[]).find(x=>x.name===skill),training=t?skillTrainingValue(t):0;
 const mode=isAutomaticWeapon(it)?($('attackMode')?.value||'single'):'single';
 const burstPenalty=mode==='burst'&&!itemMods(it).includes('Compensador')?-5:0;
 const machinePenalty=it.name==='Metralhadora'&&(attrValue<4)&&!$('machineSupported')?.checked?-5:0;
 const chainsawPenalty=it.name==='Motosserra'?-5:0;
 const situational=Number($('attackMod').value||0)+weaponStats(it).attack;
 const penalty=burstPenalty+machinePenalty+chainsawPenalty;
 const total=chosen+training+situational+penalty;
 const cr=weaponStats(it),crit=chosen>=cr.margin;
 current.lastAttack={weaponUid:it.uid,weaponName:it.name,critical:crit,attackTotal:total,natural:chosen,mode,at:new Date().toISOString()};
 const prof=desc.includes('pesada')?'Arma pesada':desc.includes('tática')?'Arma tática':'Arma simples';
 const penalties=[burstPenalty?`Rajada ${burstPenalty}`:mode==='burst'?'Rajada: sem penalidade (Compensador)':'',machinePenalty?'Metralhadora sem apoio –5':'',chainsawPenalty?'Motosserra –5':''].filter(Boolean).join(' • ')||'Nenhuma';
 current.attackResultHtml=`<div class="muted">${esc(it.name)} • ${skill} (${attr}) • ${prof} • ${proficient?'Proficiente':'SEM PROFICIÊNCIA'}</div><div class="rolltotal ${chosen===20?'natural-20':''}">${total}</div><div class="dice">${dice.map(v=>`<span class="die" style="${v===chosen?'border-color:var(--gold);color:var(--gold)':''}">d20 ${v}${v===chosen?' ✓':''}</span>`).join('')}</div><div class="hint">Dado escolhido ${chosen} • Treinamento +${training} • Modificador +${situational} • Penalidades: ${penalties}${proficient?'':' • não proficiente: 2d20 menor'}</div><b>Total do teste de ataque: ${total}</b><div style="margin-top:8px">${crit?'<b style="color:var(--green)">CRÍTICO — margem atingida no dado natural</b>':'<span class="hint">Teste registrado. Compare o total com a Defesa do alvo durante a resolução da cena.</span>'}</div><div class="hint" style="margin-top:7px">Margem crítica ${cr.margin} • Multiplicador x${cr.mult} • Bônus de modificação +${cr.attack} ataque.${mode==='burst'?' Rajada: +1 dado de dano no mesmo tipo.':''}${it.name==='Motosserra'?' A motosserra causa dados adicionais sempre que um dado de dano resultar 6.':''}${it.name==='Metralhadora'&&attrValue<4?' Força abaixo de 4: precisa estar apoiada para evitar a penalidade.':''}</div>`;const attackBox=$('attackRollResult');if(attackBox)attackBox.innerHTML=current.attackResultHtml;persist();
}
let activeAttributeRoll=null;
function rollAttribute(name){if(!current)return;const count=Math.max(1,Math.min(5,Number(current.attrs?.[name])||0));const result=rollDiceFormula(count+'d20');if(!result)return;activeAttributeRoll={attribute:name,dice:[...result.dice],rerolled:false,rerolledIndex:-1,originalDice:[...result.dice]};renderAttributeRollModal();}
function renderAttributeRollModal(){if(!activeAttributeRoll)return;const r=activeAttributeRoll,modal=$('attributeRollModal');$('attributeRollTitle').textContent='Teste de '+r.attribute;$('attributeRollMeta').textContent=r.dice.length+'d20 • '+(r.rerolled?'O pior dado já foi rolado novamente.':'Você pode usar Sortudo para rolar novamente o pior dado.');const low=Math.min(...r.dice),idx=r.dice.indexOf(low);$('attributeRollDice').innerHTML=r.dice.map((v,i)=>`<button type="button" class="attribute-die ${i===idx&&!r.rerolled?'die-lowest':''}" ${r.rerolled||i!==idx?'disabled':''} onclick="rerollLowestAttributeDie()"><small>Dado ${i+1}</small><b>${v}</b>${i===idx&&!r.rerolled?'<span>Rolar novamente</span>':''}</button>`).join('');$('attributeRollResult').textContent='Resultado do teste: '+Math.max(...r.dice);$('attributeRollModal').classList.add('open');$('attributeRollModal').setAttribute('aria-hidden','false');}
function rerollLowestAttributeDie(){if(!activeAttributeRoll||activeAttributeRoll.rerolled)return;const r=activeAttributeRoll,idx=r.dice.indexOf(Math.min(...r.dice)),old=r.dice[idx],next=1+Math.floor(Math.random()*20);r.dice[idx]=next;r.rerolled=true;r.rerolledIndex=idx;r.originalDice[idx]=old;renderAttributeRollModal();$('attributeRollMeta').textContent='Sortudo usado: dado '+(idx+1)+' mudou de '+old+' para '+next+'.';current.lastAttributeRoll={attribute:r.attribute,dice:[...r.dice],result:Math.max(...r.dice),rerolled:true,at:Date.now()};persist();}
function closeAttributeRoll(){const m=$('attributeRollModal');m.classList.remove('open');m.setAttribute('aria-hidden','true');activeAttributeRoll=null;}
function rollDiceFormula(formula,bonus=0,multiplier=1){
 const clean=String(formula||'').replace(/\s/g,'');
 const m=clean.match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/i);
 if(!m)return null;
 const count=Math.min(100,Number(m[1])*Math.max(1,Number(multiplier)||1)),sides=Number(m[2]);if(!count||!sides||sides>1000)return null;
 const dice=Array.from({length:count},()=>1+Math.floor(Math.random()*sides));
 const fixed=(m[3]==='-'?-1:1)*Number(m[4]||0),total=dice.reduce((a,b)=>a+b,0)+fixed+Number(bonus||0);
 return {dice,total,fixed,bonus:Number(bonus||0)};
}
function rollWeaponDamage(){
 const it=selectedWeapon();if(!it)return toast('Selecione uma arma do inventário.');
 if(it.name==='Motosserra'&&!$('chainsawOn')?.checked)return toast('Ligue a motosserra primeiro; isso exige uma ação de movimento.');
 let formula=it.damage||'';
 if(formula.includes('/')){const choice=prompt('Esta arma possui duas opções de dano. Digite a fórmula desejada:\n'+formula.split('/').join('\n'),'1d6');if(choice===null)return;formula=choice.trim();}
 const last=current.lastAttack,crit=!!(last&&last.weaponUid===it.uid&&last.hit&&last.critical),cr=weaponStats(it),ammo=selectedAmmo(),ammoMods=ammo?itemMods(ammo):[];
 formula=cr.damage||formula;
 if(cr.caliberGross){if(!ammo?.caliberGross)return toast('Esta arma exige munição de calibre grosso. Selecione um pacote compatível marcado como calibre grosso.');formula=formula.replace(/^(\d+)d(\d+)/,(_,n,d)=>(Number(n)+1)+'d'+d);}
 else if(ammo?.caliberGross)return toast('Munição de calibre grosso só pode ser usada em arma com a modificação Calibre Grosso.');
 if(last?.weaponUid===it.uid&&last.mode==='burst'&&isAutomaticWeapon(it))formula=formula.replace(/^(\d+)d(\d+)/,(_,n,d)=>(Number(n)+1)+'d'+d);
 const desc=(it.description||'').toLowerCase(),isMelee=desc.includes('corpo a corpo')||desc.includes('arremesso');
 const strength=isMelee?(current.attrs[isAgileWeapon(it)?'Agilidade':'Força']||0):(/arco composto/i.test(it.name)?(current.attrs.Força||0):0);
 const criticalMultiplier=crit?cr.mult+(ammoMods.includes('Dum Dum')?1:0):1;
 const result=rollDiceFormula(formula,Number($('damageMod').value||0)+strength+cr.dmg,criticalMultiplier);
 if(!result)return toast('A fórmula de dano não está em um formato reconhecido. Confira o cadastro da arma.');
 let chainsawExtra=[];if(it.name==='Motosserra'){
  const sides=Number((formula.match(/d(\d+)/i)||[])[1]||6);let pending=result.dice.filter(v=>v===6).length,guard=0;
  while(pending>0&&guard<100){const rolled=1+Math.floor(Math.random()*sides);chainsawExtra.push(rolled);if(rolled===6)pending++;pending--;guard++;}
 }
 let extraDamage=null;if(ammoMods.includes('Explosiva'))extraDamage=rollDiceFormula('2d6');
 const total=result.total+chainsawExtra.reduce((a,b)=>a+b,0)+(extraDamage?.total||0),dice=[...result.dice,...chainsawExtra,...(extraDamage?.dice||[])];
 current.damageResultHtml=`<div class="muted">${esc(it.name)} • Dano ${esc(formula)}${last?.weaponUid===it.uid&&last.mode==='burst'?' • Rajada +1 dado':''}${crit?' • CRÍTICO x'+criticalMultiplier:''}${ammo?' • '+esc(ammo.name):''}</div><div class="rolltotal">${total}</div><div class="dice">${dice.map(v=>`<span class="die">${v}</span>`).join('')}</div><div class="hint">Atributo no dano ${strength>=0?'+':''}${strength} • Modificador adicional ${result.bonus-strength>=0?'+':''}${result.bonus-strength} • Bônus fixo da fórmula ${result.fixed>=0?'+':''}${result.fixed}${chainsawExtra.length?' • Dados extras da motosserra +'+chainsawExtra.reduce((a,b)=>a+b,0):''}${extraDamage?' • Munição explosiva +'+extraDamage.total:''}</div><b>Dano total: ${total}</b><div class="hint">Crítico multiplica somente os dados da fórmula da arma; bônus numéricos, atributo e dano explosivo adicional não são multiplicados.${ammoMods.includes('Dum Dum')&&crit?' Dum Dum aumentou o multiplicador em +1.':''}${it.name==='Motosserra'?' Cada resultado 6 nos dados da motosserra gerou um dado adicional.':''}</div>`;const damageBox=$('damageRollResult');if(damageBox)damageBox.innerHTML=current.damageResultHtml;persist();
}
function addAttack(){const name=prompt('Nome do ataque ou arma:');if(!name?.trim())return;const damage=prompt('Dano (ex.: 1d6+2):','1d6');current.attacks.push({name:name.trim(),damage:damage||'—',skill:'Luta',range:'Corpo a corpo'});persist();renderAttacks()}
function renderAttacks(){
 if(!current)return;
 renderAttackWeaponSelect();
 $('attackList').innerHTML=current.attacks.length?current.attacks.map((x,i)=>`<div class="itemcard"><div class="row"><b>${esc(x.name)}</b><button class="btn danger small" onclick="removeEntry('attacks',${i})">Remover</button></div><p>Dano: ${esc(x.damage)} • Teste: ${esc(x.skill)} • ${esc(x.range)}</p></div>`).join(''):'<div class="empty" style="grid-column:1/-1">Nenhum ataque anotado manualmente. Você pode usar diretamente as armas do inventário acima.</div>';
}
function addEntry(type){if(!current)return;if(type==='rituals'){switchTab('rituals');$('ritualSearch')?.focus();toast('Escolha um ritual no catálogo disponível.');}else{switchTab('powers');$('powerSearch')?.focus();toast('Escolha um poder no catálogo disponível.');}}
function renderEntries(type){const arr=current[type]||[],id=type==='powers'?'powerList':'ritualList';if(type==='powers'&&$('powerCount'))$('powerCount').textContent=arr.length+' selecionado(s)';$(id).innerHTML=arr.length?arr.map((x,i)=>`<div class="itemcard"><div class="row"><b>${esc(x.name)}</b><div class="actions" style="margin:0"><button class="btn small" onclick="openCatalogDetail('${type==='rituals'?'ritual':'power'}',${JSON.stringify(x.catalogId||x.name)})">Detalhes</button><button class="btn danger small" onclick="removeEntry('${type}',${i})">Remover</button></div></div>${type==='rituals'?`<span class="badge ritual-element element-${ritualElementSlug(x.element)}">${esc(x.element)} • ${esc(x.circle)}º círculo</span>`:x.source?`<span class="badge neutral">${esc(x.source==='classe'?'Habilidade de classe':x.source)}</span>`:''}<p>${esc(x.desc||'Sem descrição registrada.')}</p></div>`).join(''):'<div class="empty" style="grid-column:1/-1">Nenhum registro adicionado.</div>'}
function removeEntry(type,i){if(!confirm('Remover este registro?'))return;const removed=current[type][i];current[type].splice(i,1);if(type==='rituals'&&removed?.source==='Classe')current.ritualsPending=(current.ritualsPending||0)+1;persist();if(type==='attacks')renderAttacks();else if(type==='items'){renderItems();renderAttackWeaponSelect();updateDefense()}else renderEntries(type);if(type==='powers')renderClassPowerCatalog();if(type==='rituals')renderRitualCatalog();}

const GEAR=[["Faca", "Armas", 0, 1, "1d4", "19", "Curto", "C", "Simples • corpo a corpo leve"], ["Martelo", "Armas", 0, 1, "1d6", "x2", "—", "I", "Simples • corpo a corpo leve"], ["Punhal", "Armas", 0, 1, "1d4", "x3", "—", "P", "Simples • corpo a corpo leve"], ["Bastão", "Armas", 0, 1, "1d6/1d8", "x2", "—", "I", "Simples • corpo a corpo uma mão"], ["Machete", "Armas", 0, 1, "1d6", "19", "—", "C", "Simples • corpo a corpo uma mão"], ["Lança", "Armas", 0, 1, "1d6", "x2", "Curto", "P", "Simples • corpo a corpo uma mão"], ["Cajado", "Armas", 0, 2, "1d6", "x2", "—", "I", "Simples • corpo a corpo duas mãos"], ["Arco", "Armas", 0, 2, "1d6", "x3", "Médio", "P", "Simples • disparo duas mãos"], ["Besta", "Armas", 0, 2, "1d8", "19", "Médio", "P", "Simples • disparo duas mãos"], ["Pistola", "Armas", 1, 1, "1d12", "18", "Curto", "B", "Simples • fogo leve"], ["Revólver", "Armas", 1, 1, "2d6", "19/x3", "Curto", "B", "Simples • fogo leve"], ["Fuzil de caça", "Armas", 1, 2, "2d8", "19/x3", "Médio", "B", "Simples • fogo duas mãos"], ["Machadinha", "Armas", 0, 1, "1d6", "x3", "Curto", "C", "Tática • corpo a corpo leve"], ["Nunchaku", "Armas", 0, 1, "1d8", "x2", "—", "I", "Tática • corpo a corpo leve"], ["Corrente", "Armas", 0, 1, "1d8", "x2", "—", "I", "Tática • corpo a corpo uma mão"], ["Espada", "Armas", 1, 1, "1d8/1d10", "19", "—", "C", "Tática • corpo a corpo uma mão"], ["Florete", "Armas", 1, 1, "1d6", "18", "—", "C", "Tática • corpo a corpo uma mão"], ["Machado", "Armas", 1, 1, "1d8", "x3", "—", "C", "Tática • corpo a corpo uma mão"], ["Maça", "Armas", 1, 1, "2d4", "x2", "—", "I", "Tática • corpo a corpo uma mão"], ["Acha", "Armas", 1, 2, "1d12", "x3", "—", "C", "Tática • corpo a corpo duas mãos"], ["Gadanho", "Armas", 1, 2, "2d4", "x4", "—", "C", "Tática • corpo a corpo duas mãos"], ["Katana", "Armas", 1, 2, "1d10", "19", "—", "C", "Tática • corpo a corpo duas mãos"], ["Marreta", "Armas", 1, 2, "3d4", "x2", "—", "I", "Tática • corpo a corpo duas mãos"], ["Montante", "Armas", 1, 2, "2d6", "19", "—", "C", "Tática • corpo a corpo duas mãos"], ["Motosserra", "Armas", 1, 2, "3d6", "x2", "—", "C", "Tática • corpo a corpo duas mãos"], ["Arco composto", "Armas", 1, 2, "1d10", "x3", "Médio", "P", "Tática • disparo duas mãos"], ["Balestra", "Armas", 1, 2, "1d12", "19", "Médio", "P", "Tática • disparo duas mãos"], ["Submetralhadora", "Armas", 1, 1, "2d6", "19/x3", "Curto", "B", "Tática • fogo uma mão"], ["Espingarda", "Armas", 1, 2, "4d6", "x3", "Curto", "B", "Tática • fogo duas mãos"], ["Fuzil de assalto", "Armas", 2, 2, "2d10", "19/x3", "Médio", "B", "Tática • fogo duas mãos"], ["Fuzil de precisão", "Armas", 3, 2, "2d10", "19/x3", "Longo", "B", "Tática • fogo duas mãos"], ["Bazuca", "Armas", 3, 2, "10d8", "x2", "Médio", "I", "Pesada • fogo duas mãos"], ["Lança-chamas", "Armas", 3, 2, "6d6", "x2", "Curto", "Fogo", "Pesada • fogo duas mãos"], ["Metralhadora", "Armas", 2, 2, "2d12", "19/x3", "Médio", "B", "Pesada • fogo duas mãos"], ["Flechas", "Munições", 0, 1, "—", "—", "—", "—", "Munição • arco/besta"], ["Balas curtas", "Munições", 0, 1, "—", "—", "—", "—", "Munição • pistola, revólver e submetralhadora"], ["Balas longas", "Munições", 1, 1, "—", "—", "—", "—", "Munição • fuzis e metralhadoras"], ["Cartuchos", "Munições", 1, 1, "—", "—", "—", "—", "Munição • espingarda"], ["Foguete", "Munições", 1, 1, "—", "—", "—", "—", "Munição • bazuca"], ["Combustível", "Munições", 1, 1, "—", "—", "—", "—", "Munição • lança-chamas"], ["Proteção leve", "Proteções", 1, 2, "", "", "", "", "+5 Defesa"], ["Proteção pesada", "Proteções", 2, 5, "", "", "", "", "+10 Defesa; RD 2 contra balístico, corte, impacto e perfuração"], ["Escudo", "Proteções", 1, 2, "", "", "", "", "+2 Defesa; precisa ser empunhado"], ["Kit de perícia", "Acessórios", 0, 1, "", "", "", "", "Kit específico; sem ele, –5 no teste"], ["Utensílio", "Acessórios", 1, 1, "", "", "", "", "+2 em uma perícia (exceto Luta/Pontaria)"], ["Vestimenta", "Acessórios", 1, 1, "", "", "", "", "+2 em uma perícia (exceto Luta/Pontaria)"], ["Granada de atordoamento", "Explosivos", 0, 1, "", "", "", "", "Área de 6m"], ["Granada de fragmentação", "Explosivos", 1, 1, "", "", "", "", "Área de 6m"], ["Granada de fumaça", "Explosivos", 0, 1, "", "", "", "", "Área de 6m"], ["Granada incendiária", "Explosivos", 1, 1, "", "", "", "", "Área de 6m"], ["Mina antipessoal", "Explosivos", 1, 1, "", "", "", "", "Explosivo remoto"], ["Algemas", "Operacionais", 0, 1], ["Arpéu", "Operacionais", 0, 1], ["Bandoleira", "Operacionais", 1, 1], ["Binóculos", "Operacionais", 0, 1], ["Bloqueador de sinal", "Operacionais", 1, 1], ["Cicatrizante", "Operacionais", 1, 1], ["Corda", "Operacionais", 0, 1], ["Equipamento de sobrevivência", "Operacionais", 0, 2], ["Lanterna tática", "Operacionais", 1, 1], ["Máscara de gás", "Operacionais", 0, 1], ["Mochila militar", "Operacionais", 1, 0], ["Óculos de visão térmica", "Operacionais", 1, 1], ["Pé de cabra", "Operacionais", 0, 1], ["Pistola de dardos", "Operacionais", 1, 1], ["Pistola sinalizadora", "Operacionais", 0, 1], ["Soqueira", "Operacionais", 0, 1], ["Spray de pimenta", "Operacionais", 1, 1], ["Taser", "Operacionais", 1, 1], ["Traje hazmat", "Operacionais", 1, 2], ["Amarras de (elemento)", "Paranormais", 2, 1], ["Câmera de aura paranormal", "Paranormais", 2, 1], ["Componentes ritualísticos de (elemento)", "Paranormais", 0, 1], ["Emissor de pulsos paranormais", "Paranormais", 2, 1], ["Escuta de ruídos paranormais", "Paranormais", 2, 1], ["Medidor de estabilidade da Membrana", "Paranormais", 2, 1], ["Scanner de manifestação paranormal de (elemento)", "Paranormais", 2, 1]];
const romanCat=n=>['0','I','II','III','IV'][n]||'0';
function renderGearCatalog(){
 if(!$('gearCatalog'))return;
 const q=($('gearSearch')?.value||'').toLowerCase(),t=$('gearType')?.value||'todos',c=$('gearCategory')?.value||'all';
 const list=GEAR.filter(x=>(t==='todos'||x[1]===t)&&(c==='all'||x[2]<=Number(c))&&(x[0]+' '+(x[8]||'')+' '+(x[4]||'')+' '+(x[9]||'')).toLowerCase().includes(q));
 $('gearCatalog').innerHTML=list.length?list.map(x=>`<div class="itemcard"><div class="row"><b>${esc(x[0])}</b><button class="btn primary small" onclick="addCatalogGear(${GEAR.indexOf(x)})">＋ Adicionar</button></div><span class="badge neutral">${esc(x[1])} • Categoria ${romanCat(x[2])} • ${x[3]} espaço(s)</span>${x[4]?`<p><b>Dano:</b> ${esc(x[4])} • <b>Crítico:</b> ${esc(x[5])} • <b>Alcance:</b> ${esc(x[6])} • ${esc(x[7])}</p>`:''}${x[8]?`<p class="hint">${esc(x[8])}</p>`:''}</div>`).join(''):'<div class="empty">Nenhum item encontrado.</div>';
}
function chooseSkillForItem(itemName,allowCombat=false){
 const options=SKILLS.map(x=>x[0]).filter(n=>allowCombat||!['Luta','Pontaria'].includes(n));
 const raw=prompt('Escolha a perícia beneficiada por '+itemName+':\n'+options.join(', '),options[0]||'');
 if(raw===null)return '';
 const found=options.find(n=>n.toLowerCase()===raw.trim().toLowerCase());
 if(!found){toast('Perícia não reconhecida. O item foi adicionado sem bônus configurado.');return '';}
 return found;
}
function addCatalogGear(i){
 const x=GEAR[i];if(!x)return;
 const qty=Math.max(1,Number(prompt('Quantidade de '+x[0]+':','1'))||1);
 const item={uid:'gear-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:x[0],spaces:x[3],qty,category:romanCat(x[2]),gearType:x[1],damage:x[4]||'',critical:x[5]||'',range:x[6]||'',damageType:x[7]||'',description:x[8]||'',catalog:true,equipped:false,mods:[]};
 if(x[1]==='Munições'){item.ammoScenesLeft=ammoSceneDuration(x[0]);item.caliberGross=false;}
 if(x[0]==='Utensílio'||x[0]==='Vestimenta'){item.bonusSkill=chooseSkillForItem(x[0]);item.bonusValue=2;}
 if(x[0]==='Kit de perícia')item.kitSkill=chooseSkillForItem(x[0],true);
 const contextual={'Binóculos':['Percepção','observar coisas distantes'],'Equipamento de sobrevivência':['Sobrevivência','acampar ou orientar-se'],'Máscara de gás':['Fortitude','efeitos que dependam de respiração'],'Arpéu':['Atletismo','subir com corda'],'Corda':['Atletismo','descer/subir com corda'],'Pé de cabra':['Atletismo','arrombar portas'],'Traje hazmat':['Fortitude','efeitos ambientais']};
 if(contextual[x[0]]){item.bonusSkill=contextual[x[0]][0];item.bonusCondition=contextual[x[0]][1];}
 current.items.push(item);
 persist();renderItems();renderAttackWeaponSelect();renderAmmoStatus();toast(x[0]+' adicionado ao inventário.');
}
function configureAccessory(i){
 const it=current?.items?.[i];if(!it)return;
 if(it.name==='Kit de perícia'){const v=chooseSkillForItem(it.name,true);if(v)it.kitSkill=v;}
 else if(['Utensílio','Vestimenta'].includes(it.name)){const v=chooseSkillForItem(it.name);if(v){it.bonusSkill=v;it.bonusValue=2;}}
 persist();renderItems();toast('Benefício do acessório atualizado.');
}
function toggleEquipItem(i){
 const it=current?.items?.[i];if(!it)return;
 if(!['Armas','Proteções','Acessórios','Operacionais'].includes(it.gearType))return toast('Este item não possui estado de equipamento neste módulo.');
 if(it.name==='Vestimenta'&&!it.equipped&&current.items.filter(x=>x.name==='Vestimenta'&&x.equipped).length>=2)return toast('Você pode usar no máximo duas vestimentas ao mesmo tempo.');
 if(it.name==='Utensílio'&&!it.equipped&&current.items.filter(x=>x.name==='Utensílio'&&x.equipped&&x.bonusSkill===it.bonusSkill).length>=1)return toast('Já existe um utensílio ativo para esta perícia.');
 if(it.gearType==='Proteções'&&it.name!=='Escudo'){
  current.items.forEach(x=>{if(x.gearType==='Proteções'&&x.name!=='Escudo')x.equipped=false;});
 }
 it.equipped=!it.equipped;
 persist();renderItems();renderAttackWeaponSelect();updateDefense();
 toast(it.name+(it.equipped?' equipado.':' guardado no inventário.'));
}

function addItem(){const name=prompt('Nome do item:');if(!name?.trim())return;const spaces=Number(prompt('Espaços ocupados:','1'));const qty=Number(prompt('Quantidade:','1'));const category=prompt('Categoria (0, I, II, III ou IV):','0')||'0';current.items.push({uid:'gear-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:name.trim(),spaces:Number.isFinite(spaces)?Math.max(0,spaces):1,qty:Number.isFinite(qty)?Math.max(1,qty):1,category,equipped:false});persist();renderItems()}
const MODS={
 'Armas':[
  ['Certeira','+2 nos testes de ataque','melee'],['Cruel','+2 nas rolagens de dano','melee'],['Discreta','+5 para ocultar; –1 espaço','weapon'],['Perigosa','+2 margem de ameaça','melee'],['Tática','Sacar como ação livre','weapon'],
  ['Alongada','+2 nos testes de ataque','firearm'],['Calibre Grosso','+1 dado de dano; exige munição de calibre grosso','firearm'],['Compensador','Anula penalidade por rajadas','automatic'],['Ferrolho Automático','Arma se torna automática','firearm'],['Mira Laser','+2 margem de ameaça','firearm'],['Mira Telescópica','Alcance +1 categoria','firearm'],['Silenciador','Reduz penalidade de Furtividade após disparo','firearm'],['Visão de Calor','Ignora camuflagem do alvo','firearm']
 ],
 'Proteções':[['Antibombas','+5 em resistência contra efeitos de área','heavy'],['Blindada','RD aumenta para 5; +1 espaço','heavy'],['Discreta','+5 para ocultar; –1 espaço','light'],['Reforçada','+2 Defesa; +1 espaço','armor']],
 'Acessórios':[['Aprimorado','Bônus de perícia aumenta para +5','accessory'],['Discreto','+5 para ocultar; –1 espaço','accessory'],['Função adicional','+2 em uma perícia adicional','accessory'],['Instrumental','Funciona como um kit de perícia','accessory']],
 'Munições':[['Dum Dum','+1 no multiplicador de crítico','bullet'],['Explosiva','+2d6 de dano','bullet']]
};
function itemMods(it){if(!Array.isArray(it.mods))it.mods=[];return it.mods;}
function itemModCategory(it){return (['0','I','II','III','IV'].indexOf(it.category)>=0?['0','I','II','III','IV'].indexOf(it.category):0)+itemMods(it).length;}
function isFirearm(it){return /fogo/.test((it.description||'').toLowerCase());}
function isMeleeOrThrown(it){return /corpo a corpo|arremesso/.test((it.description||'').toLowerCase());}
function modAllowed(it,mod){
 const type=it.gearType,kind=mod[2],name=mod[0];
 if(type==='Armas'){
  if(['Certeira','Cruel','Perigosa'].includes(name))return isMeleeOrThrown(it)||(/disparo/.test((it.description||'').toLowerCase())&&!isFirearm(it));
  if(name==='Tática'||name==='Discreta')return true;
  if(kind==='firearm')return isFirearm(it);
  if(kind==='automatic')return isFirearm(it)&&(/autom[aá]tica/.test((it.description||'').toLowerCase())||itemMods(it).includes('Ferrolho Automático'));
 }
 if(type==='Proteções'){
  if(kind==='heavy')return it.name==='Proteção pesada';
  if(kind==='light')return it.name==='Proteção leve';
  return true;
 }
 if(type==='Acessórios')return ['Utensílio','Vestimenta','Kit de perícia'].includes(it.name);
 if(type==='Munições')return kind==='bullet'&&['Balas curtas','Balas longas'].includes(it.name);
 return false;
}
function ammoSceneDuration(name){return name==='Balas curtas'?2:['Balas longas','Cartuchos','Combustível'].includes(name)?1:name==='Flechas'?-1:0;}
function ammoWeaponTypes(it){
 const n=(it?.name||'').toLowerCase(),d=(it?.description||'').toLowerCase();
 if(/arco|besta/.test(n))return ['Flechas'];
 if(/bazuca/.test(n))return ['Foguete'];
 if(/lança-chamas/.test(n))return ['Combustível'];
 if(/espingarda/.test(n))return ['Cartuchos'];
 if(/pistola|revólver|submetralhadora/.test(n))return ['Balas curtas'];
 if(/fuzil|metralhadora/.test(n))return ['Balas longas'];
 return [];
}
function compatibleAmmo(it){const allowed=ammoWeaponTypes(it);return (current?.items||[]).filter(x=>x.gearType==='Munições'&&allowed.includes(x.name)&&(Number(x.qty)||0)>0);}
function selectedAmmo(){const id=$('attackAmmo')?.value;return (current?.items||[]).find(x=>x.uid===id&&x.gearType==='Munições')||null;}
function selectAttackAmmo(id){if(current)current.activeAmmoUid=id||'';persist();renderAmmoStatus();}
function renderAmmoStatus(){
 const weapon=selectedWeapon(),sel=$('attackAmmo');if(!sel)return;
 const previous=sel.value||current?.activeAmmoUid||'',list=weapon?compatibleAmmo(weapon):[];
 sel.innerHTML='<option value="">Sem pacote selecionado</option>'+list.map(x=>`<option value="${esc(x.uid)}">${esc(x.name)}${x.caliberGross?' • calibre grosso':''} • ${x.qty} pacote(s)</option>`).join('');
 if(list.some(x=>x.uid===previous))sel.value=previous;else if(list.length)sel.value=list[0].uid;else sel.value='';
 if(current)current.activeAmmoUid=sel.value;
 const a=selectedAmmo();if(!weapon){$('ammoStatus').textContent='Selecione uma arma.';return;}
 if(!ammoWeaponTypes(weapon).length){$('ammoStatus').textContent='Esta arma não usa pacote de munição cadastrado.';return;}
 if(!a){$('ammoStatus').textContent='Nenhum pacote compatível no inventário.';return;}
 const dur=ammoSceneDuration(a.name),left=dur===-1?'1 missão':dur===0?'1 disparo':`${a.ammoScenesLeft??dur} cena(s) no pacote atual`;
 $('ammoStatus').textContent=`${a.name}${a.caliberGross?' (calibre grosso)':''}: ${a.qty} pacote(s); ${left}. ${itemMods(a).join(', ')}`;
}
function consumeAmmoUse(){
 const a=selectedAmmo(),w=selectedWeapon();if(!w)return toast('Selecione uma arma primeiro.');if(!ammoWeaponTypes(w).length)return toast('Esta arma não usa pacote controlado por este módulo.');if(!a)return toast('Adicione e selecione munição compatível.');
 const duration=ammoSceneDuration(a.name);
 if(duration===0){a.qty=Math.max(0,(Number(a.qty)||0)-1);}
 else if(duration===-1){if(!confirm('Registrar o encerramento da missão? O pacote de flechas será consumido.'))return;a.qty=Math.max(0,(Number(a.qty)||0)-1);}
 else {a.ammoScenesLeft=Number(a.ammoScenesLeft??duration)-1;if(a.ammoScenesLeft<=0){a.qty=Math.max(0,(Number(a.qty)||0)-1);a.ammoScenesLeft=duration;}}
 if(a.qty<=0){current.items=current.items.filter(x=>x.uid!==a.uid);current.activeAmmoUid='';}
 persist();renderItems();renderAttackWeaponSelect();renderAmmoStatus();toast('Uso de munição registrado.');
}
function toggleGrossAmmo(i){const a=current?.items?.[i];if(!a||!['Balas curtas','Balas longas'].includes(a.name))return;a.caliberGross=!a.caliberGross;persist();renderItems();renderAmmoStatus();}
function applyItemMod(i){
 const it=current?.items?.[i];if(!it)return;
 const opts=MODS[it.gearType]||[];if(!opts.length)return;
 const available=opts.filter(m=>modAllowed(it,m)&&!itemMods(it).includes(m[0]));
 if(!available.length)return toast('Não há modificações compatíveis disponíveis para este item.');
 const choice=prompt('Escolha uma modificação para '+it.name+':\n'+available.map((m,n)=>`${n+1}. ${m[0]} — ${m[1]}`).join('\n')+'\n\nDigite o número da opção.');
 if(choice===null)return;const n=Number(choice)-1,mod=available[n];if(!mod)return toast('Opção inválida.');
 if(itemModCategory(it)>=4)return toast('A categoria do item não pode ultrapassar IV.');
 if(it.gearType==='Proteções'&&((mod[0]==='Discreta'&&itemMods(it).includes('Reforçada'))||(mod[0]==='Reforçada'&&itemMods(it).includes('Discreta'))))return toast('Proteção não pode ser Discreta e Reforçada ao mesmo tempo.');
 if(mod[0]==='Função adicional'){
  const skill=chooseSkillForItem('Função adicional');if(!skill)return;
  it.extraBonusSkill=skill;
 }
 if(mod[0]==='Instrumental'){
  const skill=chooseSkillForItem('Instrumental',true);if(!skill)return;
  it.instrumentalSkill=skill;
 }
 itemMods(it).push(mod[0]);persist();renderItems();renderAttackWeaponSelect();updateDefense();toast(mod[0]+' aplicada. Categoria '+romanCat(itemModCategory(it))+'.');
}
function removeItemMod(i,name){const it=current?.items?.[i];if(!it)return;if(!confirm('Remover a modificação '+name+'?'))return;it.mods=(it.mods||[]).filter(x=>x!==name);if(name==='Função adicional')it.extraBonusSkill='';if(name==='Instrumental')it.instrumentalSkill='';persist();renderItems();renderAttackWeaponSelect();updateDefense();}
function weaponStats(it){
 const mods=itemMods(it),c=String(it.critical||'20/x2'),base=weaponCritical(it);let margin=base.margin,mult=base.mult,damage=it.damage||'',attack=0,dmg=0,range=it.range||'—';
 if(mods.includes('Certeira')||mods.includes('Alongada'))attack+=2;
 if(mods.includes('Cruel'))dmg+=2;
 if(mods.includes('Perigosa')||mods.includes('Mira Laser'))margin=Math.max(1,margin-2);
 if(mods.includes('Mira Telescópica'))range=({'Curto':'Médio','Médio':'Longo','Longo':'Extremo','Extremo':'Extremo'})[range]||range;
 return {margin,mult,damage,attack,dmg,range,caliberGross:mods.includes('Calibre Grosso')};
}
function applyAccessoryMods(it){
 const mods=itemMods(it);let bonus=Number(it.bonusValue||2);if(mods.includes('Aprimorado'))bonus=5;
 return {bonus,extra:mods.includes('Função adicional')?it.extraBonusSkill:'',instrumental:mods.includes('Instrumental')?it.instrumentalSkill:''};
}

function renderItems(){
 if(!current)return;current.items=Array.isArray(current.items)?current.items:[];ensureItemIds();
 const used=current.items.reduce((n,x)=>n+(Number(x.spaces)||0)*(Number(x.qty)||1),0),limit=loadStats().limit;
 $('loadUsed').textContent=`${used} / ${limit}`;$('inventoryCount').textContent=current.items.reduce((n,x)=>n+(Number(x.qty)||1),0)+' unidade(s)';
 $('itemList').innerHTML=current.items.length?current.items.map((x,i)=>{
  const canEquip=['Armas','Proteções','Acessórios','Operacionais'].includes(x.gearType)&&(['Armas','Proteções'].includes(x.gearType)||['Utensílio','Vestimenta','Binóculos','Equipamento de sobrevivência','Máscara de gás','Arpéu','Corda','Pé de cabra','Traje hazmat'].includes(x.name));
  return `<div class="itemcard"><div class="row"><b>${esc(x.name)}</b><button class="btn danger small" onclick="removeEntry('items',${i})">×</button></div><p>${x.qty} un. • ${Math.max(0,(Number(x.spaces)||0)+(itemMods(x).includes('Discreta')||itemMods(x).includes('Discreto')?-1:0)+(itemMods(x).includes('Blindada')||itemMods(x).includes('Reforçada')?1:0))} espaço(s) cada • Categoria ${romanCat(itemModCategory(x))}</p>${x.damage?`<p><b>Dano:</b> ${esc(weaponStats(x).damage)}${weaponStats(x).caliberGross?' (+1 dado por Calibre Grosso)':''} • <b>Crítico:</b> ${esc(x.critical)} • <b>Alcance:</b> ${esc(weaponStats(x).range)} • ${esc(x.damageType)}</p>`:''}${itemMods(x).length?`<p class="hint"><b>Modificações:</b> ${itemMods(x).map(m=>esc(m)).join(' • ')}</p>`:''}${x.description?`<p class="hint">${esc(x.description)}</p>`:''}${x.bonusSkill?`<p class="hint">Benefício configurado: ${esc(x.bonusSkill)} ${x.bonusValue?'+ '+x.bonusValue:''}${x.kitSkill?' • kit para '+esc(x.kitSkill):''}${x.bonusCondition?' • '+esc(x.bonusCondition):''}</p>`:''}${canEquip?`<div class="actions"><button class="btn ${x.equipped?'primary':'small'}" onclick="toggleEquipItem(${i})">${x.equipped?'✓ Ativo — guardar':'Ativar / equipar'}</button>${['Utensílio','Vestimenta','Kit de perícia'].includes(x.name)?`<button class="btn small" onclick="configureAccessory(${i})">Configurar</button>`:''}</div>`:''}${x.gearType==='Munições'?`<p class="hint">${ammoSceneDuration(x.name)===-1?'Duração: uma missão':ammoSceneDuration(x.name)===0?'Duração: um disparo':`Duração: ${x.ammoScenesLeft??ammoSceneDuration(x.name)} cena(s) restantes no pacote atual`} • ${x.name==='Balas curtas'||x.name==='Balas longas'?(x.caliberGross?'Calibre grosso':'Calibre comum'):''}</p><div class="actions">${['Balas curtas','Balas longas'].includes(x.name)?`<button class="btn small" onclick="toggleGrossAmmo(${i})">${x.caliberGross?'Marcar calibre comum':'Marcar calibre grosso'}</button>`:''}${MODS.Munições&&itemModCategory(x)<4?`<button class="btn small" onclick="applyItemMod(${i})">＋ Modificação</button>`:''}</div>`:''}${MODS[x.gearType]&&x.gearType!=='Munições'&&itemModCategory(x)<4?`<div class="actions"><button class="btn small" onclick="applyItemMod(${i})">＋ Modificação</button></div>`:''}${itemMods(x).map(m=>`<div class="hint">${esc(m)} <button class="btn small" onclick="removeItemMod(${i},'${esc(m)}')">Remover</button></div>`).join('')}</div>`;
 }).join(''):'<div class="empty" style="grid-column:1/-1">Inventário vazio.</div>';
 if(used>limit)$('loadUsed').style.color='var(--red)';else $('loadUsed').style.color='var(--text)';if($('loadUsed'))$('loadUsed').textContent=`${used} / ${limit}`+(used>limit?' • SOBRECARREGADO':'');if($('loadWarning'))$('loadWarning').textContent=used>limit*2?'Carga acima do dobro da capacidade: o agente não consegue carregar tudo.':used>limit?'Sobrecarregado: –5 na Defesa e em perícias afetadas pela carga; deslocamento reduzido em 3m.':'Carga dentro do limite.';
}
function addCondition(){const v=$('conditionInput').value.trim();if(!v)return;current.conditions.push(v);$('conditionInput').value='';persist();renderConditions()}
function renderConditions(){if(!current)return;$('conditions').innerHTML=current.conditions.length?current.conditions.map((x,i)=>`<span class="condition">${esc(x)} <button class="btn small" onclick="current.conditions.splice(${i},1);persist();renderConditions()">×</button></span>`).join(''):'<span class="muted">Nenhuma condição ativa.</span>'}

function renderRecoveryMarks(){if(!current)return;const r=resources(current),combat=combatState(),madness=current.madness||(current.madness={used:0,permadead:false,active:false});const pvBox=$('pvAttempts'),sanBox=$('sanAttempts');if(pvBox){const show=r.pv.cur===0&&combat.active&&!current.permadead;pvBox.hidden=!show;$('pvResource')?.classList.toggle('recovery-mode',show);if(show)pvBox.innerHTML='<span class="attempt-label">Retornos</span>'+[0,1,2].map(i=>`<button type="button" class="attempt-dot ${i<combat.used?'is-marked':''}" aria-label="${i<combat.used?'Desmarcar':'Marcar'} tentativa ${i+1} de PV" aria-pressed="${i<combat.used}" onclick="toggleRecoveryMark('pv',${i})"></button>`).join('');}if(sanBox){const show=r.san.cur===0&&!madness.permadead;sanBox.hidden=!show;$('sanResource')?.classList.toggle('recovery-mode',show);if(show)sanBox.innerHTML='<span class="attempt-label">Retornos</span>'+[0,1,2].map(i=>`<button type="button" class="attempt-dot ${i<madness.used?'is-marked':''}" aria-label="${i<madness.used?'Desmarcar':'Marcar'} tentativa ${i+1} de SAN" aria-pressed="${i<madness.used}" onclick="toggleRecoveryMark('san',${i})"></button>`).join('');}}
function toggleRecoveryMark(kind,index){if(!current||index<0||index>2)return;if(kind==='pv'){const c=combatState();if(!c.active)return toast('Ative o estado de luta primeiro.');const next=index<c.used?index:index+1;c.used=Math.max(0,Math.min(3,next));if(c.used>=3)current.permadead=true;else current.permadead=false;}else{current.madness=current.madness||{used:0,permadead:false,active:true};const m=current.madness;const next=index<m.used?index:index+1;m.used=Math.max(0,Math.min(3,next));m.permadead=m.used>=3;}persist();renderSheet();}
function combatState(){if(!current)return null;current.combat=current.combat||{active:false,used:0};current.combat.used=Math.max(0,Math.min(3,Number(current.combat.used)||0));return current.combat}
function toggleCombat(){if(!current)return;const c=combatState();if(c.active){c.active=false;c.used=0;toast('Estado de luta encerrado. Tentativas reiniciadas.')}else if(current.permadead){return toast('Este personagem está em morte definitiva.')}else{c.active=true;c.used=0;toast('Estado de luta ativado. Três tentativas disponíveis.')}persist();renderCombatState();renderRecoveryMarks();renderSheet()}
function spendCombatAttempt(){if(!current)return;const c=combatState();if(!c.active)return toast('Ative o estado de luta primeiro.');if(c.used>=3)return toast('As três tentativas já foram utilizadas.');c.used++;if(c.used>=3)current.permadead=true;persist();renderSheet();if(c.used>=3)toast('Terceira tentativa utilizada: personagem em morte definitiva.');}
function renderCombatState(){const c=combatState();const btn=$('combatToggle'),status=$('combatStatus'),attempts=$('combatAttempts');if(btn){btn.textContent=c.active?'Sair de combate':'Entrar em combate';btn.setAttribute('aria-pressed',String(!!c.active));btn.classList.toggle('primary',!c.active);btn.classList.toggle('danger',c.active)}if(status)status.textContent=c.active?'Você está em combate':'Fora de combate';if(attempts){attempts.textContent=c.active?'As tentativas aparecem na barra de PV quando o personagem chega a 0.':'As três tentativas serão reiniciadas ao entrar em combate.'}}

function clearCombatResult(which){if(!current)return;if(which==='attack'){current.attackResultHtml='';current.lastAttack=null;const box=$('attackRollResult');if(box)box.textContent='Nenhuma rolagem de ataque registrada.';}else if(which==='damage'){current.damageResultHtml='';const box=$('damageRollResult');if(box)box.textContent='Nenhuma rolagem de dano registrada.';}persist();}
function setAgentPhoto(input){if(!current||!input.files?.[0])return;const file=input.files[0];if(!file.type.startsWith('image/'))return toast('Escolha um arquivo de imagem.');if(file.size>4*1024*1024)return toast('A imagem deve ter até 4 MB.');const reader=new FileReader();reader.onload=()=>{current.photo=reader.result;persist();renderSheet();toast('Foto do personagem salva nesta ficha.')};reader.readAsDataURL(file)}
function saveDiary(){current.diary=$('diaryText').value;persist();toast('Diário salvo.')}
function saveCurrent(){if(!current)return;persist();toast('Ficha salva.')}
function exportCurrent(){if(!current)return;const blob=new Blob([JSON.stringify(current,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(current.name||'agente').replace(/[^a-z0-9_-]/gi,'_')+'.json';a.click();URL.revokeObjectURL(url)}
// Event bindings
[5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99].forEach(n=>$('cNex').add(new Option(n+'%',String(n))));$('cNex').value='5';$('cNex').addEventListener('change',updatePreview);['cName','cPlayer','cAge','cConcept'].forEach(id=>$(id).addEventListener('input',updatePreview));document.querySelectorAll('input[name="cClass"]').forEach(x=>x.addEventListener('change',()=>{cClass=chosenClass();cSkillPicks=[];groupPicks=['',''];cTrail='';cPowers=[];cRituals=[];renderClassPreview();renderClassSkillPicks();updatePreview()}));Object.keys(ORIGINS).forEach(x=>$('cOrigin').add(new Option(x,x)));$('cOrigin').value=cOrigin;$('cOrigin').addEventListener('change',()=>{cOrigin=$('cOrigin').value;cSkillPicks=[];groupPicks=['',''];renderOrigin()});document.querySelectorAll('.step').forEach(x=>x.addEventListener('click',()=>{const n=Number(x.dataset.step);if(n<=wiz){wiz=n;wizardShow()}}));
renderCreateAttrs();renderClassPreview();renderOrigin();wizardShow();load();
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCatalogDetail()});
