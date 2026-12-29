// A fitting is expressed in the portrait's millimetre-like atlas units.
// Each pattern has its own cross sections, two inset sleeves and a set of
// paired rails defining the collar, lapel, flounce or placket. The rails
// follow the dressed ribcage, including its asymmetric near shoulder.
window.SakuraTailoring=(()=>{
  'use strict';
  const {sin,cos,PI,max,min,sqrt,abs,exp}=Math;
  const patterns={
    knit:{
      cuffs:[0xfff0dc,0xffeed9,'wool'],sleeves:[[412,397,385,97],[947,974,963,90]],
      arms:[604,1254,545,870,30,6,.94],
      trim:[
        ['Left ribbed band',11,[538,631,594,601],[598,772,659,749],[700,975,761,933],[747,1081,800,1056],[713,1254,777,1254]],
        ['Right ribbed band',9,[772,605,825,596],[838,771,893,757],[850,936,916,934],[788,1070,848,1096],[720,1242,783,1254]],
        ['Shoulder cable',6,[416,625,456,621],[412,714,473,689],[389,789,453,788],[346,937,410,948],[343,1082,408,1074],[322,1223,383,1242]]
      ]
    },
    garnet:{
      cuffs:[0x811834,0x8e243a,'coat'],sleeves:[[411,379,384,98],[944,982,972,93]],
      arms:[633,1254,530,870,29,4,.9],
      trim:[
        ['Ermine stole left',25,[370,638,548,586],[328,716,565,665],[314,809,626,762],[454,906,705,838],[663,1011,797,977],[807,1144,833,1096]],
        ['Ermine stole right',21,[791,593,849,641],[850,722,1003,740],[834,849,1048,843],[800,967,966,985],[812,1126,836,1130]],
        ['Velvet lapel',13,[382,860,489,911],[475,1017,628,1030],[752,1184,818,1152],[825,1250,863,1248]]
      ]
    },
    iris:{
      cuffs:[0x242844,0x313455,'tweed'],sleeves:[[411,386,399,98],[944,971,960,91]],
      arms:[641,1254,523,873,21,6,.7],
      trim:[
        ['Cream braid left',12,[463,646,506,641],[564,764,610,753],[654,853,692,842],[635,1026,681,1032],[601,1170,642,1182],[507,1191,565,1211]],
        ['Cream braid right',10,[875,653,918,666],[934,752,968,763],[862,847,902,866],[887,1031,928,1033],[860,1173,899,1189],[931,1206,944,1181]],
        ['Pocket welt',6,[467,966,608,966],[462,996,602,997],[465,1016,604,1017]],
        ['Silk cowl',8,[699,906,846,908],[694,934,852,945],[693,997,862,1011]]
      ]
    },
    rose:{
      opening:[1005,1000],
      skin:'M349 1050Q401 1021 471 1040L508 1254H387Z M952 1047L1006 1054Q1004 1110 951 1254H847Q852 1154 952 1047Z',
      cuffs:[0xee9caa,0xffe5d6,'lace'],sleeves:[[410,412,453,75],[942,972,913,72]],
      arms:[641,1048,541,887,26,8,1],
      trim:[
        ['Left satin lapel',15,[522,626,573,614],[523,796,688,752],[633,873,771,886],[790,989,810,969]],
        ['Right satin lapel',12,[775,617,816,629],[828,748,935,763],[782,900,886,865],[794,985,825,978]],
        ['Rose cuff L',10,[342,1000,476,983],[348,1025,478,1003],[353,1053,482,1031]],
        ['Rose cuff R',7,[935,1000,1031,1021],[931,1020,1023,1036],[921,1042,1013,1056]]
      ]
    },
    jade:{
      opening:[1010,1017],
      skin:'M334 1052Q363 1057 389 1039Q423 1074 465 1062L436 1254H313Q346 1131 334 1052Z M919 1101Q972 1094 963 1069L1002 1072Q970 1192 980 1254H857Q871 1149 919 1101Z',
      cuffs:[0xa6cebb,0xfff2d8,'lace'],sleeves:[[407,396,395,73],[942,956,918,70]],
      arms:[637,1079,539,876,34,8,1.05],
      trim:[
        ['Scalloped collar',9,[544,746,604,740],[571,827,622,781],[688,893,690,834],[811,889,807,834],[902,867,872,809],[964,802,904,791],[933,734,894,737]],
        ['Gathered cuff L',12,[307,966,447,989],[287,1016,473,1021],[324,1051,475,1070]],
        ['Gathered cuff R',10,[931,994,1063,958],[927,1015,1075,1010],[920,1078,1032,1062]]
      ]
    },
    nocturne:{
      opening:[990,1013],
      skin:'M352 1056L443 987L483 992L553 1254H416Z M908 1074L959 1049L1003 1051L970 1254H836Z',
      cuffs:[0x342943,0xded9ff,'lace'],sleeves:[[412,420,478,79],[947,956,902,74]],
      arms:[747,1128,511,903,19,10,1.1],
      trim:[
        ['Velvet neckline',17,[342,822,348,751],[470,879,489,784],[646,936,668,841],[796,949,796,860],[925,920,907,840],[1030,841,1009,789]],
        ['Left lace tier',9,[293,877,462,878],[260,969,470,940],[253,1043,466,978],[320,1105,453,1033]],
        ['Right lace tier',8,[955,865,1042,881],[965,941,1096,944],[955,1021,1088,1048],[945,1087,1022,1120]]
      ]
    },
    maple:{
      mask:'garnet',slide:'M748 225Q749 166 812 166L855 183L850 212L817 235L769 255Z',
      cut:[[547,607,767],[574,577,778],[606,538,832],[636,387,909],[689,343,985],[768,305,1038],[899,253,1049],[978,213,1045],[1036,244,1037],[1074,279,1030],[1104,316,1029],[1178,301,1038],[1254,319,1044]],
      cuffs:[0xb77949,0xa96539,'coat'],sleeves:[[417,428,424,107],[950,986,968,90]],
      arms:[656,1254,539,898,31,5,.74],
      hem:'M179 1260V620L559 608L608 539Q742 615 789 557L1110 706V1260Z',
      trim:[
        ['Ginkgo capelet',32,[408,653,577,640],[330,747,535,684],[277,878,517,788],[220,976,523,919],[253,1047,525,962]],
        ['Notched left lapel',21,[463,637,590,612],[454,700,634,681],[545,727,699,750],[442,781,715,788],[615,869,814,933],[845,1027,887,1064]],
        ['Notched right lapel',16,[817,657,855,667],[822,764,984,766],[815,851,949,820],[839,937,984,862],[868,1004,910,961]],
        ['High rolled collar',11,[612,563,762,603],[610,609,790,634],[605,654,809,668],[629,674,798,693]]
      ],
      findings:[[702,1044,19],[851,1055,18],[678,1174,18],[823,1175,17]],
      bulk:[15,807,210,64,975,182]
    },
    magnolia:{
      mask:'iris',slide:'M757 217L774 193L782 171Q840 163 850 213L827 237L817 266L799 244L770 241Z',
      cut:[[563,603,767],[589,572,793],[623,514,833],[641,399,917],[678,347,993],[758,310,1036],[837,294,1044],[913,298,1041],[962,322,1026],[1037,348,1012],[1133,351,1011],[1208,367,1003],[1254,373,1025]],
      cuffs:[0x154737,0x20523c,'velvet'],sleeves:[[418,434,455,87],[947,964,943,81]],
      arms:[649,1254,537,880,20,4,.65],
      hem:'M286 1254V643L603 568Q744 651 789 569L1068 684V1254Z',
      trim:[
        ['Mandarin collar',9,[611,568,765,608],[608,609,792,620],[609,650,793,658],[644,674,783,683]],
        ['Jade frog closure',8,[733,666,760,685],[649,752,681,760],[576,855,609,878],[528,1011,560,1016],[543,1248,566,1254]],
        ['Magnolia petals',6,[789,813,858,786],[736,896,891,836],[685,922,813,976],[691,940,779,990]]
      ],
      findings:[[636,792,13],[593,890,12],[743,756,10],[837,813,14],[774,949,15]]
    },
    lilac:{
      mask:'jade',slide:'M738 203L756 181L797 174L851 189L841 235L825 287L809 289L806 245L781 252Z',
      cut:[[581,603,766],[606,425,809],[634,377,913],[683,333,1017],[760,307,1037],[850,288,1047],[929,300,1048],[992,272,1035],[1054,292,1030],[1129,279,1022],[1211,301,1034],[1254,287,1040]],
      cuffs:[0xc29ccb,0xdec3e8,'wool'],sleeves:[[416,398,392,105],[941,975,960,92]],
      arms:[617,1254,553,869,34,5,.88],
      hem:'M251 1257V628L531 605Q722 881 792 818L895 687L1089 717V1257Z',
      trim:[
        ['Left crossing fold',16,[397,679,511,618],[516,865,604,783],[607,952,720,889],[743,1066,856,1019],[861,1117,886,1069]],
        ['Right wrap band',14,[877,660,931,690],[819,806,925,833],[751,948,821,1015],[635,1078,754,1128],[526,1220,639,1251]],
        ['Seed pearl band',11,[827,1033,887,1053],[806,1088,855,1136],[774,1122,823,1158],[628,1210,689,1252]]
      ],
      findings:[[836,1103,13],[815,1127,13]],bulk:[8,890,144,22,1007,156]
    },
    solstice:{
      opening:[1045,1043],
      skin:'M356 1114L368 1089Q418 1081 439 1092L481 1086L484 1254H362Z M903 1104L947 1099L977 1086L957 1213L963 1254H898L864 1161L876 1122Z',
      mask:'rose',slide:'M743 229L777 207L818 187L853 182L869 210L835 228L801 246L754 253Z',
      cut:[[584,601,763],[607,528,795],[624,394,879],[669,337,970],[751,313,1025],[843,286,1056],[932,267,1088],[985,257,1094],[1019,298,1056],[1077,301,1036],[1109,357,979],[1168,362,957],[1254,366,962]],
      cuffs:[0xfac477,0xfff0c5,'lace'],sleeves:[[424,409,418,72],[951,973,908,67]],
      arms:[622,1082,541,895,34,7,1.18],
      hem:'M239 1053V629L564 612L616 803Q793 828 906 785L895 653L1129 755V1063L958 1100L922 1254H478L516 1096Z',
      trim:[
        ['Scalloped bib',9,[543,864,578,797],[703,858,701,802],[829,862,819,803],[966,830,903,777]],
        ['Corsage cuff L',11,[306,982,499,993],[309,1042,511,1066],[349,1104,518,1082]],
        ['Corsage cuff R',8,[977,1006,1062,985],[954,1049,1040,1034],[931,1098,1032,1073]],
        ['Gathered waistband',8,[512,1110,524,1161],[664,1094,663,1146],[807,1103,808,1147],[918,1110,904,1156]]
      ],
      findings:[[792,877,11],[801,942,11],[797,1007,11],[782,1071,11],[776,1144,9]],
      bulk:[0,900,224,47,895,145]
    },
    hydrangea:{
      mask:'iris',slide:'M738 204L771 170L803 160L840 174L862 220L845 251L823 269L787 242Z',
      cut:[[580,601,766],[611,504,826],[633,390,908],[710,322,996],[782,281,1058],[813,251,1084],[847,283,1052],[887,244,1089],[934,286,1045],[986,294,1049],[1074,290,1046],[1186,258,1066],[1254,235,1075]],
      cuffs:[0xc6c3ec,0xebe4f4,'chiffon'],sleeves:[[409,413,411,119],[941,979,978,95]],
      arms:[651,1254,559,874,27,8,1.18],
      hem:'M222 1256V647L536 613Q739 831 789 757L816 612L1111 738V1256Z',
      trim:[
        ['Cape flounce L',20,[405,640,540,623],[334,733,616,704],[264,813,753,794],[320,851,729,851]],
        ['Cape flounce R',17,[827,622,888,645],[802,746,999,705],[771,800,1078,817],[811,862,1024,860]],
        ['Undercape',9,[265,841,292,899],[424,859,442,915],[651,861,656,911],[781,838,802,886],[980,854,980,915],[1061,834,1079,885]],
        ['Bow tail L',12,[728,814,763,805],[746,926,789,922],[737,1027,801,989],[750,1102,794,1060]],
        ['Bow tail R',13,[769,812,799,805],[817,909,848,891],[822,1024,873,969]]
      ],
      findings:[[389,941,29],[1016,967,23],[339,975,16],[426,979,16]],bulk:[4,834,146,35,1154,170]
    },
    pearl:{
      drape:.62,elbow:0xeec6b0,mask:'rose',slide:'M744 235L779 212L808 191L845 186L855 216L819 227L768 252Z',
      cut:[[582,606,766],[609,459,806],[634,378,902],[677,347,984],[753,326,1017],[839,311,1026],[928,303,1020],[1004,296,1031],[1069,280,1042],[1138,267,1060],[1208,279,1057],[1254,312,1024]],
      cuffs:[0xd99e80,0xffecd6,'lace'],sleeves:[[417,403,423,95],[942,975,967,83]],
      arms:[623,1219,550,865,23,5,1.12],
      hem:'M239 1254V619L574 608L643 851Q775 929 890 842L792 624L1090 725V1254Z',
      trim:[
        ['Jasmine binding L',11,[497,632,593,619],[572,769,625,737],[612,908,660,903],[588,1083,644,1088],[535,1246,603,1253]],
        ['Jasmine binding R',10,[771,618,818,631],[853,797,906,771],[886,954,938,937],[874,1076,930,1083],[839,1254,891,1254]],
        ['Satin cowl',13,[645,904,643,847],[741,963,744,890],[831,951,830,885],[886,892,879,842]],
        ['Fluted silk L',7,[278,1156,306,1202],[358,1134,368,1189],[430,1149,454,1202],[504,1199,511,1247]]
      ],
      findings:[[590,852,9],[626,971,8],[917,943,9]]
    },
    moon:{
      drape:.60,elbow:0xc8bad0,mask:'jade',slide:'M752 181L788 198L840 174L864 201L813 218L815 247L800 266L784 232L770 226Z',
      cut:[[584,602,765],[600,473,803],[626,393,886],[679,341,974],[743,307,1023],[858,266,1068],[954,236,1104],[1025,225,1131],[1072,242,1118],[1103,273,1100],[1150,302,1058],[1183,349,1010],[1254,348,989]],
      cuffs:[0xb6a8c9,0xf1e2e4,'lace'],sleeves:[[423,428,446,103],[944,993,918,81]],
      arms:[617,1112,559,871,20,9,1.07],
      hem:'M214 1067V644L534 596Q699 780 785 921L832 636L1140 763V1094L987 1154L975 1254H462L482 1126Z',
      trim:[
        ['Swallow lace L',8,[520,645,556,627],[589,811,637,795],[700,947,732,928],[802,1071,830,1031],[874,1152,914,1122]],
        ['Swallow lace R',9,[798,629,839,624],[849,755,901,763],[816,913,866,935],[774,1033,808,1058]],
        ['Bell sleeve L',11,[269,940,247,1015],[373,943,367,1038],[507,985,487,1084],[537,1063,523,1113]],
        ['Bell sleeve R',9,[973,1020,969,1107],[1073,984,1086,1070],[1114,992,1116,1039]],
        ['Ribbon knot',7,[861,1144,897,1142],[850,1195,913,1205],[824,1252,956,1251]]
      ],
      findings:[[394,935,12],[719,1145,11]]
    },
    celeste:{
      drape:.59,elbow:0x655886,mask:'iris',slide:'M744 226L770 189L798 167Q848 167 850 209L822 234L833 271L812 280L794 249L760 251Z',
      cut:[[581,603,766],[611,479,814],[643,386,934],[711,322,994],[790,294,1031],[880,257,1082],[953,233,1117],[987,281,1088],[1049,249,1092],[1093,288,1067],[1152,299,1063],[1254,290,1077]],
      cuffs:[0x676080,0xd1b475,'lace'],sleeves:[[415,404,413,104],[949,980,957,85]],
      arms:[647,1254,545,879,18,8,.85],
      hem:'M218 1256V660L530 604L785 881L839 638L1124 770V1256Z',
      trim:[
        ['Celestial cape L',22,[427,636,537,613],[357,715,640,713],[309,827,701,816],[255,930,775,883],[333,951,560,907]],
        ['Celestial cape R',16,[821,640,912,650],[840,747,993,719],[798,856,1072,869],[806,888,1101,953],[960,923,1073,967]],
        ['Tulle hem L',13,[262,944,277,1043],[392,936,387,1048],[503,913,534,991],[641,920,658,963],[752,899,765,920]],
        ['Tulle hem R',10,[801,904,830,928],[943,935,918,981],[1044,959,1038,1031],[1095,941,1077,1024]],
        ['Inlaid neckline',8,[678,919,730,907],[752,1020,791,1001],[781,1073,805,1064],[866,995,837,965],[922,927,887,910]]
      ],
      findings:[[751,784,8],[439,812,7],[1041,900,6]],bulk:[5,845,174,34,894,185]
    }
  };

  const cap=a=>min(1,max(0,a));
  const gaussian=t=>exp(-t*t);
  function bulk(id,x,y){
    const p=patterns[id]?.bulk;
    if(!p)return 0;
    return p[0]*gaussian((y-p[1])/p[2])+p[3]*gaussian((abs(x-690)-292)/119)*gaussian((y-p[4])/p[5]);
  }
  // Sweep a rounded cross-section along each rail pair. Back vertices turn
  // under the seam and terminate inside the lining. UVs stay registered at
  // the attachment edge, so a moving elbow carries all layers together.
  function fit({id,clothes,ornaments,sections,torso,surface,fabric,coatZ,paintMat,skull,details}){
    const pat=patterns[id], [top,hem,innerL,innerR,loft,count,drape]=pat.arms;
    // Record the most forward point of each finished piece on a 2-unit
    // dress form. Work in relief relative to the body's elliptic sections
    // so that a coarse sample close to an edge cannot flatten the shoulder.
    // Later layers lie over the fitted sleeves, even where folds converge.
    const pitch=2,w=630,h=388,grid=new Float32Array(w*h);
    function support(x,y){
      const u=x/pitch,v=(y-490)/pitch;
      if(u<0||v<0||u>=w-1||v>=h-1)return 0;
      const i=Math.floor(u),j=Math.floor(v),r=u-i,s=v-j,k=j*w+i;
      return (1-s)*(grid[k]*(1-r)+grid[k+1]*r)+s*(grid[k+w]*(1-r)+grid[k+w+1]*r);
    }
    function settle(part){
      const g=part.geometry,p=g.attributes.position,n=g.index.array;
      const px=new Float32Array(p.count),py=new Float32Array(p.count),lift=new Float32Array(p.count);
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=-p.getY(i);
        px[i]=x/pitch;py[i]=(y-490)/pitch;
        lift[i]=p.getZ(i)-coatZ(x,y);
      }
      for(let i=0;i<n.length;i+=3){
        const a=n[i],b=n[i+1],c=n[i+2];
        const x=px[a],y=py[a],dx=px[b]-x,dy=py[b]-y,ex=px[c]-x,ey=py[c]-y;
        const area=dx*ey-dy*ex;
        if(abs(area)<1e-6||max(lift[a],lift[b],lift[c])<=0)continue;
        const left=max(0,Math.ceil(min(x,px[b],px[c]))),right=min(w-1,Math.floor(max(x,px[b],px[c])));
        const top=max(0,Math.ceil(min(y,py[b],py[c]))),end=min(h-1,Math.floor(max(y,py[b],py[c])));
        for(let v=top;v<=end;v++)for(let u=left;u<=right;u++){
          const f=((u-x)*ey-(v-y)*ex)/area,k=(dx*(v-y)-dy*(u-x))/area;
          if(f<-.0001||k<-.0001||f+k>1.0001)continue;
          const index=v*w+u;
          grid[index]=max(grid[index],lift[a]*(1-f-k)+lift[b]*f+lift[c]*k);
        }
      }
    }
    function piece(name,steps,rings,rails,height,flutes=0,turn=0){
      const center=rails(.51),before=rails(.49);
      const [ax,ay,bx,by]=center;
      const reverse=(bx-ax)*(ay-before[1]+by-before[3])<(by-ay)*(ax-before[0]+bx-before[2]);
      let last,ab;
      const obj=surface(clothes,id+' / '+name,steps,rings,(u,t)=>{
        if(t!==last){ab=rails(t);last=t}
        const a=2*PI*(reverse?1-u:u);
        const cross=(1-cos(a))*.5,roll=sin(a);
        const y=ab[1]+(ab[3]-ab[1])*cross;
        const [,left,right]=sections(torso,y);
        const x=max(left+3,min(right-3,ab[0]+(ab[2]-ab[0])*cross));
        const tuck=cap(min(t,1-t)*14);
        const edge=tuck*tuck*(3-2*tuck);
        const crease=flutes?1+.16*cos(cross*PI*flutes+1.4*sin(turn+t*4.25))+.07*sin(t*14.7+cross*7.25):1;
        const relief=roll>0?height*crease*roll**.76:(8+height*.52)*roll;
        const rest=support(x,y);
        // Ease the top cloth over a sharp seam in the piece underneath.
        const cushion=!name.startsWith('Inset')
          ?max(rest,support(x-3,y),support(x+3,y),support(x,y-3),support(x,y+3)):rest;
        const z=coatZ(x,y)+rest+.77*(cushion-rest)+edge*(relief+4.35)-1.32;
        return [x,y,z];
      },fabric);
      obj.userData={part:name,look:id};
      settle(obj);
    }
    for(const side of [-1,1]){
      const [a,b,c,h]=pat.sleeves[+(side===1)];
      const endAt=hem-.1;
      piece(side<0?'Inset sleeve L':'Inset sleeve R',44,50,t=>{
        const y=top+(endAt-top)*t;
        const [,l,r]=sections(torso,y);
        const belly=sin(t*PI),mid=t<.64?a+(b-a)*(t/.64):b+(c-b)*((t-.64)/.36);
        const inner=side<0?min(innerL+belly*10,mid+h*1.12):max(innerR-belly*7,mid-h*1.05);
        const outer=side<0?l+5:r-5;
        const width=min(1,.28+2.85*t)*(1-(1-belly)*.12);
        const A=outer+(inner-outer)*(1-width)*.54,B=inner+(outer-inner)*(1-width)*.46;
        return side<0?[A,y,B,y]:[B,y,A,y];
      },loft,count,drape+side*.48);
    }
    for(const [name,height,...pairs] of pat.trim){
      // Interpolate each end independently. Straight runs meet at the
      // authored corners of lapels instead of smoothing the notch away.
      const rails=t=>{
        const p=t*(pairs.length-1),a=min(pairs.length-2,Math.floor(p));
        return pairs[a].map((v,i)=>v+(pairs[a+1][i]-v)*(p-a));
      };
      const folded=/cowl|lace|flounce|cape|tulle|satin|tier|fluted/i.test(name);
      piece(name,folded?72:40,(pairs.length-1)*16,rails,height,folded?9:2,.3);
    }
    function dome(parent,name,x,y,rx,ry,depth,under,base){
      surface(parent,name,24,7,(u,v)=>{
        const a=u*PI*2,px=x+rx*cos(a)*v,py=y+ry*sin(a)*v;
        return [px,py,under(px,py)+base+depth*sqrt(max(0,1-v*v))];
      },parent===ornaments?fabric:paintMat);
    }
    const dressedZ=(x,y)=>coatZ(x,y)+support(x,y);
    for(const [x,y,r] of pat.findings||[]){
      dome(clothes,id+' / Embroidery '+x,x,y,r,r*.98,min(9,r*.52),dressedZ,2);
    }
    const [px,py]=details.pin;
    const [rx,ry]=({maple:[43,31],hydrangea:[41,41],lilac:[29,37],solstice:[34,17],
      magnolia:[31,33],celeste:[35,31],moon:[23,17],pearl:[22,13],iris:[31,25],
      jade:[30,27],rose:[34,20],nocturne:[28,26],garnet:[33,30],knit:[18,16]})[id];
    dome(ornaments,id+' / Hair ornament',px,py,rx,ry,7,skull,.65);
    return dressedZ;
  }
  return Object.freeze({patterns,bulk,fit});
})();
