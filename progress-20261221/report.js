'use strict';
const $=k=>document.getElementById(k), D=DATA, labels=['G1','T2','X2'], models=['Events','Balanced','Dynamic'], names={reference:'Events',balanced:'Balanced',dynamic:'Dynamic'}, timerNames=Object.keys(names);
const clips={mpdev05_leg_motion:'真人 · 开合跳 05',mpdev11_leg_motion:'真人 · 开合跳 11',mpdev03_turning:'真人 · 转身 03',squat_robot:'G1 · 深蹲开髋',iron_t2:'T2 · 熨衣',squat_human:'真人 · 深蹲开髋'};
const fmt=(x,d=2)=>x==null?'—':(+x).toFixed(d), pct=x=>fmt(x,1)+'%', av=(rows,k)=>rows.reduce((a,b)=>a+b[k],0)/rows.length;
const niceTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const seg=(id,items,sel,fn)=>{
 const node=$(id);node.innerHTML=Object.entries(items).map(([k,v])=>'<button type="button" data-key="'+k+'" aria-pressed="'+(k===sel)+'">'+v+'</button>').join('');
 node.onclick=e=>{let b=e.target.closest('button');if(!b)return;for(let it of node.children)it.setAttribute('aria-pressed',it===b);fn(b.dataset.key)};
};
const choose=(id,options,initial,fn)=>{let o=$(id);o.innerHTML=Object.entries(options).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');o.value=initial;o.onchange=()=>fn(o.value)};
const tab=(id,head,rows)=>$(id).innerHTML='<table><thead><tr>'+head.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,j)=>j?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
function bars(arr,max){return arr.map(([s,v,tip,c])=>'<div class="barrow"><span>'+s+'</span><div><i style="width:'+Math.min(100,100*v/max)+'%;background:var(--'+(c||'blue')+')"></i></div><strong>'+tip+'</strong></div>').join('')}
const goHash=hash=>location.href.split('#')[0]+hash;
document.querySelectorAll('a[href^="#"]').forEach(el=>el.href=goHash(el.getAttribute('href')));
const sections=[...document.querySelectorAll('main section')];
function spy(){let active=sections.filter(s=>s.getBoundingClientRect().top<140).pop();document.querySelectorAll('.links a').forEach(a=>a.classList.toggle('here',!!active&&a.hash==='#'+active.id))}
addEventListener('scroll',spy,{passive:true});spy();
document.addEventListener('play',e=>{if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()})},true);
function player(box,title,cb){
 const n=$(box);n.innerHTML='<div class="viewport"><video preload="none" muted playsinline aria-label="'+title+'"></video><button class="bigPlay" aria-label="播放'+title+'">▶</button><div aria-hidden="true" class="lines"></div></div><div class="scrub"><button class="toggle" aria-label="播放">▶</button><span class="now">0:00</span><input type="range" value="0" min="0" step=".01" max="100" aria-label="回放进度"><span class="end"></span><button class="speed" aria-label="切换回放速度">1×</button><button class="full" aria-label="全屏">⛶</button></div>';
 const part=s=>n.querySelector(s),v=part('video'),slider=part('input');
 let current='',rate=1,autoframe=0;
 function state(){
  part('.bigPlay').hidden=!v.paused||v.currentTime>0&&!v.ended;
  part('.toggle').textContent=v.paused?'▶':'Ⅱ';part('.toggle').setAttribute('aria-label',v.paused?'播放':'暂停');
 }
 function play(){if(v.paused){v.playbackRate=rate;v.play().catch(e=>{if(e.name!=='AbortError')state()})}else v.pause()}
 function update(){
  let t=v.currentTime;part('.now').textContent=niceTime(t);slider.value=t;slider.style.setProperty('--progress',100*t/(D.duration[current]||1)+'%');
  if(cb)cb(current,t);
 }
 function animate(){cancelAnimationFrame(autoframe);update();if(!v.paused)autoframe=requestAnimationFrame(animate)}
 const switchTo=(key,start=false,keep=false)=>{
  const time=keep?v.currentTime:0;current=key;v.pause();v.poster='media/'+key+'.jpg';v.src='media/'+key+'.mp4';slider.max=D.duration[key];part('.end').textContent=niceTime(Math.round(D.duration[key]));v.preload=start||time?'auto':'none';v.load();v.playbackRate=rate;
  if(time)v.currentTime=Math.min(time,D.duration[key]-.1);
  update();state();if(start)play()
 };
 v.onplay=()=>{state();animate()};v.onpause=()=>{state();update()};v.onended=state;v.onseeked=()=>{state();update()};v.onclick=part('.bigPlay').onclick=part('.toggle').onclick=play;
 slider.oninput=()=>{if(v.readyState===0)v.preload='auto';v.currentTime=+slider.value;update()};
 part('.speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;v.playbackRate=rate;part('.speed').textContent=rate+'×'};
 part('.full').onclick=()=>{if(v.requestFullscreen)v.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else if(v.webkitRequestFullscreen)v.webkitRequestFullscreen()};
 return {switchTo,v}
}
let who='human';const demo=player('heroPlayer','三体同屏'),inputName={human:'真人',g1:'G1',t2:'T2'};
function showDemo(autoplay=false,keep=false){
 let k=$('move').value+'-'+who;demo.switchTo(k,autoplay,keep);
 $('heroLabels').innerHTML='<div><b>'+inputName[who]+' 示范</b><span>单路 RGB</span></div>'+D.demos[k].map((m,i)=>'<div><b>'+labels[i]+'</b><span>'+fmt(m,1)+' mm</span></div>').join('');
 $('clipCaption').textContent='Dynamic · 种子 2　/　单片段误差　/　缓存特征，模拟延迟 100 ms'
}
seg('who',inputName,who,k=>{who=k;showDemo(true,true)});$('move').onchange=()=>showDemo(true);showDemo();
$('latent').innerHTML=Array.from({length:21},(_,i)=>'<i style="height:'+Math.round(18+54*Math.abs(Math.sin(i*8.2)*Math.cos(i*.5)))+'%"></i>').join('');
function slot(){
 let age=+$('age').value,skip=age/20,expired=skip+10>24;
 $('ageVal').textContent=age+' ms';$('ageLabel').textContent=expired?'剩余不足 10 步':'第 '+(skip+1)+'–'+(skip+10)+' 步';
 $('slots').innerHTML=Array.from({length:24},(_,i)=>'<i class="'+(i<skip?'gone':i<skip+10&&!expired?'take':'')+'">'+(i+1)+'</i>').join('');
 $('ageText').textContent=expired?'这一份计划已经过期。实时验收会记录没有有效计划的控制步。':'示意取样从图像时刻之后的第 '+(age+20)+' ms 到第 '+(age+200)+' ms。未来姿态由历史图像预测。';
}
$('age').oninput=slot;slot();
let change='both';
function retrieve(){
 let rows=D.transfer.filter(x=>x.mode===$('lookup').value&&x.changed===change&&x.gallery_body==='All');
 let r=rows.find(x=>x.model==='Dynamic');
 $('score').innerHTML='<b>'+fmt(r.top1_pct,2)+'<small>%</small></b><span>Dynamic　/　'+r.correct.toLocaleString('en-US')+' 次找对，共 '+r.trials.toLocaleString('en-US')+' 次查询</span>';
 $('lookupText').textContent={input:'固定执行身体，换示范者。',executor:'固定示范，两具身体接收同一份预测。',both:'同时换示范者和执行身体。'}[change]+'同源动作相距 '+fmt(r.same_mm,1)+' mm，其他动作相距 '+fmt(r.other_mm,1)+' mm。';
 $('lookupPlot').innerHTML=bars(rows.map(x=>[x.model,x.top1_pct,pct(x.top1_pct),x.model==='Dynamic'?'blue':'steel']),100)
}
seg('switchPair',{both:'两者都换',input:'换输入',executor:'换执行体'},change,x=>{change=x;retrieve()});$('lookup').onchange=retrieve;retrieve();
const metrics={
 pose14_mm:['14 点姿态误差','mm',2,'↓','移除根位置后，14 个对应点与同体参考的平均距离。'],
 xy_mm:['水平轨迹 RMSE','mm',2,'↓','各自减去起点平移后，计算水平位移向量的均方根误差。'],
 heading_deg:['朝向误差','°',2,'↓','在每个时刻取最短偏航角差，再求绝对值的平均。'],
 contact_f1:['触地 F1','',3,'↑','以同体参考的左右脚触地标签为准，越接近 1 越好。'],
 slip_m_s:['支撑期足滑','m/s',3,'↓','支撑期间踝点的水平速度。'],
 joint_rad:['关节 RMSE','rad',3,'↓','各关节相对同体参考的角度均方根误差。']
};
let mod='Dynamic',metric='pose14_mm',src='Human',body='X2';
const sourceNames={Human:'真人',G1:'G1',T2:'T2'};
function matrix(){
 let [nm,unit,d,dir,desc]=metrics[metric];
 const rows=D.expanded.filter(x=>x.trials===72),val=rows.map(x=>x[metric]),hi=Math.max(...val),lo=Math.min(...val);
 const row=(m,s,b)=>rows.find(x=>x.model===m&&x.source===s&&x.body===b);
 $('heat').innerHTML='<div class="hrow"><span>输入 ＼ 执行</span>'+labels.map(x=>'<span>'+x+'</span>').join('')+'</div>'+Object.entries(sourceNames).map(([s,n])=>'<div class="hrow"><span>'+n+'</span>'+labels.map(b=>{
 const v=row(mod,s,b)[metric],strength=dir==='↑'?(v-lo)/(hi-lo):(hi-v)/(hi-lo);
 return '<button style="--q:'+(.08+strength*.27)+'" data-s="'+s+'" data-b="'+b+'" aria-label="'+n+' 输入 '+b+' 执行 '+fmt(v,d)+unit+'" aria-pressed="'+(src===s&&body===b)+'">'+fmt(v,d)+'</button>'}).join('')+'</div>').join('');
 $('definition').textContent=desc+(unit?' 单位为 '+unit+'。':'')+'颜色越深，当前指标越好。蓝框表示选中的组合。';
 const z=models.map(m=>row(m,src,body));let max=Math.max(...z.map(x=>x[metric]));
 $('cell').innerHTML='<div class="kicker">每格 72 路　 /　 '+nm+' '+dir+'</div><h3>'+sourceNames[src]+' 示范　→　'+body+' 执行</h3>'+bars(z.map(x=>[x.model,x[metric],fmt(x[metric],d)+' '+unit,x.model===mod?'blue':'steel']),max*1.12);
}
$('heat').onclick=e=>{let b=e.target.closest('button');if(b){src=b.dataset.s;body=b.dataset.b;matrix();$('heat').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
seg('model',Object.fromEntries(models.map(m=>[m,m])),mod,k=>{mod=k;matrix()});
choose('metric',Object.fromEntries(Object.entries(metrics).map(([k,x])=>[k,x[0]+' '+x[3]])),metric,k=>{metric=k;matrix()});matrix();
tab('scoreTable',['三体平均','14 点 mm ↓','水平 mm ↓','朝向 ° ↓','触地 F1 ↑','足滑 m/s ↓','关节 rad ↓'],D.expanded.filter(x=>x.trials===648).map(x=>[x.model,...Object.keys(metrics).map(k=>fmt(x[k],metrics[k][2]))]));
let subset='jump';
function motion(){
 const b=$('mpBody').value;let arr=D.motionpro.filter(x=>x.subset===subset&&x.source==='All'&&x.body===b);
 const r=arr.find(x=>x.model==='Dynamic'),j=subset==='jump',label=b==='All'?'三个身体':b;
 $('amplitudes').innerHTML='<h3>'+(j?'骨盆垂直幅度':'踝部位置误差')+'</h3>'+(j?bars([['源动作',r.src_cm],['预测指令',r.cmd_cm],['实际执行',r.body_cm]].map(([k,v])=>[k,v,fmt(v)+' cm']),20):bars(arr.map(x=>[x.model,x.ankle_mm,fmt(x.ankle_mm)+' mm']),Math.max(...arr.map(x=>x.ankle_mm))*1.05));
 $('mpNote').innerHTML='<div class="kicker">Dynamic　 /　'+label+'</div><h3>'+(j?r.matched+' / '+r.source_events+' 次腾空命中':r.paired+' 路共同跑满')+'</h3><p>'+(j?'按相同输入比较，G1、T2、X2 分别命中 29、142、1 次。三具身体收到相同指令，真正离地的次数相差很大。':'同一批真人录制中，Dynamic 的全体水平误差为 251.18 mm，Events 的踝误差为 93.15 mm。路径与足部需要分别衡量。')+'</p>';
 tab('mpTable',['模型','12 点 mm ↓','膝髋踝 mm ↓','腕 mm ↓','水平 mm ↓','足滑 mm/步 ↓','触地 F1 ↑',j?'腾空命中 ↑':'跑满'],arr.map(x=>[x.model,fmt(x.pose12_mm),fmt(x.leg_mm),fmt(x.wrist_mm),fmt(x.xy_mm),fmt(x.fs_mm),fmt(x.contact_f1,3),j?x.matched+'/'+x.source_events:x.full+'/'+x.trials]))
}
seg('mpSwitch',{jump:'开合跳',nonjump:'普通动作'},subset,k=>{subset=k;motion()});$('mpBody').onchange=motion;motion();
function clock(k,t){
 if($('tracks')){$('tracks').style.setProperty('--pos',Math.min(100,t*10)+'%');$('tracks').classList.toggle('past',t>10)}
 let clocks=D.clock[k];
 if(!clocks)return;
 let cells=clocks.map((s,i)=>{
  let a=s.findLast? s.findLast(r=>r[0]<=1000*t) : s.filter(r=>r[0]<=1000*t).pop();
  return '<div><b>'+labels[i]+(a?' · #'+a[1]:'')+'</b><span>'+(a?fmt(a[2],1)+' ms':'起步')+'</span></div>'
 });
 $('liveStamp').innerHTML='<div><b>墙钟</b><span>'+fmt(t)+' s</span></div>'+cells.join('');
}
const live=player('livePlayer','ROS 2 实测轨迹',clock);
choose('stream',clips,'mpdev05_leg_motion',k=>live.switchTo(k,true));live.switchTo('mpdev05_leg_motion');
const stages=[['input_queue_ms','输入等待','图像读入缩放完成到检测开始'],['detector_ms','目标检测','检测开始到检测框就绪'],['features_ms','视觉特征','检测结束到姿态与几何特征就绪'],['forecast_ms','动作预测','特征就绪到计划就绪，含预测与解码'],['command_ms','指令传输','计划就绪到控制端收到'],['tick_wait_ms','节拍等待','控制端收到到下一轮控制开始'],['prior_body_ms','前序身体与准备','一轮控制开始到当前身体读取状态'],['pd_ms','策略与关节目标','读取状态到写入 PD 目标'],['physics_start_ms','进入仿真','写入 PD 目标到物理首步前']];
let timer='dynamic',stage=2;
function getTimes(k,b='All'){return D.latency.filter(r=>r.label===k&&(b==='All'||r.body===b))}
function timing(){
 let b=$('latBody').value,arr=getTimes(timer,b),mean=av(arr,'mean_ms');
 $('meanClock').textContent=names[timer]+' · 均值 '+fmt(mean)+' ms';
 $('liveHead').innerHTML=[['112.38','ms','Dynamic · 首用 P95 均值'],['49.68','Hz','控制更新 · 视觉 10.03 Hz'],['18',' / 18','通过七项实时验收']].map(([v,u,t])=>'<div><b>'+v+'<small> '+u+'</small></b><span>'+t+'</span></div>').join('');
 $('stack').innerHTML=stages.map(([k,t],i)=>'<i class="c'+i+'" style="width:'+av(arr,k)/mean*100+'%" title="'+t+'"></i>').join('');
 $('costList').innerHTML=stages.map(([k,t],i)=>'<button data-stage="'+i+'" aria-pressed="'+(stage===i)+'"><i class="c'+i+'"></i><span>'+t+'</span><b>'+fmt(av(arr,k))+' ms</b></button>').join('');
 $('costDesc').textContent=stages[stage][2]+'，平均 '+fmt(av(arr,stages[stage][0]))+' ms，占这一路径均值的 '+pct(av(arr,stages[stage][0])/mean*100)+'。';
 tab('timeTable',['模型','通过','P50 ms','P95 ms','P99 ms','最慢 P95','视觉 Hz','控制 Hz','过期率'],timerNames.map(k=>{
  let s=getTimes(k,b);return [names[k],s.filter(r=>r.passed).length+'/'+s.length,...['p50','p95','p99'].map(a=>fmt(av(s,a))),fmt(Math.max(...s.map(x=>x.p95))),fmt(av(s,'visual_hz')),fmt(av(s,'policy_hz')),fmt(av(s,'expired_pct'))+'%']
 }));
 tab('timeRows',[names[timer],'身体','P95 ms','P99 ms','画面年龄 P95','启动 ms','控制 Hz','过期率','验收'],arr.map(x=>[clips[x.stream],x.body,fmt(x.p95),fmt(x.p99),fmt(x.source_age_p95_ms),fmt(x.first_ms),fmt(x.policy_hz),fmt(x.expired_pct)+'%',x.passed?'通过':'超限']));
}
seg('timer',names,timer,k=>{timer=k;timing()});$('latBody').onchange=timing;
$('costList').onclick=e=>{let b=e.target.closest('button');if(b){stage=+b.dataset.stage;timing();$('costList').children[stage].focus({preventScroll:true})}};timing();
tab('liveQuality',['模型','源幅度 cm','指令 cm','执行 cm','12 点 mm ↓','G1 命中','T2 命中','X2 命中'],timerNames.map(l=>{
 let q=getTimes(l).filter(x=>x.jump_src);return [names[l],...['jump_source_cm','jump_cmd_cm','jump_body_cm','jump_pose_mm'].map(k=>fmt(av(q,k))),...labels.map(b=>q.filter(x=>x.body===b).reduce((s,x)=>s+x.jump_hits,0)+'/41')];
}));
const movies={
 dynamic:['动态模型 · 12 段动作','上排 Events，下排 Dynamic。从弓步开始，再看战绳、瑜伽和箱鼓。后半段保留误差较大的连续动作。每排依次 G1、T2、X2。'],
 jump_dynamic:['开合跳、横移与转身','上排 Events，下排 Dynamic。比较两段跳跃和两段移动中，根部向上运动与水平移动的差别。'],
 motion:['四体转身与行走','上排 Dynamic，下排 attention_legs。转身 09 中 Q1 在上排 6.66 秒提前停止，下排跑满 17.6 秒。其余三列依次为 G1、T2、X2。'],
 jump:['LAFAN1 连跳与开合跳','上排 Dynamic，下排 attention_legs。前两段为合成视角。首段四体共 28 次机会，命中从 4 增到 9，第二段从 2 变成 0。'],
 skill:['转身踢、舞蹈与后空翻','DeepMimic 渲染输入。上排 Dynamic，下排 attention_legs。最后两段保留后翻的腾空与旋转失配。四列依次 G1、T2、X2、Q1。'],
 robot:['机器人示范 · 6 段','G1 或 T2 输入，依次观察 G1、T2、X2。上排 Dynamic，下排 attention_legs。深蹲与熨衣节选开头。'],
 balanced:['均衡模型 · 12 段动作','上排 Events，下排 Balanced。长片包含交叉弓步、站姿卷腹和弓步侧伸。不同模型按各自排序选取了部分不同片段。'],
 jump_balanced:['均衡模型 · 两跳两移','上排 Events，下排 Balanced。与动态模型使用相同的四个输入。每排从左至右为 G1、T2、X2。']
};
const film=$('film');let picked='dynamic';
$('playlist').innerHTML=Object.entries(movies).map(([k,[n]])=>'<button data-film="'+k+'"><img alt="" loading="lazy" src="media/'+k+'.jpg"><span>'+n+'<small>'+niceTime(Math.round(D.duration[k]))+'　 /　'+D.chap[k].length+' 段</small></span></button>').join('');
function movie(k,play=false,t=0){
 picked=k;const [title,desc]=movies[k];
 film.poster='media/'+k+'.jpg';film.src='media/'+k+'.mp4';film.preload=play?'auto':'none';film.load();if(t)film.currentTime=t;
 $('filmTitle').textContent=title;$('filmText').textContent=desc;
 [...$('playlist').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.film===k));
 $('chapters').innerHTML=D.chap[k].map(([sec,n])=>'<button data-start="'+sec+'"><span>'+niceTime(sec)+'</span>'+n+'</button>').join('');
 film.playbackRate=film.defaultPlaybackRate;if(play)film.play().catch(()=>{});
}
film.ontimeupdate=()=>Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-pressed',film.currentTime+.01>=+b.dataset.start&&(i+1===D.chap[picked].length||film.currentTime+.01<D.chap[picked][i+1][0])));
$('playlist').onclick=e=>{const b=e.target.closest('button');if(b)movie(b.dataset.film,true)};
$('chapters').onclick=e=>{const b=e.target.closest('button');if(b){film.currentTime=+b.dataset.start;film.play().catch(()=>{})}};
seg('filmRate',{'1':'1×','.5':'½×','.25':'¼×'},'1',k=>{film.defaultPlaybackRate=film.playbackRate=+k});movie('dynamic');
$('flipLink').onclick=()=>{movie('skill',true,27.52);film.scrollIntoView({block:'center'})};
function oracle(){
 let a=$('oracle').value,find=(b,k)=>D.abcd.find(x=>x.body===b&&x.arm===k);
 $('oraclePlot').innerHTML=['g1_amber','t2','x2','q1'].map((b,i)=>{
  let r=find(b,'A_new'),s=find(b,a);
  return '<div class="pair"><b>'+[...labels,'Q1'][i]+'</b><div>'+bars([['',r.hits,r.hits+'/138','steel'],['',s.hits,s.hits+'/138','blue']],138)+'</div><small>跑满<br>'+r.full+' → '+s.full+' / 20</small></div>'
 }).join('');
 $('oracleTitle').textContent=$('oracle').selectedOptions[0].text;
 $('oracleText').textContent=({C0:'每 20 ms 取得当前真值，向前保持。',C100:'每 100 ms 更新一次，使用延迟 100 ms 的真值。',B_new:'真值经过训练的适配器和原模型冻结预测头。'})[a]||'每 20 ms 更新，超出所选预览时长的部分沿用末个真值。'
}
$('oracle').onchange=oracle;oracle();
const leg=(g,m)=>D.legs.find(x=>x.group===g&&x.model===m&&x.body==='all'&&x.seed===0);
tab('legTable',['三种子对照','固定集膝 mm','踝 mm','固定集跑满','连跳命中','连跳跑满','连中 ≥ 2 且跑满'],['plain','legs'].map(m=>{let z=leg('LAFAN1',m),r=D.fixed.find(x=>x.group==='all'&&x.model===m);return ['attention_'+m,fmt(r.knee),fmt(r.ankle),r.full+'/216',z.hits+'/1,656',z.full+'/240',z.two+'/240']}));
tab('ledgerTable',['批次','已完成任务','预测器训练','更新步数','ROS 2 包','研究重点'],[['12.16–17',765,111,'360 万',30,'动作幅度与控制残差'],['12.17–18',787,138,'446.4 万',30,'六构型与高动态数据'],['12.20',966,180,'604.8 万',30,'外部动作库和 Q1'],['12.20–21',671,120,'403.2 万',30,'分离预测与执行损失']]);
const snap=D.snapshot;$('running').textContent='12 月 21 日 '+snap.at.slice(11,16)+'（北京时间）研究快照　最新下肢与朝向实验签收 '+snap.counts.success+'/675 项，训练完成 '+snap.training+'/120，累计 '+snap.steps.toLocaleString('en-US')+' 次更新。另做 1,140 路独立补测，单列于上一节。';
const acts='拖地 舞王式 站姿卷腹 浇水 交叉弓步提膝 投飞镖 桌上冰球 拍箱鼓 擦窗 掷标枪 骑车 呼啦圈 抖空竹 抡投 挥战绳 弓步侧伸 上楼 后撤弓步 雪地天使 踏板车 低音提琴 越野滑雪 帆板 堆雪人'.split(' ');
const MM=D.match.mm;
function rank(i){
 let a=MM[i],order=a.map((v,k)=>k).sort((x,y)=>a[x]-a[y]),idx=order.indexOf(i)+1;
 $('query').value=i;
 $('rank').innerHTML='<strong>'+acts[i]+' · 同源第 '+idx+' 名</strong>'+[...order.slice(0,3),...(idx>3?[i]:[])].map(k=>'<div class="row '+(k===i?'target':'')+'"><span>'+(1+order.indexOf(k))+'　'+acts[k]+(k===i?' · 同源':'')+'</span><b>'+fmt(a[k])+' mm</b></div>').join('');
 [...$('grid').children].forEach((node,j)=>node.setAttribute('aria-pressed',i===j))
}
$('grid').innerHTML=MM.map((arr,i)=>'<button data-i="'+i+'" aria-label="查看'+acts[i]+'的最近邻">'+arr.map((v,j)=>'<i title="'+acts[i]+' → '+acts[j]+'　'+fmt(v,1)+' mm" class="'+(j===arr.indexOf(Math.min(...arr))?(j===i?'right':'wrong'):'')+'" style="background-color:rgba(16,72,191,'+Math.max(.04,Math.min(.97,(230-v)/210))+')"></i>').join('')+'</button>').join('');
$('grid').onclick=e=>{let b=e.target.closest('button');if(b)rank(+b.dataset.i)};
choose('query',Object.fromEntries(acts.map((name,i)=>[i,name])),15,k=>rank(+k));rank(15);
function freeze(t){
 let v=live.v;v.pause();v.preload='auto';v.currentTime=t+.002;
}
function track(k){
 let a=D.contact[k];$('timeline').hidden=!a;if(!a)return;
 let t=k.includes('05')?5.80:4.55;
 $('freeze').textContent='停在 '+t.toFixed(2)+' s · '+(t>5?'G1 与 T2 离地':'T2 离地');$('freeze').onclick=()=>freeze(t);
 $('tracks').innerHTML=['source',...labels].map((b,i)=>'<div class="track"><span>'+(i?b:'真人')+'</span><div>'+a[b].map(([l,r,h])=>'<button data-at="'+(i?Math.ceil(l*20)/20:l)+'" aria-label="'+b+' '+fmt(l)+' 秒" style="left:'+10*l+'%;width:'+(r-l)*10+'%"></button>').join('')+'</div><span>'+a[b].length+' 次</span></div>').join('');
 $('tracks').onclick=e=>{let b=e.target.closest('button');if(b)freeze(+b.dataset.at)};
}
$('stream').addEventListener('change',e=>track(e.target.value));track($('stream').value);
function targetCue(){
 if(location.hash==='#takeoff'){
  $('stream').value='mpdev05_leg_motion';track('mpdev05_leg_motion');
  if(!live.v.src.endsWith('mpdev05_leg_motion.mp4'))live.switchTo('mpdev05_leg_motion');
  freeze(5.8);$('livePlayer').scrollIntoView({block:'center',behavior:'instant'})
 }
}
addEventListener('load',targetCue);addEventListener('hashchange',targetCue);
