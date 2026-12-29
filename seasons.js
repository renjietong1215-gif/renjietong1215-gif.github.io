// All decisions use Shenzhen civil time. Keep the same view across visitors
// and reloads without cookies, personal coordinates or a random timer.
window.SakuraSeasons = (() => {
  'use strict';
  const minute=60000, day=1440*minute, offset=480*minute;
  const clock=ms=>new Date(ms+offset);
  const scenes={
    window:['晴空窗边','Campus window','petals'],
    sakura:['春日樱花','Cherry trees','blossom'],
    room:['午后书房','Afternoon library','dust'],
    stars:['星光湖畔','Starlit lake','stars'],
    dawn:['藤花晨露','Wisteria at dawn','petals'],
    mist:['烟雨玉兰','Magnolias in mist','mist'],
    rain:['绣球听雨','Hydrangeas in rain','rain'],
    sunset:['海湾落日','Sunset over the bay','sunset'],
    observatory:['观星小筑','The telescope room','stars'],
    study:['灯下夜读','Lamplit study','lamps'],
    lantern:['夜雨窗灯','Rain after dark','rain']
  };
  const valid=id=>Object.hasOwn(scenes,id);
  // Local mean rise/set for the middle of each month. The actual forecast
  // includes today's rise and set. This table also works with no network.
  const rises=[425,414,392,364,342,335,345,358,367,380,397,417];
  const sets=[1080,1101,1114,1126,1140,1153,1151,1134,1106,1077,1063,1065];
  function daylight(current,ms){
    const t=clock(ms),month=t.getUTCMonth(),tod=t.getUTCHours()*60+t.getUTCMinutes();
    const date=Math.floor((ms+offset)/day);
    const localMinute=(utc,fallback,lo,hi)=>{
      const v=(utc*1000+offset)/minute-date*1440;
      return Number.isFinite(v)&&v>lo&&v<hi?Math.round(v):fallback;
    };
    const rise=localMinute(current?.sunrise,rises[month],280,490);
    const set=localMinute(current?.sunset,sets[month],985,1210);
    const night=tod<rise-30||tod>=set+25;
    const phase=night?'night':tod<rise+65?'dawn':tod>=set-58?'sunset':tod>=810?'afternoon':'day';
    // Use the same evening's selection on both sides of midnight.
    const dateKey=date-(tod<rise-30?1:0);
    return {phase,night,dateKey,month,hour:t.getUTCHours(),tod,rise,set};
  }
  const pick=(a,index)=>a[((index%a.length)+a.length)%a.length];
  function choose(current,ms=Date.now(),fixedScene='auto'){
    const info=daylight(current,ms),{phase,night,dateKey:key,month,hour,tod,set,rise}=info;
    const code=current?.weather_code??0,wet=(current?.precipitation>0||code>=51);
    const fog=code===45||code===48,gray=fog||code===3,clouds=code===2;
    const wind=current?.wind_speed_10m||0;
    const summer=month>=4&&month<=8, winter=month<2||month===11;
    const air=current?.temperature_2m??(winter?19:summer?29:24);
    const feels=current?.apparent_temperature??air;
    let scene;
    if (valid(fixedScene)) scene=fixedScene;
    else if(night){
      if(wet)scene='lantern';
      else if(gray||hour<5||hour>=23)scene='study';
      else if(clouds)scene='observatory';
      else scene=pick(['observatory','stars'],key+(hour>=21?1:0));
    }else if(wet)scene=phase==='sunset'&&tod>=set?'lantern':'rain';
    else if(fog)scene='mist';
    else if(phase==='dawn')scene=gray?'mist':'dawn';
    else if(phase==='sunset')scene=gray?'room':'sunset';
    else if(gray)scene=phase==='afternoon'?'room':'mist';
    else if(phase==='afternoon'&&(clouds||wind>=25||key%3===0))scene='room';
    else if(clouds)scene='window';
    else scene=pick(['window','sakura'],key+(phase==='afternoon'?1:0));
    const namedNight=['study','observatory','lantern','stars'].includes(scene);
    const inside=['room','window','study','observatory','lantern','rain'].includes(scene);
    const evening=night||namedNight||(phase==='sunset'&&tod>=set)||(phase==='dawn'&&tod<rise);
    const shift=key+(phase==='afternoon'?1:0);
    let id;
    // No outdoor coat at home after dark, even on a very cold or rainy night.
    // The camel cape is intentionally a manual-only item in the owner's closet.
    if(evening)id=pick(['pearl','moon'],key+(wet?1:0));
    else if(!inside&&(air<9||feels<7)&&phase!=='sunset')id='garnet';
    else if(wet)id=air<18||feels<16?'iris':pick(['hydrangea','jade','hydrangea','rose'],shift);
    else if(phase==='sunset')id=pick(['celeste','magnolia','nocturne'],key);
    else if(air<15||feels<14)id=pick(['lilac','knit'],shift);
    else if(air<20||feels<19||wind>29&&air<23)id=pick(['magnolia','knit','lilac','rose'],shift);
    else if(air>=27||feels>=29)id=pick(['solstice','jade','hydrangea','rose'],shift);
    else if(fog||gray)id=pick(['magnolia','hydrangea','rose'],shift);
    else id=pick(['rose','hydrangea','solstice','jade','magnolia'],shift);
    return {...info,id,scene,weather:wet?'rain':fog?'fog':gray?'cloudy':'clear',wet,wind};
  }
  // Only the same-origin local owner preview is allowed to apply these.
  const demos={
    dawn:[6.5,20,0], sunny:[10,28,0], noon:[12,32,1], afternoon:[15,24,2],
    fog:[10,19,45], rain:[11,23,61], dusk:[17.7,24,1], night:[20,17,0],
    wetnight:[22,12,95], late:[23.5,9,3], cold:[8,8,1]
  };
  function preview(id){
    if(!Object.hasOwn(demos,id))return null;
    const [hour,temp,code]=demos[id];
    const midnight=Math.floor((Date.now()+offset)/day)*day-offset;
    const ms=midnight+Math.round(hour*60)*minute;
    return {ms,current:{temperature_2m:temp,apparent_temperature:temp-1,weather_code:code,
      time:ms/1000,is_day:+(hour>=6&&hour<18.25),wind_speed_10m:code===95?31:11,
      precipitation:code===61?1.2:code===95?4:0,sunrise:midnight/1000+21600,sunset:midnight/1000+65700}};
  }
  return Object.freeze({scenes,valid,clock,choose,preview});
})();
