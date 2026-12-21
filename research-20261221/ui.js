"use strict";
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
all('a[href^="#"]').forEach(a=>{a.href=location.href.split('#')[0]+a.getAttribute('href')});
const ids=all('.nav a').map(a=>a.hash);
function scrollspy(){
  $('#read').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
  const active=ids.filter(s=>$(s).getBoundingClientRect().top<150).pop();
  all('.nav a').forEach(a=>a.classList.toggle('on',a.hash===active));
}
addEventListener('scroll',scrollspy,{passive:true});scrollspy();
const aliases={method:'pipeline',identity:'transfer',quality:'results',live:'latency',gallery:'demos',start:'top'};
function restore(){
 const hash=location.hash.slice(1);
 if(aliases[hash])document.getElementById(aliases[hash]).scrollIntoView();
 if(['month','evening','limits'].includes(hash))location.replace(new URL('../progress-20261221/index.html#'+hash,document.baseURI));
}
restore();addEventListener('hashchange',restore);
function toggle(el){for(const b of el.parentElement.children)b.setAttribute('aria-pressed',b===el?'true':'false')}
function clickGroup(sel,fn){all(sel+' button').forEach(b=>b.onclick=()=>{toggle(b);fn(b)})}
const narrow=matchMedia('(max-width:640px)').matches;
function moviePath(name){return narrow?name+'-square':name.startsWith('mpdev')?'../progress-20261221/media/'+name:name}
all('[data-video]').forEach(v=>{
  const base=moviePath(v.dataset.video);
  if(narrow){v.poster=base+'.jpg';v.classList.add('square');if(v.previousElementSibling?.classList.contains('labels'))v.previousElementSibling.hidden=true}
  v.src=base+'.mp4'
})
const movie=$('#movie'),films=study.movies,remarks=[
 ['双手间距与真人相关系数为 0.872、0.849、0.825。手腕位置仍差 175–207 mm。'],
 ['先看左右交替时的节奏，再比较伸臂能否到达相同高度。','上身动作幅度较小，姿态误差较低。观察换重心时两脚是否稳定。','双臂开合容易辨认，横移距离仍有损失。X2 的水平位移误差达到 458 mm。','观察侧身时脚的落点。镜头跟随机身，真实位移需要结合轨迹指标看。'],
 ['比较转身结束时三个身体的朝向，注意双脚换支撑的先后。','观察下蹲最深处的髋膝屈曲，手腕能否接近地面。','观察从最低点起身时的同步性。X2 水平位移误差较小，腿部姿态仍有偏差。','计分区间内 20 次参考离地，G1 和 X2 均未匹配。T2 离地 5 次，匹配 4 次。']
];
let film=0,chapter=-1;
function play(v){v.play().catch(()=>{})}
all('video').forEach(v=>v.addEventListener('play',()=>all('video').filter(other=>other!==v&&!other.paused).forEach(other=>other.pause())));
function caption(i){
 if(chapter===i)return;
 chapter=i;const data=films[film].chapters[i];
 $('#scene').textContent=data.title;
 $('#take').textContent=' DEV '+data.id.slice(5,7)+' · '+(film?'第 '+(i+1)+' / 4 章 · 每章重置':'18 秒连续');
 $('#pose').innerHTML='<span>12 点误差</span>'+data.per_body.map((d,j)=>'<span>'+['G1','T2','X2'][j]+' <b>'+d.mampjpe12_mm.toFixed(1)+'</b> mm</span>').join('');
 $('#observation').textContent=remarks[film][i];
 all('#chapters button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i?'true':'false'));
}
function changeFilm(i,start){
 const {name,chapters}=films[i];
 if(film!==i){movie.poster=moviePath(name)+'.jpg';movie.src=moviePath(name)+'.mp4';movie.load()}
 film=i;chapter=-1;
 $('#direct').href=name+'.mp4';
 $('#chapters').innerHTML=i?chapters.map((v,j)=>'<button>00∶'+String(j*18).padStart(2,'0')+'　'+v.title+'</button>').join(''):'';
 all('#chapters button').forEach((b,j)=>b.onclick=()=>{movie.currentTime=j*18;caption(j);play(movie)});
 caption(0);
 if(start){movie.currentTime=0;play(movie)}
}
movie.ontimeupdate=()=>caption(Math.min(Math.floor((movie.currentTime||0)/18),films[film].chapters.length-1));
clickGroup('#switch',b=>changeFilm(+b.dataset.film,true));changeFilm(0,!reduced&&!location.hash);
$('#zoom').onclick=()=>$('#modal').showModal();
$('#seek').onclick=()=>{const v=$('#jump');v.pause();if(v.readyState>0)v.currentTime=5.8;else{v.preload='auto';v.addEventListener('loadedmetadata',()=>{v.currentTime=5.8},{once:true});v.load()}v.scrollIntoView({block:'center'})};
function matrix(key){
 const rows=study.matrix.filter(r=>r.model==='Dynamic'&&r.source!=='All'&&r.body!=='All');
 const nums=rows.map(r=>Number(r[key])),min=Math.min(...nums),max=Math.max(...nums),higher=key==='contact_f1';
 const data=['Human','G1','T2'].map(src=>'<tr><th>'+(src==='Human'?'真人':src)+'</th>'+['G1','T2','X2'].map(id=>{
  const n=Number(rows.find(r=>r.source===src&&r.body===id)[key]),ratio=higher?(n-min)/(max-min):(max-n)/(max-min);
  return '<td style="background:rgba(0,109,93,'+(.045+ratio*.85)+');color:'+(ratio>.68?'white':'#092623')+'">'+n.toFixed(higher?3:2)+'</td>'
 }).join('')+'</tr>').join('');
 $('#matrix').innerHTML='<table><thead><tr><th>输入 ↓ / 执行 →</th><th>G1</th><th>T2</th><th>X2</th></tr></thead><tbody>'+data+'</tbody></table>';
}
matrix('pose14_mm');clickGroup('#measure',b=>matrix(b.dataset.m));
const frame=study.frame,seq=frame.bodies.G1;
$('#ticks').innerHTML=seq.map(m=>'<button>拍 '+m.tick+'</button>').join('');
function windowAt(age,i=-1){
 const p=Math.floor(age/20),valid=p<=14;
 $('#strip').innerHTML=Array.from({length:24},(_,k)=>'<span class="'+(!valid||k<p?'oldstep':k<p+10?'nowstep':'newstep')+'">'+(k+1)+'</span>').join('');
 $('#age').value=Math.round(age);$('#ageval').textContent=age.toFixed(i<0?0:3)+' ms';
 all('#ticks button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'));
 $('#decision').innerHTML=valid?'<b>跳过 '+p+' 步，使用第 '+(p+1)+'–'+(p+10)+' 点</b>　对应源图后 +'+((p+1)*20)+' 至 +'+((p+10)*20)+' ms。':'<b>回到站姿</b>　可用目标不足连续十步。';
 $('#tickdata').innerHTML=i<0?'<p>手动演示。选择上方拍次可返回真实记录。</p>':'<p>帧 #171　预定 +0 → 读完 +2.217 → 检测完 +21.517 → 特征完 +62.934 → 计划就绪 +67.534 → 指令收到 +73.917 → 本拍选窗 +'+age.toFixed(3)+' ms</p><div class="split3">'+Object.entries(frame.bodies).map(([id,r])=>'<div><b>'+id+'　+'+r[i].timestamps_ms_relative_to_source_due.first_physics.toFixed(3)+' ms</b><br>读完至本拍物理步 '+r[i].capture_to_physics_ms.toFixed(3)+' ms</div>').join('')+'</div>';
}
all('#ticks button').forEach((b,i)=>b.onclick=()=>windowAt(seq[i].timestamps_ms_relative_to_source_due.control,i));
$('#age').oninput=e=>windowAt(+e.target.value);$('#ticks button').click();
const parts=[
 ['due_read','调度、读图和缩放','30 / 50 fps','入选帧 · 起点前'],
 ['image_callback','ROS 图像传输及解析','30 / 50 fps','读完 → 图像回调'],
 ['return_to_detector','回桥与候选帧等待','10 Hz','回调 → 检测开始'],
 ['detector','YOLO 检测','10 Hz','检测开始 → 检测完成'],
 ['features','跟踪、裁切、HMR2 与几何','10 Hz','检测完成 → 特征完成'],
 ['forecast','时序、预测、回传与解码','10 Hz','特征完成 → 计划就绪'],
 ['command','ROS 指令传输及解析','10 Hz','计划就绪 → 指令回调'],
 ['tick_wait','等待控制拍','50 Hz','指令回调 → 选窗'],
 ['prior_body','共享选窗与前序身体','50 Hz','选窗 → 本体测量'],
 ['pd','观测、Morph 策略、目标写入','50 Hz','本体测量 → PD 目标'],
 ['physics_start','物理前处理含按需力矩计算','200 Hz','PD 目标 → 首步前'],
 ['physics_return','四个子步、接触与状态返回','50 Hz','首步前 → 返回 · 终点后']
];
function latency(body){
 const stats=body==='overall'?study.clock.overall:study.clock.by_body[body],v=stats.metrics_ms;
 const values=d=>['mean','p50','p95','p99'].map(k=>'<td>'+d[k].toFixed(2)+'</td>').join('');
 const color=i=>['#a4acb7','#4772a6','#7499c7','#048e78','#006958','#659d43','#6161b5','#ce712a','#a64c1e','#3a526e','#172636','#a4acb7'][i];
 $('#stats').innerHTML='<b>'+(body==='overall'?'三体平均':body)+'　'+v.first_use.mean.toFixed(2)+' ms</b><span>首用 P95　'+v.first_use.p95.toFixed(2)+' ms　 /　 每体 '+stats.policy_hz.toFixed(2)+' Hz</span>';
 $('#waterfall').innerHTML=parts.slice(1,-1).map(([k,name],j)=>{let m=v[k].mean;return '<span title="'+name+' '+m.toFixed(2)+' ms" style="width:'+m/v.first_use.mean*100+'%;background:'+color(j+1)+'">'+(j<4&&m>12?name.split('、')[0].replace('跟踪','视觉特征')+' '+m.toFixed(1):'')+'</span>'}).join('');
 $('#timelist').innerHTML='<table class="numbers"><thead><tr><th>模块</th><th>打点区间</th><th>节奏</th><th>均值 ms</th><th>P50</th><th>P95</th><th>P99</th></tr></thead><tbody>'+parts.map(([k,name,hz,note],i)=>'<tr class="'+([0,11].includes(i)?'extra':'')+'"><th><i style="background:'+color(i)+'"></i>'+name+'</th><td>'+note+'</td><td>'+hz+'</td>'+values(v[k])+'</tr>').join('')+'<tr class="focus"><th>首用</th><td>读完 → 首步前</td><td>'+stats.lanes+' 路</td>'+values(v.first_use)+'</tr></tbody></table>';
}
latency('overall');clickGroup('#bodies',b=>latency(b.dataset.body));
$('.plate img').onclick=()=>$('#zoom').click();
