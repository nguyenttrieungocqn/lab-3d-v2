'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createScene } from './scene';
import { Reaction, defaults, info, levels, parseCSV, type Point, type ReactionKind, type Parameters } from './kinetics';

const fmt = (v: number | null, digits=2) => v===null || !Number.isFinite(v) ? '—' : v.toLocaleString('vi-VN',{maximumFractionDigits:digits,minimumFractionDigits:digits});
const panel='rounded-xl border border-slate-200 bg-white p-4 shadow-sm';
const field='w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm disabled:opacity-60';
const btn='rounded-lg px-3 py-2 text-sm font-semibold border border-slate-200 hover:bg-slate-100 disabled:opacity-50';
const colors=['#64748b','#a855f7','#0d9488','#2563eb','#ea580c'];
type Series={name:string;points:Point[];color:string;active?:boolean;dashed?:boolean};
function Plot({series,time,gas,maxVolume}:{series:Series[];time:number;gas:string;maxVolume:number}) {
  const w=680,h=270,l=62,r=20,t=16,b=42;
  let xmax=Math.max(1,time),ymax=Math.max(1,maxVolume);
  for(const s of series) for(const p of s.points){xmax=Math.max(xmax,p.time);ymax=Math.max(ymax,p.volume);}
  const X=(v:number)=>l+v/xmax*(w-l-r), Y=(v:number)=>h-b-v/ymax*(h-t-b);
  const ticks=[0,.25,.5,.75,1];
  return <div><div className="mb-2 flex flex-wrap gap-3 text-xs text-slate-600">{series.map(s=><span key={s.name} className="flex items-center gap-1"><span style={{background:s.color}} className="inline-block h-1 w-5 rounded"/>{s.name}</span>)}</div>
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Đồ thị thể tích ${gas} theo thời gian`} className="block w-full">
      {ticks.map(q=><g key={q} stroke="#e2e8f0" fill="#475569" fontSize="10"><line x1={l} x2={w-r} y1={Y(q*ymax)} y2={Y(q*ymax)}/><line x1={X(q*xmax)} x2={X(q*xmax)} y1={t} y2={h-b}/><text x={l-6} y={Y(q*ymax)+3} textAnchor="end" stroke="none">{fmt(q*ymax,0)}</text><text x={X(q*xmax)} y={h-b+15} textAnchor="middle" stroke="none">{fmt(q*xmax,1)}</text></g>)}
      <path d={`M${l} ${t} V${h-b} H${w-r}`} stroke="#64748b" fill="none"/>
      {series.map(s=><g key={s.name}><polyline points={s.points.map(p=>`${X(p.time)},${Y(p.volume)}`).join(' ')} stroke={s.color} strokeWidth={s.active?2.8:1.6} strokeDasharray={s.dashed?'5 4':undefined} fill="none"/>{s.points.length===1&&<circle cx={X(s.points[0].time)} cy={Y(s.points[0].volume)} r={3} fill={s.color}/>}</g>)}
      <line x1={X(time)} x2={X(time)} y1={t} y2={h-b} stroke="#334155" strokeDasharray="3 4"/>
      <text x={w/2} y={h-5} fill="#475569" fontSize="11" textAnchor="middle">Thời gian (s)</text><text transform={`translate(13 ${h/2}) rotate(-90)`} fill="#475569" fontSize="11" textAnchor="middle">{gas} (mL)</text>
    </svg></div>;
}
function downloadCSV(name:string,content:string) {
  const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  // The object URL is short lived and never retained by the component.
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function ReactionLab({kind}:{kind:ReactionKind}) {
  const fes=kind==='fes', label=info[kind];
  const [p,setP]=useState(()=>defaults(kind));
  const [revision,setRevision]=useState(0);
  const [running,setRunning]=useState(false); const runningRef=useRef(false);
  const [locked,setLocked]=useState(false);
  const [speed,setSpeed]=useState(5); const speedRef=useRef(5);
  const [,paint]=useState(0);
  const [error,setError]=useState(''); const [csvMessage,setCsvMessage]=useState('');
  const [experimental,setExperimental]=useState<Point[]>([]); const csvRevision=useRef(0);
  const host=useRef<HTMLDivElement>(null);
  const model=useMemo(()=>new Reaction(kind,p),[kind,p,revision]);
  const curves=useMemo(()=>fes?levels.map((concentration,i)=>({name:`${concentration} M`,points:new Reaction(kind,{...p,concentration}).curve(3),color:colors[i],active:p.concentration===concentration})):[],[fes,kind,p]);
  useEffect(()=>()=>{csvRevision.current++;},[]);
  useEffect(()=>{
    let raf=0, alive=true, previous:number|undefined, lastPaint=0;
    let view: ReturnType<typeof createScene>|null=null;
    setError('');
    const lost=(e:Event)=>{e.preventDefault();setError('WebGL mất context. Bấm Làm mới để khởi tạo lại 3D. Động học vẫn hoạt động.'); view?.canvas.removeEventListener('webglcontextlost',lost);view?.dispose();view=null;};
    try {if(host.current){view=createScene(host.current,kind,model.p);view.canvas.addEventListener('webglcontextlost',lost);view.sync(model.fraction,model.conversion,model.volume);}}
    catch {setError('Không khởi tạo được WebGL. Vẫn có thể sử dụng mô hình số và đồ thị.');}
    const frame=(now:number)=>{
      if(!alive)return;
      const dt=previous===undefined||document.hidden?0:Math.min(.05,Math.max(0,(now-previous)/1000)); previous=now;
      const wasRunning=runningRef.current;
      const delta=wasRunning?model.advance(dt*speedRef.current):0;
      if(model.done&&wasRunning){runningRef.current=false;setRunning(false);}
      try {view?.sync(model.fraction,model.conversion,model.volume);view?.tick(dt,delta);view?.render();}
      catch {view?.canvas.removeEventListener('webglcontextlost',lost);view?.dispose();view=null;setError('Lỗi dựng hình WebGL. Bấm Làm mới để thử lại.');}
      if(wasRunning&&(now-lastPaint>=100||model.done)){lastPaint=now;paint(x=>x+1);}
      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);
    return()=>{alive=false;cancelAnimationFrame(raf);view?.canvas.removeEventListener('webglcontextlost',lost);view?.dispose();};
  },[kind,model]);
  function change<K extends keyof Parameters>(key:K,value:Parameters[K]) {if(!locked)setP(old=>({...old,[key]:value}));}
  function reset(){runningRef.current=false;setRunning(false);setLocked(false);setRevision(x=>x+1);if(fes)clearCSV();}
  function toggle(){if(model.done)return;const next=!runningRef.current;runningRef.current=next;setRunning(next);setLocked(true);}
  function clearCSV(){csvRevision.current++;setExperimental([]);setCsvMessage('');}
  async function importCSV(file:File){const token=++csvRevision.current;if(fes)setExperimental([]);try{if(file.size>2e6)throw Error('Tệp vượt quá 2 MB');const points=parseCSV(await file.text(),kind);if(token!==csvRevision.current)return;setExperimental(points);setCsvMessage(`Đã nạp ${points.length} điểm.`);}catch(e){if(token===csvRevision.current)setCsvMessage(e instanceof Error?e.message:'Không đọc được CSV');}}
  const rows=useMemo(()=>fes?experimental.map(({time,volume})=>{const simulated=model.volumeAt(time),absolute=Math.abs(simulated-volume),relative=volume>0?absolute/volume*100:null;return{time,volume,simulated,absolute,relative:relative!==null&&Number.isFinite(relative)?relative:null};}):[],[fes,experimental,model]);
  const summary=useMemo(()=>{let mae=0,mape=0,n=0,max=0;for(let i=0;i<rows.length;i++){const r=rows[i];mae+=(r.absolute-mae)/(i+1);max=Math.max(max,r.absolute);if(r.relative!==null)mape+=(r.relative-mape)/++n;}return{mae,mape:n?mape:null,max};},[rows]);
  const livePoints=[...model.history];if(livePoints[livePoints.length-1].time!==model.time)livePoints.push({time:model.time,volume:model.volume});
  const series:Series[]=fes?[...curves]:[{name:'Mô phỏng',points:livePoints,color:'#0d9488',active:true}];
  if(experimental.length){const stride=Math.ceil(experimental.length/2000);series.push({name:'Thực nghiệm',points:experimental.filter((_,i)=>i%stride===0||i===experimental.length-1),color:'#dc2626',dashed:true});}
  const metric=(title:string,value:string,foot?:string)=><div className={panel}><p className="text-xs font-medium text-slate-500">{title}</p><p className="mt-1 text-xl font-bold tabular-nums text-slate-900">{value}</p>{foot&&<p className="mt-1 text-xs text-slate-500">{foot}</p>}</div>;
  const range=(title:string,key:'concentration'|'temperature'|'mass'|'k'|'order'|'efficiency'|'dissolved',min:number,max:number,step:number,unit='')=><label className="block text-sm font-medium text-slate-700"><span className="flex justify-between gap-2"><span>{title}</span><span className="tabular-nums text-teal-700">{p[key]} {unit}</span></span><input aria-label={title} className="w-full accent-teal-600" type="range" min={min} max={max} step={step} value={p[key]} disabled={locked} onChange={e=>change(key,Number(e.target.value))}/></label>;
  const result=(title:string,value:string)=><div className="flex justify-between gap-3 border-b border-slate-100 py-2 text-sm"><span className="text-slate-600">{title}</span><strong className="text-right text-slate-800">{value}</strong></div>;
  const save=()=>{const points=fes?model.curve():livePoints;downloadCSV(`${kind}_hcl_simulation.csv`,`time_s,${fes?'h2s':'co2'}_ml\n`+points.map(q=>`${q.time},${q.volume}`).join('\n')+'\n');};
  return <div className="space-y-4 p-3 md:p-5 text-slate-900">
    <div className="rounded-xl bg-teal-50 border border-teal-100 p-4"><p className="text-xs font-semibold uppercase text-teal-700">Phương trình phản ứng</p><p className="mt-1 text-lg font-bold">{label.equation}</p>{fes&&<p className="mt-2 rounded bg-amber-50 p-2 text-sm text-amber-900">H₂S rất độc; không dựa vào mùi để nhận biết. Chỉ sử dụng mô phỏng ảo, không phải hướng dẫn tiến hành thí nghiệm.</p>}</div>
    <div className="grid gap-4 xl:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]">
      <section className={`${panel} space-y-4`}><h2 className="font-bold">Điều kiện mô phỏng</h2>
        {range('Nồng độ HCl','concentration',fes ? .5 : .2,fes?1.5:2,fes ? .25 : .1,'M')}
        {!fes&&range('Nhiệt độ','temperature',15,55,1,'°C')}
        <label className="block text-sm font-medium">Kích thước hạt<select className={field} disabled={locked} value={p.diameter} onChange={e=>change('diameter',Number(e.target.value))}>{[.2,1,2,5].map(v=><option key={v} value={v}>{v} mm</option>)}</select></label>
        {fes?<><p className="text-sm">Khối lượng FeS: <strong>1,76 g (cố định)</strong></p><label className="block text-sm font-medium">Quy đổi thể tích khí<select className={field} disabled={locked} value={p.gasCondition} onChange={e=>change('gasCondition',e.target.value as Parameters['gasCondition'])}><option value="ambient">25 °C, 1 bar</option><option value="standard">0 °C, 1 atm</option></select></label><details className="space-y-3"><summary className="cursor-pointer text-sm font-semibold">Hiệu chỉnh mô hình số</summary>{range('Hệ số k','k',.0001,.05,.0001)}{range('Bậc n','order',0,3,.1)}{range('Hiệu suất thu khí','efficiency',0,1,.01)}{range('Dung lượng giữ khí','dissolved',0,290,1,'mL')}</details></>:range('Khối lượng CaCO₃','mass',.5,5,.1,'g')}
        <p className="text-sm text-slate-600">Thể tích dung dịch: 100 mL (cố định)</p>
        <div className="flex flex-wrap gap-2"><button className="rounded-lg bg-teal-600 px-3 py-2 font-semibold text-sm text-white disabled:opacity-50" onClick={toggle} disabled={model.done} aria-pressed={running}>{running?'Tạm dừng':locked?'Tiếp tục':'Bắt đầu'}</button><button className={btn} onClick={reset}>Làm mới</button></div>
        <div className="flex gap-2 items-center text-sm">Tốc độ { [1,5,10].map(v=><button key={v} className={`${btn} ${speed===v?'bg-teal-100 text-teal-800':''}`} aria-pressed={speed===v} onClick={()=>{speedRef.current=v;setSpeed(v);}}>×{v}</button>)}</div>
        <p className="text-xs text-slate-500">Thông số được khóa khi bắt đầu. Làm mới để thay đổi điều kiện.</p>
      </section>
      <section className={`${panel} min-w-0`}><div className="flex flex-wrap items-center justify-between gap-2 pb-3"><h2 className="font-bold">Bình phản ứng{fes?' và ống thu khí':''}</h2><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold" aria-live="polite">{model.done?'Hoàn tất':running?'Đang phản ứng':locked?'Tạm dừng':'Sẵn sàng'}</span></div>
        <div className="relative h-[340px] md:h-[420px] overflow-hidden rounded-lg bg-slate-900"><div ref={host} className="absolute inset-0"/>{error&&<div role="status" className="absolute inset-0 flex items-center justify-center p-6 text-center text-slate-100"><div><p className="font-bold">{label.equation}</p><p className="mt-3 text-sm">{error}</p></div></div>}</div>
        <p className="mt-2 text-xs text-slate-500">Kéo để xoay · Cuộn để phóng to/thu nhỏ{fes?' · Ống thu khí: 50 mL/vạch':''}</p>
      </section>
    </div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">{metric(`${label.gas} ${fes?'thu được':'sinh ra'}`,`${fmt(model.volume,1)} mL`,`Lý thuyết tối đa: ${fmt(model.theoretical,1)} mL`)}{metric('Thời gian',`${fmt(model.time,1)} s`)}{metric(fes?'Tốc độ sinh khí hiện tại':'Tốc độ ban đầu',`${fmt(fes?model.rate()*model.molarVolume:model.initialRate)} mL/s`,fes?'Trước hiệu chỉnh thu khí':'Trung bình trong giây đầu')}{metric(`${label.solid} còn lại`,`${fmt(model.fraction*model.p.mass)} g`,`HCl: ${fmt(model.concentration(),3)} M`)}</div>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className={`${panel} min-w-0`}><h2 className="mb-3 font-bold">Động học phản ứng · {label.gas}</h2><Plot series={series} time={model.time} gas={label.gas} maxVolume={fes?model.predicted:model.theoretical}/>{fes&&<p className="text-xs text-slate-500">Năm đường dự báo theo nồng độ; nét đậm là điều kiện đang chọn. Vạch đứng biểu thị thời gian hiện tại.</p>}</section>
      <section className={panel}><h2 className="font-bold">Kết quả tính toán</h2>{result('Chất giới hạn',Math.abs(model.initialSolid-model.initialAcid/2)<1e-10?'Vừa đủ':model.initialSolid<model.initialAcid/2?label.solid:'HCl')}{result('Thể tích lý thuyết',`${fmt(model.theoretical)} mL`)}{result(`${label.solid} đã phản ứng`,`${fmt(model.extent*model.molarMass)} g`)}{result('HCl hiện còn',`${fmt(model.concentration()*.1*1000)} mmol`)}{fes&&<>{result('FeCl₂ tại hoàn toàn',`${fmt(model.limit,3)} mol · ${fmt(model.limit*126.75,3)} g`)}{result('HCl dư tại hoàn toàn',`${fmt(model.concentration(model.limit),3)} M`)}{result('Tốc độ ban đầu',`${fmt(model.initialRate)} mL/s`)}{result('Trễ thu khí',model.lag===null?'Không thu được khí':`${fmt(model.lag)} s`)}{result('t95 / t99',`${fmt(model.timeAtExtent(model.limit*.95))} / ${fmt(model.timeAtExtent(model.limit*.99))} s`)}{result('Khí thu dự kiến',`${fmt(model.predicted)} mL`)}</>}<div className="mt-3"><div className="flex justify-between text-sm"><span>Tiến trình</span><strong>{fmt(100*model.conversion,1)}%</strong></div><progress className="w-full accent-teal-600" value={model.conversion} max={1}/></div></section>
    </div>
    <section className={`${panel} space-y-3`}><h2 className="font-bold">Dữ liệu thực nghiệm</h2><div className="flex flex-wrap items-center gap-2"><button className={btn} onClick={save}>Xuất CSV mô phỏng</button><label className={`${btn} cursor-pointer`}>Nạp CSV <input type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void importCSV(file);}}/></label><button className={btn} onClick={clearCSV}>Xóa CSV</button><span role="status" className="text-xs text-slate-600">{csvMessage||`time_s,${fes?'h2s':'co2'}_ml`}</span></div>
      {fes&&rows.length>0&&<><p className="text-sm">MAE: <strong>{fmt(summary.mae)} mL</strong> · MAPE: <strong>{fmt(summary.mape)}%</strong> · Sai số lớn nhất: <strong>{fmt(summary.max)} mL</strong></p><div className="max-h-64 overflow-auto"><table className="w-full text-right text-xs"><thead className="sticky top-0 bg-slate-100"><tr>{['t (s)','Đo (mL)','Mô phỏng (mL)','Sai số (mL)','Sai số (%)'].map(t=><th key={t} className="p-2">{t}</th>)}</tr></thead><tbody>{rows.slice(0,200).map(r=><tr key={r.time} className="border-b border-slate-100">{[r.time,r.volume,r.simulated,r.absolute,r.relative].map((v,i)=><td key={i} className="p-2">{fmt(v)}</td>)}</tr>)}</tbody></table></div>{rows.length>200&&<p className="text-xs">Hiển thị 200 dòng đầu; thống kê dùng toàn bộ {rows.length} điểm.</p>}</>}
    </section>
    <p className="rounded-lg bg-slate-100 p-3 text-xs text-slate-600">Mô hình học tập, tham số chưa hiệu chuẩn thực nghiệm. {fes?'Shrinking-core, hiệu suất thu khí và dung lượng giữ khí hiệu dụng; thể tích thu không phải toàn bộ thể tích sinh ra.':'RK4, Arrhenius và diện tích bề mặt biến thiên; dừng ở 99,5% chất giới hạn. Thể tích CO₂ quy đổi 25 °C, 1 atm.'} Số bọt và kích thước hình học chỉ minh họa.</p>
  </div>;
}
