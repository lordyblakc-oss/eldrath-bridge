const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let stageNo=0,planText='',executionText='',finalText='',currentPrompt='',providerUrl='https://chatgpt.com/';
const toast=m=>{let t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)};
function context(){return 'CONTEXTO DO PROJETO:\\n'+($('#memoryText').value.trim()||'(Nenhum contexto adicional salvo)')+'\\n\\nTAREFA DO USUÁRIO:\\n'+$('#task').value.trim()}
function show(title,status,body){$('#stageTitle').textContent=title;$('#status').textContent=status;$('#output').textContent=body}
function makePrompt(n){
 const c=context();
 if(n===1){providerUrl='https://chatgpt.com/';return 'Você é o planejador técnico e estratégico do Eldrath Bridge. Analise a tarefa, identifique requisitos, riscos, dependências e ambiguidades. Entregue um plano executável em etapas, com critérios objetivos de conclusão. Não alegue ter executado nada.\\n\\n'+c}
 if(n===2){providerUrl='https://claude.ai/new';return 'Você é o executor especialista. Siga o plano abaixo e produza o melhor resultado possível. Seja concreto, preserve requisitos, sinalize limitações e nunca afirme que realizou ações externas que não realizou. Se houver código, entregue arquivos completos e instruções de teste.\\n\\n'+c+'\\n\\nPLANO APROVADO:\\n'+planText}
 providerUrl='https://chatgpt.com/';return 'Você é o revisor independente. Compare a execução com a tarefa e o plano. Encontre erros, lacunas, riscos e promessas não verificadas. Corrija o resultado quando possível e entregue uma versão final consolidada. Não invente testes nem resultados externos.\\n\\n'+c+'\\n\\nPLANO:\\n'+planText+'\\n\\nEXECUÇÃO:\\n'+executionText
}
function prepare(n){if(!$('#task').value.trim())return toast('Descreva a tarefa primeiro.');stageNo=n;currentPrompt=makePrompt(n);$('#responseInput').value='';$('#submitStage').disabled=false;show(['','Prompt para planejamento · ChatGPT','Prompt para execução · Claude','Prompt para revisão · ChatGPT'][n],'PROMPT PRONTO',currentPrompt);$('#copyPrompt').textContent='Copiar prompt';$('#openProvider').textContent='Abrir '+(n===2?'Claude':'ChatGPT')}
$('#plan').onclick=()=>prepare(1);
$('#execute').onclick=()=>{if(!planText)return toast('Conclua o planejamento primeiro.');prepare(2)};
$('#review').onclick=()=>{if(!executionText)return toast('Conclua a execução primeiro.');prepare(3)};
$('#copyPrompt').onclick=async()=>{if(!currentPrompt)return toast('Prepare uma etapa primeiro.');try{await navigator.clipboard.writeText(currentPrompt);toast('Prompt copiado.')}catch{toast('Permita acesso à área de transferência no navegador.')}};
$('#openProvider').onclick=()=>{if(!currentPrompt)return toast('Prepare uma etapa primeiro.');window.open(providerUrl,'_blank','noopener')};
$('#submitStage').onclick=()=>{let v=$('#responseInput').value.trim();if(!v)return toast('Cole a resposta antes de avançar.');if(stageNo===1){planText=v;$('#execute').disabled=false;show('Plano recebido · ChatGPT','REGISTRADO',v);toast('Plano registrado. Próxima etapa: Claude.')}else if(stageNo===2){executionText=v;$('#review').disabled=false;show('Execução recebida · Claude','REGISTRADO',v);toast('Execução registrada. Próxima etapa: revisão.')}else if(stageNo===3){finalText=v;show('Resultado final revisado','CONCLUÍDO',v);toast('Fluxo concluído.')}};
$('#copy').onclick=async()=>{let s=$('#output').textContent;if(!s)return toast('Nada para copiar.');try{await navigator.clipboard.writeText(s);toast('Copiado.')}catch{toast('Falha ao copiar.')}};
$('#save').onclick=()=>{let s=$('#output').textContent;if(!s||stageNo===0)return toast('Nada para salvar.');let a=archive();a.unshift({title:$('#task').value.trim().slice(0,70)||'Trabalho',date:new Date().toISOString(),text:s});localStorage.setItem('ebArchive',JSON.stringify(a.slice(0,100)));toast('Salvo localmente.')};
$('#saveMemory').onclick=()=>{localStorage.setItem('ebMemory',$('#memoryText').value);toast('Memória salva localmente.')};
$('#clearMemory').onclick=()=>{if(confirm('Apagar memória local?')){$('#memoryText').value='';localStorage.removeItem('ebMemory')}};
$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab').forEach(x=>x.classList.toggle('active',x===b));$$('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));if(b.dataset.tab==='archive')render()});
function archive(){return JSON.parse(localStorage.getItem('ebArchive')||'[]')}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){let a=archive();$('#archiveList').innerHTML=a.length?a.map((x,i)=>'<article class="archiveItem"><b>'+esc(x.title)+'</b><p>'+esc(x.text.slice(0,650))+'</p><button data-open="'+i+'">Abrir</button> <button data-del="'+i+'">Excluir</button></article>').join(''):'<p class="note">Nenhum item salvo.</p>';$$('[data-open]').forEach(b=>b.onclick=()=>{let x=a[+b.dataset.open];show(x.title,'ARQUIVADO',x.text);$$('.tab').find(t=>t.dataset.tab==='work').click()});$$('[data-del]').forEach(b=>b.onclick=()=>{a.splice(+b.dataset.del,1);localStorage.setItem('ebArchive',JSON.stringify(a));render()})}
function dl(blob,n){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=n;a.click();URL.revokeObjectURL(u)}
$('#export').onclick=()=>dl(new Blob([JSON.stringify({memory:$('#memoryText').value,archive:archive()},null,2)],{type:'application/json'}),'eldrath-backup.json');
$('#import').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(d.memory!==undefined){$('#memoryText').value=d.memory;localStorage.setItem('ebMemory',d.memory)}if(Array.isArray(d.archive))localStorage.setItem('ebArchive',JSON.stringify(d.archive));render();toast('Backup importado.')}catch{toast('JSON inválido.')}e.target.value=''};
$('#memoryText').value=localStorage.getItem('ebMemory')||'';render();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('#install').classList.remove('hidden')});
$('#install').onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$('#install').classList.add('hidden')}else toast('Use o menu do navegador > Instalar aplicativo.')};
