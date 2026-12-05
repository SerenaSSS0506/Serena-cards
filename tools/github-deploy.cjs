const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const cwd = path.resolve(__dirname,'..');
const creds = spawnSync('git',['credential','fill'],{cwd,input:'protocol=https\nhost=github.com\n\n',encoding:'utf8',windowsHide:true});
if (creds.status !== 0) throw Error('GitHub credential unavailable');
const fields = Object.fromEntries(creds.stdout.trim().split(/\r?\n/).map(line=>{const i=line.indexOf('=');return [line.slice(0,i),line.slice(i+1)];}));
const token = fields.password;
if (!token) throw Error('GitHub credential unavailable');
async function api(route, method='GET', body) {
  const r = await fetch('https://api.github.com'+route,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data = r.status===204?{}:await r.json();
  if(!r.ok) throw Error(method+' '+route+': '+r.status+' '+(data.message||''));
  return data;
}
function git(args) {
  const r=spawnSync('git',args,{cwd,encoding:'utf8',windowsHide:true});
  if(r.status!==0) throw Error(r.stderr||r.stdout||'git failed');
  return r.stdout.trim();
}
(async()=>{
 const user=await api('/user');
 const repoName='Serena-cards';
 const full=user.login+'/'+repoName;
 const mode=process.argv[2]||'status';
 console.log(JSON.stringify({account:user.login,repository:full,mode}));
 if(mode==='create') {
   let exists=false;
   try { await api('/repos/'+full); exists=true; } catch(e) { if(!e.message.includes(': 404 ')) throw e; }
   if(exists) throw Error('Repository already exists; will not overwrite it automatically');
   const repo=await api('/user/repos','POST',{name:repoName,description:'Serena字卡 · 基于言序 mochi 二改 · 完全免费',private:false,auto_init:false});
   git(['branch','-M','main']);
   git(['add','.github','.gitignore','README.md','package.json','site','tools']);
   git(['-c','user.name='+user.login,'-c','user.email='+user.id+'+'+user.login+'@users.noreply.github.com','commit','-m','Deploy Serena cards without password gates, preserving built-in cards']);
   git(['remote','add','origin',repo.clone_url]);
   git(['push','-u','origin','main']);
   const pages=await api('/repos/'+full+'/pages','POST',{build_type:'workflow'});
   console.log(JSON.stringify({repository:repo.html_url,pages:pages.html_url}));
   const runs=await api('/repos/'+full+'/actions/workflows/pages.yml/runs');
   if(!runs.workflow_runs?.length) await api('/repos/'+full+'/actions/workflows/pages.yml/dispatches','POST',{ref:'main'});
 } else if (mode==='enable') {
   let pages;
   try { pages=await api('/repos/'+full+'/pages'); }
   catch(e) { if(!e.message.includes(': 404 ')) throw e; pages=await api('/repos/'+full+'/pages','POST',{build_type:'workflow'}); }
   await api('/repos/'+full+'/actions/workflows/pages.yml/dispatches','POST',{ref:'main'});
   console.log(JSON.stringify({pages:pages.html_url,dispatched:true}));
 } else {
   const [pages,runs]=await Promise.all([api('/repos/'+full+'/pages'),api('/repos/'+full+'/actions/workflows/pages.yml/runs?per_page=3')]);
   console.log(JSON.stringify({pages:pages.html_url,runs:runs.workflow_runs.map(r=>({id:r.id,status:r.status,conclusion:r.conclusion,url:r.html_url}))}));
 }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
