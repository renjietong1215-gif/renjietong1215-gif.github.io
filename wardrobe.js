// A fixed Shenzhen forecast point. No geolocation permission or visitor coordinates.
window.SakuraWardrobe = (() => {
  'use strict';
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=22.5431&longitude=114.0579' +
    '&current=temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m,is_day' +
    '&daily=sunrise,sunset&timezone=Asia%2FShanghai&timeformat=unixtime&forecast_days=1';
  const cacheKey = 'rt-shenzhen-v1', minute = 60000;
  const library = {
    pearl: {
      name:['茉莉晚安','Jasmine at Home'],
      line:['洗完头换了身真丝。袖口这几朵小茉莉，得凑近一点才看得清。','I changed into silk after my shower. Look closely and you can see the tiny jasmine flowers on the trim.'],
      pin:[805,218],gem:[740,748,11,14]
    },
    moon: {
      name:['银燕入梦','Moonstone Swallows'],
      line:['这件薄纱轻得像没重量。你看，袖口和发夹上各有一只小燕子。','This chiffon is so light. There’s a tiny swallow on my sleeve and another in my hair.'],
      pin:[799,216],gem:[743,743,10,14],clasp:[886,1146,10,12]
    },
    hydrangea: {
      name:['雨后绣球','Blue Hydrangeas'],
      line:['袖口的绣球，是用纱一片片叠的。你看，跟发夹上那一朵像不像？','Each hydrangea petal is a little fold of chiffon. Does it look like the one in my hair?'],
      weatherLine:['等雨停了，去找找看有没有这么蓝的绣球花吧。','Once the rain lets up, shall we look for a hydrangea this blue?'],
      pin:[805,214],gem:[741,744,12,14],clasp:[769,798,14,12]
    },
    solstice: {
      name:['桂花蜜糖','Golden Osmanthus'],
      line:['袖口缀了几朵金桂。穿这一身，就想去买一小盒桂花糕。','Those little golden blossoms on my cuffs always make me crave osmanthus cake.'],
      pin:[806,216],gem:[742,746,11,16]
    },
    magnolia: {
      name:['碧落玉兰','Jade Magnolia'],
      line:['这件旗袍有三枚盘扣。最上面那枚嵌了玉，下面还悬着一颗小珍珠。','There are three knotted clasps on this qipao. The top one holds a piece of jade and a single pearl.'],
      pin:[799,210],gem:[744,748,13,16],clasp:[738,693,20,27]
    },
    celeste: {
      name:['银河披肩','Celestial Atlas'],
      line:['披肩上的星星是用金线连起来的。你会先认出哪一颗？','Gold thread connects the stars on my cape. Which one would you spot first?'],
      pin:[807,213],gem:[748,744,9,10],clasp:[790,892,23,23]
    },
    lilac: {
      name:['紫藤软语','Wisteria Wrap'],
      line:['紫藤花下藏着两颗小珍珠。刚才点头的时候，它们也跟着晃了一下。','Two little pearls hang from the wisteria in my hair. Did you see them sway when I nodded?'],
      pin:[808,215],gem:[745,743,16,16],clasp:[856,1071,12,12]
    },
    maple: {
      name:['琥珀银杏','Amber Ginkgo'],
      line:['驼色披肩下面藏着格纹。两枚银杏叶，一枚别在翻领上，一枚在头发里。','There’s a hint of plaid under the cape. I pinned a ginkgo leaf on my lapel and another in my hair.'],
      pin:[811,220],gem:[894,799,14,17],fixedGem:true
    },
    garnet: {
      name: ['绯红山茶', 'Winter Camellia'],
      line: ['我把红宝石别在了羊绒大衣上。你看，正好和发带的酒红色相衬。', 'I pinned a ruby brooch to my cashmere coat. It matches the burgundy of my ribbons.'],
      weatherLine: ['深圳有点冷，我把酒红色羊绒大衣翻出来了。你出门也记得添件衣服呀。', 'It’s chilly in Shenzhen, so I brought out my burgundy cashmere coat. Keep warm if you’re heading out, too.'],
      pin: [819, 196], gem: [745, 743, 11, 14], clasp: [816, 1011, 18, 23]
    },
    iris: {
      name: ['雨中鸢尾', 'Iris in the Rain'],
      line: ['蓝宝石配藏蓝花呢，发间再别一朵银鸢尾。那颗小珍珠像不像一滴雨？', 'I paired a sapphire with navy tweed. Doesn’t the little pearl on my silver iris pin look like a raindrop?'],
      weatherLine: ['窗上的雨滴让我想起这枚蓝宝石。要是你也在深圳，出门记得带伞。', 'The raindrops on the window remind me of this sapphire. If you’re in Shenzhen too, take an umbrella.'],
      pin: [803, 212], gem: [741, 755, 15, 19]
    },
    jade: {
      name: ['青玉铃兰', 'Lily of the Valley'],
      line: ['你看，发间的铃兰也绣在了袖口。浅绿的真丝裙，配一颗小小的玉坠。', 'The lilies on my hairpin are embroidered on the sleeves, too. A little jade pendant completes the look.'],
      pin: [797, 224], gem: [747, 756, 18, 21]
    },
    rose: {
      name: ['蔷薇茶会', 'Rose Tea'],
      line: ['今天穿了蔷薇色的提花裙。裙子上的花是绣的，发间这朵是珍珠和珐琅做的。', 'I chose a rose jacquard dress today. The flowers on the sleeves are embroidered, and the one in my hair is enamel and pearls.'],
      pin: [824, 202], gem: [745, 762, 16, 20], clasp: [891, 795, 11, 10]
    },
    nocturne: {
      name: ['月下夜曲', 'Moonlit Nocturne'],
      line: ['把月亮别在发间，再戴上紫水晶。这条黑丝绒裙，最衬夜色了。', 'A crescent in my hair, an amethyst at my neck. I saved this black velvet dress for an evening like this.'],
      pin: [824, 253], gem: [744, 789, 20, 31]
    },
    knit: {
      name: ['暖杏星光', 'Cream & Starlight'],
      line: ['微凉的日子最适合这件麻花毛衣。你发现发夹上那颗小星星了吗？', 'This cream cable knit is my favourite on cooler days. Did you spot the little star on my orbital hairpin?'],
      pin: [798, 213], gem: [741, 740, 8, 11]
    }
  };
  const valid = id => typeof id === 'string' && Object.hasOwn(library, id);
  const clock = time => new Date(time + 8 * 60 * minute);
  const stamp = time => clock(time).toISOString().slice(11,16);
  const weatherCodes = [0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,99];
  function usable(observation, maxAge = 35 * minute) {
    if (!observation || typeof observation !== 'object') return false;
    const {time, temperature_2m: t, apparent_temperature: a, precipitation: p,
      wind_speed_10m: w, weather_code: c, is_day: day} = observation;
    const age = Date.now() - time * 1000;
    return [time,t,a,p,w].every(Number.isFinite) && age >= -5 * minute && age < maxAge &&
      t >= -20 && t < 60 && a >= -35 && a < 80 && p >= 0 && w >= 0 &&
      (day === 1 || day === 0) && weatherCodes.includes(c);
  }
  function condition(current) {
    const code = current.weather_code;
    if (code >= 95) return ['雷雨','Thunderstorms','rain'];
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return ['雪','Snow','rain'];
    if (current.precipitation > 0 || code >= 51) return ['雨','Rain','rain'];
    if (code === 45 || code === 48) return ['雾','Fog','cloud'];
    if (code === 3) return ['阴','Overcast','cloud'];
    if (code > 0) return ['多云','Partly cloudy','cloud'];
    return ['晴','Clear',current.is_day ? 'sun' : 'moon'];
  }
  const choose = (current,ms=Date.now()) => window.SakuraSeasons.choose(current,ms).id;
  function cached() {
    try {
      const entry = JSON.parse(localStorage.getItem(cacheKey));
      if (usable(entry?.current, 90 * minute) && Number.isFinite(entry.saved) && entry.saved <= Date.now()) return entry;
    } catch {}
    return null;
  }
  const fresh = entry => entry && Date.now() - entry.saved < 15 * minute && usable(entry.current);
  let activeRequest;
  async function observe() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5800);
    activeRequest = controller;
    try {
      const response = await fetch(endpoint, {signal: controller.signal, credentials:'omit',
        cache:'no-store', referrerPolicy:'no-referrer'});
      if (!response.ok) throw Error('Weather unavailable');
      const {current,daily} = await response.json();
      if (!usable(current)) throw Error('Weather data out of date');
      if (daily) {
        current.sunrise=daily.sunrise?.[0];
        current.sunset=daily.sunset?.[0];
      }
      const result = {current, saved:Date.now()};
      try { localStorage.setItem(cacheKey, JSON.stringify(result)); } catch {}
      return result;
    } catch { return null; }
    finally {
      clearTimeout(timeout);
      if (activeRequest === controller) activeRequest = null;
    }
  }

  // A single look is downloaded on demand. Data URIs also work on file:// and in the local preview.
  window.sakuraFabrics = Object.create(null);
  const pending = new Map();
  function fabric(id) {
    if (!valid(id)) return Promise.reject(Error('Unknown outfit'));
    if (pending.has(id)) return pending.get(id);
    const read = () => id === 'knit' ? window.sakuraTexture : window.sakuraFabrics[id];
    const job = (async () => {
      if (!read()) {
        await new Promise((resolve,reject) => {
          const ptr = document.createElement('script');
          const timer = setTimeout(() => finish(false), 34000);
          function finish(ok) {
            clearTimeout(timer);
            ptr.remove();
            if (ok) resolve(); else reject(Error('Texture unavailable'));
          }
          ptr.src = id === 'knit' ? 'texture.js' : 'texture-' + id + '.js';
          ptr.onload = () => finish(true);
          ptr.onerror = () => finish(false);
          document.head.append(ptr);
        });
      }
      const image = new Image();
      image.src = read();
      await image.decode();
      return image;
    })();
    pending.set(id, job);
    job.finally(() => pending.delete(id)).catch(() => {});
    return job;
  }

  // Paint a lightweight, seasonally appropriate portrait while the 3D assets load.
  // The fast cover and the detailed mesh always use the same silhouette.
  const S=window.SakuraSeasons, config=window.APPEARANCE;
  const initialMode=config.outfit||'auto', initialScene=config.scene||'auto';
  const needsSky=initialMode==='auto'||initialScene==='auto';
  const previous=needsSky?cached():null;
  const initial=S.choose(previous?.current,Date.now(),initialScene);
  const cover=valid(initialMode)?initialMode:initial.id;
  const canvas=document.getElementById('model');
  canvas.style.backgroundImage='url("assets/look-'+cover+'.webp")';
  const background=document.getElementById('scenery');
  if(background){
    background.style.backgroundImage='url("assets/'+initial.scene+'.webp")';
    background.dataset.scene=initial.scene;
    background.parentElement.dataset.scene=initial.scene;
  }
  const thumbs=new Map();
  function thumbnail(id){
    if(!thumbs.has(id)){
      const image=new Image();
      image.src='assets/look-'+id+'.webp';
      thumbs.set(id,image.decode().then(()=>image,()=>null));
    }
    return thumbs.get(id);
  }
  function warm(id){ thumbnail(id); fabric(id).catch(()=>{}); }
  let firstObservation=needsSky&&!fresh(previous)?observe():null;
  if(firstObservation){
    if(valid(initialMode))warm(cover);
    firstObservation.then(item=>{
      if(!valid(initialMode))warm(S.choose(item?.current||previous?.current,Date.now(),initialScene).id);
    });
  }else warm(cover);

  function create(update) {
    let mode,sceneMode,demo='',generation=0,timer,early,shown,ready;
    let nextCheck=0,localRecord=previous,observed=false;
    const preview=location.hostname==='127.0.0.1'&&location.pathname.startsWith('/preview/')&&parent!==window;
    function notify(data) {
      if(preview)parent.postMessage({type:'wardrobe',mode,sceneMode,demo,...data},location.origin);
    }
    function commit(token,plan,image,draft=false) {
      if(generation!==token)return;
      const {id,current,state,scene}=plan;
      const refined=!!shown?.draft&&shown.id===id&&!draft;
      const changed=!shown||shown.scene!==scene||shown.id!==id||shown.current?.time!==current?.time||
        shown.draft!==draft||shown.state!==state||shown.mode!==mode||shown.sceneMode!==sceneMode||
        shown.demo!==demo||shown.phase!==plan.phase||shown.image!==image;
      shown={...plan,mode,sceneMode,demo,image,look:library[id],draft,refined};
      if(changed)update(shown);
      const summary=current?'深圳 '+Math.round(current.temperature_2m)+'°C · '+
        condition(current)[0]+' · '+stamp(current.time*1000):'';
      if(changed)notify({id,summary,state,scene,phase:plan.phase});
    }
    async function dress(token,plan) {
      if(generation!==token)return;
      const {id}=plan;
      let done=false,previewTimer;
      if(!shown&&!preview) {
        const draft=thumbnail(id);
        previewTimer=setTimeout(async()=>{
          const image=await draft;
          if(image&&!done&&!shown&&generation===token)commit(token,plan,image,true);
        },510);
      }
      try{
        const image=shown?.id===id&&!shown.draft?shown.image:await fabric(id);
        commit(token,plan,image);
      }catch{
        if(generation!==token)return;
        const fallback=await thumbnail(id);
        if(fallback){commit(token,plan,fallback,true);return}
        if(shown)commit(token,{...plan,id:shown.id,state:'art-error'},shown.image,shown.draft);
        else try{commit(token,{...plan,id:'knit',state:'art-error'},await fabric('knit'))}
          catch{notify({state:'art-error',id})}
      }finally{done=true;clearTimeout(previewTimer)}
    }
    function compose(token,item,trial=null) {
      const current=trial?.current||item?.current||null;
      const plan=S.choose(current,trial?.ms??Date.now(),sceneMode);
      if(mode!=='auto')plan.id=mode;
      const state=trial?'preview':current?(fresh(item)?'live':'cache'):
        mode==='auto'||sceneMode==='auto'?'season':'manual';
      return dress(token,{...plan,current,state});
    }
    function schedule(){
      clearTimeout(timer);
      if(document.hidden||demo||mode!=='auto'&&sceneMode!=='auto')return;
      // Time-of-day changes are independent of the 15-minute forecast cache.
      const boundary=minute-Date.now()%minute+100;
      timer=setTimeout(refresh,Math.max(750,Math.min(boundary,nextCheck-Date.now())));
    }
    async function refresh() {
      const token=++generation;
      clearTimeout(timer);clearTimeout(early);
      if(demo)return compose(token,null,S.preview(demo));
      if(mode!=='auto'&&sceneMode!=='auto')return compose(token,null);
      const saved=cached();
      if(saved&&(!localRecord||saved.saved>=localRecord.saved))localRecord=saved;
      if(!usable(localRecord?.current,90*minute))localRecord=null;
      if(!observed&&fresh(localRecord))nextCheck=localRecord.saved+15*minute;
      if(Date.now()>=nextCheck){
        if(!shown)early=setTimeout(()=>{
          if(generation===token)compose(token,localRecord);
        },980);
        const request=firstObservation||observe();
        firstObservation=null;
        const result=await request;
        if(generation!==token)return;
        clearTimeout(early);
        observed=true;
        if(result)localRecord=result;
        nextCheck=result?result.saved+15*minute:Date.now()+5*minute;
      }
      if(token!==generation)return;
      schedule();
      return compose(++generation,localRecord);
    }
    function resume(event){
      if(demo||mode!=='auto'&&sceneMode!=='auto')return;
      if(document.hidden){clearTimeout(timer);return}
      if(event?.type==='online'&&!fresh(localRecord))nextCheck=0;
      if(!activeRequest)ready=refresh();
    }
    document.addEventListener('visibilitychange',resume);
    window.addEventListener('online',resume);
    window.addEventListener('pageshow',event=>{if(event.persisted)resume()});
    return {
      select(value,scene=initialScene,simulation=''){
        const next=valid(value)?value:'auto',setting=S.valid(scene)?scene:'auto';
        const trial=preview&&S.preview(simulation)?simulation:'';
        if(next===mode&&setting===sceneMode&&demo===trial)return ready;
        mode=next;sceneMode=setting;demo=trial;
        if(!firstObservation||demo||mode!=='auto'&&sceneMode!=='auto'){
          activeRequest?.abort();firstObservation=null;
        }
        notify({state:'loading'});
        ready=refresh();
        return ready;
      },
      get current(){return shown}
    };
  }
  return Object.freeze({library,valid,choose,condition,stamp,create});
})();
