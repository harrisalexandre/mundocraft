/* Autenticação de exemplo: tenta a API local (localhost:5000) e, sem ela, usa o localStorage. */
const MC={
  API:'http://localhost:5000/api/auth',
  users(){return JSON.parse(localStorage.getItem('mc_users')||'[]')},
  save(u){localStorage.setItem('mc_users',JSON.stringify(u))},
  me(){const e=localStorage.getItem('mc_session');return e?this.users().find(u=>u.email===e)||null:null},
  async api(path,body){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),1200);
    try{const r=await fetch(this.API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});
      clearTimeout(t);return {ok:r.ok,data:await r.json().catch(()=>({}))}}
    catch{clearTimeout(t);return null}
  },
  async register(u){
    const list=this.users();
    if(list.some(x=>x.email===u.email))return {error:'Este e-mail já está cadastrado.'};
    if(list.some(x=>x.username.toLowerCase()===u.username.toLowerCase()))return {error:'Este nome de usuário já está em uso.'};
    const r=await this.api('/register',u);
    if(r&&!r.ok)return {error:r.data.message||'Erro ao cadastrar. Tente novamente.'};
    const rec={...u,id:Date.now(),since:new Date().toISOString(),level:1,coins:100,hours:0};
    delete rec.confirmPassword;list.push(rec);this.save(list);
    localStorage.setItem('mc_session',rec.email);return {ok:true};
  },
  async login(email,password){
    const r=await this.api('/login',{email,password});
    if(r&&r.ok&&r.data.user){
      const list=this.users(),u=r.data.user;u.username=u.username||u.name||email.split('@')[0];
      if(!list.some(x=>x.email===u.email)){list.push({level:22,coins:8450,hours:125,avatar:'steve',tags:[],...u});this.save(list)}
      localStorage.setItem('mc_session',u.email);return {ok:true};
    }
    const u=this.users().find(x=>x.email===email&&x.password===password);
    if(!u)return {error:'E-mail ou senha inválidos.'};
    localStorage.setItem('mc_session',u.email);return {ok:true};
  },
  logout(){localStorage.removeItem('mc_session')},
  update(patch){const l=this.users(),i=l.findIndex(x=>x.email===localStorage.getItem('mc_session'));if(i<0)return;Object.assign(l[i],patch);this.save(l)},
  remove(){this.save(this.users().filter(x=>x.email!==localStorage.getItem('mc_session')));this.logout()},
  skin(n){return 'images/model/'+(n||'steve')+'.png'},
  esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
};
(function(){
  const slot=document.getElementById('authslot');if(!slot)return;
  const u=MC.me();
  slot.className=u?'':'cta-n';
  slot.innerHTML=u?`<a href="perfil.html">${MC.esc(u.username)}</a>`:'<a href="entrar.html">Entrar</a>';
})();
