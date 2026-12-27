// A fixed Shenzhen forecast point. No geolocation permission or visitor coordinates.
window.SakuraWardrobe = (() => {
  'use strict';
  const endpoint = 'https://api.open-meteo.com/v1/forecast?latitude=22.5431&longitude=114.0579' +
    '&current=temperature_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m,is_day' +
    '&timezone=Asia%2FShanghai&timeformat=unixtime&forecast_days=1';
  const cacheKey = 'rt-shenzhen-v1', minute = 60000;
  const library = {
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
  function choose(current) {
    const {temperature_2m: temp, apparent_temperature: feels, wind_speed_10m: wind} = current;
    if (feels < 13 || temp < 13 || (temp < 16 && wind >= 30)) return 'garnet';
    if (current.precipitation > 0 || current.weather_code >= 45) return 'iris';
    if (temp < 18 || feels < 19 || (temp < 23 && wind >= 25)) return 'knit';
    if (!current.is_day && temp < 30) return 'nocturne';
    if (temp >= 27 || feels >= 29) return 'jade';
    return 'rose';
  }
  function seasonal() {
    const local = clock(Date.now()), month = local.getUTCMonth() + 1, hour = local.getUTCHours();
    if (month === 12 || month <= 2) return (hour < 8 || hour >= 19) ? 'garnet' : 'knit';
    if (hour >= 19 || hour < 6) return 'nocturne';
    return month >= 5 && month <= 9 ? 'jade' : 'rose';
  }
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
      const {current} = await response.json();
      if (!usable(current)) throw Error('Weather data out of date');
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
  const initialMode=window.APPEARANCE.outfit || 'auto';
  const previous=initialMode==='auto' ? cached() : null;
  const cover=valid(initialMode) ? initialMode : previous ? choose(previous.current) : seasonal();
  const canvas=document.getElementById('model');
  canvas.style.backgroundImage='url("assets/look-'+cover+'.webp")';
  let firstObservation=initialMode==='auto' && !fresh(previous) ? observe() : null;
  // Start the chosen atlas while the WebGL modules are arriving. The
  // thumbnail shares its UVs, so it can drive the rig on a slow connection.
  const background=document.getElementById('scenery');
  const scene=window.APPEARANCE.scene;
  if(background&&['window','room','sakura','stars'].includes(scene)){
    background.style.backgroundImage='url("assets/'+scene+'.webp")';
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
  function warm(id){
    thumbnail(id);
    fabric(id).catch(()=>{}); // dress() handles the fallback if it is needed.
  }
  if(firstObservation)firstObservation.then(item=>warm(item?choose(item.current):cover));
  else warm(cover);

  function create(update) {
    let mode, generation = 0, timer, early, shown, nextCheck = 0;
    const preview = location.hostname === '127.0.0.1' && location.pathname.startsWith('/preview/') && parent !== window;
    function notify(data) {
      if (preview) parent.postMessage({type:'wardrobe',...data},location.origin);
    }
    function commit(token, id, image, current, state, draft=false) {
      if (generation !== token) return;
      const refined = !!shown?.draft && shown.id === id && !draft;
      shown = {mode, id, image, current, state, look:library[id], draft, refined};
      update(shown);
      const summary = current ? '深圳 ' + Math.round(current.temperature_2m) + '°C · ' +
        condition(current)[0] + ' · ' + stamp(current.time * 1000) : '';
      notify({id, mode, summary, state});
    }
    async function dress(token, id, current, state) {
      if (generation !== token) return;
      let done=false,previewTimer;
      if (!shown && !preview) {
        const draft=thumbnail(id);
        previewTimer=setTimeout(async()=>{
          const image=await draft;
          if(image&&!done&&!shown&&generation===token)commit(token,id,image,current,state,true);
        },560);
      }
      try {
        const image = shown?.id === id && !shown.draft ? shown.image : await fabric(id);
        commit(token, id, image, current, state);
      } catch {
        if (generation !== token) return;
        if (!shown && id !== 'knit') {
          try { commit(token, 'knit', await fabric('knit'), null, 'art-error'); return; } catch {}
        }
        if(!shown){
          const fallback=await thumbnail(id);
          if(fallback&&generation===token){
            commit(token,id,fallback,current,state,true);
            return;
          }
        }
        if(!shown||shown.id!==id||!shown.draft)notify({mode, state:'art-error', id:shown?.id});
      } finally {
        done=true;clearTimeout(previewTimer);
      }
    }
    function schedule(time) {
      nextCheck = time;
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(refresh, Math.max(1000,time - Date.now()));
    }
    async function refresh() {
      const token = ++generation;
      clearTimeout(timer);
      clearTimeout(early);
      if (mode !== 'auto') return dress(token, mode, null, 'manual');
      let item = cached();
      if (!fresh(item)) {
        // Keep the portrait usable on slow connections. A late response never overrides a manual choice.
        if (!shown) early = setTimeout(() => {
          if (generation === token) dress(token, item ? choose(item.current) : seasonal(), item?.current || null, item ? 'cache' : 'season');
        }, 1100);
        const request = firstObservation || observe();
        firstObservation = null;
        const result = await request;
        if (token !== generation) return;
        clearTimeout(early);
        item = result || cached();
      }
      if (token !== generation) return;
      const current = item?.current || null, live = fresh(item);
      schedule(live ? item.saved + 15 * minute : Date.now() + 5 * minute);
      return dress(++generation, current ? choose(current) : seasonal(), current, live ? 'live' : current ? 'cache' : 'season');
    }
    function resume() {
      if (mode !== 'auto') return;
      if (document.hidden) clearTimeout(timer);
      else if (!activeRequest && (Date.now() >= nextCheck || !fresh(cached()))) refresh();
      else if (!activeRequest) schedule(nextCheck);
    }
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('online', resume);
    window.addEventListener('pageshow', event => { if (event.persisted) resume(); });
    let ready;
    return {
      select(value) {
        const next = valid(value) ? value : 'auto';
        if (mode === next) return ready;
        mode = next;
        if (!firstObservation || mode!=='auto') activeRequest?.abort();
        if (mode!=='auto') firstObservation=null;
        notify({mode,state:'loading'});
        ready = refresh();
        return ready;
      },
      get current() { return shown; }
    };
  }
  return Object.freeze({library, valid, choose, condition, stamp, create});
})();
