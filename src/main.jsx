import {titles} from './acts.js'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {game} from './game'
import './style.css'
const opts={music:56,effects:68,mute:false,speed:15,height:2.5,gravity:34,camera:5.5}
function App(){
 const ref=useRef(),[s,set]=useState({mode:'ready',dist:0,charge:0}),[,refresh]=useState(0)
 useEffect(()=>game(ref.current,opts,set),[])
 return <><div ref={ref}/><div className="shade"/>
 {s.mode==='play'&&!!(s.dash||s.boost)&&<div className="rush"/>}
 <header hidden={s.mode==="ready"}><small>◇　0{s.act+1}　 /　{titles[s.act]}</small><div className="score">{String(s.dist).padStart(5,'0')} <em>m</em></div>
 <div className="bar"><div style={{width:s.charge/12*100+'%'}}/></div>
 <span>◆　{s.charge} / 12　　 {s.dash?'无敌冲刺':s.boost?'加速破镜':(s.speed||0)+' m/s'}</span><div className="bonus">✦　金晶　{ s.bonusCount || 0 }　　 {s.points||0} 分</div></header>
 <aside><button aria-label="静音开关" className="mute" onClick={e=>{e.currentTarget.blur();opts.mute=!opts.mute;opts.mix?.();refresh(n=>n+1)}}>{opts.mute?'♩　已静音':'♫　声音开'}　M</button>
 <details><summary>调试　·　{s.fps||0} FPS</summary>
 {Object.entries({music:["音乐",0,100,1],effects:["音效",0,100,1],speed:['基础速度',10,22,1],height:['跳跃高度',1.6,4,.1],gravity:['重力',24,52,1],camera:['镜头距离',5,9,.1]}).map(([k,[name,min,max,step]])=>
 <label key={k}>{name}<input type="range" {...{min,max,step}} value={opts[k]} onChange={e=>{opts[k]=+e.target.value;opts.mix?.();refresh(n=>n+1)}}/>{opts[k]}</label>)}</details></aside>
 {s.mode==='play'&&s.dist%192<42&&<div key={Math.floor(s.dist/192)} className="act"><small>ACT　0{s.act+1}</small><div>{titles[s.act]}</div></div>}
 {s.mode!=='play'&&<section className={s.mode}><small>✦　　M I R R O R　 O P E R A　　✦</small>
 <h1>{{ready:'镜夜序曲',pause:'幕间休息',over:'镜面破碎'}[s.mode]}</h1>
 {s.mode==='over'&&<p>{s.dist} 米　·　{s.points} 分　·　金晶 {s.bonusCount}</p>}
 {s.mode==='ready'&&<p>沿青晶前行　·　越过矮墙或滑过悬门收集金晶</p>}
 <button disabled={!s.loaded} onClick={()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))}>{!s.loaded?(s.error?'加载失败':'正在加载角色…'):'空格　'}{s.loaded&&({ready:'开始演奏',pause:'继续奔跑',over:'重新挑战'})[s.mode]}　▷</button></section>}
 <footer>A / D　变道　　 W　跳跃 · 二段跳　　 S　下滑 · 速降　　 P　暂停　　 R　重开</footer></>
}
createRoot(document.getElementById('root')).render(<App/>)
