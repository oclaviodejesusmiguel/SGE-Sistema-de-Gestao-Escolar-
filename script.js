const DB_KEY='sge_integrado_v1';
const definitions={
 students:{title:'Alunos',singular:'aluno',desc:'Registe e acompanhe os dados dos estudantes.',fields:[['name','Nome completo','text',true],['birth','Data de nascimento','date'],['gender','Sexo','select',['Masculino','Feminino']],['classId','Turma','ref:classes'],['guardian','Nome do encarregado','text'],['phone','Telefone do encarregado','tel'],['address','Morada','text']]},
 teachers:{title:'Professores',singular:'professor',desc:'Gestão do corpo docente e contactos.',fields:[['name','Nome completo','text',true],['specialty','Especialidade','text'],['phone','Telefone','tel'],['email','E-mail','email'],['address','Morada','text']]},
 classes:{title:'Turmas',singular:'turma',desc:'Organize as turmas por classe, sala e período.',fields:[['name','Identificação da turma','text',true],['grade','Classe','select',['Iniciação','1.ª Classe','2.ª Classe','3.ª Classe','4.ª Classe','5.ª Classe','6.ª Classe','7.ª Classe','8.ª Classe','9.ª Classe','10.ª Classe','11.ª Classe','12.ª Classe','13.ª Classe']],['shift','Período','select',['Manhã','Tarde','Noite']],['room','Sala','text'],['year','Ano lectivo','text']]},
 subjects:{title:'Disciplinas',singular:'disciplina',desc:'Configure as disciplinas e associe docentes.',fields:[['name','Nome da disciplina','text',true],['teacherId','Professor responsável','ref:teachers'],['grade','Classe','text'],['hours','Carga horária semanal','number']]},
 enrollments:{title:'Matrículas',singular:'matrícula',desc:'Associe alunos às respectivas turmas e anos lectivos.',fields:[['studentId','Aluno','ref:students',true],['classId','Turma','ref:classes',true],['date','Data da matrícula','date'],['year','Ano lectivo','text'],['status','Estado','select',['Activa','Transferida','Anulada']]]},
 grades:{title:'Notas e avaliações',singular:'avaliação',desc:'Registe notas por aluno, disciplina e período.',fields:[['studentId','Aluno','ref:students',true],['subjectId','Disciplina','ref:subjects',true],['term','Trimestre','select',['I Trimestre','II Trimestre','III Trimestre']],['assessment','Tipo de avaliação','select',['MAC','NPP','NPT','Exame']],['score','Nota (0 a 20)','number',true],['date','Data','date']]},
 attendance:{title:'Presenças e faltas',singular:'registo de presença',desc:'Controle a assiduidade dos alunos.',fields:[['studentId','Aluno','ref:students',true],['classId','Turma','ref:classes'],['date','Data','date',true],['status','Estado','select',['Presente','Falta','Atraso','Justificada']],['notes','Observação','text']]},
 payments:{title:'Pagamentos',singular:'pagamento',desc:'Acompanhe mensalidades, valores pagos e pendentes.',fields:[['studentId','Aluno','ref:students',true],['description','Descrição','text',true],['amount','Valor (Kz)','number',true],['date','Data do pagamento','date'],['method','Forma de pagamento','select',['Numerário','Transferência','Multicaixa','TPA']],['status','Estado','select',['Pago','Pendente','Parcial']],['reference','Referência/recibo','text']]}
};
let db=loadDB(), currentPage='dashboard', editingId=null, activeModule=null;
function loadDB(){try{return JSON.parse(localStorage.getItem(DB_KEY))||{}}catch(e){return {}}}
function saveDB(){localStorage.setItem(DB_KEY,JSON.stringify(db))}
function newQRToken(){
 const bytes=new Uint8Array(24);
 if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
 return 'SGE-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
}
function ensureQRIdentities(){
 let changed=false;
 ['students','teachers'].forEach(type=>records(type).forEach(person=>{if(!person.qrToken){person.qrToken=newQRToken();changed=true}}));
 if(changed)saveDB();
}
ensureQRIdentities();
function records(k){return db[k]||[]}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function labelRef(type,id){const r=records(type).find(x=>x.id===id);return r?r.name||r.title||r.description||'Registo':'—'}
function count(k){return records(k).length}
function money(n){return Number(n||0).toLocaleString('pt-PT')+' Kz'}
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function setPage(page){currentPage=page;document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));document.getElementById('pageTitle').textContent=page==='dashboard'?'Painel geral':page==='reports'?'Relatórios':page==='settings'?'Configurações':page==='identification'?'Identificação QR':definitions[page]?.title||'Painel';document.getElementById('sidebar').classList.remove('open');render()}
function render(){const root=document.getElementById('content');if(currentPage==='dashboard')return renderDashboard(root);if(currentPage==='reports')return renderReports(root);if(currentPage==='settings')return renderSettings(root);if(currentPage==='identification')return renderIdentification(root);renderModule(root,currentPage)}
function renderDashboard(root){
 const paid=records('payments').filter(x=>x.status==='Pago').reduce((s,x)=>s+Number(x.amount||0),0);
 root.innerHTML=`<div class="welcome"><div><h2>Bem-vindo ao SGE Escolar</h2><p>Gestão académica, pedagógica e administrativa num só lugar.</p></div><div class="date">${new Date().toLocaleDateString('pt-PT',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div></div>
 <div class="stats">${[['Alunos',count('students'),'♙'],['Professores',count('teachers'),'♟'],['Turmas',count('classes'),'▤'],['Disciplinas',count('subjects'),'▧']].map(a=>`<div class="stat-card"><div class="stat-top"><span>${a[0]}</span><span class="stat-icon">${a[2]}</span></div><div class="stat-value">${a[1]}</div><div class="stat-note">Registos no sistema</div></div>`).join('')}</div>
 <div class="panel"><h3>Acesso rápido</h3><div class="quick-grid">${[['students','♙','Cadastrar aluno'],['teachers','♟','Adicionar professor'],['classes','▤','Criar turma'],['subjects','▧','Adicionar disciplina'],['enrollments','＋','Nova matrícula'],['grades','✎','Lançar notas'],['attendance','◷','Registar presença'],['payments','◎','Registar pagamento']].map(a=>`<button class="quick-btn" data-go="${a[0]}"><span>${a[1]}</span>${a[2]}</button>`).join('')}</div></div>
 <div class="panel"><h3>Resumo administrativo</h3><div class="report-grid"><div class="report-card"><b>${count('enrollments')}</b><span>Matrículas registadas</span></div><div class="report-card"><b>${count('grades')}</b><span>Avaliações lançadas</span></div><div class="report-card"><b>${money(paid)}</b><span>Total de pagamentos marcados como pagos</span></div></div></div>`;
 root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>setPage(b.dataset.go));
}
function renderModule(root,key){
 const def=definitions[key];if(!def)return;
 root.innerHTML=`<div class="page-toolbar"><div><p>${def.desc}</p></div><div class="toolbar-actions"><input class="search" id="searchInput" placeholder="Pesquisar registos..."><button class="btn btn-primary" id="addBtn">＋ Adicionar ${def.singular}</button></div></div><div class="table-card"><div class="table-wrap"><table><thead><tr>${def.fields.map(f=>`<th>${f[1]}</th>`).join('')}<th>Acções</th></tr></thead><tbody id="tableBody"></tbody></table></div></div>`;
 fillTable(key);document.getElementById('addBtn').onclick=()=>openForm(key);document.getElementById('searchInput').oninput=()=>fillTable(key,document.getElementById('searchInput').value);
}
function displayField(key,f,r){let v=r[f[0]];if(f[2]?.startsWith('ref:'))return esc(labelRef(f[2].slice(4),v));if(f[0]==='amount')return money(v);if(f[0]==='score')return esc(v)+'/20';return esc(v||'—')}
function fillTable(key,query=''){
 const def=definitions[key],body=document.getElementById('tableBody');if(!body)return;
 let list=records(key).filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
 body.innerHTML=list.length?list.map(r=>`<tr>${def.fields.map(f=>`<td>${displayField(key,f,r)}</td>`).join('')}<td><div class="actions"><button class="action-btn" data-edit="${r.id}">Editar</button><button class="action-btn delete" data-del="${r.id}">Eliminar</button></div></td></tr>`).join(''):`<tr><td colspan="${def.fields.length+1}" class="empty">Ainda não existem registos. Clique em “Adicionar” para começar.</td></tr>`;
 body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(key,b.dataset.edit));body.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>removeRecord(key,b.dataset.del));
}
function openForm(key,id=null){
 activeModule=key;editingId=id;const def=definitions[key],record=id?records(key).find(x=>x.id===id):{};
 document.getElementById('modalTitle').textContent=(id?'Editar ':'Adicionar ')+def.singular;const fields=document.getElementById('formFields');
 fields.innerHTML=def.fields.map(f=>{let [name,label,type,required]=f,val=record?.[name]??'';
 if(type.startsWith('ref:')){const target=type.slice(4);return `<div class="field ${f[4]==='full'?'full':''}"><label>${label}${required?' *':''}</label><select name="${name}" ${required?'required':''}><option value="">Seleccionar...</option>${records(target).map(x=>`<option value="${x.id}" ${x.id===val?'selected':''}>${esc(x.name||x.title||x.description)}</option>`).join('')}</select></div>`}
 if(type==='select')return `<div class="field"><label>${label}${required?' *':''}</label><select name="${name}" ${required?'required':''}><option value="">Seleccionar...</option>${f[3].map(x=>`<option ${x===val?'selected':''}>${x}</option>`).join('')}</select></div>`;
 return `<div class="field"><label>${label}${required?' *':''}</label><input name="${name}" type="${type}" value="${esc(val)}" ${required?'required':''} ${type==='number'?'min="0" step="0.01"':''}></div>`;
 }).join('');
 document.getElementById('modal').classList.remove('hidden');
}
function closeForm(){document.getElementById('modal').classList.add('hidden');document.getElementById('recordForm').reset();editingId=null}
function removeRecord(key,id){if(!confirm('Tem a certeza de que pretende eliminar este registo?'))return;db[key]=records(key).filter(x=>x.id!==id);saveDB();render();showToast('Registo eliminado.')}
function renderReports(root){
 const paid=records('payments').filter(x=>x.status==='Pago').reduce((s,x)=>s+Number(x.amount||0),0),pending=records('payments').filter(x=>x.status!=='Pago').reduce((s,x)=>s+Number(x.amount||0),0);
 root.innerHTML=`<div class="panel"><h3>Relatórios gerais</h3><p class="muted">Resumo dos dados actualmente registados neste computador.</p><div class="report-grid">${[['Alunos',count('students')],['Professores',count('teachers')],['Turmas',count('classes')],['Disciplinas',count('subjects')],['Matrículas',count('enrollments')],['Avaliações',count('grades')],['Registos de assiduidade',count('attendance')],['Pagamentos registados',count('payments')],['Receita recebida',money(paid)],['Valores pendentes/parciais',money(pending)]].map(x=>`<div class="report-card"><b>${x[1]}</b><span>${x[0]}</span></div>`).join('')}</div></div><div class="panel"><button class="btn btn-primary" id="exportBtn">Exportar cópia de segurança (JSON)</button> <button class="btn btn-light" id="csvBtn">Exportar alunos (CSV)</button></div>`;
 document.getElementById('exportBtn').onclick=exportJSON;document.getElementById('csvBtn').onclick=exportStudents;
}
function renderSettings(root){
 root.innerHTML=`<div class="panel"><h3>Dados da escola</h3><p class="muted">Personalize a identificação apresentada no sistema.</p><div class="form-grid"><div class="field"><label>Nome da escola</label><input id="schoolName" value="${esc(localStorage.getItem('sge_school_name')||'Minha Escola')}"></div><div class="field"><label>Ano lectivo</label><input id="schoolYear" value="${esc(localStorage.getItem('sge_school_year')||'2026/2027')}"></div></div><br><button class="btn btn-primary" id="saveSettings">Guardar configurações</button></div><div class="panel"><h3>Armazenamento e segurança</h3><p class="muted">Esta versão guarda os dados no armazenamento local do navegador deste computador. Faça cópias de segurança regularmente. Não utilize dados reais sensíveis nesta versão de demonstração.</p><button class="btn btn-light" id="backupBtn">Descarregar cópia de segurança</button> <button class="btn btn-light" id="restoreBtn">Importar cópia JSON</button> <input type="file" id="restoreFile" accept=".json,application/json" hidden></div><div class="panel"><h3>Limpar dados</h3><p class="muted">Esta acção elimina os registos guardados neste navegador.</p><button class="btn" style="background:#fff0f1;color:#c43b4a" id="clearBtn">Apagar todos os dados</button></div>`;
 document.getElementById('saveSettings').onclick=()=>{localStorage.setItem('sge_school_name',document.getElementById('schoolName').value);localStorage.setItem('sge_school_year',document.getElementById('schoolYear').value);showToast('Configurações guardadas.')};
 document.getElementById('backupBtn').onclick=exportJSON;document.getElementById('restoreBtn').onclick=()=>document.getElementById('restoreFile').click();
 document.getElementById('restoreFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());db=data;saveDB();render();showToast('Cópia restaurada.')}catch(err){showToast('Ficheiro JSON inválido.')}};
 document.getElementById('clearBtn').onclick=()=>{if(confirm('Apagar TODOS os registos deste navegador? Esta acção não pode ser desfeita.')){db={};saveDB();render();showToast('Dados apagados.')}};
}
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
function exportJSON(){download('backup-sge.json',JSON.stringify(db,null,2),'application/json')}
function exportStudents(){const rows=[['Nome','Nascimento','Sexo','Turma','Encarregado','Telefone','Morada'],...records('students').map(s=>[s.name,s.birth,s.gender,labelRef('classes',s.classId),s.guardian,s.phone,s.address])];download('alunos-sge.csv','\ufeff'+rows.map(r=>r.map(x=>'"'+String(x??'').replace(/"/g,'""')+'"').join(';')).join('\n'),'text/csv;charset=utf-8')}
document.getElementById('navigation').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)setPage(b.dataset.page)});
document.getElementById('menuBtn').onclick=()=>document.getElementById('sidebar').classList.toggle('open');
document.getElementById('closeModal').onclick=closeForm;document.getElementById('cancelModal').onclick=closeForm;
document.getElementById('recordForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());if(activeModule==='grades'&&Number(data.score)>20){showToast('A nota máxima permitida é 20.');return}let arr=records(activeModule);if(editingId){arr=arr.map(x=>x.id===editingId?{...x,...data}:x)}else{const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),...data};if(['students','teachers'].includes(activeModule))item.qrToken=newQRToken();arr.push(item)}db[activeModule]=arr;saveDB();closeForm();render();showToast('Registo guardado com sucesso.')};
render();


// Módulo de identificação QR Code: leitura por leitor físico em modo teclado.
function qrPerson(type,id){return records(type).find(p=>p.id===id)}
function qrClassName(student){return labelRef('classes',student.classId)}
function renderIdentification(root){
 ensureQRIdentities();
 const students=records('students'),teachers=records('teachers');
 root.innerHTML=`
 <div class="panel qr-intro"><h3>Identificação digital por QR Code</h3><p class="muted">Emita cartões para alunos e crachás para professores. A leitura serve apenas para consultar a identidade; não regista presenças nem altera dados.</p><div class="qr-stats"><div><b>${students.length}</b><span>Alunos</span></div><div><b>${teachers.length}</b><span>Professores</span></div><div><b>${students.length+teachers.length}</b><span>Códigos individuais</span></div></div></div>
 <div class="panel"><h3>Leitor QR Code físico</h3><p class="muted">Ligue o leitor USB ou compatível. Clique no campo abaixo e passe o cartão no leitor. O leitor deve enviar o código e terminar com Enter.</p><div class="qr-reader-row"><input id="qrScanInput" class="search qr-scan-input" autocomplete="off" placeholder="Aguardando leitura do cartão..." aria-label="Código lido pelo leitor QR Code"><button class="btn btn-primary" id="qrLookupBtn">Consultar código</button><button class="btn btn-light" id="qrClearBtn">Limpar</button></div><div id="qrLookupResult" class="qr-result muted">Nenhuma leitura efectuada.</div></div>
 <div class="panel"><div class="qr-section-head"><div><h3>Cartões de estudantes</h3><p class="muted">Cada aluno possui um código permanente e exclusivo.</p></div><span class="pill">${students.length} registos</span></div><div class="table-wrap"><table><thead><tr><th>Aluno</th><th>Matrícula</th><th>Turma</th><th>Cartão</th></tr></thead><tbody>${students.length?students.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.matricula||'—')}</td><td>${esc(qrClassName(p))}</td><td><button class="action-btn" data-print-card="students" data-id="${esc(p.id)}">Ver / imprimir cartão</button></td></tr>`).join(''):'<tr><td colspan="4" class="empty">Ainda não existem alunos cadastrados.</td></tr>'}</tbody></table></div></div>
 <div class="panel"><div class="qr-section-head"><div><h3>Crachás de professores</h3><p class="muted">Identificação individual do corpo docente.</p></div><span class="pill">${teachers.length} registos</span></div><div class="table-wrap"><table><thead><tr><th>Professor</th><th>Especialidade</th><th>Telefone</th><th>Crachá</th></tr></thead><tbody>${teachers.length?teachers.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.specialty||'—')}</td><td>${esc(p.phone||'—')}</td><td><button class="action-btn" data-print-card="teachers" data-id="${esc(p.id)}">Ver / imprimir crachá</button></td></tr>`).join(''):'<tr><td colspan="4" class="empty">Ainda não existem professores cadastrados.</td></tr>'}</tbody></table></div></div>
 <div id="qrPrintArea" class="qr-print-area" aria-live="polite"></div>`;
 const input=document.getElementById('qrScanInput');
 const lookup=()=>{const token=input.value.trim();if(!token){showToast('Faça a leitura de um QR Code.');input.focus();return}showQRLookup(token);};
 document.getElementById('qrLookupBtn').onclick=lookup;
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();lookup()}});
 document.getElementById('qrClearBtn').onclick=()=>{input.value='';document.getElementById('qrLookupResult').innerHTML='Nenhuma leitura efectuada.';input.focus()};
 root.querySelectorAll('[data-print-card]').forEach(btn=>btn.onclick=()=>printQRCard(btn.dataset.printCard,btn.dataset.id));
}
function showQRLookup(token){
 const result=document.getElementById('qrLookupResult');
 let type='students',person=records(type).find(p=>p.qrToken===token);
 if(!person){type='teachers';person=records(type).find(p=>p.qrToken===token)}
 if(!person){result.innerHTML='<div class="qr-not-found"><b>Código não reconhecido</b><span>Confirme se o cartão pertence a esta escola e se o registo continua activo.</span></div>';return}
 const details=type==='students'?`<span><b>Matrícula:</b> ${esc(person.matricula||'—')}</span><span><b>Turma:</b> ${esc(qrClassName(person))}</span><span><b>Classe:</b> ${esc(records('classes').find(c=>c.id===person.classId)?.grade||'—')}</span>`:`<span><b>Especialidade:</b> ${esc(person.specialty||'—')}</span><span><b>Telefone:</b> ${esc(person.phone||'—')}</span><span><b>E-mail:</b> ${esc(person.email||'—')}</span>`;
 result.innerHTML=`<div class="qr-person-result"><div class="qr-avatar">${esc((person.name||'?').trim().charAt(0).toUpperCase())}</div><div class="qr-person-info"><span class="pill">${type==='students'?'ALUNO':'PROFESSOR'}</span><h4>${esc(person.name)}</h4>${details}<small>Identificação confirmada · Consulta apenas · Sem registo de presença</small></div></div>`;
}
function printQRCard(type,id){
 const person=qrPerson(type,id);if(!person)return;
 if(typeof QRCode==='undefined'){showToast('A biblioteca de geração QR não carregou. Ligue-se à Internet e actualize a página.');return}
 const isStudent=type==='students';const holder=document.getElementById('qrPrintArea');
 const code=person.qrToken||(person.qrToken=newQRToken());saveDB();
 holder.innerHTML=`<article class="qr-id-card ${isStudent?'student-id-card':'teacher-id-card'}"><div class="qr-card-top"><div class="qr-card-logo">${esc(schoolName().slice(0,2).toUpperCase())}</div><div><strong>${esc(schoolName())}</strong><small>${isStudent?'CARTÃO DE ESTUDANTE':'IDENTIFICAÇÃO DO PROFESSOR'}</small></div></div><div class="qr-card-main"><div class="qr-card-person"><h2>${esc(person.name)}</h2><p>${isStudent?'Aluno':'Professor'} · ${esc(isStudent?(person.matricula||'Sem matrícula'):(person.specialty||'Corpo docente'))}</p>${isStudent?`<p>Turma: ${esc(qrClassName(person))}</p>`:`<p>Telefone: ${esc(person.phone||'—')}</p>`}</div><div class="qr-code-box"><div id="qrCardCode"></div><small>QR CODE DE IDENTIFICAÇÃO</small></div></div><div class="qr-card-footer"><span>Apresentar este cartão para consulta de identidade</span><b>SGE</b></div></article><div class="qr-print-actions"><button class="btn btn-primary" id="qrDoPrint">Imprimir cartão</button><button class="btn btn-light" id="qrClosePrint">Fechar pré-visualização</button></div>`;
 new QRCode(document.getElementById('qrCardCode'),{text:code,width:116,height:116,colorDark:'#102b50',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
 document.getElementById('qrDoPrint').onclick=()=>window.print();
 document.getElementById('qrClosePrint').onclick=()=>{holder.innerHTML=''};
 holder.scrollIntoView({behavior:'smooth',block:'center'});
}

// Extensões de acesso e identificação da instituição (protótipo local)
definitions.students.fields.unshift(['matricula','Número de matrícula','text',true]);
definitions.students.fields.push(['accessCode','Código de acesso do aluno','text',true]);
const originalDisplayField=displayField;
displayField=function(key,f,r){if(key==='students'&&f[0]==='accessCode')return '••••••';return originalDisplayField(key,f,r)};
function schoolName(){return localStorage.getItem('sge_school_name')||'Minha Escola'}
function updateBrand(){
 const name=schoolName(),logo=localStorage.getItem('sge_school_logo');
 document.getElementById('loginSchoolName').textContent=name;
 document.getElementById('sidebarSchoolName').textContent=name;
 for(const id of ['loginLogo','sidebarLogo']){
   const el=document.getElementById(id);
   if(logo){el.innerHTML=`<img src="${logo}" alt="Logótipo">`;el.classList.add('logo-image')}
   else {el.textContent='SGE';el.classList.remove('logo-image')}
 }
}
updateBrand();
let loginMode='admin';
document.querySelectorAll('[data-login]').forEach(btn=>btn.onclick=()=>{
 loginMode=btn.dataset.login;
 document.querySelectorAll('[data-login]').forEach(x=>x.classList.toggle('active',x===btn));
 document.getElementById('adminLogin').classList.toggle('hidden',loginMode!=='admin');
 document.getElementById('studentLogin').classList.toggle('hidden',loginMode!=='student');
 document.getElementById('loginError').textContent='';
});
document.getElementById('adminLogin').onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());
 if(d.username==='admin'&&d.password==='Sge@2026'){
   document.getElementById('loginScreen').classList.add('hidden');
   document.getElementById('userLabel').textContent='Administrador';
   document.getElementById('sidebar').style.display='flex';document.querySelector('.main').style.display='block';
   document.getElementById('studentPortal').classList.add('hidden');render();
 }else document.getElementById('loginError').textContent='Utilizador ou palavra-passe incorrectos.';
};
document.getElementById('studentLogin').onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());
 const student=records('students').find(s=>(s.matricula||'').toLowerCase()===d.matricula.trim().toLowerCase()&&s.accessCode===d.accessCode);
 if(!student){document.getElementById('loginError').textContent='Matrícula ou código de acesso incorrectos.';return}
 document.getElementById('loginScreen').classList.add('hidden');
 document.getElementById('sidebar').style.display='none';document.querySelector('.main').style.display='none';
 showStudentPortal(student);
};
function showStudentPortal(student){
 const portal=document.getElementById('studentPortal');portal.classList.remove('hidden');
 const myGrades=records('grades').filter(x=>x.studentId===student.id);
 const myAttendance=records('attendance').filter(x=>x.studentId===student.id);
 const myPayments=records('payments').filter(x=>x.studentId===student.id);
 const avg=myGrades.length?(myGrades.reduce((s,x)=>s+Number(x.score||0),0)/myGrades.length).toFixed(1):'—';
 portal.innerHTML=`<div class="student-head"><button class="btn btn-light student-logout" id="studentLogout">Terminar sessão</button><span class="eyebrow" style="color:#c6e3f8">PORTAL DO ALUNO</span><h2>${esc(student.name)}</h2><p>${esc(schoolName())} · Matrícula: ${esc(student.matricula||'—')} · Turma: ${esc(labelRef('classes',student.classId))}</p></div>
 <div class="student-cards"><div class="student-card"><b>${avg}</b><span>Média das notas registadas</span></div><div class="student-card"><b>${myAttendance.filter(x=>x.status==='Falta').length}</b><span>Faltas registadas</span></div><div class="student-card"><b>${myPayments.filter(x=>x.status!=='Pago').length}</b><span>Pagamentos pendentes/parciais</span></div></div>
 <div class="student-section"><h3>As minhas notas</h3>${studentTable(myGrades,[['subjectId','Disciplina','ref:subjects'],['term','Trimestre'],['assessment','Avaliação'],['score','Nota']])}</div>
 <div class="student-section"><h3>A minha assiduidade</h3>${studentTable(myAttendance,[['date','Data'],['status','Estado'],['notes','Observação']])}</div>
 <div class="student-section"><h3>Os meus pagamentos</h3>${studentTable(myPayments,[['description','Descrição'],['amount','Valor'],['date','Data'],['status','Estado']])}</div>
 <p class="muted" style="font-size:10px">Este portal apresenta apenas os registos associados à sua matrícula.</p>`;
 document.getElementById('studentLogout').onclick=()=>{portal.classList.add('hidden');document.getElementById('loginScreen').classList.remove('hidden');document.getElementById('studentLogin').reset()};
}
function studentTable(items,cols){
 if(!items.length)return '<p class="muted" style="font-size:11px">Ainda não existem informações disponíveis.</p>';
 return `<div class="table-wrap"><table class="student-table"><thead><tr>${cols.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${items.map(r=>`<tr>${cols.map(c=>`<td>${c[2]?.startsWith('ref:')?esc(labelRef(c[2].slice(4),r[c[0]])):c[0]==='amount'?money(r[c[0]]):esc(r[c[0]]||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
document.getElementById('logoutBtn').onclick=()=>{document.getElementById('loginScreen').classList.remove('hidden');document.getElementById('adminLogin').reset()};
renderSettings=function(root){
 root.innerHTML=`<div class="panel"><h3>Identificação da escola</h3><p class="muted">Estas informações identificam a instituição no sistema e no portal de acesso.</p><div class="form-grid">
 <div class="field full"><label>Nome oficial da escola</label><input id="schoolName" value="${esc(localStorage.getItem('sge_school_name')||'Minha Escola')}"></div>
 <div class="field"><label>Ano lectivo</label><input id="schoolYear" value="${esc(localStorage.getItem('sge_school_year')||'2026/2027')}"></div>
 <div class="field"><label>Telefone da escola</label><input id="schoolPhone" value="${esc(localStorage.getItem('sge_school_phone')||'')}"></div>
 <div class="field full"><label>Endereço</label><input id="schoolAddress" value="${esc(localStorage.getItem('sge_school_address')||'')}"></div>
 <div class="field"><label>E-mail institucional</label><input id="schoolEmail" type="email" value="${esc(localStorage.getItem('sge_school_email')||'')}"></div>
 <div class="field"><label>Logótipo da escola</label><input id="schoolLogo" type="file" accept="image/*"></div>
 </div><div id="logoPreview" style="margin:14px 0"></div><button class="btn btn-primary" id="saveSettings">Guardar dados da escola</button></div>
 <div class="panel"><h3>Acessos de demonstração</h3><p class="muted">Administrador inicial: <b>admin</b> · Palavra-passe: <b>Sge@2026</b>. Para criar acesso de aluno, registe a matrícula e o código de acesso no cadastro do aluno. O aluno entra no separador “Aluno” da página inicial.</p></div>
 <div class="panel"><h3>Armazenamento e segurança</h3><p class="muted">Esta versão guarda os dados neste navegador e neste computador. A autenticação e os códigos ainda não são protegidos por servidor. Não utilize dados reais sensíveis nesta demonstração.</p><button class="btn btn-light" id="backupBtn">Descarregar cópia de segurança</button> <button class="btn btn-light" id="restoreBtn">Importar cópia JSON</button> <input type="file" id="restoreFile" accept=".json,application/json" hidden></div>
 <div class="panel"><h3>Limpar dados</h3><p class="muted">Esta acção elimina os registos guardados neste navegador.</p><button class="btn" style="background:#fff0f1;color:#c43b4a" id="clearBtn">Apagar todos os dados</button></div>`;
 const logo=localStorage.getItem('sge_school_logo');document.getElementById('logoPreview').innerHTML=logo?`<img src="${logo}" style="max-width:110px;max-height:90px;object-fit:contain;border:1px solid #e3eaf1;border-radius:8px;padding:8px">`:'<span class="muted" style="font-size:11px">Nenhum logótipo carregado.</span>';
 document.getElementById('saveSettings').onclick=()=>{
   localStorage.setItem('sge_school_name',document.getElementById('schoolName').value);
   localStorage.setItem('sge_school_year',document.getElementById('schoolYear').value);
   localStorage.setItem('sge_school_phone',document.getElementById('schoolPhone').value);
   localStorage.setItem('sge_school_address',document.getElementById('schoolAddress').value);
   localStorage.setItem('sge_school_email',document.getElementById('schoolEmail').value);
   const file=document.getElementById('schoolLogo').files[0];
   const finish=()=>{updateBrand();renderSettings(root);showToast('Dados da escola guardados.')};
   if(file){if(file.size>2*1024*1024){showToast('O logótipo deve ter no máximo 2 MB.');return}const reader=new FileReader();reader.onload=()=>{localStorage.setItem('sge_school_logo',reader.result);finish()};reader.readAsDataURL(file)}else finish();
 };
 document.getElementById('backupBtn').onclick=exportJSON;
 document.getElementById('restoreBtn').onclick=()=>document.getElementById('restoreFile').click();
 document.getElementById('restoreFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{db=JSON.parse(await file.text());saveDB();render();showToast('Cópia restaurada.')}catch(err){showToast('Ficheiro JSON inválido.')}};
 document.getElementById('clearBtn').onclick=()=>{if(confirm('Apagar TODOS os registos deste navegador? Esta acção não pode ser desfeita.')){db={};saveDB();render();showToast('Dados apagados.')}};
};
updateBrand();
