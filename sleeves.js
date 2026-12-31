// Separate, closed sections of a set-in sleeve. Distances are in portrait
// space. The inside of a folded hem is visible when the elbow comes forward.
window.SakuraSleeves=(()=>{
  'use strict';
  const {PI,sin,cos,max,min,abs,sqrt,exp}=Math;
  const mix=(a,b,t)=>a+t*(b-a),clamp=t=>min(1,max(0,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  function sample(rail,d){
    let i=0;
    while(i+2<rail.length&&rail[i+1][0]<d)i++;
    const a=rail[i],b=rail[i+1],t=clamp((d-a[0])/(b[0]-a[0]));
    return a.map((x,j)=>mix(x,b[j],t));
  }
  // Each rail follows the actual seams in the atlas. The parts hidden
  // by the resting arms borrow the weave immediately inside the seam.
  const cuts={
    // The seven full length sleeves use the same shoulder seam, but
    // each has its own darts, sleeve head, underarm and inset UVs. The
    // mantle/ermine/cape on three of them is pinned to the chest.
    knit:{
      long:true,pleat:.51,rightWidth:.89,axis:[409,953,370,971],end:508,
      body:[[577,608,765],[588,461,779],[609,435,826],[655,409,968],[706,396,981],
        [789,398,994],[863,405,985],[934,411,973],[1004,422,956],[1118,449,909],[1254,456,920]],
      inset:[[733,413,971],[849,500,976],[953,531,946],[1030,542,926],[1131,559,896],[1254,590,861]],
      outer:[[577,429,786],[594,377,813],[635,345,941],[700,319,1006],[765,306,1033],[838,297,1043],
        [909,291,1043],[962,302,1035],[1057,321,1030],[1125,282,1030],[1193,307,1040],[1254,304,1046]],
      cut:[[-148,1,0,588,427,437,.93],[-144,35,.04,592,400,465,.97],[-125,68,.13,602,375,493,1],
        [-93,87,.22,633,348,506,1],[-50,98,.39,692,323,503,1],[10,106,.55,752,313,477,1],
        [90,117,.65,827,302,458,1],[158,119,.56,894,300,478,1],[221,108,.8,955,310,516,1],
        [285,103,.69,1021,320,538,1],[338,102,.6,1076,320,541,1],[384,124,.93,1123,296,533,1],
        [434,111,.91,1171,306,554,.98],[469,101,.67,1207,318,571,1],[507,88,.46,1247,314,577,.93]]
    },
    lilac:{
      long:true,pleat:.73,rightWidth:.88,axis:[414,943,389,971],end:508,
      body:[[581,603,766],[606,447,809],[634,423,913],[688,396,953],[765,390,981],[851,401,998],
        [929,414,992],[1011,433,956],[1065,446,929],[1130,464,912],[1210,470,896],[1254,463,895]],
      inset:[[727,410,970],[835,475,974],[943,490,961],[1022,518,925],[1085,534,913],[1156,547,888],[1254,560,857]],
      outer:[[581,397,822],[611,367,845],[642,340,926],[712,317,1012],[813,300,1041],
        [912,305,1041],[991,293,1039],[1046,305,1034],[1101,282,1042],[1171,294,1035],[1254,283,1042]],
      cut:[[-132,1,0,613,425,430,.94],[-128,30,.04,618,396,459,.99],[-105,66,.12,639,364,481,1],
        [-77,88,.21,665,343,489,1],[-22,97,.58,716,324,477,1],[36,107,.63,772,315,456,1],
        [83,109,.7,814,312,452,1],[150,110,.6,882,313,465,.99],[226,114,.74,968,315,483,1],
        [278,113,.81,1011,315,509,1],[306,99,.6,1039,326,505,.95],[369,123,.88,1106,296,522,1],
        [416,118,.72,1157,303,531,.98],[451,101,.81,1190,305,531,.93],[483,115,.77,1220,299,536,1],[508,97,.46,1248,298,540,1]]
    },
    iris:{
      long:true,pleat:.41,rightWidth:.92,axis:[418,945,391,969],end:508,
      body:[[584,601,766],[612,516,804],[625,399,860],[671,412,944],[755,408,962],[835,410,978],
        [915,424,996],[976,438,1012],[1014,444,1008],[1106,457,953],[1199,470,900],[1254,468,891]],
      inset:[[718,385,969],[813,458,970],[914,469,976],[964,473,1005],[1004,475,1001],[1086,483,951],[1155,502,925],[1254,529,900]],
      outer:[[585,414,818],[621,373,871],[664,333,955],[731,315,1023],[800,299,1040],[854,286,1046],
        [932,307,1038],[1014,296,1031],[1073,311,1033],[1146,286,1023],[1205,301,1021],[1254,294,1028]],
      cut:[[-118,1,0,622,407,415,.88],[-113,31,.03,628,381,436,.99],[-96,52,.12,643,366,454,1],
        [-51,77,.13,686,340,461,1],[15,87,.17,748,324,455,1],[67,93,.23,796,315,452,1],
        [138,99,.25,869,304,452,1],[209,88,.28,940,318,463,1],[270,96,.71,1008,306,454,1],
        [317,91,.62,1048,313,458,.95],[347,99,.64,1082,324,464,1],[386,105,.87,1123,307,479,1],
        [413,109,.72,1149,298,480,1],[466,94,.84,1199,316,484,1],[508,87,.36,1246,306,499,.9]]
    },
    magnolia:{
      long:true,pleat:.37,rightWidth:.84,axis:[412,941,453,965],end:508,
      body:[[563,603,767],[589,572,793],[623,514,833],[641,414,917],[678,401,954],[758,398,976],
        [837,410,999],[913,419,1007],[962,438,1006],[1037,461,974],[1133,483,919],[1208,502,903],[1254,507,894]],
      inset:[[724,417,942],[825,464,975],[935,490,989],[995,506,985],[1080,528,952],[1163,542,920],[1254,557,895]],
      outer:[[610,452,865],[633,406,892],[654,356,933],[703,327,1016],[780,303,1042],
        [859,299,1041],[908,304,1038],[958,324,1034],[1041,343,1024],[1168,362,1022],[1254,369,1027]],
      cut:[[-99,2,0,644,427,434,.84],[-94,29,.05,649,387,472,.99],[-81,51,.1,661,366,481,.99],
        [-53,79,.2,689,347,487,1],[0,92,.25,739,324,463,1],[57,97,.24,796,321,455,1],
        [115,101,.34,849,307,458,1],[174,94,.31,906,321,467,1],[233,87,.45,968,340,488,1],
        [296,82,.54,1037,351,504,1],[342,85,.32,1081,356,518,.96],[398,79,.49,1135,363,528,1],
        [433,78,.48,1175,373,536,1],[472,84,.62,1204,384,543,1],[508,76,.41,1245,387,549,.99]]
    },
    hydrangea:{
      long:true,mantle:887,pleat:.76,rightWidth:.71,axis:[401,963,405,980],end:508,
      body:[[580,601,766],[611,504,826],[633,390,908],[710,322,996],[782,281,1058],[813,251,1084],
        [847,283,1052],[887,244,1089],[923,307,1059],[950,394,1011],[992,437,989],
        [1074,470,959],[1158,509,898],[1203,516,879],[1254,519,881]],
      inset:[[915,335,1040],[972,506,975],[1043,524,963],[1105,547,924],[1175,564,891],[1254,603,847]],
      outer:[[580,402,849],[611,389,882],[633,385,903],[710,322,996],[782,281,1058],[813,251,1084],
        [847,283,1052],[887,244,1089],[934,286,1045],[986,294,1049],[1074,290,1046],[1186,258,1066],[1254,235,1075]],
      cut:[[-98,1,0,912,409,413,.65],[-82,53,.09,913,365,457,.64],[-47,82,.17,917,340,471,.64],
        [31,89,.28,918,330,480,.74],[81,98,.34,923,323,482,.8],[135,103,.41,924,320,483,.89],
        [170,110,.49,933,316,487,1],[216,111,.36,974,309,489,1],[260,103,.53,1015,314,493,1],
        [318,103,.52,1061,311,503,1],[369,110,.7,1106,302,518,1],[403,126,.78,1141,292,531,1],
        [448,139,.92,1189,278,551,1],[480,128,.83,1220,269,565,.95],[508,111,.69,1242,275,574,.81]]
    },
    garnet:{
      long:true,mantle:854,pleat:.47,rightWidth:.87,axis:[413,943,396,961],end:508,
      body:[[576,598,765],[589,444,827],[614,374,923],[662,333,993],[742,297,1051],[808,299,1058],
        [860,341,1016],[916,387,999],[1005,423,983],[1073,453,962],[1171,477,913],[1254,501,892]],
      inset:[[833,351,1031],[896,399,989],[948,432,989],[1005,461,973],[1089,488,933],[1193,517,906],[1254,520,901]],
      outer:[[576,409,831],[591,381,872],[614,369,923],[662,333,993],[742,297,1051],[808,299,1058],
        [866,298,1043],[966,305,1031],[1073,311,1035],[1129,295,1036],[1192,316,1025],[1254,295,1040]],
      cut:[[-113,1,0,873,338,341,.53],[-96,51,.05,877,327,365,.57],[-78,71,.12,882,318,379,.6],
        [-31,86,.2,884,317,387,.72],[21,95,.27,886,314,385,.74],[68,99,.24,889,311,392,.8],
        [105,97,.21,896,314,396,.9],[139,92,.26,909,311,399,1],
        [206,89,.43,948,318,419,1],[254,87,.5,996,321,439,1],[307,89,.56,1045,326,444,1],
        [362,99,.61,1103,311,465,1],[397,102,.76,1136,301,473,.93],
        [435,95,.74,1176,314,477,.98],[468,89,.58,1203,331,489,.89],[508,93,.5,1245,314,494,.96]]
    },
    maple:{
      long:true,mantle:954,pleat:.35,rightWidth:.85,axis:[419,951,417,965],end:508,
      body:[[547,607,767],[574,577,778],[606,538,832],[636,387,909],[689,343,985],[768,305,1038],
        [899,253,1049],[978,213,1036],[1036,244,1013],[1074,301,997],[1104,407,968],
        [1178,476,916],[1254,511,897]],
      inset:[[1051,305,994],[1097,435,965],[1128,524,934],[1198,550,897],[1254,558,881]],
      outer:[[595,410,879],[636,387,909],[689,343,985],[768,305,1038],[899,253,1049],[978,213,1045],
        [1036,244,1037],[1074,279,1030],[1104,316,1029],[1178,301,1038],[1254,319,1044]],
      cut:[[-103,1,0,1011,419,427,.51],[-86,53,.09,1012,389,448,.57],[-53,76,.14,1013,358,461,.65],
        [9,91,.18,1013,335,477,.73],[97,96,.24,1015,329,486,.82],[149,104,.33,1018,331,489,.87],
        [219,108,.37,1026,335,491,.9],[272,108,.34,1033,331,497,.94],[323,103,.47,1068,329,505,1],
        [374,96,.58,1112,341,514,.99],[402,98,.65,1146,329,523,1],[447,112,.77,1183,326,533,1],
        [482,108,.81,1222,329,540,1],[508,93,.45,1248,335,543,.93]]
    },
    // Three loose cuts. The hanging lengths below the elbow are rest
    // lengths. The inside of each fold gathers on the crook of the arm.
    pearl:{
      body:[[582,606,766],[609,459,806],[634,401,890],[677,404,938],[753,412,968],
        [839,415,991],[928,432,988],[1004,453,975],[1069,478,957],[1148,474,941],[1254,470,924]],
      inset:[[749,396,969],[841,464,996],[973,487,982],[1047,489,966],[1147,503,944],[1254,533,925]],
      outer:[[601,392,869],[635,374,928],[659,355,968],[697,335,998],[762,318,1029],
        [843,304,1032],[925,294,1031],[1019,286,1040],[1097,265,1067],[1153,255,1073],[1215,263,1073],[1254,288,1056]],
      cut:[[-121,1,0,627,433,439,.94],[-117,28,.04,630,412,469,.99],[-98,52,.13,642,387,487,1],
        [-75,72,.29,667,371,496,1],[-31,86,.38,710,355,495,.98],[13,89,.31,761,345,467,1],
        [67,106,.37,837,331,449,1],[143,115,.57,919,317,466,.98],
        [216,117,.7,980,311,493,.98],[282,133,.89,1047,303,504,1],
        [364,148,.94,1128,287,503,1],[422,149,1,1174,285,502,.99],[461,146,1,1202,291,493,.96]],
      silkHem:'satin',axis:[422,944,401,979],end:356,arm:[1221,421,423,39],
      rightWidth:.812,pleat:.95,bell:461,fall:62
    },
    moon:{
      body:[[584,602,765],[600,473,803],[626,420,886],[679,406,960],[743,406,978],
        [858,420,995],[954,441,982],[1025,450,967],[1072,455,956],[1103,468,953],[1150,476,945],[1254,462,933]],
      inset:[[725,393,955],[826,469,976],[954,478,982],[1019,487,971],[1081,488,962],[1152,464,940],[1254,475,917]],
      outer:[[589,390,853],[609,380,894],[629,371,924],[681,328,979],[755,286,1038],[840,254,1075],
        [932,227,1110],[1023,208,1147],[1079,229,1121],[1108,266,1104],[1156,287,1065],[1183,328,1034],[1254,331,1009]],
      cut:[[-116,1,0,631,423,433,.94],[-111,29,.038,635,394,451,1],
        [-93,55,.12,650,375,483,1],[-64,76,.38,682,353,496,1],[-24,92,.43,732,333,470,1],
        [32,106,.55,791,307,453,1],[86,124,.67,844,284,451,1],
        [136,134,.65,896,269,462,1],[185,148,.66,944,252,492,.99],
        [238,164,.71,985,233,497,1],[291,176,.76,1033,226,515,1]],
      tiers:[{name:'Chiffon return',drop:54,bias:-21,weight:.74,ink:4,rail:[
        [174,90,.21,934,278,461,.72],[251,121,.68,1014,264,501,.96],
        [336,138,.89,1077,267,482,.9],[383,137,.91,1118,287,491,.92]]}],
      silkHem:'swallows',axis:[423,943,403,971],end:295,arm:[1224,436,432,31],
      rightWidth:.782,pleat:.87,bell:291,fall:44
    },
    celeste:{
      body:[[581,603,766],[611,479,814],[643,411,915],[711,397,972],[790,402,982],
        [880,410,981],[944,432,960],[984,449,955],[1051,464,948],[1093,454,953],[1152,449,928],[1254,421,923]],
      inset:[[759,415,963],[851,460,981],[942,493,971],[999,502,956],[1046,514,941],[1105,526,926],[1194,489,917],[1254,474,927]],
      outer:[[580,399,849],[618,385,871],[654,346,932],[714,314,984],[787,281,1042],[862,249,1073],
        [934,222,1127],[974,224,1125],[1004,235,1103],[1051,223,1093],[1112,253,1081],[1161,285,1069],[1254,274,1081]],
      cut:[[-97,1,0,644,424,430,1],[-94,22,.05,648,405,455,.99],[-79,56,.11,658,377,494,1],
        [-51,77,.21,687,355,511,1],[-9,92,.32,726,328,495,1],
        [47,114,.47,786,307,456,1],[105,137,.61,835,287,462,1],[155,154,.65,880,260,470,.99],
        [210,176,.72,929,244,482,.97]],
      tiers:[
        {name:'Midnight chiffon',drop:32,bias:7,ink:7,weight:.68,rail:[
          [107,77,.17,972,348,427,.72],[182,85,.52,1020,328,451,.74],
          [295,91,.77,1073,311,469,.97],[365,116,.85,1147,301,485,.97],[465,116,.83,1215,304,483,.92]]},
        {name:'Gilt tier',drop:31,bias:-27,ink:-25,weight:.89,edging:[918,922],rail:[
          [122,97,.41,882,291,456,.83],[224,126,.74,960,273,472,.89],[294,145,.92,1010,258,483,1]]}],
      silkHem:'gold',axis:[409,946,401,967],end:332,arm:[1200,449,449,33],
      rightWidth:.865,pleat:.72,bell:210,fall:40
    },
    nocturne:{
      body:[[588,601,765],[621,555,805],[655,415,877],[700,396,957],[739,381,990],
        [782,378,1021],[836,396,1020],[904,433,984],[981,474,950],[1049,495,923],
        [1132,509,884],[1195,528,865],[1254,538,865]],
      inset:[[784,412,982],[855,481,967],[927,539,945],[979,536,923],[1030,513,889],
        [1115,532,859],[1192,556,834],[1254,568,821]],
      outer:[[598,401,866],[640,399,884],[670,381,916],[712,359,979],[742,321,1014],
        [797,304,1041],[846,288,1074],[910,246,1110],[990,219,1141],[1045,240,1111],
        [1081,242,1080],[1106,289,1069],[1141,330,1036],[1191,378,991],[1254,411,980]],
      // The shoulder is skin down to the separate velvet binding.
      cut:[[-77,1,0,679,425,426,.87],[-75,18,0,681,412,452,.94],
        [-65,41,0,686,391,457,.99],[-49,57,0,699,380,466,1],[-26,69,0,716,370,457,1],
        [0,74,0,733,361,456,1],[42,74,0,738,360,459,.84],[163,63,0,737,357,448,.71]],
      tiers:[
        {name:'Off-shoulder velvet',pitch:8,weight:.69,
          rail:[[-9,69,0,755,361,419,.82],[-4,78,.2,761,351,432,1],[8,86,.22,772,348,438,1],
            [27,88,.34,792,346,448,1],[45,84,.26,807,344,456,.92],[52,80,.18,814,344,455,.81],
            [68,71,0,818,344,455,.65]]},
        {name:'Guipure lace',drop:43,bias:-38,openwork:true,weight:.97,rail:[
          [149,107,.61,0,0,0,.74],[207,121,.81,0,0,0,.96],[269,128,.86,0,0,0,1]]},
        {name:'Starlit gauze',drop:43,bias:-37,ink:-8,weight:1.16,rail:[
          [42,83,.15,810,347,437,.89],[55,89,.35,824,343,454,.99],[105,108,.7,858,327,493,.97],
          [156,134,1,886,290,479,.97],[202,146,1,928,278,509,.98]]}
      ],
      arm:[1023,446,484,46],axis:[416,951,417,974],end:175,rightWidth:.87,shoulder:true
    },
    // Bishop and puff sleeves have a short row of gathers, a fitted
    // casing and free fabric below it. The two flounces use different
    // grain lines so the embroidered hem survives foreshortening.
    jade:{
      body:[[585,601,764],[610,548,800],[624,427,842],[671,411,948],[743,406,987],
        [802,408,1003],[877,415,1009],[943,432,996],[996,452,966],[1054,486,925],
        [1105,509,891],[1158,525,869],[1254,524,872]],
      inset:[[710,423,965],[738,452,978],[804,475,971],[898,512,984],[946,518,986],
        [992,503,983],[1043,506,956],[1065,500,939],[1116,527,891],[1155,542,876],[1254,538,848]],
      outer:[[582,393,853],[614,388,882],[627,363,916],[662,337,960],[703,309,1022],
        [783,281,1050],[821,274,1072],[853,248,1103],[877,244,1111],[943,247,1093],
        [974,267,1072],[990,289,1055],[1017,245,1094],[1041,272,1089],[1067,301,1061],
        [1100,337,1004],[1142,337,988],[1254,312,988]],
      cut:[[-115,1,0,632,408,412,.94],[-112,23,.05,635,392,429,1],[-101,45,.11,645,374,439,1],
        [-78,72,.34,669,348,442,1],[-45,89,.66,701,334,442,1],[-4,95,.91,746,308,451,1],
        [49,109,.87,792,292,465,1],[92,127,.74,831,283,457,1],[130,142,.77,866,261,460,.99],
        [168,146,.87,908,254,472,.98],[189,142,.93,927,262,491,.98],
        [208,122,.88,951,282,491,.94],[222,101,.62,966,304,491,.92],
        [231,76,.46,975,328,473,.84],[237,65,.12,980,346,450,.77],[239,54,0,982,355,444,.64]],
      flounces:[[226,315,68,108,405,971,351,453,1037,311,477,8,13]],
      edgeCurve:[18,-6,-3,6,-1],end:235,arm:[1075,396,372,48],axis:[403,963,402,970],
      rightWidth:.813,pleat:.91
    },
    solstice:{
      body:[[584,601,763],[607,528,795],[624,440,872],[669,422,953],[751,416,970],
        [843,416,978],[934,432,970],[1012,450,949],[1092,496,876],[1145,504,862],[1198,487,876],[1254,458,898]],
      inset:[[721,429,955],[797,475,963],[870,498,962],[964,541,978],[1017,519,971],
        [1052,521,955],[1083,512,905],[1111,529,885],[1157,523,856],[1254,509,868]],
      outer:[[588,383,855],[614,364,894],[624,350,906],[658,342,993],[706,326,1008],
        [751,304,1027],[837,284,1059],[885,258,1071],[919,265,1090],[951,260,1091],
        [985,255,1077],[1019,287,1066],[1063,283,1071],[1085,304,1058],[1109,330,1015],
        [1168,364,957],[1254,366,961]],
      cut:[[-119,1,0,624,417,422,.86],[-116,24,.04,627,402,442,.96],[-107,45,.17,635,382,461,1],
        [-85,69,.35,653,359,474,1],[-49,89,.51,692,334,497,1],[-4,104,.68,735,319,492,1],
        [39,111,.77,778,308,471,.99],[84,117,.83,821,289,453,.99],
        [123,127,.84,855,273,452,1],[163,131,.89,902,273,477,.99],[193,137,.85,934,266,497,.98],
        [224,144,.85,962,267,525,.97],[238,138,.76,975,274,524,.96],
        [250,117,.58,988,285,512,.95],[258,92,.37,995,305,498,.95],
        [264,73,.16,1002,311,478,.91],[270,62,0,1009,327,456,.77],[273,54,0,1011,343,439,.61]],
      flounces:[[263,353,62,95,408,1008,342,456,1068,312,482,9,11],
        [261,318,71,101,409,1002,326,474,1051,312,497,8,11]],
      edgeCurve:[-8,-1,-4,4,-1],end:273,arm:[1126,421,415,48],axis:[422,943,414,969],
      rightWidth:.802,pleat:.75
    },
    rose:{
      body:[[581,602,765],[608,563,807],[627,469,885],[649,437,944],[703,410,966],
        [751,398,980],[829,410,989],[900,424,986],[961,433,970],
        [1024,450,947],[1083,482,907],[1146,513,875],[1205,525,855],[1254,499,862]],
      inset:[[724,402,971],[776,428,981],[809,453,984],[890,464,988],[925,449,980],
        [974,472,975],[997,480,959],[1049,483,942],[1090,509,900],[1146,535,867],
        [1186,541,851],[1218,532,847],[1254,515,847]],
      outer:[[588,378,859],[613,368,895],[624,359,936],[639,351,955],[665,334,989],
        [715,317,1021],[770,302,1044],[817,279,1051],[846,272,1057],
        [892,288,1068],[944,276,1089],[973,292,1079],[1002,323,1054],[1021,332,1030],
        [1059,345,1010],[1150,366,984],[1254,390,962]],
      // axial distance, inflated radius, gathered amplitude, fabric y,
      // limits of the embroidery panel, ambient occlusion
      cut:[
        [-112,1,.01,631,393,396,.84],[-109,27,.07,634,382,419,.97],
        [-99,49,.16,644,364,442,1],[-83,70,.39,664,350,456,1],
        [-54,86,.61,698,338,468,1],[-12,96,.83,739,324,476,1],
        [35,103,.82,777,312,461,1],[80,110,.78,816,291,447,1],
        [116,114,.7,849,284,447,1],[151,111,.65,884,298,460,.98],
        [180,115,.8,910,299,466,.97],[204,117,1,937,291,481,.96],
        [225,108,.96,956,306,482,.93],[244,94,.83,973,327,474,.93],
        [255,81,.74,982,345,469,.92],[263,70,.35,985,365,456,.86],
        [265,64,.02,985,371,448,.74],[269,60,0,987,378,445,.54],
        [272,46,0,988,385,430,.43]
      ],
      band:[[260,63,.73],[261,69,.81],[263,70.5,1],[266,70,1.04],[272,68.8,1],
        [281,68.6,1],[289,69.9,1],[291,70.6,.95],[293,70.3,.96],[295,68,1.07],
        [296,65,.88],[296,60,.69],[293,52,.49],[287,46,.38],[261,46,.43],[260,63,.73]],
      border:[993,1020,409,57],end:296
    }
  };
  function rear(look,side,source){
    const g=cuts[look];
    if(!g)return source;
    // Use the real contour on the visible part of the locks. An
    // independent set of curling locks continues behind the shoulder.
    const levels=Array.from(new Set([...source.map(k=>k[0]),...g.outer.map(k=>k[0]),569,601])).sort((a,b)=>a-b);
    return levels.map(y=>{
      const line=sample(source,y),[,l,r]=sample(g.outer,y);
      const k=side<0?2:1;
      line[k]=mix(line[k],side<0?l-12:r+12,ease((y-570)/55));
      return line;
    });
  }
  function body(look,x,y){
    const g=cuts[look];
    if(!g||y<g.inset[0][0])return [x,y];
    const [,l,r]=sample(g.inset,y),q=ease((y-g.inset[0][0])/66);
    const signed=x<680?x-l:r-x;
    const w=9;
    if(signed>=w)return [x,y];
    // Fold the panel under at the seam. Compress the return in the shaded
    // gusset so the facing carries the print, but no mirrored buttons.
    const off=.5*(signed+sqrt(signed*signed+84))+.18*min(55,max(0,-signed));
    return [mix(x,x<680?l+off:r-off,q),y];
  }
  // Openwork trim is woven on its own pattern rather than sampled from
  // the painted skin under the old hem. Alpha testing keeps depth correct.
  function guipure(T){
    const canvas=document.createElement('canvas');
    canvas.width=2016;canvas.height=216;
    const g=canvas.getContext('2d');
    g.lineJoin=g.lineCap='round';
    function thread(d,w,tint='#34252f'){
      const path=new Path2D(d);
      g.strokeStyle='#1c141e';g.lineWidth=w+1.7;g.stroke(path);
      g.strokeStyle=tint;g.lineWidth=w;g.stroke(path);
      if(w>4){
        g.save();g.translate(0,-1.4);g.lineWidth=1.72;g.strokeStyle='#946867';g.stroke(path);g.restore();
      }
    }
    for(let i=-1;i<15;i++){
      g.save();g.translate(i*144,0);
      const edge='M-72 155C-56 175-46 166-38 179Q0 221 38 179C46 166 56 175 72 155';
      g.save();g.clip(new Path2D(edge+'L72 0H-72Z'));
      for(let j=-9;j<10;j++){
        const k=j*24;
        thread('M'+k+' -1l126 202',1.53);
        thread('M'+k+' -1l-126 202',1.53);
      }
      g.restore();
      thread(edge,6.8);
      thread('M-72 139Q-55 164-32 169Q0 203 32 169Q55 164 72 139',4.5);
      thread('M-72 57Q-5 80 0 161Q5 80 72 57',7.6);
      for(const a of [-1,1]){
        g.save();g.scale(a,1);
        thread('M0 186Q40 122 60 128Q78 142 56 148Q41 149 46 139',5.9);
        thread('M35 84Q47 62 56 93Q55 116 35 84M20 82Q-4 6-19 86Q5 57 20 82',4.2);
        g.restore();
      }
      g.translate(0,125);
      for(let k=0;k<7;k++){
        thread('M0 0C-39 -58 39 -58 0 0',6.6,'#47313d');
        g.rotate(2*PI/7);
      }
      g.fillStyle='#271c2a';g.beginPath();g.arc(0,0,11,0,PI*2);g.fill();
      g.fillStyle='#d6b0a6';g.beginPath();g.arc(-2,-3,4.5,0,PI*2);g.fill();g.restore();
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.37});
  }
  // A single unbroken sleeve head, elbow and forearm. The radial
  // direction is transported with the bend, so the knit never jumps
  // from one side of the elbow to the other as the wrist rolls.
  const forecuts={
    // Weave source, elbow width, gather width, pleat strength
    knit:[339,443,746,1102,91,79,.73],
    lilac:[323,448,786,1218,90,83,.92],
    magnolia:[373,498,935,1204,77,72,.53],
    iris:[323,448,773,1185,83,77,.56],
    maple:[397,486,1110,1242,88,79,.69],
    hydrangea:[321,469,1076,1244,105,101,1.16],
    garnet:[344,397,996,1218,85,75,.63]
  };
  function forecut(spec,look){
    const [l,h,y0,y1,r,g,f]=forecuts[look],rows=spec.cut.slice();
    const end=rows.at(-1);
    // Ease the grain back from the dart as it goes round the elbow.
    // The sleeve finishes underneath the ribbing, inside its lining.
    for(const [d,w,fold,t,ao] of [
      [523,.68*r+.32*end[1],.76,.00,.96],[552,r,.74,.087,.97],[588,.935*r,.55,.181,1],
      [621,.901*r,.54,.279,1],[665,.872*r,.34,.418,1],[714,.856*r,.27,.553,1],
      [757,.871*g,.48,.657,1],[782,g,.84,.739,.97],[803,.94*g,.87,.796,.94],
      [819,g,.98,.847,1],[835,.944*g,.96,.889,.98],[849,.81*g,1,.92,.95],
      [862,56,.69,.946,.89],[876,46,.23,.984,.87],[899,40,.04,1,.76]]){
      const z=ease((d-508)/82);
      rows.push([d,w,fold*f,mix(end[3],mix(y1,y0,t),z),mix(end[4],l,z),mix(end[5],h,z),ao]);
    }
    return rows;
  }
  // Below the high waist, an inset panel flares away from the fitted
  // bodice. Its seam shares the original boundary, including in a high
  // shot over the desk. Keep the print away from buttons and jewellery.
  function waist({clothes,id,surface,coatZ,torso,fabric}){
    const [,left,right,edge,,back]=torso.at(-1);
    const [l,r,y,flare,darts]=({
      knit:[603,668,1131,51,17],lilac:[662,742,1140,72,17],
      hydrangea:[624,823,1203,135,29],garnet:[592,654,1064,104,13],
      maple:[573,639,1107,99,14],iris:[683,787,1073,55,10],
      magnolia:[610,724,1118,63,9],solstice:[578,648,1107,144,18],
      rose:[566,681,1089,153,24],moon:[610,691,1129,94,17],
      pearl:[570,707,1070,103,11],jade:[594,712,1135,150,19],
      nocturne:[575,719,1120,153,25],celeste:[603,705,1138,134,22]
    })[id];
    const center=.5*(left+right),half=.5*(right-left);
    surface(clothes,id+' / Waist and godets',232,41,(u,t)=>{
      const a=(u-.25)*PI*2,k=sin(a),q=cos(a),x0=center+half*k;
      const w=ease(t/.84),v=ease(t/.145),flute=k*darts+.33*cos(8*a+2*t);
      const crease=(cos(flute)+.41*sin(flute*2+.22))*v*(.029*flare+w*.044*flare);
      const roll=6*sin(PI*clamp(t*11));
      const x=x0+k*(flare*w+crease+roll);
      const seam=q<0?edge+abs(q)*(back-edge):coatZ(x0,1254);
      const depth=mix(seam,edge+q*(q>=0?221:169),w)+(roll+crease-.072*flare*v)*q;
      const base=body(id,x0,1254);
      const tex=mix(l,r,.5+.44*sin(2.4*k+.37*cos(flute)+.02*sin(t*6)));
      return [x,1253.8+401*t,depth,mix(base[0],tex,ease(t/.108)),
        mix(1252,y+(1229-y)*(.53+.44*cos(6.7*t+sin(5*a)*.29)),ease(t/.134))];
    },fabric);
  }
  function create({T,texture,look,parent,side}){
    const spec=cuts[look];
    if(!spec)return null;
    const V=T.Vector3;
    const rig=new T.Group();rig.name='Set-in sleeve '+side;parent.add(rig);
    rig.userData={look,seam:'Chest',socket:side>0?'Left shoulder':'Right shoulder'};
    const silk=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,vertexColors:true});
    // Preserve the artist's lights on the silk. Turn the little shadows
    // underneath the gathers and the satin's rim with the live normals.
    silk.customProgramCacheKey=()=> 'pleated-satin';
    silk.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 clothN;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n clothN=normalMatrix*normal;');
      s.fragmentShader='varying vec3 clothN;\n'+s.fragmentShader.replace('#include <opaque_fragment>',[
        'vec3 N=normalize(clothN);',
        'float lamp=dot(N,vec3(-.47,.48,.74));',
        'float edge=pow(1.-abs(N.z),3.);',
        'float thread=pow(max(0.,dot(N,normalize(vec3(-.58,.25,.87)))),21.);',
        'outgoingLight*=vec3(.955,.95,.951)+vec3(.132,.167,.161)*(lamp-.17);',
        'outgoingLight+=vec3(.114,.082,.068)*thread+vec3(.14,.074,.067)*edge*max(0.,.26+lamp);',
        '#include <opaque_fragment>'
      ].join('\n'));
    };
    const radial=72,rows=[];
    const lace=spec.shoulder?guipure(T):null;
    const q=new T.Quaternion(),turn=new T.Quaternion(),down=new V(0,-1,0);
    const center=new V(),dir=new V(),p=new V(),n=new V();
    const anchors=spec.axis||[403,944,416,998];
    const restA=new V(anchors[+(side>0)],-737,side<0?87:0);
    const restE=new V(anchors[2+ +(side>0)],-1235,side<0?133:21);
    const A=new V(),E=new V();
    const id=side<0?'L':'R';
    function part(name,sections,at,material=silk){
      const geometry=new T.BufferGeometry(),positions=[],uvs=[],colors=[],indices=[];
      const rings=[];
      for(let j=0;j<sections.length;j++){
        const start=positions.length/3;
        const section=sections[j];
        for(let i=0;i<=radial;i++){
          const a=2*PI*i/radial;
          const [x,y,z,u,v,w]=at(section,a,j/(sections.length-1));
          positions.push(x,-y,z);uvs.push(u/1254,1-v/1254);colors.push(w,w,w);
          if(i<radial&&j+1<sections.length){
            const k=start+i,l=k+radial+1;
            indices.push(k,l,k+1,l,l+1,k+1);
          }
        }
        rings.push({start,dist:section[0]});
      }
      geometry.setIndex(indices);
      const pos=new T.Float32BufferAttribute(positions,3);
      geometry.setAttribute('position',pos);
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
      geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const obj=new T.Mesh(geometry,material);
      obj.frustumCulled=false;obj.name=look+' / '+name+' '+id;rig.add(obj);
      if(!rows.length){
        const count=rings.filter(r=>r.dist<=spec.cut[0][0]+43).length;
        obj.userData={look,side,sewnTo:'Chest',pinnedRows:count,pinnedVertices:count*(radial+1)};
      }
      rows.push({obj,geometry,pos,raw:pos.array.slice(),rings});
      return obj;
    }
    const profile=[],cut=spec.long?forecut(spec,look):spec.cut;
    for(let k=0;k<cut.length-1;k++){
      const [d]=cut[k],stop=cut[k+1][0];
      const n=max(1,Math.round((stop-d)/9));
      for(let j=0;j<n;j++)profile.push(sample(cut,mix(d,stop,j/n)));
    }
    profile.push(cut.at(-1));
    function fabricAt([d,r,f,y,l,h,w],a,t,edge=0){
      const c=sin(a),s=cos(a),v=t*PI;
      // The seam lies on the inner face. Keep a second clean panel on
      // the back for the over-shoulder view.
      const x=-side*c;
      const dart=sin(11*a+.64*cos(v*2.3+3*a)+.4)+.6*sin(17*a+v*1.36)+.77*cos(6*a-v*.83);
      const fold=f*(spec.pleat||1)*(5.8*dart+2.8*sin(4*a+.67*t));
      const width=r+fold*.61+edge;
      const bow=sin(v)*sin(v);
      const depth=r*.921+fold*.91+edge;
      const pleat=(.72*sin(7*a+t)+cos(5*a-2*t))*f;
      const rim=ease((abs(x)-.55)/.49);
      const luminance=w*(.973+.054*dart*f+.034*s-.061*x-.177*rim-.155*max(0,x));
      const scale=side>0?mix(spec.rightWidth||.884,1,spec.long?ease((d-321)/258):0):1;
      const panel=x*width/max(r,1);
      const u=clamp(.5+.452*panel+.075*bow*(1-min(1,panel*panel))+.015*bow)-.5;
      let axial=d+3.38*pleat,Y=y+min(4,3.25*f)*pleat;
      if(spec.bell){
        const flare=ease((t-.33)/.67),bloom=flare*flare;
        const border=spec.silkHem;
        const pitch=border==='satin'?13:border==='swallows'?21:-19;
        const ripples=6.3*pleat+5.8*sin(5*a+.4*t)+5.3*sin(3*a-.44);
        axial+=bloom*(pitch*x+spec.fall*(.5-.5*s)+ripples);
        const slope=border==='satin'?10+6*x-18*cos(4*x-2.38):
          border==='swallows'?20*x+1+6*sin(6*x+.4):4-23*x-6*cos(7*x-.1);
        Y+=slope*bloom;
      }
      return [width*c*scale+side*bow*9,axial,depth*s,mix(l+3,h,.5+u),Y,luminance];
    }
    part(spec.long?'Set-in long sleeve':spec.shoulder?'Exposed shoulder':spec.bell?'Draped sleeve':'Gathered cap',profile,fabricAt);
    if(spec.bell){
      const border=spec.silkHem;
      const rail=profile.at(-1);
      const count=border==='swallows'?12:6;
      const w=border==='swallows'?12:3.4;
      const strip=Array.from({length:count+1},(_,j)=>[rail[0]-w+(w+1.62)*j/count]);
      part('Hem facing',strip,([d],a,t)=>{
        const v=fabricAt(rail,a,1,1.8+1.4*sin(PI*t));
        v[1]+=d-rail[0];v[4]+=d-rail[0];
        if(border==='gold'){v[3]=262+1.4*cos(5*a);v[4]=929+t*1.9;v[5]=1.12}
        if(border==='satin'){v[3]=313+1.8*cos(7*a);v[4]=1175+t*3.3;v[5]=.93}
        return v;
      });
    }
    // Loose chiffon falls below the outside of the arm. The inner panels
    // are a shorter radius, so one narrow row of lace can show through.
    for(const specTier of spec.tiers||[]){
      const {rail,name,weight=1,pitch=0,drop=0,bias=0,ink=0,edging=null}=specTier;
      const first=rail[0][0],last=rail.at(-1)[0],n=max(8,Math.round((last-first)/8));
      const rows=Array.from({length:n+1},(_,i)=>sample(rail,mix(first,last,i/n)));
      const coords=([d,r,f,y,l,h,w],a,t,lip=0)=>{
        const c=sin(a),s=cos(a),x=-side*c;
        const drift=ease((d-first)/(last-first)),fold=sin(7*a-.9*t)+.62*sin(11*a+t*.79)+.27*sin(15*a+1.26);
        const ripple=fold*weight*f,helix=1.8*sin(4*a)+1.2*cos(7*a+.78);
        const width=r+8.4*ripple+lip;
        const trim=t*t*(2-t);
        const under=(.5-.5*s)*trim;
        const length=d+pitch*x+bias*drift*x+(fold*6+helix*2.8)*f*weight+drop*under;
        const uv=.5+x*.474+.011*fold*f;
        let Y=y+x*(pitch+ink*trim)+min(4.6,3*weight)*helix*f*(spec.shoulder?.31:1);
        if(spec.shoulder&&drop)Y-=trim*18*max(0,1-(x-.39)**2*6);
        return [width*c*(side>0?spec.rightWidth||1:1),length,width*.905*s,
          specTier.openwork?a*1254/(2*PI):mix(l,h,uv),specTier.openwork?t*1254:Y,w*(.93+.09*s+.048*ripple-.18*under)];
      };
      part(name,rows,(row,a,t)=>coords(row,a,t),specTier.openwork?lace:silk);
      if(edging){
        const [y0,y1]=edging;
        const lip=Array.from({length:5},(_,i)=>[last-3+1.17*i]);
        part(name+' binding',lip,([d],a,t)=>{
          const v=coords(rail.at(-1),a,1,1.43+sin(PI*t)*1.48);
          v[1]+=d-last;v[4]=mix(y0,y1,t);return v;
        });
      }
    }
    if(spec.band){
      const [top,bottom,cx,half]=spec.border;
      part('Satin band',spec.band,([d,r,ao],a)=>{
        const c=sin(a),s=cos(a),x=-side*c;
        const b=clamp((d-spec.end+35)/35);
        return [r*c,d-.93*cos(3*a),(r-1.25)*s,cx+half*x,
          mix(top,bottom,b)+9.2*x*x-2.8*x,ao*(.942+.063*s-.04*x)];
      });
    }
    for(const [k,flounce] of (spec.flounces||[]).entries()){
      const [start,finish,r0,r1,mid,y0,l0,h0,y1,l1,h1,depth,count]=flounce;
      const tiers=Array.from({length:18},(_,j)=>[mix(start,finish,j/17)]);
      // Alternate inward and outward gathers keep volume under the bow.
      // The two free hems carry their own high-frequency scallop.
      part('Gathered flounce '+k,tiers,([d],a,t)=>{
        const c=sin(a),s=cos(a),x=-side*c;
        const f=a*count+.5*cos(a*4+.68)+.47*t;
        const pleat=sin(f)+.42*cos(f*2.11+t*.45)+.34*sin(3*a+t);
        const u=.5+.49*x;
        const r=mix(r0,r1,t)+sin(t*PI)*2.5+depth*(.2+.8*t)*pleat;
        const [slope,bias,bowl,leaves,rim]=spec.edgeCurve;
        const line=slope*x+bias*x*x+bowl*x**4+leaves*sin(8*x-.86)+rim*cos(15*x);
        const y=mix(y0+x*7,y1+line,t);
        const spread=mix(x<0?mid-l0:h0-mid,x<0?mid-l1:h1-mid,t);
        const m=mid+spread*(2*u-1)+2*pleat*t;
        const edge=sin(19*a+.6)*.72+cos(count*a-.68)*.82;
        return [r*c,d+4*edge*t+3.6*sin(4*a+.13)+5*x*t,r*s*.975,m,y,
          (.87+.092*pleat+.09*s+.16*t)*(k?1:.963)];
      });
    }
    // The resting upper arm is behind the band. It follows the elbow
    // during the offscreen part of a lift, then hands over to the moving
    // skin at the same section, before the wrist enters the frame.
    let idle=null;
    if(!spec.long){
      const [start,x0,x1,half]=spec.arm||[1048,411,452,54];
      // A tilted desk can expose the crook before the hand arrives.
      // Carry the parked skin down to the wrist, around the same hinge
      // as the articulated arm. The sleeve has no influence on this skin.
      const arm=Array.from({length:55},(_,j)=>[mix(spec.end-31,935,j/54)]);
      idle=part('Resting upper arm',arm,([d],a,t)=>{
        const c=sin(a),s=cos(a);
        const r=57.5-17.8*ease((d-spec.end)/(504-spec.end))
          +8.2*ease((d-504)/119)-17*ease((d-626)/298);
        const y=mix(start,spec.bell?1243:1240,clamp((d-spec.end)/235));
        return [c*r,d,s*r*.96,mix(x0,x1,t)+c*(half-9.5*t),y+9*c*c,
          .88+.12*ease((d-spec.end+6)/28)];
      });
    }
    const fore=new V(),inward=new V(),hinge=new V();
    const delta=new V(),ray=new V(),path=new V(),crossway=new V();
    const finish=new V(),bound=new V(),correct=new T.Quaternion();
    let parked=false;
    function pose(socket,elbow,blend=1,live=true,wrist=null,ledge=null,casing=null){
      if(parked&&blend===0)return;
      parked=blend===0;
      A.copy(restA);E.copy(restE);
      if(blend>0){
        A.lerp(socket,blend);
        E.lerp(elbow,blend);
      }
      const length=dir.subVectors(E,A).length();dir.normalize();
      turn.setFromUnitVectors(down,dir);
      // Work in the elbow's local bend plane. The sewing line stays fixed.
      // Length available on the inside is bounded by the forearm surface,
      // while the outer pleats are free to hang beyond the elbow.
      let compression=0,ca=0,sa=1;
      // The cap is pinned in chest space. Always evaluate from rest.
      const hem=spec.bell?max(405,spec.bell+(spec.fall||0),look==='celeste'?498:0):spec.end+(spec.flounces?115:26);
      const long=!!spec.long;
      if(long){
        fore.copy(restE).sub(restA).normalize();
        if(wrist&&blend>0)fore.lerp(n.subVectors(wrist,elbow).normalize(),blend).normalize();
        ca=-fore.dot(dir);
      }else if(!live){
        fore.copy(dir);
        if(wrist&&blend>0)fore.lerp(n.subVectors(wrist,elbow).normalize(),blend).normalize();
        ca=-fore.dot(dir);
      }else if(blend>0&&wrist){
        fore.subVectors(wrist,E).normalize();
        ca=-fore.dot(dir);
        sa=sqrt(max(.022,1-ca*ca));
        inward.copy(fore).addScaledVector(dir,ca).normalize();
        hinge.crossVectors(dir,inward);
        compression=spec.bell?blend*ease((ca+.52)/.66):0;
      }
      if(idle)idle.visible=!live;
      const bend=long||!live?Math.acos(min(1,max(-1,-ca))):0;
      const reach=long||!live?Math.tan(.5*min(bend,3.108)):0;
      const cutoff=min(reach*114,238);
      const radius=cutoff/max(.00001,reach);
      if((long||!live)&&bend>.00001){
        hinge.crossVectors(dir,fore).normalize();
        inward.crossVectors(hinge,dir).normalize();
      }
      rig.position.copy(restA);
      delta.subVectors(A,restA);
      if(casing){
        finish.copy(delta).addScaledVector(dir,length).addScaledVector(fore,397);
        bound.subVectors(casing.anchor,restA);
        correct.setFromUnitVectors(fore,casing.tangent);
      }
      const contact=long?0:blend*ease((ca+.68)/.46);
      // A soft separation plane tangent to the forearm. Only the sector
      // inside the bend should compress. Keep the satin casing round by
      // letting the adjacent gathers take more of the deformation.
      const gapToDesk=ledge?ledge.distanceToPoint(restA):0;
      for(const {obj,geometry,pos,raw,rings} of rows){
        if(!obj.visible)continue;
        for(const {start,dist} of rings){
          // During a bend the inner elbow gathers while the outside
          // follows the same round section as the back of the arm.
          const under=spec.mantle||0,cap=spec.cut[0][0];
          const rise=ease((dist-cap-43)/(-cap+108));
          const tuck=side>0?1:0;
          const lift=ease((dir.z-.31)/.47)*blend;
          q.identity().slerp(turn,rise);
          center.copy(down).multiplyScalar(dist).applyQuaternion(q);
          if(dist>105)center.addScaledVector(dir,(length-502)*ease((dist-105)/397));
          center.addScaledVector(delta,rise);
          const seam=1-ease((dist-cap-70)/max(129,spec.end-cap-97));
          const rest=ease((dist-spec.end)/270)*(1-blend);
          if(long){
            center.z+=((side>0?-59:-17)-(under?98:0))*seam;
            center.x+=tuck*9*seam;
            center.y-=tuck*29*seam;
            // The jacquard sleeve grows from under the embroidered cape.
            // Keep the narrow underarm strip behind its raised border.
            if(look==='hydrangea'){
              const covered=1-ease((dist-11)/163);
              center.y-=38*covered;
              center.x+=(side<0?42:-24)*covered;
              center.z-=28*covered;
            }
          }else{
            if(side>0){
              center.z-=(84+(59*blend-112*lift)*rise)*seam;
              center.x+=12*seam;
              center.y-=(41-25*lift*rise)*seam;
            }
            center.x+=(side<0?41:-99)*rest;
            center.z+=18*rest+44*lift*rise*ease((spec.end-dist)/104);
          }
          for(let i=start;i<=start+radial;i++){
            const j=i*3,x=raw[j],y=raw[j+1]+dist,z=raw[j+2];
            p.set(x,y,z).applyQuaternion(q).add(center);
            if((long||obj===idle)&&bend>.00001&&dist>14){
              // Develop each line of yarn around the joint. The yarn
              // around the point of the elbow needs a longer arc than
              // the line in the crook. A common radius for both cuts
              // across the elbow and leaves a pointed pleat on top.
              ray.set(x,y,z).applyQuaternion(turn);
              const lateral=ray.dot(hinge),radial=ray.dot(inward);
              const rounding=min(radius,18+.5*(radial+sqrt(radial*radial+1340)));
              const land=rounding*reach;
              const gap=rounding-13;
              const slack=radial-gap;
              const excess=slack<=-13?0:slack>13?slack:(slack+13)**2/52;
              const r=rounding-radial+excess;
              const arc=bend*r;
              const seam1=length-land;
              const take=seam1+arc+397-land;
              const u=(dist+ray.dot(dir)-14)/885;
              const d=14+(take-14)*u;
              path.copy(delta).addScaledVector(hinge,lateral);
              if(d<seam1){
                path.addScaledVector(dir,d).addScaledVector(inward,radial-excess*ease((d-seam1+128)/128));
              }else if(d>seam1+arc){
                const rem=d-seam1-arc;
                crossway.crossVectors(hinge,fore);
                path.addScaledVector(dir,length).addScaledVector(fore,land+rem)
                  .addScaledVector(crossway,radial-excess*ease((128-rem)/128));
              }else{
                const ang=(d-seam1)/r;
                path.addScaledVector(dir,seam1+r*sin(ang)).addScaledVector(inward,rounding-r*cos(ang));
              }
              // Preserve the inset when the arm first starts to bend.
              // At rest the developed path must meet the sewn pattern.
              if(long&&blend<1){
                const laid=seam*(1-blend);
                path.x+=tuck*9*laid;
                path.y-=tuck*29*laid;
                path.z+=((side>0?-59:-17)-(under?98:0))*laid;
              }else if(!long){
                path.x+=(side<0?41:-99)*rest;
                path.z+=18*rest;
              }
              p.lerp(path,ease((dist-14)/193));
            }
            if(compression>0&&dist>0&&obj!==idle){
              n.subVectors(p,delta);
              const axial=n.dot(dir),rad=n.dot(inward);
              const width=abs(n.dot(hinge));
              const towards=ease((rad+21)/77);
              const bias=width>48?ease((width-48)/54):0;
              // Gather the large bell along the arm before the elbow
              // closes. Fold back a little farther on the inside.
              const limit=length-(max(0,ca)*rad+64-31*bias)/sa;
              const slack=1-ease((limit-hem+91)/147);
              const bunch=clamp((hem-limit+27)/hem)*slack;
              const shorten=compression*max(.18,bunch*(.79+.21*towards));
              p.addScaledVector(dir,-max(0,axial)*shorten*ease(dist/124));
              // A small gusset closes the last inch on very deep flexion.
              const extra=p.dot(dir)-delta.dot(dir)-limit;
              if(extra>0)p.addScaledVector(dir,-extra*compression);
              p.y-=compression*ease(dist/hem)*max(0,-rad)*.23;
            }
            if(live&&contact>0&&dist>0&&obj!==idle){
              n.subVectors(p,delta);
              const span=length-n.dot(dir),rad=n.dot(inward),along=ca*span+sa*rad;
              const width=abs(n.dot(hinge));
              if(along>-35&&along<522&&width<106){
                const pad=60-.0058*width*width;
                const gap=sa*span-ca*rad;
                const excess=pad-gap;
                if(excess>-14){
                  const soften=excess>=14?excess:(excess+14)**2/56;
                  const relief=contact*soften*ease((along+35)/53)*ease((522-along)/74)
                    *ease((106-width)/40)*ease(dist/85);
                  // A full cuff can slide a short distance towards the
                  // shoulder while the organza can fold into the valley.
                  const inset=min(max(0,rad-60),max(0,ca)*relief);
                  p.addScaledVector(inward,-inset);
                  p.addScaledVector(dir,-(relief-ca*inset)/sa);
                }
              }
            }
            if(casing&&dist>748){
              const seam=ease((dist-748)/143);
              n.subVectors(p,finish).applyQuaternion(correct).add(bound);
              p.lerp(n,seam);
            }
            if(ledge){
              const d=1.6-gapToDesk-p.dot(ledge.normal);
              if(d>-10)p.addScaledVector(ledge.normal,d>=10?d:(d+10)**2/40);
            }
            if(casing?.press&&dist>510&&gapToDesk+p.dot(ledge.normal)<55){
              p.add(restA);casing.press(p);p.sub(restA);
            }
            pos.setXYZ(i,p.x,p.y,p.z);
          }
        }
        pos.needsUpdate=true;
        geometry.computeVertexNormals();
        const normal=geometry.attributes.normal;
        for(const {start} of rings){
          n.fromBufferAttribute(normal,start).add(p.fromBufferAttribute(normal,start+radial)).normalize();
          normal.setXYZ(start,n.x,n.y,n.z);normal.setXYZ(start+radial,n.x,n.y,n.z);
        }
        normal.needsUpdate=true;
      }
    }
    function dispose(){
      rig.removeFromParent();silk.dispose();lace?.map.dispose();lace?.dispose();
      for(const {geometry} of rows)geometry.dispose();
    }
    pose(null,null,0,false);
    return {rig,pose,dispose};
  }
  const elbowAllowance=look=>forecuts[look]?forecuts[look][4]*.91+4:42;
  return {cuts,create,rear,body,waist,elbowAllowance};
})();
