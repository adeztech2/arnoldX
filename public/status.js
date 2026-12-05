const info=document.getElementById('info'),log=document.getElementById('log');let timer;
async function load(){
  try{
    const r=await fetch('/api/logs',{headers:{'x-key':document.getElementById('k').value}});
    const d=await r.json();
    if(!r.ok){info.textContent=d.error;clearInterval(timer);return}
    info.textContent=(d.connected?'🟢 Connected':'🔴 Not connected')+' · Up '+Math.floor(d.uptime/60)+' min · '+d.memory+' MB';
    const bottom=log.scrollTop+log.clientHeight>=log.scrollHeight-40;
    log.textContent=d.logs.join('\n');
    if(bottom)log.scrollTop=log.scrollHeight;
  }catch{info.textContent='🔴 Cannot reach the bot'}
}
document.getElementById('f').onsubmit=e=>{e.preventDefault();clearInterval(timer);load();timer=setInterval(load,5000)};
