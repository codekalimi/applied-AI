// Run from the repo root: node glossary/build-term-index.js
// Builds glossary/term-index.js: normalized name/alias -> entry slug, used by shared/glossary-links.js
const fs=require('fs'),vm=require('vm');
const ctx={window:{TERMS:[]}}; vm.createContext(ctx);
for (const f of ['llm','prompting','rag','agents','multi','evals','production','tools']) vm.runInContext(fs.readFileSync(`glossary/terms-${f}.js`,'utf8'),ctx);
const norm=s=>s.toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
const slug=s=>"t-"+s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const idx={};
const add=(k,v)=>{ k=norm(k); if(k && !(k in idx)) idx[k]=v; };
for (const t of ctx.window.TERMS){ const s=slug(t.t); add(t.t,s); const paren=(t.t.match(/\((.*?)\)/)||[])[1]; if(paren) add(paren,s); (t.aka||'').split(/,\s*/).filter(Boolean).forEach(a=>add(a,s)); (t.keys||[]).forEach(a=>add(a,s)); }
fs.writeFileSync('glossary/term-index.js','/* Generated from terms-*.js: normalized term or alias -> dictionary entry id. Regenerate when terms change. */\nwindow.GLOSSARY_INDEX = '+JSON.stringify(idx)+';\n');
console.log('index keys',Object.keys(idx).length);
