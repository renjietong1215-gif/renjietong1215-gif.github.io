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
        [231,79,.25,975,328,473,.84],[236,71,.04,980,346,450,.8],[239,67,0,982,355,444,.63]],
      join:239,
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
        [264,76,.16,1002,311,478,.91],[270,69,.03,1009,327,456,.77],[273,67,0,1011,343,439,.61]],
      join:273,
      flounces:[[263,353,62,95,408,1008,342,456,1068,312,482,6.3,10],
        [261,318,71,101,409,1002,326,474,1051,312,497,5.8,10]],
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
        [35,103,.82,761,312,461,1],[80,110,.78,785,309,451,1],
        [116,115,.7,813,295,451,1],[151,117,.65,851,292,456,.98],
        [180,114,.8,887,281,462,.97],[204,111,1,919,284,476,.96],
        [225,108,.96,956,306,482,.93],[244,94,.83,973,327,474,.93],
        [252,84,.58,980,345,469,.89],[259,73,.22,984,360,460,.84],
        [262,69,.04,985,367,452,.8],[264,67,0,987,378,445,.59]
      ],
      // The top edge is sewn to the last puff loop. The cuff finishes
      // on the inside, beyond the turn of the thin satin facing.
      band:[[264,67,.64],[265.3,68,.82],[266.2,68.4,.99],[267.1,68.2,1.07],
        [268,67.5,.89],[269.1,67.3,.8],[270,67.2,.97],[272,66.8,.98],
        [276,66.1,1.01],[281,65.9,.98],[286,66,1.01],[289,66.2,.98],
        [291.3,66.5,.77],[292.2,66.9,1.04],[293.3,67.1,1.07],[294.1,66.9,1],
        [295,66.1,.97],[295.7,64.7,.83],[295.8,63.3,.74],[295.1,62.4,.64],
        [293.6,61.8,.59],[288,61.25,.52],[279,61.1,.43],[270,61.6,.35],[264,62.25,.32]],
      join:264,end:296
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
  // On a raised arm the side dart is exposed. Give it its own grain,
  // independent of the ringlets that cross the original portrait. Each
  // patch is measured on unadorned fabric from the matching pattern.
  const darts={
    rose:     [536,608,1016,1164, [[712,430],[790,486],[859,534],[968,544],[1030,533],[1114,566],[1178,560]]],
    pearl:    [436,508, 974,1155, [[705,433],[833,511],[931,534],[1000,552],[1094,550],[1145,571]]],
    jade:     [536,616,1011,1160, [[735,457],[828,537],[902,571],[962,563],[1037,581],[1104,578],[1151,567]]],
    solstice: [534,572,1001,1090, [[711,432],[787,515],[898,575],[965,582],[1049,573],[1103,568],[1142,590]]],
    magnolia: [390,474, 842,1010, [[725,440],[801,491],[884,548],[966,545],[1001,550],[1054,557],[1107,539]]],
    lilac:    [508,589,1035,1180, [[707,443],[821,527],[936,551],[1009,575],[1093,578],[1134,563]]],
    knit:     [338,438, 733, 975, [[711,441],[805,520],[932,578],[979,584],[1058,596],[1100,600],[1155,606]]],
    iris:     [493,609,1035,1112, [[723,422],[838,515],[923,556],[968,512],[1021,506],[1106,509]]],
    nocturne: [562,641, 997,1120, [[775,460],[823,511],[872,549],[958,591],[1029,587],[1070,572],[1112,545]]],
    hydrangea:[586,639, 986,1088, [[882,458],[936,562],[972,590],[1035,596],[1091,580]]]
  };
  function underarm(T,clothes,id,map){
    if(!darts[id]||id==='rose')return;
    const [l,r,t,b,width]=darts[id],start=width[0][0],end=width.at(-1)[0];
    const front=clothes.getObjectByName('Tailored bodice '+id).geometry;
    const point=front.attributes.position,index=front.index.array;
    const geo=new T.BufferGeometry(),pos=[],uv=[],ink=[],tri=[],measure=new Map();
    const fit=k=>{
      if(measure.has(k))return measure.get(k);
      const x=point.getX(k),y=-point.getY(k),z=point.getZ(k);
      if(y<start-13||y>end+13||x>635)return null;
      const seam=sample(cuts[id].body,y)[1],inner=sample(width,y)[1];
      const a=ease((inner-x)/33)*ease((y-start)/58)*ease((end-y)/61);
      const v=clamp((y-start)/(end-start)),u=clamp((x-seam)/max(55,inner-seam));
      const pinch=PI*(3.28*u-.94*v+.62*sin(v*5.4)+.08*sin(16*v));
      const light=(.85+.15*ease(u/.56))*(1+.055*sin(pinch)+.038*cos(1.86*pinch+.6));
      const pt={x,y,z:z+2.1+.47*cos(pinch),a,light,
        U:mix(l,r,.07+.854*u+.042*sin(v*7.9)),V:mix(t,b,.04+.90*v+.029*cos(5.31*u+v))};
      measure.set(k,pt);return pt;
    };
    for(let n=0;n<index.length;n+=3){
      const f=fit(index[n]);if(!f)continue;
      const g=fit(index[n+1]),h=fit(index[n+2]);
      if(!g||!h||f.a+g.a+h.a===0)continue;
      for(const p of [f,g,h]){
        if(p.key==null){
          p.key=pos.length/3;pos.push(p.x,-p.y,p.z);
          uv.push(p.U/1254,1-p.V/1254);ink.push(p.light,p.light,p.light,p.a);
        }
        tri.push(p.key);
      }
    }
    geo.setIndex(tri);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(ink,4));
    geo.computeVertexNormals();
    const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false});
    const mesh=new T.Mesh(geo,mat);
    mesh.name='Underarm inlay '+id;mesh.userData.ownFabric=true;
    clothes.add(mesh);
  }
  // Continuous lengthwise grain. Each pattern has a measured fullness,
  // fold spacing and depth. The last rings turn the hem back on itself.
  const styles={
    rose:[142,24,12.1],solstice:[151,28,13.7],jade:[149,23,11.9],
    pearl:[86,15,7.7],moon:[109,16,8.1],celeste:[132,18,10.5],nocturne:[141,18,10.2],
    knit:[54,20,4.4],lilac:[66,19,5.8],hydrangea:[124,34,8.1],
    magnolia:[67,10,3.9],iris:[55,14,4],maple:[91,13,4.7],garnet:[99,12,5.1]
  };
  const folds=[[0,0,1],[1.8,-.31,1.08],[3.15,-1.51,1.04],[3.74,-3.18,.82],
    [3.57,-4.87,.58],[2.3,-5.97,.51],[.3,-6.48,.48],[-8.4,-6.96,.47],[-13,-6.9,.47]];
  function drape(id,a,t,row){
    const [flare,count,deep]=styles[id];
    const [length,fold,light]=folds[max(0,row-52)];
    const fall=ease((t-.012)/.33);
    const phase=count*a+.44*sin(5*a+.42*t)+.28*cos(9*a-.75*t)+.23*sin(3*a+1.74*t);
    const bias=cos(phase)+.26*sin(phase*2-.62)+.13*sin(phase*3);
    const centre=(.76+.19*cos(7*a+.67*t)+.13*sin(5*a+2*t));
    const wave=deep*centre*(.39*ease(t/.23)+.61*ease(t/.9))*bias;
    const width=flare*(.14*t+.86*(1-cos(PI*t))*.5);
    const belt=sin(PI*clamp(t/.105))*(id==='maple'||id==='garnet'?1.5:2.95);
    const gather=width+wave+fold+belt;
    const f=deep/11;
    const y=1254+396*t+length+fall*t*(2.5*cos(5*a+.38)+1.24*sin(3*a)+.21*wave);
    // Bias the highlight to the left of each valley. The inner fold
    // stays in shade even when the skirt is seen from underneath.
    const d=sin(phase+.43),shine=cos(phase-.69);
    const pleat=centre*f*(.113*d-.033*cos(phase*2-.25)+.137*max(0,shine)**6-.095*min(0,shine)**4);
    const tone=light*(1+ease(t/.137)*(pleat-.203*abs(sin(a))**3-.026-.112*max(0,-cos(a))));
    return [gather,y,tone,belt+wave+fold,phase];
  }
  // Below the high waist, an inset panel flares away from the fitted
  // bodice. Its seam shares the original boundary, including in a high
  // shot over the desk. Keep the print away from buttons and jewellery.
  function waist({T,clothes,id,surface,coatZ,torso,fabric}){
    underarm(T,clothes,id,fabric.map);
    const [,left,right,edge,,back]=torso.at(-1);
    const [l,r,y]=({
      knit:[603,668,1131],lilac:[662,742,1140],
      hydrangea:[624,823,1203],garnet:[592,654,1064],
      maple:[573,639,1107],iris:[683,787,1073],
      magnolia:[610,724,1118],solstice:[578,648,1107],
      rose:[566,681,1089],moon:[610,691,1129],
      pearl:[570,707,1070],jade:[594,712,1135],
      nocturne:[575,719,1120],celeste:[603,705,1138]
    })[id];
    const center=.5*(left+right),half=.5*(right-left);
    const skirt=surface(clothes,id+' / Waist and godets',232,60,(u,v)=>{
      const a=(u-.25)*PI*2,k=sin(a),q=cos(a),x0=center+half*k;
      const row=Math.round(60*v),t=clamp(row/52);
      const [gather,Y,,face,phase]=drape(id,a,t,row);
      const w=ease(t/.95),x=x0+k*gather;
      const seam=q<0?edge+abs(q)*(back-edge):coatZ(x0,1254);
      const depth=mix(seam,edge+q*(q>=0?212:173),w)+face*q;
      const base=body(id,x0,1254);
      const tex=mix(l,r,.5+.434*k+.03*sin(phase));
      return [x,Y,depth,mix(base[0],tex,ease(t/.14)),mix(1251,y+(1229-y)*t,ease(t/.12))];
    },fabric);
    skirt.userData.closedHem=true;
  }
  const fabricEase={
    knit:[[586,412,431],[614,391,441],[670,362,465],[725,332,475],[771,319,466],[812,309,451],
      [890,302,442],[953,311,452],[1014,332,512],[1067,323,528],[1116,310,514],[1181,299,502],[1248,322,498]],
    lilac:[[615,418,442],[635,392,438],[682,358,448],[748,326,466],[797,317,463],
      [869,314,454],[923,307,452],[988,316,503],[1023,325,511],[1100,317,521],[1190,303,513],[1245,310,514]],
    iris:[[619,392,405],[647,352,403],[690,343,410],[732,325,423],[810,308,446],
      [853,300,444],[923,314,451],[948,317,455],[997,302,448],[1047,319,443],[1108,324,452],
      [1141,301,456],[1184,311,464],[1248,310,464]],
    magnolia:[[641,410,449],[687,359,458],[725,337,462],[778,316,465],
      [841,308,451],[898,318,451],[963,335,483],[1024,355,502],[1114,373,512],[1245,385,530]],
    hydrangea:[[856,334,423],[898,314,438],[936,319,442],[990,322,453],[1046,304,459],[1090,307,464],
      [1171,281,492],[1229,263,494],[1247,262,517]],

    rose:[[626,374,420],[672,361,448],[731,341,447],[766,330,462],[800,309,465],[844,295,450],
      [886,312,449],[906,314,455],[939,303,457],[969,330,462],[988,378,431]],
    jade:[[632,386,421],[708,355,426],[764,323,438],[814,303,438],[852,275,440],[930,266,465],[980,338,463]],
    solstice:[[624,396,438],[701,351,456],[755,327,452],[817,302,456],[865,278,447],[915,282,460],[962,276,485],[991,308,479]]
  };
  // The dressing room and the character use the same cuff, with two
  // different local coordinate frames. Keep both ends open on the wrist.
  // Coordinates run from sleeve to hand on the outside, then back along
  // the inside. Radius is measured in the local frame of the wrist.
  function turnCuff(T,id,side,unworn=false){
    const [base,thread,inner,twist,depth,wale,trim]=({
      knit:[0xffebce,0xf5d6a4,0xe7be98,30,1,.94,.39],
      lilac:[0xd9b4db,0xf5dee1,0xbf88bc,26,1,.91,.66],
      iris:[0x303052,0xffdc97,0x4c4264,32,1,.28,.97],
      maple:[0xb67e54,0xdca977,0x905333,21,1,.17,.58],
      garnet:[0x932438,0xf1be74,0x922233,24,1,.21,.97],
      magnolia:[0x144438,0xe2bc79,0x216c57,22,.60,.14,1],
      hydrangea:[0xd3cdea,0xfff1e0,0xb4abd9,19,.72,.36,.83]
    })[id];
    const rib=id==='knit'||id==='lilac',coat=id==='maple'||id==='garnet';
    const chiffon=id==='hydrangea',velvet=id==='magnolia',braid=id==='iris';
    // Distal binding and inner return. The small reveal on top catches
    // the light, while the underside darkens smoothly into the sleeve.
    const rails=[
      [61,55,.49],[60,59,.72],[58,61.55,.88],[56,62.6,1.07],[54,62.7,.96],
      [52,61.8,.79],[50.4,60.9,.7,.07],[49.7,61.4,.89,.83],
      [48.3,62,.97,.99],[46.9,61.9,.84,.72],[45.9,61,.63,.03],
      [44.6,60.7,.74],[43.2,61.2,.96,.39],[42,61.1,.88,.6],[41.1,60.5,.74,.02],
      [38.9,60.1,.88],[36.3,59.5,.91],[33,59,.99],[30,58.6,1],[26,58.1,1.04],
      [22,57.4,.96],[18,56.95,.94],[15,56.53,.97],[12,56.1,.96],[9,55.9,.92],
      [7.4,55.65,.78],[6.3,55.37,.64],[5.7,55.89,.93,.38],[4.5,56.06,1,.84],
      [3.4,55.34,.68,.31],[2.3,54.71,.69],[1.2,55.12,.94],[-.7,55.34,1.06],
      [-2.5,54.9,.99],[-3.43,53.79,.91],[-3.91,51.3,.84],[-3.54,49.7,.74],
      [-2.4,48.47,.69],[-.6,47.53,.63],[3.5,46.99,.53],[8,46.33,.47],
      [14,45.4,.38],[22,45,.33],[30,45.6,.28],[39,46.8,.24],
      [46.8,48,.2],[58,51.6,.16],[61,55,.49]
    ];
    // A hollow, shaded continuation for the unoccupied sleeve. It sits
    // behind the turn of the hem, inside the actual forearm.
    if(unworn)rails.splice(-6,6,[18,40.22,.35],[26,37.3,.32],[35,36.7,.28],
      [47,36,.25],[61,32,.22],[73,30,.18],[82,26,.13],[88,22,.11],
      [92,17,.095],[94,10,.08],[95,5,.072],[95.5,.08,.064]);
    const yarn=new T.Color(base),gilt=new T.Color(thread),lining=new T.Color(inner);
    const light=new T.Color(0xfff3df),c=new T.Color();
    const N=132,a=[],colors=[],faces=[];
    for(let j=0;j<rails.length;j++)for(let i=0;i<N;i++){
      const [d,r,q,g=0]=rails[j],t=i*PI*2/N;
      const s=sin(t),z=cos(t),interior=j>=37;
      const weave=cos(t*twist+.15*sin(d*.06)+.069*cos(2*t));
      const f=sin(t*3.0+.57)*.55+sin(t*7-.5)*.29+cos(t*5-.38)*.38;
      const contact=ease((d-2)/7)*ease((48-d)/8);
      const seam=braid?s*side*2.86*sin(t*6)+sin(17*t)*1.21:chiffon?cos(t*9+.57)*2.51:
        id==='lilac'?cos(t*11)*1.8:velvet?1.74*cos(2*t+1):coat?1.8*sin(t*2+.4):.13;
      const along=d+seam*ease((18-d)/16)+1.4*f;
      const ridge=contact*wale*weave;
      const edge=(rib?.98:chiffon?1.68:.65)*f*(interior?ease((r-2)/41):1);
      const radius=r+(interior?.17:1.19)*ridge+edge+(braid?g*.74*weave:0);
      const oval=velvet?.951:chiffon?.96:.948;
      const dist=unworn?(along-26)*depth*.935:-along;
      a.push(radius*s*(unworn?.952:1),dist,radius*z*oval*(unworn?.952:1));
      const spec=cos(t-.38+.13*sin(d*.092));
      const power=q*(.892+.16*spec+.117*ridge+.056*f+.013*cos(11*t+.064*d));
      const seamLight=braid?.53+.34*sin(18*t+1.32*d):.94;
      const metal=clamp(g*trim*(j>15&&rib?.38:1)*seamLight);
      c.copy(yarn).lerp(lining,interior?.72:0).lerp(gilt,metal);
      const sparkle=metal*(.37*max(0,cos(4*t-.71))**5+.13);
      const sheen=(braid?.021:velvet?.064:coat?.029:.053)*max(0,spec)**5;
      c.lerp(light,clamp(sparkle+sheen+.012*(rib?1:.19))*q).multiplyScalar(power);
      colors.push(min(1,c.r),min(1,c.g),min(1,c.b));
      if(j+1<rails.length){
        const k=j*N+i,h=j*N+(i+1)%N;
        if(unworn)faces.push(k,k+N,h,h,k+N,h+N);
        else faces.push(k,h,k+N,h,h+N,k+N);
      }
    }
    const geometry=new T.BufferGeometry();geometry.setIndex(faces);
    geometry.setAttribute('position',new T.Float32BufferAttribute(a,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();return geometry;
  }
  // Tile in cloth space, with a separate length scale for the warp.
  // The same surface is used in the portrait, on the form and in GLB.
  let teaSilk=null;
  function roseDamask(T){
    if(teaSilk)return teaSilk;
    const c=document.createElement('canvas').getContext('2d',{alpha:false});
    const W=648,H=468,scale=2;
    c.canvas.width=W*scale;c.canvas.height=H*scale;c.scale(scale,scale);
    function wash(x,y,u,v,stops){
      const g=c.createLinearGradient(x,y,u,v);
      stops.forEach((color,k)=>g.addColorStop(k/(stops.length-1),color));return g
    }
    function fill(p,ink){c.fillStyle=ink;c.fill(p)}
    function trace(p,w,ink){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}
    function point(x,y,r,tint){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=tint;c.fill()}
    c.lineCap='round';c.lineJoin='round';
    c.fillStyle='#edaca4';c.fillRect(0,0,W,H);
    // Paired jacquard sprays. Slightly offset the two passes of satin yarn.
    const vine=new Path2D('M0 0C2-13 4-24 1-38S-2-62 0-91 M0-11Q1-36 25-49T53-91');
    const spray=new Path2D('M0 0 Q-5-7-2-17 Q1-23-2-29 Q9-26 5-18 C8-21 10-19 10-23 Q13-16 6-14 Q10-14 12-18 C12-9 1-13 0 0Z');
    const blade=new Path2D('M0 0 C1-11-8-11-4-19 C-3-16 4-18 3-11 Q4-15 8-16 C10-7 1-10 0 0Z');
    function leaf(x,y,a,m,p=spray){
      c.save();c.translate(x,y);c.rotate(a);c.scale(m*1.46,m*1.12);
      trace(p,1.32,'#d08c8159');
      fill(p,wash(-4,0,9,-17,['#f9bdae','#ffe1cf','#ffd0bb','#fff4e6','#ffd0bf']));
      trace(new Path2D('M0 0Q0-8 2-13'),'0.72','#de9b8a');
      c.restore()
    }
    for(let j=-1;j<=7;j++)for(let i=-1;i<=6;i++)for(let side of [-1,1]){
      c.save();c.translate(i*108+27*(j%2),j*81);c.scale(side,.938);c.globalAlpha=.68;
      trace(vine,2.15,'#da9180');trace(vine,1.28,'#ffe7d5');
      leaf(12,-18,1.46,.65,blade);leaf(36,-13,.63,.65);leaf(47,-39,-.42,.51,blade);leaf(40,-18,1.17,.52,blade);leaf(0,-8,.56,.63,blade);leaf(0,-24,.36,.77);leaf(3,-31,1.47,.72,blade);
      leaf(8,-39,1.31,.88);leaf(17,-45,1.94,.86,blade);
      leaf(21,-47,1.34,.71);leaf(27,-53,.09,.63);leaf(34,-58,1.29,.71,blade);
      leaf(4,-52,.67,.59,blade);leaf(0,-56,.27,.58);leaf(36,-61,.82,.64);
      point(11,-55,1.43,'#ffdbc5');point(15,-59,1.14,'#ffdfd4');
      point(29,-32,1.12,'#ffdfcd');point(33,-28,1.76,'#fec8b5');
      c.restore()
    }
    // A bent gold stem with three raised silk buds. Leave generous plain
    // fabric at the underarm. Wrap the motif through the UV seam.
    function gilt(p,w,highlight=true){
      if(typeof p==='string')p=new Path2D(p);
      c.save();c.translate(.9,1.95);trace(p,w+2.3,'#ad52513a');trace(p,w+1.1,'#9f5c4580');
      c.restore();trace(p,w+.56,'#b8754b');
      trace(p,w,wash(0,-90,13,-3,['#bb7948','#ffe7ac','#c58d53','#92562d','#efc18a','#ffebb7','#c8915d']));
      if(highlight){c.save();c.translate(-.43,-.57);trace(p,.82,'#fff3cc');c.restore()}
    }
    function laurel(x,y,a,s,m=1){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s*m,m);
      const p=new Path2D('M0 0C-8-8-8-12-2-17Q1-20 0-26C3-22 9-16 7-10C6-6 2-2 0 0Z');
      c.save();c.translate(1.4,1.9);fill(p,'#ab575780');c.restore();
      fill(p,wash(-6,-14,7,-12,['#efa96f','#fff5c9','#b87747','#925129','#edb671','#ffdf98']));
      trace(p,.52,'#a76144');
      trace(new Path2D('M0 0Q-2-9 1-17T0-25'),1.07,'#fff0bc');
      for(let k=0;k<6;k++){
        const q=new Path2D();q.moveTo(0,-4-k*2.24);
        q.lineTo(-5.7+.2*k,-8-k*2.1);trace(q,.66,'#ffe7ae');
        const b=new Path2D();b.moveTo(.12,-5.5-k*2.24);b.lineTo(5.4,-9.2-k*2);
        trace(b,.62,'#ffc67c');
      }
      c.restore()
    }
    function rose(x,y,tilt,m){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(m,m);
      const petal=(path,l,t,r,b,a)=>{
        const p=new Path2D(path);
        fill(p,wash(l,t,r,b,a));trace(p,.55,'#fdf0d2bb');
      };
      const rim='M0 1C-14-1-19-20-12-27Q-8-36 4-34C14-34 19-23 15-12Q10 1 0 1Z';
      const shadow=new Path2D(rim);
      c.save();c.translate(1,3);trace(shadow,5,'#9b47402b');fill(shadow,'#ac455d77');c.restore();
      petal(rim,0,-34,3,1,['#fff5df','#fba59e','#d54c51','#b73546','#f39486']);
      petal('M-12-23Q-13-32-1-33Q-8-29 5-24Q2-13-12-23Z',-9,-30,-3,-22,['#ffe1c5','#f87a78','#c73945']);
      petal('M-6-27C-7-35 8-33 7-29C4-27 1-29 1-26Q1-23-6-27Z',-1,-32,1,-26,['#fff0db','#ee8d90','#ba3041']);
      petal('M5-29Q18-32 13-13Q11-16-2-17Q8-23 5-29Z',5,-26,13,-12,['#ffe7cc','#f87b81','#b93744']);
      petal('M-13-29Q-12-21 6-19Q14-11 4-2C-12-3-21-21-13-29Z',-15,-22,1,-4,['#fff8da','#f9a09c','#e35365','#a03535']);
      petal('M-2 0C-14-16 14-19 14-27Q24-18 10-4Q7 1-2 0Z',4,-19,14,-9,['#fffbdc','#ffd5bd','#f89b91','#f36a78','#bb4146']);
      petal('M-1 2Q-15 1-18-18Q-11-10-6-11Z',-15,-10,-4,0,['#ffdec9','#ffaf99','#bf4c49']);
      const tuck=new Path2D('M-3 2Q-7 1-12-10Q-3-4 0-2Q5-7 11-7Q6 1 2 3Q3 0-3 2Z');
      fill(tuck,wash(-11,-4,7,-3,['#fffacd','#dca460','#83572e','#ffde8d','#ae5d33']));
      trace(tuck,.5,'#f5d194');gilt('M0-2Q-.5 3-3 7',1.5,false);c.restore();
    }
    for(let dx of [0,W]){
      c.save();c.translate(dx+23,H-39);c.rotate(.16);c.scale(.94,1.10);
      c.shadowColor='#9b535829';c.shadowBlur=7;c.shadowOffsetX=2;c.shadowOffsetY=5;
      gilt('M27 2C19-24-10-57-19-108',2.95);
      gilt('M-15-86Q-26-98-51-104 M-7-72Q8-90 25-86 M9-30Q23-61 43-71M8-29C-11-48-28-38-50-61',2.03);
      c.shadowBlur=0;c.shadowColor='transparent';
      laurel(-14,-83,-1.02,-1,1.12);laurel(-24,-94,-.64,1,.77);
      laurel(-8,-70,.93,-1,1.09);laurel(5,-82,1.45,1,.85);
      laurel(16,-44,.11,-1,.78);laurel(22,-55,1.08,1,.82);
      laurel(20,-15,1.24,1,1.12);laurel(16,-20,.64,1,.84);
      laurel(0,-34,-1.77,-1,1.02);laurel(-21,-41,-1.22,1,.81);
      laurel(-7,-40,-.1,1,.78);laurel(-26,-47,-.34,-1,.71);
      rose(-19,-109,-.35,1.04);rose(-43,-56,-.97,.84);rose(38,-68,.42,.75);
      for(let [x,y] of [[-36,-84],[-39,-78],[-44,-82],[4,-13],[-2,-16],[3,-20],[48,-36]]){
        point(x+.9,y+1.4,2.92,'#96514488');point(x,y,2.68,'#cd8a53');point(x-.3,y-.63,2.09,'#fff0bf');point(x-1.1,y-.85,.87,'white');
      }
      c.restore()
    }
    // Sub-pixel threads share the same sampling and mip levels as the motif.
    const threads=document.createElement('canvas');threads.width=threads.height=96;
    const wt=threads.getContext('2d');
    let seed=2393;
    for(let i=0;i<96;i++)for(let j=0;j<96;j++){
      seed=16807*seed%2147483647;
      const a=.041*sin(PI*(i+j)*.5)+.043*sin(PI*(i-j)/3)+.081*(seed/2147483647-.5);
      wt.fillStyle=a>0?'rgba(255,244,213,'+a*1.75+')':'rgba(122,51,65,'+(-a)+')';
      wt.fillRect(i,j,1,1)
    }
    c.resetTransform();c.fillStyle=c.createPattern(threads,'repeat');c.fillRect(0,0,W*scale,H*scale);
    const cloth=new T.CanvasTexture(c.canvas);cloth.colorSpace=T.SRGBColorSpace;
    cloth.name='Rose / satin embroidery';cloth.anisotropy=4;
    cloth.wrapS=T.RepeatWrapping;
    return teaSilk=cloth;
  }
  // Dress-block coordinates are shared by both panels and the sleeve.
  // Positive y is down in the cutting pattern. The arm rotates in the
  // port, leaving the bound edge and the chest pattern in place.
  const crownY=681,scyeY=858;
  function seamLine(side,y,z){
    const fall=ease((y-767)/107);
    return side>0?913+6*ease((y-681)/91)-62*fall+.288*z:
      460+26*ease((y-681)/90)+38*ease((y-754)/104)-.134*(z-66);
  }
  function port(side,t){
    const y=mix(crownY,scyeY,.5-.5*cos(t));
    const z0=side>0?mix(-32,20,(y-crownY)/(scyeY-crownY)):
      mix(25,62,ease((y-crownY)/130));
    const c=sin(t),z=z0+c*(side>0?(c<0?135:114):(c<0?122:119));
    // Snap in the same space before converting to the local socket.
    return [seamLine(side,y,z),y,z].map(v=>Math.round(v*8192)/8192);
  }
  // One chest-space correction for the side panel, gathered sleeve,
  // cuff and the hidden end of the arm. Applying it separately would
  // move the facing through the biceps when a book is held close.
  function waistSide(x,y,z){
    const right=x>680;
    const down=ease((y-935)/154);
    const h=(right?ease((y-781)/82):ease((y-834)/81))*(1-ease((y-977)/201));
    const r=right?42*ease((x-820)/53): -33*ease((573-x)/52);
    return r*h*ease((z-(right?114:151-35*ease((y-849)/59))+down*62)/(right?82:96))
      *(1-ease((z-215)/126))*(1-ease((right?x-883:504-x)/153));
  }
  function armholes(T,parent,name,strip,mat,surface){
    // Both walls have the same row schedule. Rows 17..53 traverse
    // opposite halves of a 72-edge armscye. Neither wall is capped.
    const steps=116,first=17,last=first+36;
    const run=(u,v,back)=>{
      const row=Math.round(v*steps),s=u<.5?-1:1;
      const t=PI*clamp((row-first)/36);
      const [sx,h,sz]=port(s,back?-t:t);
      const y=row<first?mix(581,crownY,row/first):row>last?
        mix(scyeY,1254,(row-last)/(steps-last)):h;
      const f=(y-581)/673;
      const a=strip(u,f,back),w=s<0?u:1-u;
      if(w>.36||y<590||y>1203)return a;
      const old=strip(s<0?0:1,f,back);
      const taper=ease((y-590)/26)*(1-ease((y-1052)/151));
      const anchor=strip(s<0?.36:.64,f,back);
      const p=w/.36;
      const z0=y<crownY||y>scyeY?mix(sz,old[2],ease((y-scyeY)/248)):sz;
      const x0=y>scyeY?seamLine(s,y,z0):sx-s*max(0,crownY-y)*(s>0?1.59:1.086);
      let z=mix(z0,anchor[2],p*(2-p));
      let x=mix(x0,anchor[0],p*(.11+.89*p));
      x+=s*(s>0?.288:.134)*(z-mix(z0,anchor[2],p*(.11+.89*p)));
      const k=ease((p-.45)/.55);
      x=mix(x,a[0],k);
      z=mix(z,a[2],k);
      x=mix(a[0],x,taper);z=mix(a[2],z,taper);
      x+=waistSide(x,y,z);
      return [x,y,z,...body('rose',x,y)];
    };
    const face=mat.clone();
    face.vertexColors=true;face.onBeforeCompile=mat.onBeforeCompile;face.customProgramCacheKey=mat.customProgramCacheKey;
    const chest=surface(parent,name,116,steps,(u,v)=>run(u,v,false),face);
    chest.userData.ownFabric=true;
    const tone=new Float32Array(chest.geometry.attributes.position.count*3);
    for(let j=0;j<=steps;j++)for(let i=0;i<=116;i++){
      const gap=min(i,116-i);
      const contact=ease((j-first+4)/7)*(1-ease((j-last-8)/13));
      const muted=1-contact*(.66*exp(-gap/3.8)+.23*ease((j-first-7)/31)*(1-ease(gap/25)));
      const idx=(j*117+i)*3;
      tone[idx]=tone[idx+1]=tone[idx+2]=muted;
    }
    chest.geometry.setAttribute('color',new T.BufferAttribute(tone,3));
    surface(parent,name+' back',56,steps,(u,v)=>run(1-u,v,true),mat);
  }
  function setSleeve(T,part,side,base){
    // First six courses pinned. A cubic loft runs from the edge roll
    // to the upper-arm section. The last ten keep the cuff's own fit.
    const radial=72,stride=73,finish=34,pin=part.obj.userData.pinnedRows;
    if(pin!==6||part.rings.length!==45)throw Error('Unmatched rose sleeve profile');
    const ink=part.geometry.attributes.color,uv=part.geometry.attributes.uv;
    const axes=[];
    // Separate shoulder-to-hem grain and the transverse run of the
    // embroidery. The top binding has width and does not map to a point.
    const damask=part.obj.material.clone();
    damask.map=roseDamask(T);damask.name='Rose tea / set-in jacquard';
    part.obj.userData.gatherShading=true;
    part.obj.material=damask;
    const grain=[[0,294,114],[5,286,108],[8,265,100],[12,239,93],
      [16,210,80],[20,181,67],[24,154,51],[28,128,33],[31,108,16],
      [34,88,0],[37,62,0],[40,32,0],[43,3,0],[44,0,0]];
    for(let i=0;i<=radial;i++){
      const a=(i%radial)*PI/36,r=sin(a)*side,c=cos(a);
      const [x,y,z]=port(side,PI*.5-a*side);
      const at=new T.Vector3(x,-y,z).sub(base);
      const turn=clamp(.5+.5*r);
      const upper=max(0,r),inside=max(0,-r);
      const edge=new T.Vector3(side*(60+45*r),142*upper-13*inside,31*c+4);
      axes.push({at,r,c,turn,edge});
      for(let j=0;j<part.rings.length;j++){
        const b=73*j+i;
        const [,m,f]=sample(grain,j);
        const dist=m+f*r;
        uv.setXY(b,side<0?1-i/radial:i/radial,dist/468);
        const light=[.36,.52,.73,1.025,.899,.83][j]??(1-.12*(1-ease((j-6)/4)));
        const ray=sin(11*a+.25*cos(2.3*a+dist/47)+1.12*j/45)+.54*sin(17*a+2.3*j/45)+.46*cos(6*a-.73*j/45);
        const amount=.38+.49*(1-ease((j-7)/14))+.88*ease((j-24)/14);
        const w=1+.118*ray*amount+.021*sin(5*a-2*j/45)+.032*cos(7*a-.047*j);
        const shade=(.964-.22*inside+.06*c+.063*r)*w;
        const pleat=1-.22*ease((j-38)/6);
        const tone=light*shade*pleat;
        ink.setXYZ(b,tone,tone,tone);
      }
    }
    const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),D=new T.Vector3();
    const q=new T.Vector3(),tmp=new T.Vector3(),drv=new T.Vector3();
    // The same gathers narrow into the binding at each end.
    const creases=new Float32Array(ink.count);
    const wave=new Float64Array(ink.count),folded=new Float64Array(ink.count);
    const fixed=[0,.003,.007,.012,.019,.028],cords=[0,.025,.28,.66,.29,0];
    for(let i=0;i<=radial;i++){
      const a=2*PI*(i%radial)/radial;
      const {r,c}=axes[i];
      for(let j=0;j<45;j++){
        const prog=clamp((j-5)/(finish-5)),t=.028+.972*prog;
        const ripple=(5.11*sin(11*a+.4+1.18*t)+1.83*sin(17*a+2.4*t)+3.41*cos(6*a-1.1*t))*
          (.59+.41*axes[i].turn);
        wave[j*stride+i]=ripple*sin(PI*prog);
        folded[j*stride+i]=ripple*.64*sin(PI*min(1,2.64*prog));
        const seat=ease((j-3)/7)*(1-ease((j-10)/14));
        const hem=ease((j-26)/13)*(1-ease((j-40)/4));
        const phase=10*a+.86*cos(3*a+.1*j)-.49*sin(6*a+.082*j);
        const g=.5+.5*cos(phase+.24*sin(14*a)-.73);
        const f=.5+.5*sin(phase+.71);
        const depth=clamp(.73+.29*cos(6*a-.53)+.15*cos(17*a+1.2));
        const w=(.83*seat+.96*hem)*(.57+.49*depth);
        const k=j*stride+i;
        const groove=g*g*g;
        const shadow=(1-.51*w*groove+.25*w*f*f);
        const v=ink.getX(k)*shadow;
        ink.setXYZ(k,v,v,v);
        creases[k]=w*(2.7-7.7*groove+2.6*f*f);
      }
    }
    const block={shape:null,depth:0,dispose:()=>damask.dispose()};
    const line=new Float32Array(45*3);
    const fitSide=attr=>{
      for(let i=0;i<attr.count;i++){
        const y=737-attr.getY(i);
        if(y<781||y>1178)continue;
        const x=attr.getX(i);
        attr.setX(i,x+waistSide(x+base.x,y,attr.getZ(i)+base.z));
      }
    };
    const shape=(obj,attr,dir,blend,live,length,delta)=>{
      if(live&&obj.name.includes('Satin band')){
        let deep=0;
        for(let i=0;i<radial;i++)
          deep=max(deep,length-tmp.fromBufferAttribute(attr,i).sub(delta).dot(dir));
        block.depth=deep;
      }
      if(obj!==part.obj){
        if(obj.name.includes('Resting')&&side>0)for(let i=0;i<attr.count;i++){
          const y=737-attr.getY(i);
          attr.setX(i,attr.getX(i)+(118+31*ease((y-1280)/330))*ease((y-1065)/272));
        }
        fitSide(attr);return;
      }
      const lift=ease((dir.z-.23)/.66)*blend;
      for(let i=0;i<=radial;i++){
        const {at,r,c,turn,edge}=axes[i];
        A.copy(at);
        B.copy(at).add(edge);
        const press=lift*ease((dir.x*side-.036)/.37)*max(0,c);
        B.x-=side*press*26;
        B.z+=press*13;
        D.fromBufferAttribute(attr,finish*stride+i);
        C.fromBufferAttribute(attr,(finish-6)*stride+i);
        drv.subVectors(D,C);
        const span=D.distanceTo(A);
        const run=min(span*(.21+.24*turn),95+31*turn);
        C.copy(D).addScaledVector(drv.normalize(),-run);
        C.x+=side*(8*turn+6*(1-turn)+10*press);
        for(let j=0;j<finish;j++){
          const f=clamp((j-5)/(finish-5));
          const t=j<pin?fixed[j]:.028+.972*f;
          const k=1-t;
          const a3=k*k*k,b3=3*t*k*k,c3=3*t*t*k,d3=t*t*t;
          q.copy(A).multiplyScalar(a3).addScaledVector(B,b3).addScaledVector(C,c3).addScaledVector(D,d3);
          if(j<=5){
            q.copy(A).addScaledVector(edge,3*t);
            const cord=cords[j];
            q.y+=r*cord;q.z+=c*cord;
          }else{
            const b=j*stride+i;
            const ripple=(wave[b]+folded[b]*(1-.97*lift))*(1-lift*.54*ease((.45-r)/.89));
            q.x+=side*ripple*r*t;
            q.y+=ripple*r*(1-t);
            q.z+=ripple*c;
            q.lerp(tmp.fromBufferAttribute(attr,j*stride+i),ease((f-.71)/.29)*.15);
            if(side>0&&press>0){
              const shape=press*ease((r+.94)/.64);
              const draw=ease((j-5)/12);
              q.y+=27*shape*draw*(1-ease((j-15)/19));
              q.z+=49*shape*draw*(1-ease((j-16)/18));
              q.x+=3*shape*ease((j-17)/9)*(1-ease((j-26)/8));
            }
          }
          attr.setXYZ(j*stride+i,q.x,q.y,q.z);
        }
      }
      // Fair the transition along each strand, keeping both sewn
      // boundaries intact. Never use last frame's deformed positions.
      for(let i=0;i<=radial;i++){
        for(let j=27;j<=42;j++)q.fromBufferAttribute(attr,j*stride+i).toArray(line,j*3);
        for(let j=29;j<=40;j++){
          const k=j*stride+i;
          const a=.18*ease((j-28)/4)*(1-ease((j-36)/4));
          q.fromArray(line,j*3).multiplyScalar(1-3*a)
            .addScaledVector(tmp.fromArray(line,(j-2)*3),a*.5)
            .addScaledVector(tmp.fromArray(line,(j-1)*3),a)
            .addScaledVector(tmp.fromArray(line,(j+1)*3),a)
            .addScaledVector(tmp.fromArray(line,(j+2)*3),a*.5);
          attr.setXYZ(k,q.x,q.y,q.z);
        }
      }
      for(let j=6;j<43;j++){
        if(j>=24&&j<=26)continue;
        A.set(0,0,0);
        for(let i=0;i<radial;i+=3)A.add(q.fromBufferAttribute(attr,j*stride+i));
        A.multiplyScalar(3/radial);
        for(let i=0;i<=radial;i++){
          const k=j*stride+i;
          const {r}=axes[i],relax=ease((r+.81)/.87);
          const amount=creases[k]*relax*(1-.67*lift*(1-ease((j-20)/16)));
          q.fromBufferAttribute(attr,k);
          q.addScaledVector(tmp.subVectors(q,A).normalize(),amount);
          attr.setXYZ(k,q.x,q.y,q.z);
        }
      }
      // Continuous clearance under the arm. Let the seam meet the
      // panel exactly and release the fold again at the turned cuff.
      const edge=x=>.5*(x+sqrt(x*x+212));
      for(let j=6;j<44;j++){
        const mixin=ease((j-5)/12)*(1-ease((j-41)/3));
        for(let i=j*stride;i<(j+1)*stride;i++){
          const x=attr.getX(i)+base.x,y=737-attr.getY(i),z=attr.getZ(i)+base.z;
          let cap=seamLine(side,y,z);
          if(side>0){
            const d=146+79*ease((y-757)/160);
            const waist=ease((y-835)/68);
            cap=mix(cap,min(cap,900-19*ease((y-846)/65)-10*ease((y-914)/115)),waist);
            const flank=934+2.48*(d-z)-waist*59;
            cap=min(cap,flank);
          }
          const push=edge(-side*(x-cap));
          attr.setX(i,x-base.x+side*mixin*push);
        }
      }
      fitSide(attr);
    };
    const baseInk=ink.array.slice();
    block.shade=normals=>{
      for(let i=0;i<normals.count;i++){
        const x=normals.getX(i),y=normals.getY(i),z=normals.getZ(i);
        const key=max(0,-.42*x+.53*y+.735*z);
        const satin=max(0,-.235*x+.534*y+.812*z);
        const rim=max(0,.4*x+.8*y-.45*z);
        const h=(.077*key**11+.119*satin**29+.223*rim**7)*baseInk[3*i];
        const q=baseInk[3*i]*(.72+.36*key+.048*y+.05*rim);
        ink.setXYZ(i,q+h*.75,q-.014+h,q-.016+.99*h);
      }
      ink.needsUpdate=true;
    };
    block.shape=shape;return block;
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
    const faille=spec.band?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):null;
    if(faille)faille.name=look+' / silk faille';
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
          positions.push(x,-y,z);uvs.push(u/1254,1-v/1254);
          if(Array.isArray(w))colors.push(...w);else colors.push(w,w,w);
          if(i<radial&&j+1<sections.length){
            const k=start+i,l=k+radial+1;
            indices.push(k,l,k+1,l,l+1,k+1);
          }
        }
        rings.push({start,dist:/^Silk |^Ribbon knot/.test(name)?283:section[0]});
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
    // Curved sleeve opening. The inside seam is shorter and the two
    // sides come off a slightly oval section of the upper arm.
    function opening(d,r,a){
      const c=sin(a),s=cos(a),k=-side*c;
      const cut=(d-spec.join)/31;
      const tuck=.64*sin(4*a+.6)+.38*cos(7*a+cut*.53)+.51*sin(3*a+.91+cut*.33);
      const dip=5.2*k-4.2*s+1.3*sin(3*a+.11)+cut*(.96*cos(4*a)-1.1*sin(2*a));
      return [(r+tuck)*c,d+dip,(.954*r+tuck*1.14)*s];
    }
    // The key light in the painted swatches comes from the left.
    // Soften the duplicate glint under the other ponytail.
    const shade=side<0?0:({knit:.25,rose:.235,lilac:.095,jade:.095}[look]||0);
    function fabricAt([d,r,f,y,l,h,w],a,t,edge=0){
      const c=sin(a),s=cos(a),v=t*PI;
      // The seam lies on the inner face. Keep a second clean panel on
      // the back for the over-shoulder view.
      const x=-side*c;
      const dart=sin(11*a+.64*cos(v*2.3+3*a)+.4)+.6*sin(17*a+v*1.36)+.77*cos(6*a-v*.83);
      const fold=f*(spec.join?.69:1)*(spec.pleat||1)*(5.8*dart+2.8*sin(4*a+.67*t));
      const width=r+fold*.61+edge;
      const bow=sin(v)*sin(v);
      const depth=r*.921+fold*.91+edge;
      const pleat=(.72*sin(7*a+t)+cos(5*a-2*t))*f;
      const rim=ease((abs(x)-.55)/.49);
      const coverage=1-shade*(1-ease((d+66)/139));
      const luminance=coverage*w*(.973+.054*dart*f+.034*s-.061*x-.177*rim-.155*max(0,x));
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
      let X=width*c*scale+side*bow*9,Z=depth*s;
      if(spec.join){
        const crown=1-ease((d-spec.cut[0][0]-27)/108);
        X*=1-.095*crown;Z*=1-.13*crown;
      }
      if(spec.join){
        const seam=ease((d-spec.join+125)/125);
        if(seam>0){
          const at=opening(d,r,a);
          const spread=ease((d-spec.join+25)/25);
          X=mix(X,at[0]+fold*.61*c*(1-spread),seam);
          Z=mix(Z,at[2]+fold*.91*s*(1-spread),seam);
          axial=mix(axial,at[1]+1.3*pleat*(1-spread),seam);
        }
      }
      let U=mix(l+3,h,.5+u);
      if(spec.join){
        // Turn the unembroidered panel under the arm. A repeated
        // mirrored chart would put a second spray on the underside.
        const plain=ease((.19-s)/.812);
        const under=look==='rose'?mix(650,752,clamp((Y-630)/355)):
          look==='jade'?mix(654,792,clamp((Y-630)/369)):mix(644,950,clamp((Y-624)/380));
        Y=mix(Y,under,plain);
        if(look==='solstice')Y-=40*ease((Y-908)/100);
      }
      if(spec.long&&fabricEase[look]){
        // Do not pull a curl, a brass button or a second shoulder into
        // view when the sleeve rotates away from its resting position.
        if(look==='hydrangea'&&d<318)
          Y=sample([[-98,868],[-51,887],[27,911],[83,934],[142,951],[196,968],[260,1018],[318,1061]],d)[1]+2*f*pleat;
        if(look==='iris')Y+=16*(1-ease((d+118)/135));
      }
      if(fabricEase[look]){
        const seam=sample(fabricEase[look],Y);
        const w=seam[1],e=seam[2];
        if(spec.long){
          // Regrade the entire pattern rather than clamping a whole
          // group of loops to one pixel at the edge of a lock.
          const from=max(l+1,w),to=min(h-1,e);
          U=mix(from,to,.5+.97*u);
        }else U+=Math.log1p(exp((w-U)*.112))/.112-Math.log1p(exp((U-e)*.112))/.112;
      }
      return [X,axial,Z,U,Y,luminance];
    }
    part(spec.long?'Set-in long sleeve':spec.shoulder?'Exposed shoulder':spec.bell?'Draped sleeve':'Gathered cap',profile,fabricAt);
    if(spec.bell){
      const border=spec.silkHem;
      const rail=profile.at(-1);
      const count=border==='swallows'?12:6;
      const w=border==='swallows'?12:3.4;
      const strip=Array.from({length:count+1},(_,j)=>[rail[0]-w+(w+1.62)*j/count]);
      part('Hem facing',strip,([d],a,t)=>{
        const v=fabricAt(rail,a,1,1.67+.35*sin(PI*t));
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
      const rose=new T.Color(0xffdec6),shade=new T.Color(0xba706d),cream=new T.Color(0xfff6e0);
      part('Satin band',spec.band,([d,r,ao],a,t)=>{
        const back=t>=.79;
        const light=.52+.36*cos(a+.69)+.12*cos(3*a-.5);
        const shine=.48*(max(0,cos(a+.39))**12)+.13*(max(0,cos(a-2.43))**6);
        const thread=.013*cos(5.6*d+.61*sin(2*a))+.009*sin(27*a-.65*t);
        const c=rose.clone().lerp(shade,(back?.57:.49)*(1-light)+(back?.27:0))
          .lerp(cream,shine+(ao>1.02?.23:0)).multiplyScalar((.84+.17*light+thread)*ao);
        return [...opening(d,r,a),0,0,c.toArray()];
      },faille);
    }
    for(const [k,flounce] of (spec.flounces||[]).entries()){
      const [start,finish,r0,r1,mid,y0,l0,h0,y1,l1,h1,depth,count]=flounce;
      const joint=spec.join;
      const tiers=Array.from({length:23},(_,j)=>[mix(joint,finish,j/22)]);
      // Alternate inward and outward gathers keep volume under the bow.
      // The two free hems carry their own high-frequency scallop.
      part('Gathered flounce '+k,tiers,([d],a,t)=>{
        const c=sin(a),s=cos(a),x=-side*c;
        const f=a*count+.5*cos(a*4+.68)+.47*t;
        const pleat=sin(f)+.42*cos(f*2+a+t*.45)+.34*sin(3*a+t);
        const u=.5+.49*x;
        const loosen=sin(.5*PI*t);
        const r=mix(67,r1,loosen)+sin(t*PI)*2.5+depth*loosen*pleat;
        const [slope,bias,bowl,leaves,rim]=spec.edgeCurve;
        const line=slope*x+bias*x*x+bowl*x**4+leaves*sin(8*x-.86)+rim*cos(15*x);
        let y=mix(y0+x*7,y1+line,t);
        const spread=mix(x<0?mid-l0:h0-mid,x<0?mid-l1:h1-mid,t);
        let m=mid+spread*(2*u-1)+2*pleat*t;
        if(look==='solstice'){
          // Plain side panels under a separate organza bow.
          m=477+22*sin(3*a+.56*sin(2*a))+2*pleat;
          y=mix(1024+(m-477)*.28,(k?1054:1079)+4*sin(.193*m)+.18*line,t);
        }
        const edge=sin(19*a+.6)*.72+cos(count*a-.68)*.82;
        const o=opening(d,67,a);
        return [mix(o[0],67*c,t)+(r-67)*c,mix(o[1],d+4*edge+3.6*sin(4*a+.13)+5*x,t),
          mix(o[2],67*s*.975,t)+(r-67)*s*.975,m,y,
          (.87+.092*pleat+.09*s+.16*t)*(k?1:.963)];
      });
    }
    if(look==='solstice'){
      // A single bow at the front of the gather. The two silk loops
      // and tails each have their own seams and measured grain lines.
      const loop=side*.297;
      const silkPoint=(a,d,r,x,y,light)=>[sin(a)*r,d,cos(a)*r,x,y,light];
      for(const wing of [-1,1]){
        const loopRows=Array.from({length:20},(_,i)=>[283-8*i/19]);
        part('Silk loop '+wing,loopRows,([d],a,t)=>{
          const c=sin(a),s=cos(a),turn=.5-.5*cos(PI*t),angle=loop+wing*(.018+.451*turn);
          const end=sqrt(max(.0002,1-ease((t-.74)/.26))),lay=sin(PI*turn);
          const height=(6.13+14.17*ease(t/.77))*end;
          const depth=(3.33+7.08*lay+.56*turn)*end;
          const fold=(.89*cos(c*5.65+turn*.25)+.51*sin(c*7.6-.37*turn))*lay;
          const rad=116+5.5*lay+2*turn+depth*s+fold*1.54;
          const light=.954+.11*s+.068*fold-.066*c+.057*cos(3*PI*turn+c*.65);
          const x=wing>0?mix(388,433,turn):mix(369,329,turn);
          const top=wing>0?mix(999,985,turn)-4.25*lay:mix(1001,995,turn)-3*lay;
          const hem=wing>0?mix(1006,1009,turn)+3.47*lay:mix(1008,1020,turn)+2.8*lay;
          return silkPoint(angle,d+height*c+sin(4*t+.42)*lay*1.62,rad,x,mix(top,hem,.5+.45*c),light);
        });
        const tailRows=Array.from({length:19},(_,i)=>[282+(wing*side>0?53:59)*i/18]);
        part('Silk tail '+wing,tailRows,([d],a,t)=>{
          const c=sin(a),s=cos(a),flare=sin(PI*t),stem=ease(t/.62);
          const angle=loop+wing*(.061+t*.232+.012*flare)+(.048+.042*stem)*c;
          const along=d+(3.72*c*wing+2.7*cos(c*PI*.56))*t**3;
          const lift=108+17*t+1.06*sin(8*angle+2.3*t);
          const r=lift+1.62*s+1.16*t*t*cos(3.53*c+t*1.45);
          const shade=.96+.066*cos(4*c-.14*t)+.024*flare+.07*s-.046*c;
          const V=1008+66*t-5.18*c*t*wing;
          const X=wing>0?mix(392,432,t)+4.4*flare:mix(367,340,t)-3.73*flare;
          return silkPoint(angle,along,r,X+(4.5+4.2*t)*c,V,shade);
        });
      }
      // Bond the knot into the gather with an actual silk bridge.
      // The bridge feeds into the casing along a radius of the sleeve.
      part('Silk keeper',Array.from({length:11},(_,i)=>[282+i*.02]),([d],a,t)=>{
        const w=1-.22*sin(PI*t);
        return silkPoint(loop+.096*w*cos(a),d+9*w*sin(a),mix(70,111,t),375+4.8*cos(a),
          999+9*t,.64+.25*t+.032*cos(7*a));
      });
      const centre=Array.from({length:16},(_,i)=>[269+26*i/15]);
      part('Ribbon knot',centre,([d],a,t)=>{
        const k=sqrt(max(.0001,1-(2*t-1)**4)),c=sin(a),s=cos(a);
        const r=111+17*s*k+.94*cos(6*t);
        return silkPoint(loop+.105*k*c,d+1.23*c,r,378+c*6.25,997+16*t,.918+.098*s-.029*c+.064*cos(8.3*t+.64*c));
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
    const yoke=look==='rose'?setSleeve(T,rows[0],side,restA):null;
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
      let ca=0,sa=1;
      // The cap is pinned in chest space. Always evaluate from rest.
      const long=!!spec.long;
      if(long){
        fore.copy(restE).sub(restA).normalize();
        if(wrist&&blend>0)fore.lerp(n.subVectors(wrist,elbow).normalize(),blend).normalize();
        ca=-fore.dot(dir);
      }else if(!live){
        fore.copy(dir);
        if(wrist&&blend>0)fore.lerp(n.subVectors(wrist,elbow).normalize(),blend*(spec.bell?.41:1)).normalize();
        ca=-fore.dot(dir);
      }else if(blend>0&&wrist){
        fore.subVectors(wrist,E).normalize();
        ca=-fore.dot(dir);
        sa=sqrt(max(.022,1-ca*ca));
        inward.copy(fore).addScaledVector(dir,ca).normalize();
        hinge.crossVectors(dir,inward);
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
      const skirtEdge=spec.join?(spec.band?313:spec.flounces[0][1]+18):0;
      const widthRoll=spec.band?72:look==='jade'?128:121;
      const pressure=skirtEdge-length+(61+widthRoll*ca)/sa;
      const shoulderRoom=look==='solstice'&&side>0?44*ease((dir.x-.18)/.34):0;
      const retreat=pressure>=24?pressure:pressure<=-24?0:(pressure+24)**2/96;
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
          const pitch=clamp((dist-cap-43)/(-cap+(spec.join?(look==='solstice'?147:131):108)));
          const rise=spec.shoulder?ease((dist+9)/164):long?ease(pitch):mix(pitch,ease(pitch),spec.join?.067:.31);
          const tuck=side>0?1:0;
          const lift=ease((dir.z-.31)/.47)*blend;
          q.identity().slerp(turn,rise);
          center.copy(down).multiplyScalar(dist).applyQuaternion(q);
          if(dist>105)center.addScaledVector(dir,(length-502)*ease((dist-105)/397));
          center.addScaledVector(delta,rise);
          const seam=(1-ease((dist-cap-70)/max(129,spec.end-cap-97)))*
            (long||spec.join?1:1-blend*ease((dist+4)/(spec.shoulder?105:160)));
          const rest=ease((dist-spec.end)/270)*(1-blend);
          if(long){
            center.z+=((side>0?-59:-17)-(under?(look==='hydrangea'?-9:98):0))*seam;
            center.x+=tuck*9*seam;
            center.y-=tuck*29*seam;
            // The jacquard sleeve grows from under the embroidered cape.
            // Keep the narrow underarm strip behind its raised border.
            if(look==='hydrangea'){
              const covered=side<0?1-ease((dist+51)/235):1-ease((dist-11)/163);
              center.y-=(side<0?46:-19)*covered;
              center.x+=(side<0?40:-24)*covered;
              center.z-=(side<0?107:5)*covered;
            }
          }else{
            if(side>0){
              center.z-=(spec.shoulder?-18:32+(17*blend-43*lift)*rise)*seam;
              center.x+=12*seam;
              center.y-=(spec.shoulder?12:21-11*lift*rise)*seam;
            }
            center.x+=(side<0?41:-99)*rest;
            center.z+=18*rest+(spec.join?24:spec.shoulder?17:10)*lift*rise*ease((spec.end-dist)/104);
          }
          const yaw=-side*(spec.join?lift*(look==='rose'?mix(.73,.078,ease((dir.x*side-.085)/.42)):look==='solstice'?.564:.40)*ease((dist-cap-43)/(79-cap)):0);
          const cc=cos(yaw),ss=sin(yaw);
          if(spec.join){
            const scye=1-ease((dist-cap-39)/164);
            const pull=lift*ease((dist-cap-43)/115)*(1-ease((dist-94)/(spec.join-94)));
            const innerSeam=look==='solstice'?(side<0?31:-14):side>0&&look==='rose'?8:26;
            center.x+=side*(pull*17-scye*innerSeam);
            center.y+=pull*21-scye*11;
            center.z+=pull*6;
            if(side<0)center.z-=21*scye;
          }
          for(let i=start;i<=start+radial;i++){
            const j=i*3,x=raw[j]*cc+raw[j+2]*ss,y=raw[j+1]+dist,z=raw[j+2]*cc-raw[j]*ss;
            p.set(x,y,z).applyQuaternion(q).add(center);
            // The top of a lifted sleeve is pulled over the arm. Its
            // underarm seam is shorter and stays closer to the armpit.
            if(lift>0&&obj!==idle&&!long&&dist>44){
              if(spec.join){
                const bias=26.8*z/max(55,sqrt(x*x+z*z))+.082*side*x+2.6;
                p.addScaledVector(dir,bias*lift*ease((dist-spec.join+148)/147));
              }else if(!spec.shoulder||obj!==rows[0].obj){
                const drift=spec.shoulder?.24:.53;
                p.addScaledVector(dir,(z*drift+.095*x*side+17)*lift*ease((dist-45)/(spec.shoulder?139:179)));
              }
            }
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
              const give=look==='hydrangea'?128+111*ease((reach-1.9)/1.3):128;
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
                path.addScaledVector(dir,d).addScaledVector(inward,radial-excess*ease((d-seam1+give)/give));
              }else if(d>seam1+arc){
                const rem=d-seam1-arc;
                crossway.crossVectors(hinge,fore);
                path.addScaledVector(dir,length).addScaledVector(fore,land+rem)
                  .addScaledVector(crossway,radial-excess*ease((give-rem)/give));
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
                path.z+=((side>0?-59:-17)-(under?(look==='hydrangea'?-9:98):0))*laid;
              }else if(!long){
                path.x+=(side<0?41:-99)*rest;
                path.z+=18*rest;
              }
              p.lerp(path,ease((dist-14)/193));
            }
            if(spec.join&&live&&contact>0&&ca>.08&&dist>0&&obj!==idle){
              // Shorten the whole line of yarn in the crook. Clamping
              // just the hem folds the turned edge back through itself.
              // At fixed lateral coordinates this is a monotone map.
              n.subVectors(p,delta);
              const axial=n.dot(dir),rad=n.dot(inward);
              const factor=clamp(.71+rad*.38/widthRoll);
              const take=min(.68,retreat/(skirtEdge-42))*factor*contact;
              // The double flounce has a wider crown. Start the shortening
              // below the armhole so the top stays in its sewn order.
              const h=axial-42-shoulderRoom;
              const ramp=h>=20?h:h<=-20?0:(h+20)**2/80;
              p.addScaledVector(dir,-take*ramp*ease(dist/64));
            }if(!spec.join&&live&&contact>0&&dist>0&&obj!==idle){
              // Smooth unilateral contact. Within a meridian the
              // displacement and its first derivative are continuous.
              n.subVectors(p,delta);
              const depth=n.dot(dir),rad=n.dot(inward),width=abs(n.dot(hinge));
              const turn=max(0,ca),limit=length-(59-.0026*width*width+turn*rad)/sa;
              const size=min(max(limit*.48,18),spec.bell?137:77);
              const press=depth-limit+size;
              if(press>0&&width<205){
                const shift=press*press/(press+size)*contact*ease((205-width)/81);
                p.addScaledVector(dir,-shift*ease(dist/82));
              }
            }
            // Set the cap below the scallop without folding its upper
            // rows into the deep bend. A monotone change of height in
            // chest space keeps the rings in order from every angle.
            if(look==='hydrangea'&&side>0&&dist<547)
              p.y-=78*(1-ease((-p.y-12)/417))*(1-ease((dist-366)/181));
            if(look==='maple'&&dist<472){
              const pocket=1-ease((dist-307)/165);
              const inside=1-ease((-p.y-31)/305);
              p.y-=(side>0?34:67)*pocket*inside;
              p.z-=(side>0?9:35)*pocket*inside;
            }
            if(casing&&dist>748){
              const seam=ease((dist-748)/143);
              n.subVectors(p,finish).applyQuaternion(correct).add(bound);
              p.lerp(n,seam);
            }
            if(ledge){
              const d=1.6-gapToDesk-p.dot(ledge.normal);
              // Ease the facing against the support without projecting
              // successive rows onto the very same plane.
              if(d>-18)p.addScaledVector(ledge.normal,(d+18)**2/(d+36));
            }
            if(casing?.press&&dist>510&&gapToDesk+p.dot(ledge.normal)<55){
              p.add(restA);casing.press(p);p.sub(restA);
            }
            pos.setXYZ(i,p.x,p.y,p.z);
          }
        }
        if(yoke)yoke.shape(obj,pos,dir,blend,live,length,delta);
        pos.needsUpdate=true;
        geometry.computeVertexNormals();
        const normal=geometry.attributes.normal;
        for(const {start} of rings){
          n.fromBufferAttribute(normal,start).add(p.fromBufferAttribute(normal,start+radial)).normalize();
          normal.setXYZ(start,n.x,n.y,n.z);normal.setXYZ(start+radial,n.x,n.y,n.z);
        }
        if(yoke&&obj===rows[0].obj)yoke.shade(normal);
        normal.needsUpdate=true;
      }
      return yoke?.depth;
    }
    function dispose(){
      rig.removeFromParent();yoke?.dispose();silk.dispose();faille?.dispose();lace?.map.dispose();lace?.dispose();
      for(const {geometry} of rows)geometry.dispose();
    }
    pose(null,null,0,false);
    return {rig,pose,dispose};
  }
  const elbowAllowance=look=>forecuts[look]?forecuts[look][4]*.91+4:42;
  return {cuts,create,rear,body,waist,armholes,waistSide,drape,turnCuff,elbowAllowance};
})();
