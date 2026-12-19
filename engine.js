'use strict';
/* Thalassa — moteur : règles, monde, bots. Temps en ms de jeu (S.gt), n'avance que si la partie tourne. */
const SAVE='thalassa_v3',H=3600,RES=['w','s','a'],RN={w:'bois',s:'pierre',a:'argent'};
const GP={"senat":{"mx":25,"c":[[0,0,0],[5,2,2],[25,12,10],[70,40,29],[152,93,64],[283,186,123],[394,275,176],[525,385,239],[676,519,313],[848,678,399],[1040,862,497],[1254,1075,607],[1490,1316,730],[1747,1588,865],[2027,1890,1014],[2328,2226,1176],[2652,2595,1352],[2999,2998,1542],[3369,3439,1746],[3762,3914,1965],[4178,4428,2199],[4617,4981,2447],[5080,5574,2710],[5567,6208,2989],[6077,6884,3283]],"pop":[1.0,3.0,6.0,9.0,13.0,17.0,21.0,25.0,30.0,35.0,40.0,46.0,52.0,58.0,64.0,70.0,77.0,84.0,91.0,98.0,106.0,113.0,131.0,139.0,147.0],"t":[1,3,5,8,128,316,570,1119,4675,10322,16144,20413,24401,26620,28637,31089,33453,35705,37817,39767,41527,43073,44379,45421,46114],"pts":[110,121,133,146,161,177,195,214,236,259,285,314,345,380,418,459,505,556,612,673,740,814,895,985,1083]},"bois":{"mx":40,"c":[[3,2,1],[10,9,6],[21,20,15],[36,37,27],[55,59,44],[78,86,64],[105,119,89],[135,158,117],[169,202,150],[207,252,188],[248,308,229],[292,369,275],[340,437,325],[391,510,380],[446,590,440],[504,676,503],[566,767,572],[631,865,645],[699,969,722],[771,1079,804],[846,1196,891],[924,1319,982],[1005,1448,1078],[1090,1583,1179],[1178,1725,1285],[1269,1873,1395],[1363,2027,1510],[1461,2188,1630],[1561,2355,1755],[1665,2529,1884],[1772,2710,2019],[1883,2896,2158],[1996,3090,2302],[2112,3290,2451],[2232,3496,2605],[2355,3709,2763],[2481,3929,2927],[2610,4155,3096],[2742,4388,3269],[2877,4628,3448]],"pop":[1.0,2.4,3.9,5.7,7.5,9.4,11.4,13.5,15.6,17.8,20.0,22.3,24.7,27.1,29.5,32.0,34.5,37.1,39.7,42.3,45.0,47.6,50.4,53.1,55.9,58.7,61.5,64.4,67.3,70.2,73.1,76.1,79.1,82.1,85.1,88.2,91.3,94.3,97.4,100.6],"t":[2,3,5,8,33,87,171,373,1764,4572,7258,9435,11612,13064,14515,16408,18416,20525,22745,25073,27508,30051,32699,35453,38312,41276,44345,47517,50793,54172,57655,61240,64927,68716,72607,76599,80692,84886,89181,93576],"pts":[22,24,27,29,32,35,39,43,47,52,57,63,69,76,84,92,101,111,122,145,158,173,189,197,217,238,262,288,317,349,384,422,465,511,562,618,680,748,823,905]},"carriere":{"mx":40,"c":[[1,3,2],[6,10,10],[13,21,24],[24,36,44],[38,55,70],[56,78,103],[77,105,143],[102,135,189],[131,169,242],[164,207,302],[200,248,369],[240,292,443],[284,340,524],[332,391,612],[383,446,708],[439,504,811],[499,566,921],[562,631,1038],[630,699,1163],[702,771,1295],[777,846,1435],[857,924,1582],[941,1005,1737],[1029,1090,1900],[1121,1178,2070],[1217,1269,2247],[1318,1363,2433],[1422,1461,2626],[1531,1561,2826],[1644,1665,3035],[1761,1772,3251],[1883,1883,3476],[2008,1996,3708],[2138,2112,3947],[2272,2232,4195],[2411,2355,4451],[2556,2482,4714],[2701,2610,4986],[2852,2742,5266],[3008,2877,5553]],"pop":[1.0,2.4,3.9,5.7,7.5,9.4,11.4,13.5,15.6,17.8,20.0,22.3,24.7,27.1,29.5,32.0,34.5,37.1,39.7,42.3,45.0,47.6,50.4,53.1,55.9,58.7,61.5,64.4,67.3,70.2,73.1,76.1,79.1,82.1,85.1,88.2,91.3,94.3,97.5,100.6],"t":[2,3,5,8,38,102,201,437,2066,5355,8500,11050,13600,15300,17001,18874,20822,22842,24932,27093,29321,31617,33977,36402,38891,41442,44055,46729,49462,52255,55106,58014,60979,64001,67078,70210,73397,76637,79931,83277],"pts":[22,24,27,29,32,35,39,43,47,52,57,63,69,76,84,92,101,111,122,135,148,163,179,197,217,238,262,288,317,349,384,422,465,511,562,618,680,748,823,905]},"mine":{"mx":40,"c":[[5,2,4],[19,8,14],[40,18,29],[70,32,49],[106,50,72],[150,72,101],[202,98,133],[260,128,169],[325,162,209],[397,200,252],[476,242,300],[562,288,350],[654,338,405],[753,392,462],[858,450,524],[970,512,588],[1088,578,656],[1213,648,727],[1345,722,801],[1482,800,879],[1626,882,960],[1777,968,1043],[1933,1058,1130],[2096,1152,1220],[2265,1250,1313],[2440,1352,1409],[2622,1458,1508],[2809,1568,1610],[3003,1682,1715],[3203,1800,1823],[3408,1922,1934],[3620,2048,2028],[3838,2178,2165],[4062,2312,2284],[4292,2450,2406],[4528,2592,2532],[4770,2738,2660],[5018,2888,2790],[5272,3042,2924],[5532,3200,3060]],"pop":[1.0,2.4,3.9,5.7,7.5,9.4,11.4,13.5,15.6,17.8,20.0,22.3,24.7,27.1,29.5,32.0,34.5,37.1,39.7,42.3,45.0,47.6,50.4,53.1,55.9,58.7,61.5,64.4,67.3,70.2,73.1,76.1,79.1,82.1,85.1,88.2,91.3,94.3,97.5,100.6],"t":[2,3,5,8,58,149,280,578,2552,6065,9627,12514,15402,17328,19253,21088,22969,24897,26870,28885,30942,33040,35177,37352,38700,41815,44100,46420,48775,51164,53585,56037,58522,61039,63585,66161,68767,71403,74066,76758],"pts":[22,24,27,29,32,35,39,43,47,52,57,63,69,76,84,92,101,111,122,135,148,163,179,197,217,238,262,288,317,349,384,422,465,511,562,618,680,748,823,905]},"ferme":{"mx":40,"c":[[0,0,0],[5,4,1],[24,18,5],[64,49,16],[129,104,38],[228,190,74],[304,260,107],[391,341,147],[487,433,195],[593,536,251],[709,650,316],[834,776,389],[969,913,471],[1113,1061,563],[1266,1220,665],[1428,1391,776],[1600,1573,898],[1780,1767,1030],[1970,1972,1172],[2168,2188,1326],[2375,2416,1490],[2591,2655,1667],[2815,2906,1854],[3048,3168,2054],[3290,3442,2265],[3541,3727,2488],[3800,4024,2724],[4067,4332,2973],[4343,4652,3234],[4627,4983,3508],[4920,5326,3795],[5221,5681,4096],[5530,6047,4410],[5847,6425,4738],[6173,6814,5079],[6507,7215,5434],[6849,7628,5803],[7199,8052,6187],[7558,8489,6585],[7924,8936,6998]],"pop":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"t":[1,125,250,315,320,360,1752,3203,6606,12010,16607,20166,23724,26690,29655,33095,36687,40432,44324,48362,52544,56869,61332,65935,70673,75546,80551,85689,90956,96353,101876,107526,113301,119198,125219,131362,137626,144008,150511,157730],"pts":[17,19,21,24,26,30,33,37,42,47,52,58,65,73,82,92,103,115,129,145,162,182,203,228,255,286,320,358,401,449,503,564,631,707,792,887,993,1113,1246,1396],"pm":[114,121,134,152,175,206,245,291,343,399,458,520,584,651,720,790,863,938,1015,1094,1174,1257,1341,1426,1514,1602,1693,1785,1878,1973,2070,2168,2267,2368,2470,2573,2678,2784,2891,3000]},"entrepot":{"mx":35,"c":[[0,0,0],[10,15,4],[37,58,18],[115,180,60],[242,381,130],[426,670,235],[674,1059,379],[826,1297,473],[987,1552,576],[1159,1821,686],[1340,2105,803],[1529,2403,928],[1727,2714,1060],[1933,3037,1199],[2146,3373,1344],[2368,3721,1496],[2596,4080,1654],[2832,4450,1819],[3074,4831,1990],[3324,5223,2167],[3580,5625,2349],[3842,6037,2538],[4110,6459,2732],[4385,6891,2933],[4666,7332,3138],[4953,7783,3349],[5245,8242,3566],[5543,8710,3788],[5847,9188,4015],[6156,9674,4247],[6470,10168,4485],[6790,10671,4728],[7116,11182,4975],[7446,11701,5228],[7781,12228,5486]],"pop":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"t":[1,3,5,8,114,290,541,1101,4789,11175,17738,23059,28380,31928,35475,38407,41380,44394,47447,50536,53662,56823,60016,63241,66497,69784,73100,76444,79816,83215,86639,90089,93565,97064,100587],"pts":[15,17,19,21,24,28,32,36,41,47,54,62,70,80,92,105,120,136,156,178,203,231,264,301,343,391,446,509,580,661,754,860,960,1118,1274],"cap":[300,711,1185,1706,2267,2862,3487,4140,4818,5518,6241,6984,7746,8526,9324,10138,10969,11815,12675,13550,14439,15341,16257,17185,18125,19077,20041,21016,22003,23000,24008,25026,26055,27093,28142]},"caserne":{"mx":30,"c":[[70,20,40],[163,64,116],[267,125,217],[380,203,338],[499,294,477],[623,399,632],[752,516,801],[885,644,984],[1022,785,1179],[1162,935,1387],[1305,1097,1606],[1451,1268,1837],[1600,1450,2077],[1751,1641,2329],[1905,1841,2590],[2061,2051,2860],[2219,2269,3140],[2380,2497,3429],[2542,2732,3727],[2706,2977,4033],[2872,3230,4348],[3040,3490,4671],[3209,3759,5002],[3380,4036,5341],[3553,4321,5687],[3727,4614,6041],[3903,4914,6403],[4080,5221,6771],[4258,5536,7147],[4438,5859,7531]],"pop":[1.0,2.5,4.2,6.1,8.1,10.3,12.5,14.9,17.4,20.0,22.6,25.3,28.1,30.9,33.8,36.8,39.8,42.8,46.0,49.1,52.3,55.6,58.9,62.3,65.7,69.1,72.6,76.1,79.6,83.2],"t":[634,1508,2504,3588,4742,5956,7222,8534,9888,11280,12706,14167,15657,17178,18725,20298,21896,23517,25162,26828,28515,30223,31950,33695,35459,37241,39040,40855,42688,44535],"pts":[33,37,41,46,51,57,64,71,79,88,98,109,122,136,152,169,189,211,235,263,293,327,365,407,454,506,565,630,703,784]},"academie":{"mx":36,"c":[[100,200,120],[231,429,276],[378,670,448],[535,919,633],[701,1175,828],[874,1435,1030],[1053,1701,1240],[1238,1970,1455],[1428,2242,1676],[1622,2518,1902],[1820,2796,2132],[2022,3077,2367],[2228,3360,2606],[2437,3646,2848],[2649,3933,3094],[2864,4222,3343],[3082,4514,3595],[3303,4807,3850],[3526,5101,4109],[3752,5397,4369],[3980,5695,4633],[4210,5994,4899],[4443,6294,5167],[4678,6596,5438],[4915,6899,5711],[5154,7203,5986],[5394,7508,6264],[5637,7815,6543],[5882,8122,6824],[6128,8431,7108],[6376,8740,7393],[6626,9051,7680],[6877,9363,7969],[7130,9675,8260],[7385,9989,8552],[7641,10303,8846]],"pop":[3.0,6.0,9.0,12.0,15.0,18.0,21.0,24.0,27.0,30.0,33.0,36.0,39.0,42.0,45.0,48.0,51.0,54.0,57.0,60.0,63.0,66.0,69.0,72.0,75.0,78.0,81.0,84.0,87.0,90.0,93.0,96.0,99.0,102.0,105.0,108.0],"t":[107,509,1266,2419,3997,6024,8522,11508,15000,19013,23799,26533,29326,32172,35070,38016,41009,44046,47126,50246,53407,56603,59838,63108,66411,69748,73117,76518,79949,83410,86900,90418,93964,97536,101135,104760],"pts":[67,75,84,94,106,118,133,149,166,186,209,234,262,293,328,368,412,461,517,579,648,726,813,911,1020,1142,1279,1433,1605,1798,2013,2255,2525,2829,3168,3548]},"marche":{"mx":30,"c":[[50,20,5],[139,61,20],[254,119,44],[389,189,78],[541,271,121],[709,364,174],[891,468,236],[1085,581,307],[1292,703,388],[1510,834,477],[1739,973,577],[1978,1120,685],[2226,1275,803],[2485,1438,930],[2752,1608,1066],[3027,1785,1211],[3312,1970,1365],[3604,2161,1529],[3904,2358,1702],[4212,2563,1884],[4527,2773,2075],[4850,2991,2275],[5180,3214,2484],[5517,3443,2703],[5860,3679,2930],[6211,3920,3167],[6567,4167,3412],[6930,4420,3667],[7300,4679,3931],[7676,4943,4204]],"pop":[2.0,4.3,6.7,9.2,11.7,14.4,17.0,19.7,22.4,25.2,28.0,30.8,33.6,36.5,39.3,42.2,45.1,48.1,51.0,54.0,56.9,59.9,62.9,66.0,69.0,72.0,75.1,78.1,81.2,84.3],"t":[25,158,477,1062,2006,3418,5432,8217,11988,17026,22034,25326,28786,32411,36192,40130,44217,48452,52830,57349,62005,66796,71721,76775,81956,87264,92696,98250,103923,109716],"pts":[108,117,126,136,147,159,171,185,200,216,233,252,272,294,317,343,370,400,432,466,503,544,587,634,685,740,799,863,932,1006]},"port":{"mx":30,"c":[[400,200,100],[746,394,214],[1075,587,335],[1393,775,459],[1703,968,587],[2006,1158,718],[2305,1347,850],[2599,1535,985],[2890,1723,1121],[3177,1910,1259],[3462,2097,1398],[3744,2284,1539],[4024,2470,1680],[4301,2656,1823],[4577,2842,1967],[4850,3027,2111],[5122,3213,2257],[5393,3398,2403],[5662,3583,2551],[5929,3767,2699],[6195,3952,2847],[6460,4136,2997],[6724,4320,3147],[6986,4504,3298],[7248,4688,3449],[7508,4872,3601],[7768,5056,3754],[8026,5239,3907],[8284,5422,4061],[8540,5605,4215]],"pop":[4,8,12,16,20,24,28,32,36,40,44,48,52,56,60,64,68,72,76,80,84,88,92,96,100,104,108,112,116,120],"t":[95,408,956,1749,2794,4097,5664,7497,9601,11979,14780,19271,17762,19271,20790,22320,23859,25407,26923,28529,30029,31608,33270,34831,36466,38074,38074,41308,42934,44565],"pts":[66,73,80,88,97,106,117,129,141,156,171,188,207,228,251,276,303,334,367,404,444,488,537,591,650,715,787,865,952,1047]},"temple":{"mx":30,"c":[[25,45,30],[94,146,105],[193,291,221],[331,475,374],[804,1110,898],[1413,1893,1564],[2152,2811,2367],[3021,3858,3301],[3345,4190,3636],[3664,4511,3964],[3979,4822,4286],[4290,5125,4603],[4598,5420,4916],[4902,5709,5224],[5203,5991,5528],[5502,6268,5828],[5798,6540,6125],[6092,6807,6419],[6384,7069,6710],[6674,7328,6998],[6961,7582,7284],[7247,7833,7567],[7531,8081,7848],[7814,8325,8127],[8094,8566,8404],[8374,8805,8678],[8652,9041,8951],[8928,9274,9222],[9203,9504,9491],[9477,9733,9759]],"pop":[5.0,10.0,15.0,20.0,25.0,30.0,35.0,40.0,45.0,50.0,55.0,60.0,65.0,70.0,75.0,80.0,85.0,90.0,95.0,100.0,105.0,110.0,115.0,120.0,125.0,130.0,135.0,140.0,145.0,150.0],"t":[200,305,310,315,320,360,1746,3990,8337,17101,29293,41960,53836,66503,79170,85242,91370,97550,103780,110057,116380,122747,129156,135606,142095,148622,155184,161783,168416,175082],"pts":[216,233,252,272,294,317,343,370,400,432,466,504,544,587,634,685,740,799,863,932,1007,1087,1174,1268,1370,1479,1598,1725,1863,2013]},"grotte":{"mx":10,"c":[[200,400,700],[492,800,1306],[834,1200,1882],[1213,1600,2438],[1621,2000,2980],[2054,2400,3511],[2510,2800,4034],[2986,3200,4549],[3480,3600,5057],[3991,4000,5560]],"pop":[3.0,4.2,5.2,6.0,6.7,7.3,7.9,8.5,9.0,9.5],"t":[37,205,556,1127,1949,3050,4453,6182,8256,10694],"pts":[60,72,86,104,124,149,179,205,248,300]},"muraille":{"mx":25,"c":[[400,350,200],[400,700,429],[400,1050,670],[400,1400,919],[400,1750,1175],[400,2100,1435],[400,2450,1701],[400,2800,1970],[400,3150,2242],[400,3500,2518],[400,3850,2796],[400,4200,3077],[400,4550,3360],[400,4900,3646],[400,5250,3933],[400,5600,4222],[400,5950,4514],[400,6300,4807],[400,6650,5101],[400,7000,5397],[400,7350,5695],[400,7700,5994],[400,8050,6294],[400,8400,6596],[400,8750,6899]],"pop":[2.0,4.5,7.2,10.0,12.9,16.0,19.1,22.3,25.6,28.9,32.3,35.7,39.2,42.7,46.3,49.9,53.5,57.2,60.9,64.6,68.4,72.2,76.0,79.8,83.7],"t":[80,395,1003,1945,3249,4942,7045,9577,12557,16000,20123,22532,25003,27533,30116,32752,35437,38170,40950,43774,46641,49549,52496,55482,58506],"pts":[34,38,42,47,53,59,66,74,83,93,104,117,131,147,164,184,206,231,258,289,324,363,407,455,510]}};
const GPROD=[7, 8, 12, 18, 24, 30, 37, 43, 51, 58, 66, 73, 81, 89, 98, 106, 114, 123, 132, 141, 150, 159, 168, 178, 187, 197, 206, 216, 226, 236, 246, 256, 266, 276, 286, 297, 307, 318, 328, 339, 350],GSEN=[100.0, 98.6, 97.0, 95.3, 93.5, 91.5, 89.5, 87.4, 85.2, 83.0, 80.8, 78.5, 76.1, 73.7, 71.2, 68.5, 66.1, 63.6, 62.0, 58.4, 56.1, 53.7, 50.2, 47.6, 45.0],GUNIT=[100.0, 99.0, 97.9, 96.7, 95.4, 94.1, 92.8, 91.5, 90.1, 88.8, 87.4, 86.0, 84.6, 83.2, 81.8, 80.3, 78.9, 77.4, 76.0, 74.5, 73.0, 71.5, 70.0, 68.5, 67.0, 65.5, 64.0, 61.7, 60.9, 59.4],GWALL=[3.7, 7.5, 11.4, 15.5, 19.7, 24.1, 28.5, 33.3, 38.0, 43.0, 48.1, 53.5, 59.0, 64.7, 70.5, 76.7, 82.9, 89.5, 96.2, 103.3, 110.4, 117.9, 125.6, 133.6, 141.9];
const BLD={
senat:{n:'Sénat',rq:null,d:'Cœur politique de la cité : chaque niveau accélère les constructions.'},
bois:{n:'Camp de bûcherons',d:'Produit du bois.'},
carriere:{n:'Carrière',rq:{senat:1},d:'Produit de la pierre.'},
mine:{n:"Mine d'argent",d:"Produit des pièces d'argent."},
ferme:{n:'Ferme',d:'Nourrit la population : bâtiments et soldats en consomment. Chaque niveau donne aussi 10 miliciens (250 au plus).'},
entrepot:{n:'Entrepôt',d:'Augmente la capacité de stockage ; sa cachette met 100 de chaque ressource par niveau à l’abri des pillards.'},
caserne:{n:'Caserne',rq:{senat:2,ferme:3,mine:1},d:"Forme l'infanterie et la cavalerie ; chaque niveau accélère l'entraînement."},
academie:{n:'Académie',rq:{senat:8,ferme:6,caserne:5},d:'Chaque niveau donne 4 points de recherche et débloque de nouvelles recherches.'},
marche:{n:'Agora',rq:{senat:3,entrepot:5},d:'Commerce : 500 de capacité marchande par niveau.'},
port:{n:'Port',rq:{senat:14,bois:15,mine:10},d:'Construit les navires ; chaque niveau accélère les chantiers navals.'},
temple:{n:'Temple',rq:{senat:1,carriere:1},d:'Génère la faveur du dieu protecteur de la cité.'},
grotte:{n:'Grotte',rq:{senat:10,entrepot:7,marche:4},d:"On y dépose de l’argent, sans pouvoir le reprendre. Cet argent paie vos espions et protège la cité : un espion ennemi échoue s’il a reçu moins d’argent que n’en contient votre grotte. Capacité : 1 000 par niveau, illimitée au niveau 10."},
muraille:{n:'Muraille',rq:{caserne:3},d:'Augmente la défense de base et la défense des troupes terrestres de la cité.'}};
for(const b in BLD){BLD[b].mx=GP[b].mx;BLD[b].pop=GP[b].pop[GP[b].mx-1]>0?1:0}
const SPB={thermes:{n:'Thermes',sl:0,d:'+10 % de population.'},bibli:{n:'Bibliothèque',sl:0,d:'+12 points de recherche.'},phare:{n:'Phare',sl:0,d:'+15 % de vitesse des navires.'},theatre:{n:'Théâtre',sl:0,d:'Permet les représentations théâtrales (+1 culture).'},
tour:{n:'Tour',sl:1,d:'+10 % de défense terrestre.'},statue:{n:'Statue divine',sl:1,d:'+50 % de faveur générée.'},oracle:{n:'Oracle',sl:1,d:'Révèle la composition des attaques entrantes.'},comptoir:{n:'Comptoir',sl:1,d:'Double la capacité marchande et améliore les échanges avec les villages.'}};
const SPCOST={thermes:[9000,6000,9000],bibli:[9500,7500,7000],phare:[6000,10000,8000],theatre:[8000,8000,8000],tour:[8000,10000,6000],statue:[6000,9000,7500],oracle:[6500,7000,9500],comptoir:[9000,8000,7000]},SPC=[9000,9000,9000],SPQ=21,SPQL=24,SPPOP=60,SPPTS=500;
const spCost=k=>SPCOST[k]||SPC,spSen=k=>SPB[k].sl?SPQ:SPQL;
const RS={
frondeur:{n:'Frondeur',a:1,rp:4,c:[300,500,200],u:1},archer:{n:'Archer',a:1,rp:8,c:[550,100,400],u:1},garde:{n:'Garde civique',a:1,rp:3,c:[400,300,300],d:'+5 miliciens par niveau de ferme (375 au plus).'},
hoplite:{n:'Hoplite',a:4,rp:8,c:[600,200,850],u:1},diplo:{n:'Diplomatie',a:4,rp:3,c:[100,400,200],d:'+15 % de ressources demandées aux villages.'},meteo:{n:'Météorologie',a:4,rp:4,c:[2500,1700,6500],d:'Troupes terrestres 10 % plus rapides.'},
crypto:{n:'Espionnage',a:7,rp:3,c:[900,900,1100],d:'Vos espions sont 20 % plus forts.'},butin:{n:'Butin',a:7,rp:3,c:[1200,1200,1200],d:'8 offres au lieu de 4 dans les villages.'},ceram:{n:'Céramique',a:7,rp:4,c:[700,1500,900],d:'+2 500 de capacité d’entrepôt.'},
cavalier:{n:'Cavalier',a:10,rp:8,c:[1400,700,1800],u:1},architecture:{n:'Architecture',a:10,rp:6,c:[1900,2100,1300],d:'−15 % sur le coût des bâtiments.'},formateur:{n:'Formateur',a:10,rp:4,c:[800,1300,1600],d:'Caserne 10 % plus rapide.'},
colon:{n:'Navire colonisateur',a:13,rp:0,c:[7500,7500,9500],u:1},bireme:{n:'Birème',a:13,rp:8,c:[2800,1300,2200],u:1},grue:{n:'Grue',a:13,rp:4,c:[3000,1800,1400],d:'Constructions 10 % plus rapides.'},charpentier:{n:'Charpentier',a:13,rp:6,c:[5000,2000,3900],d:'Port 10 % plus rapide.'},
char:{n:'Char',a:16,rp:8,c:[3700,1900,2800],u:1},galere:{n:'Bateau-feu',a:16,rp:8,c:[4400,2000,2400],u:1},conscription:{n:'Conscription',a:16,rp:4,c:[3800,4200,6000],d:'−10 % sur le coût des unités terrestres.'},
brulot:{n:'Brûlot',a:19,rp:8,c:[5300,2600,2700],u:1},catapulte:{n:'Catapulte',a:19,rp:8,c:[5500,2900,3600],u:1},crypt:{n:'Cryptographie',a:19,rp:6,c:[2500,3000,5100],d:'Les espions ennemis ont 10 % de mal en plus.'},demo:{n:'Démocratie',a:19,rp:6,c:[3100,3100,4100],d:'Un siège contre vos cités dure 10 % de plus.'},
rapide:{n:'Transport rapide',a:22,rp:8,c:[6500,2800,3200],u:1},charrue:{n:'Charrue',a:22,rp:4,c:[3000,3300,2100],d:'+200 habitants à la ferme.'},couchettes:{n:'Couchettes',a:22,rp:6,c:[8900,5200,7800],d:'Chaque transport emporte 6 unités de plus.'},
leger:{n:'Trière',a:25,rp:8,c:[6500,3800,4700],u:1},phalange:{n:'Phalange',a:25,rp:9,c:[4000,4000,15000],d:'+10 % de défense terrestre.'},maths:{n:'Mathématiques',a:25,rp:6,c:[7100,4400,8600],d:'−10 % sur le coût des navires.'},
perce:{n:'Percée',a:25,rp:6,c:[8000,8000,9000],d:'Mode « attaque percée » : vos navires de guerre comptent moitié moins, mais si la flotte est battue, une partie des transports débarque quand même.'},belier:{n:'Bélier',a:28,rp:10,c:[7900,9200,14000],d:'+10 % de force pour vos navires.'},cartographie:{n:'Cartographie',a:28,rp:8,c:[10000,6700,12500],d:'Navires 10 % plus rapides.'},conquete:{n:'Conquête',a:28,rp:0,c:[12000,12000,16000],d:'Indispensable pour assiéger une cité avec un colonisateur.'},
grele:{n:'Grêle de pierres',a:31,rp:4,c:[8500,5900,6600],d:'Après une victoire, chaque catapulte survivante donne 10 % de chances de détruire un niveau de bâtiment.'},pilleur:{n:'Pillage du temple',a:31,rp:6,c:[9200,5300,10000],d:'Chaque créature divine victorieuse rapporte 5 de faveur.'},selection:{n:'Sélection divine',a:31,rp:10,c:[10000,8000,12000],d:'Créatures divines 10 % plus fortes.'},
expe:{n:'Expérience de combat',a:34,rp:6,c:[9800,11400,14200],d:'+10 % de vos pertes en points de combat.'},vin:{n:'Vin fort',a:34,rp:4,c:[8000,6500,11000],d:'Fêtes et jeux durent un sixième de temps en moins.'},voile:{n:'Mise à la voile',a:34,rp:8,c:[13000,9700,15500],d:'Colonisateurs 10 % plus rapides.'}};
const hasRs=(c,k)=>!!c&&(c.o===S.pid?!!(c.rs&&c.rs[k]):(c.b.academie|0)>=RS[k].a);
const UN={
epee:{n:'Porte-épée',l:1,a:5,at:'c',d:[14,8,30],c:[95,0,85],p:1,t:1080,v:88,cap:16,rq:['caserne',1]},
archer:{n:'Archer',l:1,a:8,at:'j',d:[7,25,13],c:[120,0,75],p:1,t:140,v:120,cap:24,rq:['caserne',1],rs:'archer'},
frondeur:{n:'Frondeur',l:1,a:23,at:'j',d:[7,8,2],c:[55,100,40],p:1,t:1200,v:154,cap:8,rq:['caserne',1],rs:'frondeur'},
hoplite:{n:'Hoplite',l:1,a:16,at:'t',d:[18,12,7],c:[0,75,150],p:1,t:1380,v:66,cap:8,rq:['caserne',1],rs:'hoplite'},
cavalier:{n:'Cavalier',l:1,a:60,at:'c',d:[18,1,24],c:[240,120,360],p:3,t:4320,v:242,cap:72,rq:['caserne',10],rs:'cavalier'},
char:{n:'Char',l:1,a:56,at:'t',d:[76,16,56],c:[200,440,320],p:4,t:600,v:180,cap:64,rq:['caserne',15],rs:'char'},
catapulte:{n:'Catapulte',l:1,a:100,at:'j',d:[30,30,30],c:[700,700,700],p:15,t:1200,v:40,cap:0,rq:['caserne',15],rs:'catapulte'},
transport:{n:'Navire de transport',l:0,a:0,d:0,hold:26,c:[500,500,400],p:7,t:9600,v:88,rq:['port',1]},
rapide:{n:'Transport rapide',l:0,a:0,d:0,hold:10,c:[800,0,400],p:5,t:7200,v:165,rq:['port',1],rs:'rapide'},
bireme:{n:'Birème',l:0,a:24,d:160,c:[800,700,180],p:8,t:600,v:220,rq:['port',1],rs:'bireme'},
galere:{n:'Bateau-feu',l:0,a:200,d:60,c:[1300,300,800],p:10,t:700,v:260,rq:['port',1],rs:'galere'},
colon:{n:'Navire colonisateur',l:0,a:0,d:0,c:[10000,10000,10000],p:170,t:64800,v:33,rq:['port',10],rq2:['senat',10],rs:'colon'},
leger:{n:'Trière',l:0,a:80,d:80,c:[450,350,250],p:5,t:350,v:340,rq:['port',3],rs:'leger'},
brulot:{n:'Brûlot',l:0,a:20,d:1,fire:1,c:[500,750,150],p:8,t:4000,v:55,rq:['port',1],rs:'brulot'},
aigle:{n:'Aigle de foudre',l:1,a:295,at:'j',d:[105,70,1],c:[2000,500,1700],fav:85,g:'zeus',p:14,t:12600,v:308,cap:340,rq:['temple',4],fly:1},
cyclope:{n:'Cyclope',l:1,a:650,at:'c',d:[750,330,640],c:[2500,1050,5450],fav:180,g:'zeus',p:30,t:27000,v:110,cap:480,rq:['temple',10]},
hippocampe:{n:'Hippocampe',l:0,a:180,d:170,c:[1700,1300,2200],fav:110,g:'poseidon',p:16,t:14400,v:242,rq:['temple',5]},
serpent:{n:'Serpent des abysses',l:0,a:1310,d:1400,c:[6750,3500,4750],fav:300,g:'poseidon',p:50,t:45000,v:88,rq:['temple',12]},
taureau:{n:'Taureau sacré',l:1,a:180,at:'c',d:[700,700,100],c:[2900,1500,1600],fav:120,g:'hera',p:20,t:18000,v:176,cap:240,rq:['temple',5]},
griffon:{n:'Griffon',l:1,a:900,at:'t',d:[320,330,100],c:[4100,2100,5200],fav:230,g:'hera',p:35,t:31500,v:198,cap:350,rq:['temple',12],fly:1},
centaure:{n:'Centaure',l:1,a:134,at:'j',d:[195,585,80],c:[2300,400,900],fav:70,g:'athena',p:12,t:10800,v:198,cap:200,rq:['temple',5]},
colosse:{n:'Colosse de bronze',l:1,a:210,at:'c',d:[825,300,1575],c:[1950,2350,4700],fav:180,g:'athena',p:30,t:27000,v:44,cap:240,rq:['temple',10]},
bete:{n:'Bête sauvage',l:1,a:0,at:'c',d:[30,24,36],c:[0,0,0],p:1,t:1,v:1,cap:0,rq:['senat',99],npc:1}};
const UK=()=>Object.keys(UN).filter(k=>!UN[k].npc);
const ATN={c:'contondant',t:'tranchant',j:'de jet'};
const GODS={
zeus:{n:'Zeus',pw:{signe:{n:'Char de l’Olympe',c:50,tg:'own',d:'Un char descend du ciel et rejoint une de vos cités.'},
 foudre:{n:'Foudre',c:200,tg:'enemy',d:'La foudre frappe une cité ennemie : un bâtiment au hasard perd un niveau. Demande au moins 4 niveaux de temple de Zeus dans votre empire.'},
 vent:{n:'Souffle de Zeus',c:250,tg:'out',d:'Sur une de vos attaques en route : ses navires gagnent 10 % de force.'},
 colere:{n:'Courroux de Zeus',c:300,tg:'in',d:'Sur une attaque ennemie en route : 10 à 30 % de ses troupes terrestres sont foudroyées.'}}},
poseidon:{n:'Poséidon',pw:{maree:{n:'Bois flotté',c:25,tg:'self',d:'La mer dépose 800 bois sur les rives de la cité.'},
 appel:{n:'Appel des flots',c:60,tg:'self',dur:12,fx:'appel',d:'Pendant {T}, les navires mis en chantier dans la cité sont construits deux fois plus vite.'},
 seisme:{n:'Séisme',c:350,tg:'enemy',d:'La terre s’ouvre sous une cité ennemie : ses remparts perdent 1 à 3 niveaux.'},
 tempete:{n:'Tempête',c:280,tg:'in',d:'Sur une attaque ennemie en route : 10 à 30 % de sa flotte de guerre sombre (les transports sont épargnés). Cumulable.'}}},
hera:{n:'Héra',pw:{moisson:{n:'Noces',c:30,tg:'self',d:'Les invités offrent 200 bois, 200 pierre et 200 argent à la cité.'},
 satisf:{n:'Douceur d’Héra',c:120,tg:'self',dur:12,fx:'sat',d:'Pendant {T}, la production de base de bois, de pierre et d’argent augmente de 50 %.'},
 ferveur:{n:'Fécondité',c:80,tg:'self',dur:12,fx:'naiss',d:'Pendant {T}, les troupes terrestres mises en formation dans la cité sont recrutées deux fois plus vite.'},
 nostalgie:{n:'Mal du pays',c:140,tg:'in',d:'Sur une attaque ennemie en route : ses troupes terrestres et navales perdent 10 % de force.'}}},
athena:{n:'Athéna',pw:{protectrice:{n:'Levée de volontaires',c:60,tg:'self',d:'Cinq soldats terrestres pris au hasard rejoignent la cité.'},
 sagesse:{n:'Œil de la chouette',c:140,tg:'in',d:'Sur une attaque ennemie en route : vous découvrez sa composition exacte.'},
 egide:{n:'Égide',c:130,tg:'self',dur:12,fx:'prot',d:'Pendant {T}, aucun pouvoir divin, bénéfique ou non, ne peut toucher la cité.'},
 force:{n:'Ardeur héroïque',c:200,tg:'selfout',d:'+10 % de force aux troupes terrestres et mythiques pour la prochaine bataille : en défense de la cité, ou sur une de vos attaques en route.'}}}};
const DIFF={easy:{n:'Facile',prod:.8,think:1.6,agg:.4,noise:.4,sup:.2,pcd:12,pmax:1,drift:.3,smart:0},
normal:{n:'Normal',prod:1,think:1,agg:1,noise:.25,sup:.6,pcd:6,pmax:2,drift:.6,smart:.6},
hard:{n:'Difficile',prod:1.3,think:.6,agg:1.7,noise:.1,sup:1,pcd:2.5,pmax:4,drift:1,smart:1}};
// échelle 1 à 10 : 3 = Facile, 5 = Normal, 8 = Difficile ; les autres niveaux sont interpolés
const DLV={1:{prod:.6,think:2.2,agg:.15,noise:.5,sup:.05,pcd:20,pmax:1,drift:.2,smart:0},3:DIFF.easy,5:DIFF.normal,8:DIFF.hard,10:{prod:1.65,think:.4,agg:2.4,noise:.03,sup:1,pcd:1.5,pmax:6,drift:1.3,smart:1},11:{prod:1.9,think:.35,agg:2.6,noise:0,sup:1,pcd:1.2,pmax:7,drift:1.4,smart:1}};
const DLN=['','Très facile','Très facile','Facile','Assez facile','Normal','Soutenu','Exigeant','Difficile','Très difficile','Impitoyable','Tricheurs'];
const dKey=l=>l<=3?'easy':l>=8?'hard':'normal',diffLv=x=>x&&x.lv?x.lv:{easy:3,hard:8}[x&&x.diff]||5;
function DFl(l=diffLv(S)){l=Math.max(1,Math.min(11,Math.round(+l||5)));const ks=[1,3,5,8,10,11];let i=0;while(ks[i+1]<l)i++;const a=ks[i],b=ks[i+1],t=(l-a)/(b-a),A=DLV[a],B=DLV[b],o={n:DLN[l]+' ('+l+(l>10?'':'/10')+')',lv:l};
 for(const k in DLV[1])o[k]=A[k]+(B[k]-A[k])*t;o.pmax=Math.round(o.pmax);return o}
const DCL=v=>Math.max(1,Math.min(10,Math.round(+v||5)));
function dset(x=S){if(!x)return{agg:5,sk:5,act:5,ch:0};if(!x.dset){const l=diffLv(x);x.dset={agg:DCL(l),sk:DCL(l),act:DCL(l),ch:l>10?1:0}}return x.dset}
function dsSet(o){const d=dset();for(const k of ['agg','sk','act'])if(o[k]!=null)d[k]=DCL(o[k]);if(o.ch!=null)d.ch=o.ch?1:0;S.lv=Math.round((d.agg+d.sk+d.act)/3);S.diff=dKey(Math.round((d.agg+d.sk)/2))}
const pacP=a=>.5-.42*(a-1)/9,dsT=l=>(l-1)/9,dsMid=t=>1-Math.abs(2*t-1);
function dsW(k,l){const t=dsT(l),w=k=='sk'?[.85-.77*t,.12+.35*dsMid(t),.03+.77*t]:[.8-.72*t,.18+.3*dsMid(t),.02+.66*t],z=w[0]+w[1]+w[2];return w.map(x=>x/z)}
function dsDraw(k,l){const w=dsW(k,l),u=Math.random(),i=u<w[0]?0:u<w[0]+w[1]?1:2;return k=='sk'?[rnd(.02,.25),rnd(.35,.65),rnd(.75,1)][i]:[rnd(.1,.45),rnd(1,4),rnd(12,18)][i]}
const pc=x=>Math.round(x*100)+' %',DSTX={agg:a=>'≈ '+pc(pacP(a))+' de pacifiques',sk:s=>(w=>'≈ '+pc(w[0])+' de noobs · '+pc(w[1])+' de moyens · '+pc(w[2])+' de goats')(dsW('sk',s)),act:a=>(w=>'≈ '+pc(w[0])+' d’inactifs (moins de 30 min/jour) · '+pc(w[1])+' de réguliers (1 à 4 h) · '+pc(w[2])+' de no life (12 à 18 h)')(dsW('act',a))};
function DF(l){if(l!=null)return DFl(l);const d=dset(),A=DFl(d.agg),K=DFl(d.sk),T=DFl(d.act),o={lv:Math.round((d.agg+d.sk+d.act)/3),agg:A.agg,pcd:A.pcd,pmax:A.pmax,drift:A.drift,prod:K.prod*(d.ch?1.1:1),noise:K.noise,sup:K.sup,smart:K.smart,think:T.think};
 o.n='Bots '+d.agg+'/'+d.sk+'/'+d.act+(d.ch?' +or':'');o.full='Agressivité '+d.agg+' · Niveau '+d.sk+' · Activité '+d.act+(d.ch?' · Triche':'');return o}
const PERS={
conq:{n:'Conquérant',agg:1.6,b:{caserne:1.3,port:1,muraille:.5},mix:{frondeur:3,hoplite:3,cavalier:3,char:2,catapulte:.2,transport:2.2,galere:2,epee:1,archer:1,bireme:1,leger:1}},
batis:{n:'Bâtisseur',agg:.5,b:{caserne:.7,port:.7,muraille:1},mix:{epee:3,archer:3,hoplite:1,bireme:2,transport:1,frondeur:1}},
march:{n:'Marchand',agg:.6,b:{caserne:.8,port:1,muraille:.8,marche:1.5},mix:{epee:2,archer:2,hoplite:2,bireme:3,transport:1,frondeur:1,galere:1,leger:1,brulot:.5}},
garde:{n:'Gardien',agg:.8,b:{caserne:1,port:.9,muraille:1.4},mix:{epee:3,archer:3,char:1,bireme:3,hoplite:2,frondeur:1,transport:1,brulot:1}}};
const ST={war:'Guerre',neutral:'Neutre',peace:'Paix',ally:'Alliance',pact:'Pacte'};
const BOTN=['Démétrios','Kallias','Théano','Lysandra','Phokion','Néarque','Myrtis','Alkibia','Xénon','Aspasie','Kléon','Ione','Thrasybule','Doris','Hippias','Korinna','Mélas','Phèdre','Agis','Daphné','Timon','Elpis','Lykos','Nikaia','Pausanias','Rhéa','Sostratos','Thaïs','Ariston','Zénobie'];
const EPI=['de Milet','de Corinthe','d’Argos','de Thèbes','de Rhodes','de Naxos','de Samos','d’Égine','de Mégare','de Délos','de Chios','de Lesbos','de Paros','d’Éphèse','de Sparte','d’Athènes','de Cnossos','de Pylos','de Mycènes','d’Olympie','de Syracuse','de Cyrène'];
const ALP=['Ligue','Symmachie','Koinon','Confédération','Pacte','Fraternité'];
const botName=k=>k<BOTN.length?BOTN[k]:BOTN[k%BOTN.length]+' '+EPI[(Math.floor(k/BOTN.length)-1)%EPI.length]+(k>=BOTN.length*(EPI.length+1)?' '+(Math.floor(k/BOTN.length/(EPI.length+1))+1):'');
const BN2=['Achille','Ajax','Andromaque','Antigone','Ariane','Callisto','Cassandre','Castor','Céphée','Chloé','Cléomène','Danaé','Diomède','Électre','Évandre','Galatée','Hector','Hélios','Hermione','Iason','Ismène','Léandre','Léonidas','Médon','Ménélas','Néoptolème','Nestor','Orion','Oreste','Pélops','Pénélope','Périclès','Philon','Phryné','Polyxène','Priam','Sappho','Thalès','Thémis','Ulysse','Xanthippe','Zéphyr'];
const TAG1=['Spartiate','Hoplite','Trireme','Poseidon','Kraken','Olympien','Minotaure','Pegase','Cyclope','Titan','Hydre','Phalange','Argonaute','Sirene','Chimere','Centaure','Oracle','Corsaire','Aigle','Loup'];
const TAG2=['Noir','Doré','Rouge','Fou','Sage','du73','Royal','Eternel','Sauvage','Rusé'];
// pseudos à la manière des joueurs francophones : mot + département, préfixes, majuscules collées…
const PSW=['loup','faucon','ombre','dragon','chevalier','barbare','guerrier','titan','corsaire','spartiate','hoplite','zeus','hades','ares','kronos','poseidon','athena','apollon','hermes','achille','ulysse','leonidas','pegase','phenix','kraken','viking','gladiateur','centurion','tigre','aigle','lion','sphinx','minotaure','cyclope','medusa','hydre','triton','nemesis','orion','atlas'];
const PSA=['Dark','Lord','Mr','King','Sir','Le','Captain','Little','Big','Mister','Saint','Docteur','Black','Red'];
const DEP=()=>pick(['13','33','59','62','69','75','77','83','92','93','06','31','44','57','67','74','971','2A','01','38']);
const cap1=w=>w[0].toUpperCase()+w.slice(1);
function psName(){const w=pick(PSW),r=Math.random();
 if(r<.22)return w+DEP();if(r<.36)return pick(PSA)+(Math.random()<.5?' ':'')+cap1(w);if(r<.46)return cap1(w)+'-du-'+DEP();if(r<.56)return 'xX'+cap1(w)+'Xx';
 if(r<.66)return cap1(w)+(rnd(1,9999)|0);if(r<.74)return cap1(w)+pick(['Noir','Fou','Sage','Rusé','Royal','Eternel','DuNord','DesMers','Solitaire','Invaincu']);if(r<.82)return w+'.'+pick(['grec','fr','off','def','78','42']);
 if(r<.9)return pick(['Seigneur ','Reine ','Prince ','Baron ','Dame '])+cap1(pick(PSW));return w+'_'+w.slice(0,2)+(rnd(1,99)|0)}
function uniqName(){const used=new Set(Object.values(S.players).map(p=>p.name));for(let i=0;i<60;i++){let r=Math.random();let n;
 if(r<.45){n=psName();if(!used.has(n))return n;continue}r=(r-.45)/.55;
 if(r<.3)n=pick(BOTN.concat(BN2));else if(r<.45)n=pick(BOTN.concat(BN2))+' '+pick(EPI);else if(r<.6)n=pick(TAG1)+(Math.random()<.5?'_':'')+(rnd(1,99)|0);
 else if(r<.72)n=pick(TAG1)+pick(TAG2);else if(r<.8)n='x'+pick(TAG1)+'x';else if(r<.9)n=pick(BOTN.concat(BN2)).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()+(rnd(1,999)|0);else n='Le'+pick(TAG1)+pick(['DesMers','DuNord','Solitaire','Invaincu']);
 if(!used.has(n))return n}return botName(Object.keys(S.players).length)}
// alliances à la manière des serveurs francophones
const ALS=['Les Immortels','Les Spartiates','La Garde Noire','Les Fils d’Arès','Phénix','Olympus','Némésis','L’Ordre du Trident','Les Loups de l’Égée','Les Titans','Les Argonautes','La Phalange','Les Myrmidons','Hellas','Les Seigneurs de la Mer','Les Chevaliers d’Athéna','Pandémonium','Les Hoplites Libres','Le Cercle d’Or','Les Faucons','Kraken','Les Barbares','La Confrérie','Les Oubliés','Les Damnés','Thunder','Les Rois du Large','Ostracisme','Les Gardiens du Temple','Chaos','Les Indomptables','Les Insoumis','Alliance Égéenne','Les Vétérans','Odyssée','Dynastie','Les Éphores','Atlantis','La Horde','Les Corsaires'];
const alName=a=>{const b=ALS[a%ALS.length];return a<ALS.length?b:a<ALS.length*2?b+' Académie':a<ALS.length*3?b+' II':ALP[a%ALP.length]+' '+EPI[Math.floor(a/ALP.length)%EPI.length]+' '+a};
const ALN=['Ligue de Délos','Ligue du Péloponnèse','Amphictyonie','Confédération béotienne','Koinon d’Achaïe','Ligue des Cyclades'];
const CN1=['Ka','Mé','Ther','Pha','Ly','Kor','Ari','Del','Sy','Nax','Tel','Hel','Kyr','Lam','Pel','Myr','Ak','Eu','Lé','Pyl','Sa','Té','Or','Kal'];
const CN2=['os','ia','ène','ée','ion','ante','opolis','ysse','ade','ma','thos','ra','ké','nis'];
let S=null;
const R=Math.round,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function cname(){const used=new Set(Object.values(S.cities||{}).map(c=>c.n));for(let i=0;i<80;i++){const n=pick(CN1)+pick(CN2);if(!used.has(n))return n}let n,k=2;const b=pick(CN1)+pick(CN2);while(used.has(n=b+' '+['II','III','IV','V','VI','VII','VIII','IX','X'][Math.min(8,k-2)]+(k>10?k:'')))k++;return n}
// noms de cités à la manière des joueurs de Grepolis : les débutants gardent « Ville de … », les joueurs organisés numérotent selon le rôle
const CFUN=['Atlantide','Olympe','Nid d’aigle','La Tanière','Valhalla','Kaliméra','Mon village','Forteresse','Le Rempart','Paradis','Port-Royal','Nouvelle Sparte','Nouvelle Athènes','Ithaque','Mykonos','Santorin','Le Phare','La Citadelle','Acropole','Le Repaire','Écume','Bastion','Hespérie','Poséidonia','Petite Troie','Mon île','Dernier Rempart','Sanctuaire','Olympie','Belle Vue','Le Port','Fort Hoplite','Cité d’Or','Terre Promise','Refuge','Kraken City','Arcadie','Elysion','Le Nid','Plage Bleue'];
const ROLETAG={ot:'OFF',dt:'DEF',bf:'BF',bir:'BIR'};
const cAbbr=n=>{const w=n.replace(/^xX|Xx$/g,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z]+/g,' ').trim().split(' ').filter(x=>x.length>1&&!/^(du|de|des|le|la|mr|sir|lord|king|dark|big|little|mister|saint|docteur|black|red|captain|seigneur|reine|prince|baron|dame)$/i.test(x));if(!w.length)return 'X';return (w.length>=3?w.map(x=>x[0]).join(''):w[0].slice(0,3)).toUpperCase().slice(0,4)};
function uniqC(n,me){const used=new Set(Object.values(S.cities||{}).filter(c=>c!==me).map(c=>c.n));if(!used.has(n))return n;for(let k=2;k<999;k++)if(!used.has(n+' '+k))return n+' '+k;return n+' '+S.nid}
const cUsed=n=>Object.values(S.cities||{}).some(c=>c.n==n);
const pickF=()=>{for(let i=0;i<12;i++){const n=pick(CFUN);if(!cUsed(n))return n}return pick(CFUN)};
function botCName(p,first){if(!p)return cname();const sk=skill(p),k=citiesOf(p.id).length+1,r=Math.random();
 if(sk<.3)return uniqC(first?'Ville de '+p.name:r<.6?'Colonie de '+p.name:pick(CFUN));
 if(sk<.6)return uniqC(first&&r<.35?'Ville de '+p.name:r<.45?p.name+' '+String(k).padStart(2,'0'):r<.8?pickF():pick(CN1)+pick(CN2));
 return uniqC(first&&r<.5?pickF():cAbbr(p.name)+' '+String(k).padStart(3,'0'))}
function roleRename(c,p){if(c.rn||!ROLETAG[c.role]||c.o==S.pid)return;c.rn=1;const sk=skill(p);if(sk<.45||Math.random()>.4+.6*sk)return;
 const n=citiesOf(p.id).filter(x=>x.role==c.role).length;const ab=cAbbr(p.name);for(let k=n;k<n+60;k++){const b=ROLETAG[c.role]+' '+String(k).padStart(2,'0');if(sk<=.7&&!cUsed(b)){c.n=b;return}if(!cUsed(ab+' '+b)){c.n=ab+' '+b;return}}c.n=uniqC(ab+' '+ROLETAG[c.role],c)}
const F=n=>R(n).toLocaleString('fr-FR');
const fmtR=r=>{const p=['bois','pierre','argent'].map((n,i)=>r[i]>0?F(r[i])+' '+n:'').filter(Boolean);return p.length?p.join(', '):'rien'};
const me=()=>S.players[S.pid];
let _co=null;const coReset=()=>{_co=null};
// ordre chronologique : fondation ou conquête (c.acq, même compteur que les identifiants ; à défaut l’ordre de création)
const cAcq=c=>c.acq!=null?c.acq:+String(c.id).slice(1)||0;
const citiesOf=o=>{if(!_co||_co.S!==S){_co={S,m:{}};for(const c of Object.values(S.cities))(_co.m[c.o]||(_co.m[c.o]=[])).push(c);for(const k in _co.m)_co.m[k].sort((a,b)=>cAcq(a)-cAcq(b))}return (_co.m[o]||[]).slice()};
const uSum=(u,f)=>{let s=0;for(const k in u)if(u[k])s+=u[k]*f(UN[k],k);return s};
const uPop=u=>uSum(u,x=>x.p),uCount=u=>uSum(u,()=>1),landPop=u=>uSum(u,x=>x.l&&!x.fly?x.p:0);
const hold=(u,c)=>{const b=c&&hasRs(c,'couchettes')?6:0;return (u.transport||0)*(UN.transport.hold+b)+(u.rapide||0)*(UN.rapide.hold+b)};
const zeroU=()=>Object.fromEntries(Object.keys(UN).map(k=>[k,0]));
const lvq=(c,b)=>c.b[b]+c.bq.filter(q=>q.b==b).length;
const bpop=(b,l)=>l>0?GP[b].pop[Math.min(l,GP[b].mx)-1]:0,bpts=(b,l)=>l>0?GP[b].pts[Math.min(l,GP[b].mx)-1]:0;
const bcostL=(c,b,l)=>GP[b].c[Math.min(l,GP[b].mx)-1].map(x=>R(x*(hasRs(c,'architecture')?.85:1)));
const bcost=(c,b)=>bcostL(c,b,lvq(c,b)+1),bpopN=(c,b)=>Math.max(0,R((bpop(b,lvq(c,b)+1)-bpop(b,lvq(c,b)))*10)/10);
const senPct=l=>GSEN[Math.max(0,Math.min(24,(l||1)-1))]/100,unitPct=l=>GUNIT[Math.max(0,Math.min(29,(l||1)-1))]/100;
const btime=(c,b)=>{const l=Math.min(lvq(c,b)+1,GP[b].mx);return Math.max(1,GP[b].t[l-1]/.712*senPct(c.b.senat)*(hasRs(c,'grue')?.9:1))/S.speed};
const RB={w:'bois',s:'carriere',a:'mine'};
const prodBase=l=>GPROD[Math.max(0,Math.min(40,l|0))];
const botVil=c=>{const p=c.o!==S.pid&&S.players[c.o];return p&&!p.hum?50+450*skill(p):0};
const islK=(i,k)=>{const b=RES[i%3],m=RES[(i+1+((i>>1)&1))%3];return k==b?1.1:k==m?.9:1};
const prodH=(c,k)=>{const l=c.b[RB[k]];return (prodBase(l)*(l>=20?islK(c.isl,k):1)*(fxOn(c,'sat')?1.5:1)+botVil(c))*S.speed*(c.o===S.pid?1:DF().prod)*(c.mil&&c.mil>S.gt?.5:1)*(c.o===S.pid&&S.boost&&S.boost[k]>S.gt?1.25:1)};
const cap=c=>GP.entrepot.cap[Math.max(1,Math.min(35,c.b.entrepot|0))-1]+(hasRs(c,'ceram')?2500:0);
const hideCap=c=>100*(c.b.entrepot|0);
const popMax=c=>R((GP.ferme.pm[Math.max(1,Math.min(40,c.b.ferme|0))-1]+(hasRs(c,'charrue')?200:0))*(c.sp[0]=='thermes'?1.1:1));
function popUsed(c){let p=0;for(const b in BLD)p+=bpop(b,c.b[b]);p+=c.sp.filter(x=>x).length*SPPOP;p+=uPop(c.u);
 for(const q of c.uq.concat(c.nq))p+=q.n*UN[q.k].p;
 for(const m of S.mv)if((m.k=='ret'?m.t:(m.h??m.f))===c.id&&m.o===c.o)p+=uPop(m.u);
 for(const id in S.cities){const x=S.cities[id];for(const s of x.sup)if(s.f===c.id)p+=uPop(s.u);if(x.siege&&x.siege.f===c.id)p+=uPop(x.siege.u)}return p}
const can=(c,cost)=>RES.every((k,i)=>c.r[k]>=cost[i]);
const pay=(c,cost)=>RES.forEach((k,i)=>c.r[k]-=cost[i]);
const gain=(c,r)=>RES.forEach((k,i)=>c.r[k]=Math.min(cap(c),c.r[k]+r[i]));
const rqOk=(c,rq)=>!rq||Object.entries(rq).every(([b,l])=>c.b[b]>=l);
const rsOk=(c,k)=>c.o===S.pid?!!c.rs[k]:c.b.academie>=RS[k].a;
const uOk=(c,k)=>{const u=UN[k];return (!u.g||c.god==u.g)&&c.b[u.rq[0]]>=u.rq[1]&&(!u.rq2||c.b[u.rq2[0]]>=u.rq2[1])&&(!u.rs||rsOk(c,u.rs))};
const ucost=(c,k)=>UN[k].c.map(x=>R(x*(UN[k].l&&hasRs(c,'conscription')?.9:1)*(!UN[k].l&&hasRs(c,'maths')?.9:1)));
const pts=c=>Object.keys(BLD).reduce((s,b)=>s+bpts(b,c.b[b]),0)+c.sp.filter(x=>x).length*SPPTS;
const ppts=o=>citiesOf(o).reduce((s,c)=>s+pts(c),0);
const rpMax=c=>c.b.academie*4+(c.sp[0]=='bibli'?12:0);
const rpUsed=c=>Object.keys(c.rs).reduce((s,k)=>s+RS[k].rp,0)+c.rq.reduce((s,q)=>s+RS[q.k].rp,0);
const SIEGE=()=>24*H*1000/S.speed*((S.cfg&&S.cfg.sg)||1);
function tpos(id){if(id==null)return null;if(id[0]=='Q'){const q=(S.iq||[]).find(x=>'Q'+x.id==id);if(!q)return null;const i=S.islands[q.i];return{x:i.x,y:i.y,isl:q.i}}
 if(id[0]=='S'){const[i,s]=id.slice(1).split('_').map(Number),sl=S.islands[i].slots[s];return{x:sl.x,y:sl.y,isl:i}}
 if(id[0]=='V'){const[i,v]=id.slice(1).split('_').map(Number),vl=S.islands[i].vil[v];return{x:vl.x,y:vl.y,isl:i}}const c=S.cities[id];return c?{x:c.x,y:c.y,isl:c.isl}:null}
function uSpeed(k,c){const u=UN[k];return u.l?u.v*(c&&hasRs(c,'meteo')?1.1:1):u.v*(1+(c&&c.sp[0]=='phare'?.15:0)+(c&&hasRs(c,'cartographie')?.1:0)+(k=='colon'&&c&&hasRs(c,'voile')?.1:0))}
function travelSec(f,t,u,k){u=u||{};const ships=Object.keys(u).some(x=>u[x]>0&&!UN[x].l),sea=ships&&(f.isl!==t.isl||hold(u,f.b?f:null)>=landPop(u)),walk=f.isl===t.isl&&!sea&&!['trade','spy'].includes(k);
 const d=Math.max(12,Math.hypot(f.x-t.x,f.y-t.y)*(S.isl2?.83:1)*(walk?.75:1));let v=1e9;
 if(k=='spy')v=176;else if(k=='trade')v=110;else for(const x in u)if(u[x]>0&&!(sea&&UN[x].l&&!UN[x].fly))v=Math.min(v,uSpeed(x,f.b?f:null));
 if(v>=1e9)v=110;return (d/v*H+300)/S.speed/((S.cfg&&S.cfg.us)||1)}
function clock(gt){const s=Math.floor(gt/1000)+8*H,d=Math.floor(s/86400)+1,h=Math.floor(s%86400/H),m=Math.floor(s%H/60),x=s%60;
 return 'Jour '+d+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(x).padStart(2,'0')}
function parseClock(d,h,m,s){return ((d-1)*86400+h*H+m*60+s-8*H)*1000}
function dur(sec){sec=Math.max(0,Math.ceil(sec));if(sec>=86400){const d=Math.floor(sec/86400),r=sec%86400;return d+' j '+String(Math.floor(r/H)).padStart(2,'0')+':'+String(Math.floor(r%H/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0')}const h=Math.floor(sec/H),m=Math.floor(sec%H/60),x=sec%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
// durée lisible en temps réel (« 30 s », « 5 min », « 1 h 12 », « 2 j 4 h ») : pour tout délai affiché en clair
function durH(sec){sec=Math.max(1,Math.round(sec));if(sec<60)return sec+' s';const m=Math.round(sec/60);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;if(h<48)return h+' h'+(r?' '+String(r).padStart(2,'0'):'');const d=Math.floor(h/24),hh=h%24;return d+' j'+(hh?' '+hh+' h':'')}
const pwD=p=>p.d.replace('{T}',durH((p.dur||0)*H/S.speed));
const notes=[];const note=(t,kind)=>notes.push({t,kind});
const qf=k=>{S.qf[k]=(S.qf[k]||0)+1};
// ---- emplacements calés sur la terre ferme des images d'île (grille 32×32 de cases « intérieures »)
const ILM=[[502, 520, "000000000000000000000000000e0000001f0000001fc000003fe000007ff80003fffc4003ffffe007ffffe00ffffff00f3ffff0003ffff0003fff80003fff00007ffc0001fff80001fff00007ffe0000fffc0001fffc0001fffc0000fffe0000fffe00000ffc000007fc000003e000000000000000000000000000000000000"], [406, 421, "000000000000000000000000000000000007000000070000000ff800000ffe00007fff0000ffff8000ffff8001ffff8001ffff8003ffffc007ffffe00ffffff007fffff003fffff007fffff007ffffc007fffe000ffffc000ffff80007fff80003fff800007fe000003c00000000000000000000000000000000000000000000"], [470, 519, "00000000000000000000000000000000000001e000001fc000007f000000ff000001fe000003fe000007fe00000ff80000fff00001fff00001ff800001ff80000fff00000fff00000fff00000fff800007ffc00001fffc0000ffe000007fe000001ff000000fe0000007e0000003c00000000000000000000000000000000000"], [473, 447, "000000000000000000000000000000000000e7800001fe000003ff000007ff80000fffc0007fffc001ffff8001ffff80007fffc000ffffe000fffff000fffff800fffff00ffffff007fffff0007fffe00007ffc00007ffc00003ff000001fe000001fc000001f800000070000000000000000000000000000000000000000000"]];
function fitIsl(i,st=S){const[iw,ih,hx]=ILM[i.tree%4],w=i.r*2.5,bh=w*.9,k=Math.min(w/iw,bh/ih),rw=iw*k,rh=ih*k,x0=i.x-rw/2,y0=i.y-w*.45+(bh-rh)/2,P=[];
 for(let y=0;y<32;y++){const row=parseInt(hx.substr(y*8,8),16);for(let x=0;x<32;x++)if(row>>>(31-x)&1)P.push({x:x0+(x+.5)*rw/32,y:y0+(y+.5)*rh/32})}
 if(!P.length)return;const used=[],objs=[...i.slots.map(s=>[s,1]),...i.vil.map(v=>[v,0])];
 for(const[o,isS]of objs){let md=w*(isS?.2:.15),best=null;
  while(!best&&md>2){let bd=1e9;for(const p of P){if(used.some(u=>Math.hypot(u.x-p.x,u.y-p.y)<md))continue;const d=Math.hypot(p.x-o.x,p.y-o.y);if(d<bd){bd=d;best=p}}md*=.8}
  if(!best)best=P[0];used.push(best);o.x=R(best.x);o.y=R(best.y);if(isS&&o.city&&st.cities[o.city]){st.cities[o.city].x=o.x;st.cities[o.city].y=o.y}}
 i.fit=1}
const ISP={"ilg_1":{"a":0.558,"b":[[0.692,0.818],[0.871,0.549],[0.127,0.276],[0.098,0.495],[0.622,0.174],[0.192,0.652],[0.81,0.762],[0.408,0.803],[0.322,0.334],[0.317,0.846],[0.643,0.949],[0.579,0.852],[0.835,0.18],[0.182,0.936],[0.053,0.64],[0.969,0.512]],"v":[[0.259,0.557],[0.783,0.367],[0.809,0.425],[0.362,0.599],[0.377,0.654],[0.698,0.461],[0.75,0.324],[0.72,0.588],[0.651,0.695],[0.688,0.384],[0.651,0.471],[0.714,0.681],[0.259,0.448],[0.76,0.507],[0.326,0.582],[0.734,0.466],[0.696,0.636],[0.785,0.629],[0.75,0.667],[0.161,0.452],[0.276,0.694],[0.232,0.489],[0.44,0.486],[0.333,0.457],[0.323,0.699],[0.45,0.608],[0.756,0.416],[0.407,0.651],[0.23,0.573],[0.684,0.55],[0.655,0.64],[0.232,0.387],[0.618,0.738],[0.271,0.636],[0.682,0.686],[0.489,0.435],[0.738,0.263],[0.703,0.324],[0.204,0.45],[0.729,0.523],[0.394,0.457],[0.779,0.575],[0.367,0.489],[0.797,0.475],[0.338,0.529],[0.296,0.489],[0.18,0.495],[0.782,0.306],[0.751,0.611],[0.203,0.534]]},"ilg_2":{"a":0.558,"b":[[0.696,0.837],[0.449,0.506],[0.21,0.811],[0.873,0.584],[0.137,0.698],[0.329,0.606],[0.135,0.413],[0.653,0.611],[0.6,0.544],[0.232,0.1],[0.806,0.789],[0.052,0.653],[0.13,0.178],[0.284,0.765],[0.791,0.24],[0.068,0.348],[0.672,0.946],[0.935,0.6],[0.247,0.94],[0.197,0.907],[0.096,0.12],[0.645,0.727],[0.032,0.577],[0.367,0.091]],"v":[[0.656,0.475],[0.232,0.269],[0.291,0.341],[0.78,0.513],[0.714,0.579],[0.331,0.375],[0.32,0.244],[0.282,0.425],[0.413,0.278],[0.735,0.701],[0.22,0.484],[0.207,0.606],[0.532,0.385],[0.832,0.439],[0.262,0.498],[0.377,0.305],[0.685,0.523],[0.259,0.561],[0.492,0.376],[0.227,0.547],[0.364,0.36],[0.26,0.353],[0.754,0.552],[0.354,0.444],[0.774,0.448],[0.572,0.401],[0.463,0.267],[0.711,0.444],[0.167,0.559],[0.312,0.418],[0.183,0.328],[0.267,0.274],[0.246,0.651],[0.204,0.213],[0.727,0.527],[0.244,0.45],[0.812,0.505],[0.395,0.21],[0.54,0.233],[0.787,0.579],[0.359,0.235],[0.745,0.477],[0.339,0.317],[0.725,0.638],[0.718,0.749],[0.301,0.473],[0.207,0.371],[0.574,0.213],[0.784,0.663],[0.202,0.28]]},"ilg_3":{"a":0.56,"b":[[0.228,0.714],[0.712,0.659],[0.106,0.314],[0.497,0.76],[0.358,0.823],[0.111,0.569],[0.084,0.717],[0.198,0.183],[0.265,0.923],[0.789,0.531],[0.951,0.332],[0.041,0.546],[0.636,0.723],[0.02,0.22],[0.178,0.861],[0.899,0.216],[0.43,0.886],[0.049,0.289],[0.885,0.388]],"v":[[0.2,0.441],[0.391,0.475],[0.486,0.63],[0.436,0.514],[0.408,0.691],[0.228,0.475],[0.166,0.35],[0.445,0.677],[0.63,0.596],[0.451,0.612],[0.16,0.445],[0.153,0.498],[0.545,0.618],[0.487,0.57],[0.212,0.538],[0.248,0.434],[0.419,0.609],[0.331,0.45],[0.215,0.393],[0.408,0.538],[0.278,0.404],[0.152,0.298]]},"ilp_1":{"a":0.631,"b":[[0.429,0.721],[0.842,0.372],[0.175,0.39],[0.81,0.589],[0.931,0.381]],"v":[[0.18,0.522],[0.377,0.292],[0.27,0.344],[0.298,0.653],[0.219,0.399],[0.255,0.448],[0.416,0.71],[0.808,0.52],[0.714,0.426],[0.341,0.369],[0.436,0.639],[0.266,0.27],[0.7,0.505],[0.37,0.683],[0.528,0.245],[0.219,0.275],[0.372,0.765],[0.273,0.517],[0.161,0.381]]}};
// ---- îles v2 : grandes îles à criques (10 à 14 cités), îles moyennes, îlots rocheux (1 ou 2 cités)
function fps(P,n,min,avoid=[]){const out=[];const ok=p=>avoid.every(a=>Math.hypot(a.x-p.x,a.y-p.y)>=min*.8);let pool=P.filter(ok);if(!pool.length)return out;out.push(pool[Math.random()*pool.length|0]);
 while(out.length<n){let best=null,bd=-1;for(const p of pool){if(out.includes(p))continue;const d=Math.min(...out.map(o=>Math.hypot(o.x-p.x,o.y-p.y)));if(d>bd){bd=d;best=p}}if(!best||bd<min)break;out.push(best)}return out}
function islRect(i){const w=i.r*2.5,h=w*(i.sk?ISP[i.sk].a:.9);return{w,h,x0:i.x-w/2,y0:i.y-h/2}}
function islFill(i,ns,nv){const{w,h,x0,y0}=islRect(i),T=ISP[i.sk],pt=([x,y])=>({x:x0+x*w,y:y0+y*h});
 if(i.sk=='ilp_1'){i.slots=[[.58,.6]].concat(ns>1?[[.35,.42]]:[]).map(pt).map(p=>({x:R(p.x),y:R(p.y)}));i.vil=[];return}
 const sl=fps(T.b.map(pt),ns,w*.075);i.slots=sl.map(p=>({x:R(p.x),y:R(p.y)}));
 let m=w*.11,vv=fps(T.v.map(pt),nv,m,sl);while(vv.length<nv&&m>w*.03){m*=.85;vv=fps(T.v.map(pt),nv,m,sl)}i.vil=vv.map(p=>vPair({x:R(p.x),y:R(p.y),n:cname(),lv:1+(Math.random()*2|0)}))}
// ---- mers (comme Grepolis) : les joueurs démarrent dans les mers centrales, entourées de mers peu habitées
const SEAP=22,SEAIN=66,SEAOUT=30;
function islSpecs(T,big){const sp=[];let tot=0;while(tot<T){const q=Math.random();let s;
  if(q<big){const w=rnd(400,470);s={sk:'ilg_'+(1+(Math.random()*3|0)),w,ns:10+(Math.random()*5|0),nv:8}}
  else if(q<big+.4){const r=rnd(56,80);s={w:r*2.5,ns:r>72?6:r>62?5:4,nv:6}}
  else s={sk:'ilp_1',w:rnd(88,112),ns:1+(Math.random()<.55?1:0),nv:0};
  s.h=s.w*(s.sk?ISP[s.sk].a:.9);sp.push(s);tot+=s.ns}return sp.sort((a,b)=>b.w*b.h-a.w*a.h)}
function islBuild(s){const r=s.w/2.5,n=14,ph=rnd(0,6),pts=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push(+(r*(.82+.2*Math.sin(a*3+ph))).toFixed(1))}
 const i={id:S.islands.length,x:R(s.x),y:R(s.y),r:R(r),pts,slots:[],vil:[],tree:Math.random()*1e6|0,v2:1};if(s.sk)i.sk=s.sk;S.islands.push(i);
 if(s.sk){islFill(i,s.ns,s.nv);i.fit=1}else{for(let k=0;k<s.ns;k++){const a=(k+rnd(.1,.4))/s.ns*Math.PI*2;i.slots.push({x:R(i.x+Math.cos(a)*r*.6),y:R(i.y+Math.sin(a)*r*.5)})}
  for(let k=0;k<s.nv;k++){const a=(k+.5)/s.nv*Math.PI*2+ph;i.vil.push({x:R(i.x+Math.cos(a)*r*.3),y:R(i.y+Math.sin(a)*r*.3),n:cname(),lv:1+(Math.random()*2|0)})}fitIsl(i)}
 i.sea=seaKey(i.x,i.y);return i}
// place les îles d’une mer dans le carré (x0,y0,Z), sans chevaucher les îles déjà là
function seaFill(sp,x0,y0,Z){const G=55,P=S.islands.filter(i=>i.x>x0-500&&i.x<x0+Z+500&&i.y>y0-500&&i.y<y0+Z+500).map(i=>{const r=islRect(i);return{x:i.x,y:i.y,w:r.w,h:r.h}});
 for(const s of sp){let p=null;for(let t=0;t<900&&!p;t++){const x=x0+rnd(s.w/2+40,Z-s.w/2-40),y=y0+rnd(s.h/2+40,Z-s.h/2-40);
   if(!P.some(o=>Math.abs(o.x-x)<(o.w+s.w)/2+G&&Math.abs(o.y-y)<(o.h+s.h)/2+G))p={x,y}}if(!p)continue;Object.assign(s,p);P.push(s);islBuild(s)}}
const seaKey=(x,y)=>{const m=S.sea;if(!m)return null;return (Math.floor(x/m.Z)+m.off)*10+(Math.floor(y/m.Z)+m.off)};
const seaName=x=>x==null?'':String(x).padStart(2,'0');
function genSeas(nb){const Ni=Math.max(1,Math.ceil((nb+1)/SEAP)),G=Math.max(3,Math.ceil(Math.sqrt(Ni))+2),Z=1350;
 S.sea={G,Z,off:5-Math.floor(G/2)};S.W=G*Z;S.isl2=1;S.islands=[];const c=(G-1)/2,cells=[];for(let x=0;x<G;x++)for(let y=0;y<G;y++)cells.push({x,y,d:Math.hypot(x-c,y-c)+Math.random()*.01});
 cells.sort((a,b)=>a.d-b.d);cells.forEach((q,k)=>{q.inh=k<Ni;seaFill(islSpecs(q.inh?SEAIN:SEAOUT,q.inh?.3:.18),q.x*Z,q.y*Z,Z)});
 S.sea.inh=cells.filter(q=>q.inh).map(q=>(q.x+S.sea.off)*10+(q.y+S.sea.off))}
// anciens mondes : la carte existante devient le centre d’une grille de mers, entourée d’une couronne de mers peu habitées
function seaMig(){if(S.sea||!S.islands.length)return;const Z=1350,W0=S.W||Math.max(...S.islands.map(i=>i.x+i.r*1.3)),k=Math.max(1,Math.ceil(W0/Z)),G=k+2,d=R(Z+(k*Z-W0)/2);
 const mv=o=>{if(o&&typeof o.x=='number'){o.x+=d;o.y+=d}};
 for(const i of S.islands){mv(i);i.slots.forEach(mv);i.vil.forEach(mv)}for(const c of Object.values(S.cities))mv(c);for(const m of S.mv)if(m.qp)mv(m.qp);
 S.sea={G,Z,off:5-Math.floor(G/2)};S.W=G*Z;const inh=new Set();for(const i of S.islands){i.sea=seaKey(i.x,i.y);if(i.slots.some(x=>x.city))inh.add(i.sea)}S.sea.inh=[...inh];
 for(let x=0;x<G;x++)for(let y=0;y<G;y++){const old=x>0&&y>0&&x<G-1&&y<G-1;seaFill(islSpecs(old?20:SEAOUT,old?.25:.18),x*Z,y*Z,Z)}
 const n=S.islands.reduce((a,i)=>a+i.slots.filter(x=>!x.city).length,0);
 report({kind:'info',win:1,title:'Le monde s’agrandit',lines:['La carte est maintenant découpée en mers, comme sur Grepolis. Les mers habitées sont au centre, entourées de mers encore vierges : '+F(n)+' emplacements libres pour vos fondations.','Vos cités et celles des autres joueurs n’ont pas changé.']})}
function genIsl2(nb){const T=Math.max(26,Math.round(2.1*(nb+1))+8),sp=[];let tot=0;
 while(tot<T){const q=Math.random();let s;
  if(q<.3){const w=rnd(400,470);s={sk:'ilg_'+(1+(Math.random()*3|0)),w,ns:10+(Math.random()*5|0),nv:8}}
  else if(q<.68){const r=rnd(56,80);s={w:r*2.5,ns:r>72?6:r>62?5:4,nv:6}}
  else s={sk:'ilp_1',w:rnd(88,112),ns:1+(Math.random()<.55?1:0),nv:0};
  s.h=s.w*(s.sk?ISP[s.sk].a:.9);sp.push(s);tot+=s.ns}
 sp.sort((a,b)=>b.w*b.h-a.w*a.h);let W=Math.max(900,Math.round(Math.sqrt(sp.reduce((a,s)=>a+(s.w+70)*(s.h+70),0)*1.9)));const G=55,P=[];
 for(const s of sp){let p=null;for(let t=0;!p;t++){if(t&&t%600==0)W=Math.round(W*1.04);const x=rnd(s.w/2+40,W-s.w/2-40),y=rnd(s.h/2+40,W-s.h/2-40);
   if(!P.some(o=>Math.abs(o.x-x)<(o.w+s.w)/2+G&&Math.abs(o.y-y)<(o.h+s.h)/2+G))p={x,y}}P.push(Object.assign(s,p))}
 S.W=W;S.isl2=1;S.islands=[];
 for(const s of P.sort(()=>Math.random()-.5)){const r=s.w/2.5,n=14,ph=rnd(0,6),pts=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push(+(r*(.82+.2*Math.sin(a*3+ph))).toFixed(1))}
  const i={id:S.islands.length,x:R(s.x),y:R(s.y),r:R(r),pts,slots:[],vil:[],tree:Math.random()*1e6|0,v2:1};if(s.sk)i.sk=s.sk;S.islands.push(i);
  if(s.sk){islFill(i,s.ns,s.nv);i.fit=1}else{for(let k=0;k<s.ns;k++){const a=(k+rnd(.1,.4))/s.ns*Math.PI*2;i.slots.push({x:R(i.x+Math.cos(a)*r*.6),y:R(i.y+Math.sin(a)*r*.5)})}
   for(let k=0;k<s.nv;k++){const a=(k+.5)/s.nv*Math.PI*2+ph;i.vil.push({x:R(i.x+Math.cos(a)*r*.3),y:R(i.y+Math.sin(a)*r*.3),n:cname(),lv:1+(Math.random()*2|0)})}fitIsl(i)}}}
// ---- monde
function newGame(o){const nb=Math.max(5,Math.min(400,o.bots||30)),SN=[3,10,30].includes(+o.start)?+o.start:1,SB=SN>1?advCounts(SN,nb):null,ni=Math.max(24,Math.round((nb+1)*.78)),W=Math.round(1000*Math.sqrt(ni/24));
 S={v:3,gold:100,adv:{},boost:{},wid:'w'+Date.now().toString(36)+(Math.random()*1e4|0),wn:o.world||'Égée',W,cfg:{us:o.us||1,sg:o.sg||1,bots:nb,goal:o.goal||'none',gv:o.gv||0,res:o.res||1000,al:o.al!==false,mor:o.mor!==false,nuit:!!o.nuit,tac:o.tac!==false},gt:0,cult:0,bp:0,fest:[],iq:[],iqT:0,speed:o.speed,lv:Math.max(1,Math.min(11,+o.lv||({easy:3,hard:8}[o.diff]||5))),dset:o.dset?{agg:DCL(o.dset.agg),sk:DCL(o.dset.sk),act:DCL(o.dset.act),ch:o.dset.ch?1:0}:null,diff:dKey(+o.lv||({easy:3,hard:8}[o.diff]||5)),nid:1,pid:'p0',islands:[],cities:{},players:{},mv:[],sched:[],rep:[],msg:[],news:[],fav:{zeus:0,poseidon:0,hera:0,athena:0},al:{},alr:{},vs:{},q:0,qv2:1,sgc:1,gp1:1,fc32:1,qf:{},prot:o.prot!=null?o.prot*1000:6*H*1000/o.speed,cur:null,paused:false,bb:{}};
 if(o.isl1){let tries=0;
 while(S.islands.length<ni&&tries++<ni*600){const r=rnd(42,82),x=rnd(70,W-70),y=rnd(70,W-70);
  if(S.islands.some(i=>Math.abs(i.x-x)<i.r+r+55&&Math.hypot(i.x-x,i.y-y)<i.r+r+55))continue;
  const n=14,ph=rnd(0,6),pts=[];for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push(+(r*(.82+.2*Math.sin(a*3+ph)+rnd(-.07,.07))).toFixed(1))}
  const ns=r>70?5:r>55?4:3,slots=[],vil=[];
  for(let k=0;k<ns;k++){const a=(k+rnd(.1,.4))/ns*Math.PI*2,rr=pts[Math.round(a/(Math.PI*2)*n)%n]*.68;slots.push({x:R(x+Math.cos(a)*rr),y:R(y+Math.sin(a)*rr*.85)})}
  for(let k=0;k<2;k++){const a=(k+.5+rnd(-.1,.1))/2*Math.PI*2+ph,rr=r*.32;vil.push({x:R(x+Math.cos(a)*rr),y:R(y+Math.sin(a)*rr),n:cname(),lv:1+(Math.random()*2|0)})}
  S.islands.push({id:S.islands.length,x:R(x),y:R(y),r:R(r),pts,slots,vil,tree:Math.random()*1e6|0});fitIsl(S.islands[S.islands.length-1])}
 }else genSeas(SB?Math.max(nb,Math.ceil((SN+SB.reduce((a,b)=>a+b,0))*1.35/70)*SEAP-1):nb);
 const free=[];S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(!S.sea||S.sea.inh.includes(i.sea))free.push([ii,si])}));
 {const W=S.W,isl=k=>S.islands[k].sk=='ilp_1'?1:0;free.sort((a,b)=>{const A=S.islands[a[0]],B=S.islands[b[0]];return isl(a[0])-isl(b[0])||Math.hypot(A.x-W/2,A.y-W/2)-Math.hypot(B.x-W/2,B.y-W/2)})}
 S.players.p0={id:'p0',name:o.name||'Vous',hum:1,al:null};
 const start=free.shift();addCity('p0',start[0],start[1],o.city||'Thalassa');
 free.sort(()=>Math.random()-.5);free.sort((a,b)=>(S.islands[a[0]].sk=='ilp_1')-(S.islands[b[0]].sk=='ilp_1'));
 const pk=Object.keys(PERS);
 for(let k=0;k<nb&&free.length;k++){const id='b'+k,ai=pk[k%pk.length];
  S.players[id]={id,name:uniqName(),ai,st:pick(['neutral','neutral','peace']),sc:R(rnd(-15,25)),next:rnd(0,600)*1000,fav:0,intel:{},al:null};
  const [ii,si]=free.shift(),c=addCity(id,ii,si,botCName(S.players[id],true));
  for(const b of['bois','carriere','mine','ferme','entrepot','senat'])c.b[b]+=Math.random()*3|0}
 if(SB)advStart(SN,SB,free);
 const bots=Object.keys(S.players).filter(x=>x!='p0');
 if(S.cfg.al){const nal=Math.max(5,Math.round(nb/12));const ao=ALS.map((_,i)=>i).sort(()=>Math.random()-.5);for(let a=0;a<nal;a++)S.al['a'+a]={id:'a'+a,n:alName(a<ALS.length?ao[a]:a),m:[]};
  bots.sort(()=>Math.random()-.5).slice(0,Math.round(nb*.7)).forEach((b,i)=>{const a='a'+(i%nal);S.al[a].m.push(b);S.players[b].al=a});
  for(let k=0;k<Math.max(2,Math.floor(nal/2.5));k++){const a=k*2,b=k*2+1;if(b<nal)S.alr[bbKey('a'+a,'a'+b)]='war'}}
 for(let k=0;k<Math.round(8*nb/30);k++){const a=pick(bots),b=pick(bots);if(a!=b&&rel(a,b)!='ally')S.bb[bbKey(a,b)]='war'}
 S.cur=citiesOf('p0')[0].id;
 S.msg.push({id:S.nid++,at:0,from:null,t:'Bienvenue, archonte. Suivez les quêtes à droite pour prendre vos marques. '+(S.prot>0?'Vous êtes sous protection divine pendant '+dur(S.prot/1000)+' : personne ne peut vous attaquer, et vous ne pouvez attaquer aucune cité.':'Aucune protection divine dans ce monde : soyez prudent dès le départ.')+(S.cfg.goal=='dom'?' Objectif : contrôler '+S.cfg.gv+' % des cités du monde avec votre alliance.':S.cfg.goal=='time'?' Le monde s’achève dans '+dur(S.cfg.gv*60)+' : le premier du classement l’emporte.':'')});
 coReset();
 return S}
// ---- départ avancé : 3, 10 ou 30 cités spécialisées, et des bots au même stade
const ADVS={3:{pts:[3000,3800],mix:['conq','otf','dt']},
 10:{pts:[4500,6500],mix:['conq','otf','otf','otk','dt','dt','dt','dt','bibi','bfs']},
 30:{pts:[6000,8200],mix:['conq','conq','otf','otf','otf','otc','otc','otk','otk','hop','chr','dt','dt','dt','dt','dt','dt','dt','dt','dt','dt','dt','dt','dt','bibi','bibi','bibi','bfs','bfs','bfs']}};
function advCounts(N,nb){const raw=[];for(let k=0;k<nb;k++)raw.push(Math.max(1,Math.round(N*rnd(.3,1.1))));const tot=raw.reduce((a,b)=>a+b,0),f=Math.min(1,900/tot);return raw.map(n=>Math.max(1,Math.round(n*f)))}
// fait grandir une cité selon un plan jusqu'à environ `target` points, puis recherches, armée et ressources en conséquence
function advGrow(c,k,target,isBot){const t=TPL[k];c.tpl=k;
 for(const[b,l]of t.s){const m=Math.min(l,BLD[b].mx);while(c.b[b]<m&&pts(c)<target)c.b[b]++;if(pts(c)>=target)break}
 const ac=c.b.academie|0,pri=tplRsList(c).concat(k=='conq'?['colon','conquete']:[]).concat(Object.keys(RS).filter(r=>!RS[r].u).sort((a,b)=>RS[a].a-RS[b].a));
 c.rs={};for(const r of pri){if(!RS[r]||c.rs[r]||RS[r].a>ac)continue;if(rpUsed(c)+RS[r].rp<=rpMax(c))c.rs[r]=1}
 const A=tplArmy(c)||{};c.u=zeroU();for(const u in A)if(A[u]>0&&(!UN[u].rs||c.rs[UN[u].rs]||isBot))c.u[u]=Math.round(A[u]*(UN[u].hold?1:rnd(.85,1)));
 const cp=cap(c);for(const r of RES)c.r[r]=Math.round(cp*rnd(.45,.8));if(c.b.temple&&isBot)c.god=pick(['zeus','poseidon','hera','athena']);if(isBot)delete c.tpl}
const ROLEPLAN={ot:()=>pick(['otf','otf','otc','otk','hop']),dt:()=>'dt',bf:()=>'bfs',bir:()=>'bibi',mix:()=>'conq'};
function advStart(N,counts,free){const A=ADVS[N],tgt=()=>Math.round(rnd(A.pts[0],A.pts[1]));
 const near=c=>{free.sort((a,b)=>{const p=S.islands[a[0]].slots[a[1]],q=S.islands[b[0]].slots[b[1]];return Math.hypot(p.x-c.x,p.y-c.y)-Math.hypot(q.x-c.x,q.y-c.y)});return free.shift()};
 // joueur
 const c0=citiesOf(S.pid)[0];advGrow(c0,A.mix[0],tgt());
 for(let i=1;i<N&&free.length;i++){const[ii,si]=near(c0),c=addCity(S.pid,ii,si,(i+1)+' - '+TPL[A.mix[i]].n);advGrow(c,A.mix[i],tgt())}
 c0.n='1 - '+TPL[A.mix[0]].n;S.cult=Math.max(S.cult||0,3*N*(N+1)/2);
 for(const c of citiesOf(S.pid))S.islands[c.isl].vil.forEach((v,vi)=>{const st=vst(vkey(c.isl,vi));st.own=1;st.lv=Math.min(6,N>=30?5:N>=10?4:3)});
 // bots : même stade, rôles selon leur niveau (les médiocres restent en cités mixtes)
 const bots=Object.values(S.players).filter(p=>!p.hum);bots.forEach((p,bi)=>{const n=counts[bi]||1,sk=skill(p),ord=sk>.55?['ot','dt','ot','dt','bf','bir','dt']:sk>.3?['ot','dt']:['mix'],cs=citiesOf(p.id);if(!cs.length)return;const h=cs[0];
  const role=i=>n<2?'mix':ord[i%ord.length];h.role=role(0);advGrow(h,ROLEPLAN[h.role](),tgt()*rnd(.6,1.15),1);
  for(let i=1;i<n&&free.length;i++){const[ii,si]=near(h),c=addCity(p.id,ii,si,botCName(p));c.role=role(i);advGrow(c,ROLEPLAN[c.role](),tgt()*rnd(.6,1.15),1)}
  p.cult=Math.max(p.cult||0,3*n*(n+1)/2)})
 // quêtes de débutant déjà accomplies : on passe directement à la première qui reste à faire
 S.q=S.q||0;while(QUESTS[S.q]&&questDone())S.q++}
function addCity(o,ii,si,name){const sl=S.islands[ii].slots[si],id='c'+(S.nid++);
 const b={};for(const k in BLD)b[k]=0;Object.assign(b,{senat:1,bois:1,carriere:1,mine:1,ferme:1,entrepot:1});
 S.cities[id]={id,n:name,o,isl:ii,sl:si,x:sl.x,y:sl.y,b,r:{w:S.cfg?S.cfg.res:1000,s:S.cfg?S.cfg.res:1000,a:S.cfg?S.cfg.res:1000},u:zeroU(),bq:[],uq:[],nq:[],rq:[],rs:{},sp:[null,null],sup:[],god:null,egide:0,vent:0,siege:null};
 sl.city=id;coReset();return S.cities[id]}
// ---- diplomatie
const bbKey=(a,b)=>[a,b].sort().join('|');
function rel(a,b){if(a===b)return 'self';const A=S.players[a],B=S.players[b];if(!A||!B)return 'neutral';
 if(A.al&&A.al===B.al)return 'ally';if(A.al&&B.al&&S.alr[bbKey(A.al,B.al)]=='war')return 'war';if(A.al&&B.al&&S.alr[bbKey(A.al,B.al)]=='pact')return 'peace';
 if(a==S.pid)return B.st;if(b==S.pid)return A.st;return S.bb[bbKey(a,b)]||'neutral'}
function setRel(a,b,st){if(a==S.pid||b==S.pid){const bot=S.players[a==S.pid?b:a];if(bot.st!=st){bot.st=st;news(bot.name+' : '+ST[st].toLowerCase()+' avec vous.')}}else S.bb[bbKey(a,b)]=st}
const hostile=(a,b)=>rel(a,b)=='war';
function rlv(...ids){if(!S.cfg||S.cfg.bots<=60)return true;const my=me().al,mc=citiesOf(S.pid);return ids.some(id=>{const p=S.players[id];if(!p)return false;if(p.hum||(my&&p.al==my))return true;return citiesOf(id).some(c=>mc.some(m=>Math.hypot(c.x-m.x,c.y-m.y)<450))})}
function news(t){S.news.unshift({at:S.gt,t});S.news.length=Math.min(S.news.length,80)}
function msg(from,t,act){if(act&&from){const p=S.players[from];if(S.gt-(p.lm??0)<8*H*1000/S.speed||!dmOk())return;p.lm=S.gt;dmUse()}
 S.msg.unshift({id:S.nid++,at:S.gt,from,t,act});S.msg.length=Math.min(S.msg.length,60);if(act)note('Message de '+S.players[from].name,'msg')}
function report(o){S.rep.unshift(Object.assign({id:S.nid++,at:S.gt,read:0},o));S.rep.length=Math.min(S.rep.length,100)}
// ---- constructions, recherches, recrutement
function build(c,b){const d=BLD[b];if(!d)return 'Bâtiment inconnu';if(lvq(c,b)>=d.mx)return 'Niveau maximum atteint';if(!rqOk(c,d.rq))return 'Prérequis manquants';
 if(c.bq.length>=bqMax(c))return 'File de construction pleine';
 const cost=bcost(c,b);if(!can(c,cost))return 'Ressources insuffisantes';
 const dp=bpop(b,lvq(c,b)+1)-bpop(b,lvq(c,b));if(dp>0&&popUsed(c)+dp>popMax(c))return 'Population insuffisante : agrandissez la ferme';
 const tm=btime(c,b)*1000;pay(c,cost);const st=c.bq.length?c.bq[c.bq.length-1].end:S.gt;c.bq.push({b,st,end:st+tm});return ''}
function buildSp(c,k){const sl=SPB[k].sl;if(c.b.senat<spSen(k))return 'Requiert Sénat '+spSen(k);if(c.sp[sl])return 'Emplacement déjà occupé';
 if(c.bq.some(q=>q.sp!=null&&SPB[q.sp].sl==sl))return 'Déjà en construction';if(c.bq.length>=bqMax(c))return 'File de construction pleine';
 if(!can(c,spCost(k)))return 'Ressources insuffisantes';if(popUsed(c)+SPPOP>popMax(c))return 'Population insuffisante : il faut '+SPPOP+' habitants libres';pay(c,spCost(k));const st=c.bq.length?c.bq[c.bq.length-1].end:S.gt;c.bq.push({b:'sp',sp:k,st,end:st+12*H*1000*senPct(c.b.senat)/S.speed});return ''}
function cancelBuild(c,i){const q=c.bq[i];if(!q||i!=c.bq.length-1)return;c.bq.pop();
 if(q.b=='sp')return gain(c,spCost(q.sp).map(x=>x*.9));const l=lvq(c,q.b);gain(c,bcostL(c,q.b,l+1).map(x=>R(x*.9)))}
function research(c,k){const r=RS[k];if(c.rs[k]||c.rq.some(q=>q.k==k))return 'Déjà recherché';if(c.b.academie<r.a)return 'Requiert Académie '+r.a;
 if(c.rq.length)return 'Une recherche est déjà en cours';if(rpUsed(c)+r.rp>rpMax(c))return 'Points de recherche insuffisants';if(!can(c,r.c))return 'Ressources insuffisantes';
 pay(c,r.c);c.rq.push({k,end:S.gt+H*(1+r.a/3)*1000/S.speed});return ''}
function unresearch(c,k){if(!c.rs[k])return '';delete c.rs[k];return ''}
const favOf=(c,g)=>c.o===S.pid?S.fav[g]||0:S.players[c.o].fav||0;
function payFav(c,g,x){if(c.o===S.pid)S.fav[g]-=x;else S.players[c.o].fav-=x}
function maxTrain(c,k){const u=UN[k];let n=Math.floor((popMax(c)-popUsed(c))/u.p);if(u.fav)n=Math.min(n,Math.floor(favOf(c,u.g)/u.fav));ucost(c,k).forEach((x,i)=>{if(x)n=Math.min(n,Math.floor(c.r[RES[i]]/x))});return Math.max(0,n)}
function train(c,k,n){const u=UN[k];if(!uOk(c,k))return 'Bâtiment ou recherche requis';n=Math.min(n|0,maxTrain(c,k));if(n<1)return 'Ressources ou population insuffisantes';
 const q=u.l?c.uq:c.nq;if(q.length>=(c.o==S.pid&&!advOn('armateur')?4:7))return 'File pleine'+(c.o==S.pid&&!advOn('armateur')?' (l’armateur l’allonge)':'');pay(c,ucost(c,k).map(x=>x*n));if(u.fav)payFav(c,u.g,u.fav*n);
 const per=u.t*1000/S.speed*unitPct(u.l?c.b.caserne:c.b.port)*(hasRs(c,u.l?'formateur':'charpentier')&&!u.g?.9:1)*(c.o==S.pid&&advOn('armateur')?.9:1)*(fxOn(c,u.l?'naiss':'appel')?.5:1);q.push({k,n,per,next:q.length?0:S.gt+per});if(c.o==S.pid)S.qf.trained=(S.qf.trained||0)+n;return ''}
// ---- mouvements
// transports requis : vers une autre île, ou dès qu’un navire accompagne l’attaque (attaque navale, mêmes contraintes que d’une île à l’autre)
const hasShip=u=>Object.keys(u||{}).some(k=>u[k]>0&&UN[k]&&!UN[k].l);
function needTr(f,t,u){return landPop(u)>0&&(f.isl!==t.isl||hasShip(u))}
// ---- bilan militaire et rapatriement de toute une garnison
const isOff=x=>x.l?x.a>(x.d[0]+x.d[1]+x.d[2])/3:x.a>x.d;
function milSum(u){const m={at:{c:0,t:0,j:0},an:{c:0,t:0,j:0},def:[0,0,0],dn:0,on:0,nA:0,nD:0,cap:0,pop:uPop(u),tr:hold(u),lp:landPop(u),land:0,sea:0};
 for(const k in u){const n=u[k]||0,x=UN[k];if(!n)continue;if(x.l){m.land+=n;if(x.a){m.at[x.at]+=x.a*n;m.an[x.at]+=n}if(isOff(x))m.on+=n;else m.dn+=n;x.d.forEach((v,i)=>m.def[i]+=v*n);m.cap+=(x.cap||0)*n}
  else if(!x.hold&&k!='colon'){m.sea+=n;m.nA+=x.a*n;m.nD+=x.d*n}}return m}
function homeOf(c){const own=citiesOf(c.o).filter(x=>x.id!==c.id);if(!own.length)return null;const f=S.cities[c.from];if(f&&f.o===c.o&&f.id!==c.id)return f;return own.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0]}
// troupes venues d’une autre cité (escorte des colons, armée de siège) : elles restent nourries par leur cité d’origine
function lendU(c,o,f,u){u=Object.fromEntries(Object.entries(u||{}).filter(([k,n])=>n>0));if(!uCount(u))return;const h=S.cities[f];if(h&&h.o===o&&h.id!==c.id){const x=c.sup.find(z=>z.o===o&&z.f===f&&!z.until);if(x)addTo(x.u,u);else c.sup.push({o,f,u,until:0})}else addTo(c.u,u)}
function recallAll(c,dir){let n=0;if(dir=='in'){for(const z of c.sup.splice(0)){n+=uCount(z.u);goBack({k:'sup',o:z.o,f:z.f,t:c.id,u:z.u})}}
 else for(const x of Object.values(S.cities))x.sup=x.sup.filter(z=>{if(z.f!==c.id||z.o!==c.o)return true;n+=uCount(z.u);goBack({k:'sup',o:z.o,f:z.f,t:x.id,u:z.u});return false});return n}
function sendAll(c,tid){const t=S.cities[tid];if(!t||t.o!==c.o||t.id===c.id)return{e:'Choisissez une autre de vos cités'};
 let home=0;c.sup=c.sup.filter(z=>{if(z.o!==c.o||!uCount(z.u))return true;home+=uCount(z.u);goBack({k:'sup',o:z.o,f:z.f,t:c.id,u:z.u});return false});
 const u={};for(const k in c.u)if(c.u[k]>0)u[k]=c.u[k];if(!uCount(u))return home?{n:home,left:0}:{e:'Aucune troupe à envoyer'};let left=0;
 if(needTr(c,t,u)){const h=hold(u,c),lp=landPop(u);if(lp>h){const ks=Object.keys(u).filter(k=>UN[k].l&&!UN[k].fly).sort((a,b)=>UN[b].p-UN[a].p);let need=lp-h;for(const k of ks){if(need<=0)break;const x=Math.min(u[k],Math.ceil(need/UN[k].p));u[k]-=x;left+=x;need-=x*UN[k].p}}}
 const e=send('sup',c,tid,u);return e?(home?{n:home,left:uCount(u)}:{e}):{n:uCount(u)+home,left}}
// anti-timing (comme Grepolis) : ± 10 s à vitesse ×1, réduit avec la vitesse du monde
const ATJ=()=>Math.max(2,Math.round(10/(S.speed||1)));
function send(k,f,tid,u,extra){const t=tpos(tid);if(!t)return 'Cible introuvable';u=Object.fromEntries(Object.entries(u||{}).filter(([x])=>UN[x]).map(([x,n])=>[x,Math.floor(+n||0)]).filter(([x,n])=>n>0));
 for(const x in u)if((f.u[x]||0)<u[x])return 'Troupes insuffisantes';
 if(['atk','sup','col','vatk'].includes(k)&&!uCount(u))return 'Choisissez des unités';
 if(needTr(f,t,u)&&landPop(u)>hold(u,f))return 'Transports insuffisants : '+landPop(u)+' places requises, '+hold(u,f)+' disponibles';
 const tc=S.cities[tid];
 if(k=='atk'){if(!tc)return 'Cible invalide';const sieged=tc.siege&&tc.siege.o!==f.o;
  if(tc.o===f.o&&!sieged)return 'Vous ne pouvez pas attaquer vos propres cités';
  if(S.gt<S.prot&&(tc.o==S.pid||f.o==S.pid))return 'Protection divine encore active';
  const r=rel(f.o,tc.o);if((r=='ally'||r=='peace')&&f.o!=S.pid&&!sieged)return 'Paix en vigueur';
  if(u.colon>0&&!hasRs(f,'conquete'))return 'Assiéger une cité demande la recherche Conquête (Académie 28)'}
 if(k=='sup'&&tc&&tc.siege&&!sgAlly(f.o,tc.siege.o))return 'Cité assiégée : attaquez les assiégeants pour briser le siège';
 if(k=='col'&&(tc||!u.colon))return 'Il faut un navire colonisateur et un emplacement libre';
 if(k=='vatk'&&!uSum(u,x=>x.l?1:0))return 'Il faut des troupes terrestres';
 if(u.colon&&k=='atk'&&!uSum(u,x=>x.l?1:0))return 'Le colonisateur doit être escorté de troupes terrestres';
 if((k=='col'||(k=='atk'&&u.colon))&&!cityRoom(f.o))return f.o!=S.pid?'Culture':'Niveau de culture insuffisant : '+cityCount()+' cité(s) sur '+maxCities()+' permises. Organisez des fêtes (Sénat).';
 const hk=extra&&extra.hero;if(hk){const hc=f.hero;if(!heroAt(f)||hc.k!==hk||k!='atk')return 'Héros indisponible'}
 const r=extra&&extra.r||[0,0,0];if(k=='spy'){if(!f.b.grotte)return 'Construisez une grotte';if(r[2]<1000)return 'Un espion coûte au moins 1 000 d’argent';if((f.cav||0)<r[2])return 'Pas assez d’argent dans la grotte'}else if(r.some((x,i)=>f.r[RES[i]]<x))return 'Ressources insuffisantes';
 for(const x in u)f.u[x]-=u[x];if(k=='spy')f.cav-=r[2];else RES.forEach((x,i)=>f.r[x]-=r[i]);
 const hspd=hk&&hk=='theron'?1+hPct(f.hero)/100:1;if(hk)f.hero.away=1;
 const sec=travelSec(f,t,u,k)/hspd,m=Object.assign({id:S.nid++,k,o:f.o,f:f.id,t:tid,u,r,st:S.gt,at:S.gt+sec*1000},extra||{},{r,hspd});
 if(k=='atk'){const j=ATJ();m.at=Math.max(S.gt+1000,m.at+Math.round((Math.random()*2-1)*j*1000))}// anti-timing : l’heure exacte n’est connue qu’au départ
 if(k=='atk'&&f.vent){m.vent=1;f.vent=0}
 if(k=='atk'&&hasRs(f,'belier'))m.bel=1;m.perce=k=='atk'&&extra&&extra.perce&&hasRs(f,'perce')?1:0;if(k=='atk'&&hasRs(f,'selection'))m.sel=1;if(k=='spy'&&hasRs(f,'crypto'))m.crypto=1;
 S.mv.push(m);
 if(f.o==S.pid){if(k=='atk')qf('atk');if(k=='spy')qf('spy');if(k=='vatk')qf('vatk')}
 if(k=='atk'){const def=tc.siege&&tc.siege.o!==f.o?tc.siege.o:tc.o;
  if(f.o==S.pid&&!S.players[def].hum){const b=S.players[def];b.sc=Math.max(-100,b.sc-30);if(b.st!='war'&&rel(S.pid,def)!='ally'){b.prevSt=b.st;b.prevAt=S.gt;setRel(S.pid,b.id,'war')}}
  if(f.o!=S.pid&&def!=S.pid&&!hostile(f.o,def)&&rel(f.o,def)!='ally')setRel(f.o,def,'war');
  if(tc.o==S.pid)note('Attaque entrante sur '+tc.n+' !','atk');else if(tc.siege&&tc.siege.o==S.pid&&f.o!=S.pid)note(S.players[f.o].name+' attaque votre siège de '+tc.n+' : arrivée '+clock(m.at),'atk');respond(m)}
 return ''}
function cancelMove(m){const lim=Math.min(600*1000/S.speed,(m.at-m.st)/2);if(m.k=='ret'||S.gt-m.st>lim)return 'Trop tard pour annuler';
 const back=S.gt-m.st;Object.assign(m,{k:'ret',t:m.f,f:m.t,st:S.gt,at:S.gt+back,canceled:1});return ''}
function schedule(o){S.sched.push(Object.assign({id:S.nid++},o));S.sched.sort((a,b)=>a.at-b.at)}
function runSched(s){const f=S.cities[s.f];if(!f||f.o!==s.o)return;const t=S.cities[s.t];
 let u=s.u;if(!u){if(!t)return;u=botForce(f,t,s.nav||0,S.players[s.o]);if(!u)return}else u=Object.fromEntries(Object.entries(u).map(([k,n])=>[k,Math.min(n,f.u[k]||0)]));
 if(s.o!=S.pid){const p=S.players[s.o];if(f.god=='zeus'&&p.fav>=250&&Object.keys(u).some(k=>u[k]>0&&WARSHIP(UN[k]))){f.vent=1;p.fav-=250}}
 if(s.colon&&(f.u.colon||0)>0)u.colon=1;const ex=s.r?{r:s.r}:{};if(s.sgd)ex.sgd=1;const e=send(s.k,f,s.t,u,ex);if(!e&&s.aosup)note((S.players[s.o]?.name||'Un allié')+' envoie ses renforts vers '+(t?t.n:'?')+' : arrivée à '+clock(S.mv[S.mv.length-1].at),'sup');if(e&&s.o==S.pid)report({kind:'info',win:0,title:'Envoi programmé échoué depuis '+f.n,lines:[e]});else if(!e&&s.o==S.pid)note('Envoi programmé parti de '+f.n,'sup');else if(!e&&s.ao){const m=S.mv[S.mv.length-1];if(m&&m.f==s.f&&m.o==s.o){m.ao=1;note((S.players[s.o]?.name||'Un allié')+' lance son attaque sur '+(t?t.n:'?')+' : arrivée à '+clock(m.at),'atk')}}}
// renforts automatiques : propre défense, alliés et membres d'alliance
// rapport au joueur quand un défenseur lance un sort sur son attaque
function spellHit(m,g,k,kill,p){if(m.o!=S.pid)return;const P=GODS[g].pw[k],tc=S.cities[m.t];report({kind:'spell',win:0,pw:k,god:g,title:'Sort subi : '+P.n+' sur votre attaque',lines:[(p&&p.name||'Le défenseur')+' invoque '+GODS[g].n+' pour protéger '+(tc?tc.n:'sa cité')+'.',P.d],kill:kill&&uCount(kill)?kill:null,bp:0})}
function respond(m){const tc=S.cities[m.t],D=DF(),def=tc.siege&&tc.siege.o!==m.o?tc.siege.o:tc.o;botHelpAsk(m,tc,def);botBrace(m,tc,def,D);
 for(const p of Object.values(S.players)){if(p.hum||p.dead)continue;const ownDef=p.id===def,ally=!ownDef&&rel(p.id,def)=='ally';
  if(!ownDef&&!ally)continue;
  if(ownDef){const g=tc.god,ch=Math.random()<D.smart;if(g=='athena'&&ch&&p.fav>=200&&!(tc.fx&&tc.fx.force)){tc.fx=tc.fx||{};tc.fx.force=1;p.fav-=200}
   if(g=='poseidon'&&ch&&p.fav>=280&&Object.keys(m.u).some(k=>m.u[k]>0&&WARSHIP(UN[k]))){spellHit(m,'poseidon','tempete',lose(m.u,.1+Math.random()*.2,WARSHIP),p);pwMv(m,GODS.poseidon.pw.tempete.n);p.fav-=280}
   if(g=='zeus'&&ch&&p.fav>=300&&landPop(m.u)>200){spellHit(m,'zeus','colere',lose(m.u,.1+Math.random()*.2,x=>x.l),p);pwMv(m,GODS.zeus.pw.colere.n);p.fav-=300}
   if(g=='hera'&&ch&&p.fav>=140&&!m.nost){m.nost=1;spellHit(m,'hera','nostalgie',null,p);pwMv(m,GODS.hera.pw.nostalgie.n);p.fav-=140}}
  if(tc.siege&&tc.siege.o!==m.o)continue;
  if(Math.random()>(ownDef?D.sup:def==S.pid?Math.max(.5,D.sup):.45)*(.4+.6*skill(p)))continue;
  for(const c of citiesOf(p.id)){if(c.id===tc.id||Math.hypot(c.x-tc.x,c.y-tc.y)>550)continue;const u={};
   for(const k of['epee','archer','hoplite','bireme','char'])if(c.u[k]>0)u[k]=Math.floor(c.u[k]*(ownDef?.5:.35));
   fitTransport(c,tc,u,['epee','archer','hoplite','char']);
   if(uCount(u)<3)continue;if(S.gt+travelSec(c,tc,u,'sup')*1000>=m.at)continue;
   send('sup',c,tc.id,u,{auto:1,until:m.at+1800*1000/S.speed});
   if(def==S.pid)note(p.name+' envoie des renforts à '+tc.n,'sup')}}}
// un bot attentif voit l’attaque arriver : il esquive ses troupes offensives, recrute des défenseurs qui seront prêts à temps, lève la milice
function botBrace(m,tc,def,D){const p=S.players[def];if(!p||p.hum||p.dead||tc.o!==def||tc.siege||m.k!='atk'||!uSum(m.u,x=>x.l?1:0))return;const sk=skill(p);
 p.alert=Math.max(p.alert||0,m.at);p.thr=Math.max(p.thr||0,S.gt+12*3600e3/S.speed);p.next=Math.min(p.next||Infinity,S.gt+rnd(1,6)*60e3);
 if(Math.random()>D.smart*(.25+.75*sk)+.1)return;
 const left=m.at-S.gt,nz=1+rnd(-D.noise,D.noise),A=Object.fromEntries(Object.entries(m.u).map(([k,n])=>[k,Math.round(n*nz)]));
 const dg=tc.dg&&!tc.dg.out?tc.dg:{o:def,u:{}};dg.go=Math.min(dg.go||Infinity,m.at-60e3/S.speed);dg.back=Math.max(dg.back||0,m.at+600e3/S.speed);
 const home=()=>{const d=addTo(Object.assign({},tc.u),tc.sup.reduce((x,y)=>addTo(x,y.u),{}));for(const k of OFF)if(dg.dodge&&isOff(UN[k]))delete d[k];return d};
 const offN=OFF.reduce((t,k)=>t+(isOff(UN[k])?tc.u[k]||0:0),0);if(offN>=10&&sk>.3){dg.dodge=1}
 let r=calcBattle(A,home(),defOpts(tc));
 if(r.win&&r.hasLand){const dk=DEFK().filter(k=>!UN[k].g&&uOk(tc,k));if(dk.length){const at=r.at||{c:1,t:1,j:1},tot=at.c+at.t+at.j||1,val=k=>(UN[k].d[0]*at.c+UN[k].d[1]*at.t+UN[k].d[2]*at.j)/tot/(UN[k].c[0]+UN[k].c[1]+UN[k].c[2]);
   const k=dk.sort((a,b)=>val(b)-val(a))[0],per=UN[k].t*1000/S.speed*unitPct(tc.b.caserne),busy=tc.uq.reduce((t,q)=>t+q.n*q.per,0),n=Math.min(maxTrain(tc,k),Math.floor((left-busy)/per));
   if(n>=3&&!train(tc,k,n))dg.tr=(dg.tr||0)+n}
  r=calcBattle(A,home(),Object.assign(defOpts(tc),{mil:milN(tc)}));if(!milOn(tc)&&tc.b.ferme&&(r.win?sk>.6:true)&&left<MILH*3600e3/S.speed)dg.mil=1}
 if(dg.dodge||dg.mil||dg.tr)tc.dg=dg}
function fitTransport(c,t,u,cut){if(c.isl===t.isl){delete u.transport;delete u.rapide}if(!needTr(c,t,u)){delete u.transport;delete u.rapide;return u}const cb=hasRs(c,'couchettes')?6:0,hT=UN.transport.hold+cb,hR=UN.rapide.hold+cb,nT=c.u.transport||0,nR=c.u.rapide||0,h=nT*hT+nR*hR;let need=landPop(u);
 if(need>h)for(const k of cut)if(u[k]&&need>h){const x=Math.min(u[k],Math.ceil((need-h)/UN[k].p));u[k]-=x;need-=x*UN[k].p}
 delete u.transport;delete u.rapide;need=landPop(u);if(!need)return u;
 if(nR*hR>=need)u.rapide=Math.ceil(need/hR);else{u.rapide=nR;u.transport=Math.min(nT,Math.ceil((need-nR*hR)/hT));if(u.transport*hT>=need){u.transport=Math.ceil(need/hT);delete u.rapide}}
 for(const k of ['rapide','transport'])if(!u[k])delete u[k];return u}
// ---- combat
function fight(a,d){if(d<=0)return{win:a>0,aL:0,dL:a>0?1:0};if(a<=0)return{win:false,aL:1,dL:0};return a>d?{win:true,aL:(d/a)**1.5,dL:1}:{win:false,aL:1,dL:(a/d)**1.5}}
function calcBattle(A,Du,o={}){const r={win:true,aLn:0,dLn:0,aLl:0,dLl:0,hasLand:uSum(A,x=>x.l?1:0)>0},am=(o.mor||1)*(1+(o.luck||0)),lam=am*(o.hA||1)*(o.force?1.1:1)*(o.nost?.9:1),nf=o.night?2:1;
 r.nA=uSum(A,x=>x.l?0:x.a*(x.g&&o.sel?1.1:1))*am*(o.hN||1)*(o.bel?1.1:1)*(o.perce?.5:1)*(o.vent?1.1:1)*(o.nost?.9:1);r.nD=uSum(Du,x=>x.l?0:x.d*(x.g&&o.dsel?1.1:1))*nf*(o.hDN||1)*(o.dbel?1.1:1);
 if(o.sea===false){r.nD=0;r.nA=0}
 let tL=0;if(r.nD>0){const f=fight(r.nA,r.nD);if(!f.win){tL=Math.max(0,Math.min(1,(r.nD-r.nA)/(r.nD+r.nA*(o.perce?3:1))));Object.assign(r,{win:false,aLn:1,aLt:tL,aLl:tL,dLn:f.dL,navLost:1});if(!o.perce||!r.hasLand||tL>=1){r.aLl=r.hasLand?tL:0;return r}r.win=true}else{r.aLn=f.aL;r.dLn=1}}
 else if(r.nA>0)r.dLn=1;
 if(!r.hasLand)return r;
 const at={c:0,t:0,j:0};for(const k in A)if(A[k]&&UN[k].l)at[UN[k].at]+=A[k]*(1-tL)*UN[k].a*lam*(UN[k].g&&o.sel?1.1:1);r.lA=at.c+at.t+at.j;r.at=at;
 const wall=Math.max(0,o.wall||0),tot=r.lA||1;
 let D=(o.dforce?1.1:1)*uSum(Du,x=>x.l?(r.lA?(x.d[0]*at.c+x.d[1]*at.t+x.d[2]*at.j)/tot:(x.d[0]+x.d[1]+x.d[2])/3)*(x.g&&o.dsel?1.1:1):0);
 r.lD=(D*(1+(wall?GWALL[Math.min(25,wall)-1]/100:0))*(o.tour?1.1:1)*(o.phal?1.1:1)+10+10*wall+6*(o.mil||0))*nf*(o.hD||1);r.wall=wall;
 const f=fight(r.lA,r.lD);if(!f.win)Object.assign(r,{win:false,aLl:1,dLl:f.dL});else Object.assign(r,{win:true,aLl:tL+(1-tL)*f.aL,dLl:1});return r}
function lose(u,frac,f){const dead={};if(frac<=0)return dead;for(const k in u)if(u[k]&&f(UN[k])){const n=frac>=1?u[k]:Math.round(u[k]*frac);dead[k]=n;u[k]-=n}return dead}
function addTo(a,b){for(const k in b)if(b[k])a[k]=(a[k]||0)+b[k];return a}
const milN=c=>{const g=hasRs(c,'garde');return Math.min(g?375:250,(g?15:10)*(c.b.ferme||0))},milOn=c=>!!(c.mil&&c.mil>S.gt);
function defOpts(c){return{mil:milOn(c)?milN(c):0,wall:c.b.muraille,tour:c.sp[1]=='tour',phal:hasRs(c,'phalange'),dbel:hasRs(c,'belier'),dsel:hasRs(c,'selection'),dforce:!!(c.fx&&c.fx.force)}}
// moral, chance, nuit, brûlots, héros
function moral(a,d){if(!S.cfg.mor||!S.players[d]||a==d)return 1;const pa=ppts(a),pd=ppts(d);return pd>=pa?1:Math.max(.3,Math.min(1,.3+3*pd/Math.max(1,pa)))}
const hourOf=t=>Math.floor((Math.floor(t/1000)+8*H)%86400/H);
const isNight=t=>!!(S.cfg&&S.cfg.nuit)&&hourOf(t)<8;
function fireShips(A,Du){const out={a:{},d:{}};let n=Math.min(Du.brulot||0,uSum(A,(x,k)=>['galere','leger','bireme','hippocampe'].includes(k)?1:0));if(!n)return out;
 out.d.brulot=n;Du.brulot-=n;for(const k of['galere','leger','hippocampe','bireme'])while(n>0&&A[k]>0){A[k]--;n--;out.a[k]=(out.a[k]||0)+1}return out}
function fireP(A,pools){const Du=pools.reduce((s,p)=>addTo(s,p.u),{});const f=fireShips(A,Du);let n=f.d.brulot||0;for(const p of pools){const x=Math.min(n,p.u.brulot||0);if(x){p.u.brulot-=x;n-=x}}return f}
const HEROS={
archelaos:{n:'Archélaos',t:'Général vétéran',img:'h_1',ef:'atk',d:'+{x} % d’attaque terrestre quand il mène une attaque.'},
alkandros:{n:'Alkandros',t:'Jeune champion',img:'h_2',ef:'loot',d:'+{x} % de butin et +{y} % d’attaque quand il mène une attaque.'},
iole:{n:'Iolè',t:'Archère',img:'h_3',ef:'def',d:'+{x} % de défense terrestre pour sa cité.'},
theron:{n:'Théron',t:'Stratège',img:'h_4',ef:'spd',d:'Les attaques qu’il mène voyagent {x} % plus vite, et il donne +{y} % d’attaque.'},
nausicrate:{n:'Nausicrate',t:'Capitaine',img:'h_5',ef:'nav',d:'+{x} % d’attaque navale qu’il mène, et de défense navale pour sa cité.'},
hiera:{n:'Hiéra',t:'Prêtresse',img:'h_6',ef:'fav',d:'+{x} % de faveur produite dans sa cité, +{y} % de défense.'}};
const HCOST=[2000,2000,3000],HMAX=20,xpNeed=lv=>80*lv;
const hPct=h=>10+h.lv;
const heroAt=c=>c&&c.hero&&!c.hero.away&&!(c.hero.hurt>S.gt)?c.hero:null;
function hireHero(c,k){if(!HEROS[k])return 'Impossible';if(c.b.senat<8)return 'Requiert Sénat 8';if(c.hero)return 'Cette cité a déjà un héros';
 if(citiesOf(c.o).some(x=>x.hero&&x.hero.k==k))return 'Ce héros sert déjà dans une autre cité';const cost=HCOST.map(x=>R(x*(1+.5*citiesOf(c.o).filter(x=>x.hero).length)));
 if(!can(c,cost))return 'Ressources insuffisantes';pay(c,cost);c.hero={k,lv:1,xp:0,away:0,hurt:0};return ''}
function heroXp(c,x){const h=c&&c.hero;if(!h||x<=0)return;h.xp+=x;while(h.lv<HMAX&&h.xp>=xpNeed(h.lv)){h.xp-=xpNeed(h.lv);h.lv++;if(c.o==S.pid)note(HEROS[h.k].n+' passe au niveau '+h.lv,'bld')}}
const heroOf=(o,k)=>citiesOf(o).find(c=>c.hero&&c.hero.k==k);
function heroHome(m,hurt){if(!m.hero)return;const c=heroOf(m.o,m.hero);if(c){c.hero.away=0;if(hurt){c.hero.hurt=S.gt+6*H*1000/S.speed;if(c.o==S.pid)note(HEROS[m.hero].n+' est rentré blessé : il se soigne','atk')}}m.hero=null}
function heroBack(m){const f=S.cities[m.f],pos=tpos(m.t)||m.qp;if(!m.hero)return;if(!f||!pos||f.o!==m.o)return heroHome(m,true);
 const sec=travelSec(pos,f,{},'ret')/(m.hspd||1);S.mv.push({id:S.nid++,k:'ret',o:m.o,f:m.t,t:m.f,u:{},r:[0,0,0],st:S.gt,at:S.gt+sec*1000,hero:m.hero,hurtH:1,qp:m.qp});m.hero=null}
function bPrep(m,c){const breaking=!!(c.siege&&c.siege.o!==m.o),dOwner=breaking?c.siege.o:c.o;
 const pools=breaking?[{o:c.siege.o,u:c.siege.u}]:[{o:c.o,u:c.u}].concat(c.sup);
 if(m.luck==null)m.luck=R(rnd(-.3,.3)*100)/100;
 const fc=S.cities[m.f],o=Object.assign(defOpts(c),{vent:m.vent,force:m.force,nost:m.nost,bel:m.bel,sel:m.sel,perce:m.perce,luck:m.luck,mor:moral(m.o,dOwner),night:isNight(m.at),sea:Object.keys(m.u).some(k=>m.u[k]>0&&(!UN[k].l||!UN[k].fly&&(!fc||fc.isl!==c.isl)))});
 const ah=m.hero&&heroOf(m.o,m.hero),dh=!breaking&&heroAt(c);
 if(ah){const h=ah.hero,x=hPct(h)/100;o.ah=h;if(h.k=='archelaos')o.hA=1+x;if(h.k=='alkandros'){o.hA=1+x/2;o.hL=1+x}if(h.k=='theron')o.hA=1+x/2;if(h.k=='nausicrate')o.hN=1+x}
 if(dh){const x=hPct(dh)/100;o.dh=dh;if(dh.k=='iole')o.hD=1+x;if(dh.k=='hiera')o.hD=1+x/2;if(dh.k=='nausicrate')o.hDN=1+x}
 if(m.o==S.pid&&advOn('stratege'))o.hA=(o.hA||1)*1.2;if(dOwner==S.pid&&advOn('stratege'))o.hD=(o.hD||1)*1.2;
 return{breaking,dOwner,pools,o}}
function modLines(o,r){const L=[];if(o.mor<1)L.push('Moral de l’attaquant : '+R(o.mor*100)+' % (cible bien plus faible)');
 L.push('Chance : '+(o.luck>=0?'+':'')+R(o.luck*100)+' %');if(o.night)L.push('Bonus de nuit : défense doublée');
 if(o.ah)L.push('Héros attaquant : '+HEROS[o.ah.k].n+' niv. '+o.ah.lv);if(o.dh)L.push('Héros défenseur : '+HEROS[o.dh.k].n+' niv. '+o.dh.lv);return L}
let tacHook=null;
function battle(m,tac){const c=S.cities[m.t];if(!c){heroHome(m);return goBack(m)}
 if(c.siege&&c.siege.o===m.o){addTo(c.siege.u,m.u);heroHome(m);return}
 const P=bPrep(m,c),{breaking,dOwner,pools,o}=P,A=m.u;
 const before={a:Object.assign({},A),d:pools.reduce((s,p)=>addTo(s,p.u),{})};
 const poolPop=pools.map(p=>uPop(p.u));
 const sgCol=breaking?(c.siege.u.colon||0):0;
 const fr=fireP(A,pools),Du=pools.reduce((s,p)=>addTo(s,p.u),{});
 if(c.fx&&c.fx.force)c.fx.force=0;const r=calcBattle(A,Du,o),lossA=Object.assign({},fr.a),lossD=Object.assign({},fr.d),L=[];
 if(fr.d.brulot)L.push(fr.d.brulot+' brûlot(s) se jettent sur la flotte : '+fr.d.brulot+' navire(s) attaquant(s) détruit(s).');
 if(m.cast&&m.cast.length)L.push('Pouvoirs divins sur cette attaque : '+m.cast.join(', ')+'.');if(o.dforce)L.push('Ardeur héroïque : les défenseurs gagnent 10 % de force.');
 if(r.nD>0||r.nA>0)L.push('Bataille navale : '+F(r.nA)+' contre '+F(r.nD));else if(o.sea===false&&uSum(Du,x=>x.l?0:x.d)>0)L.push((S.cities[m.f]&&S.cities[m.f].isl!==c.isl?'Attaque aérienne':'Attaque par la terre, sur la même île')+' : la flotte de la cité ne combat pas, ses navires restent visibles.');
 addTo(lossA,lose(A,r.aLn,x=>!x.l&&x.a>0));addTo(lossA,lose(A,r.aLt!=null?r.aLt:r.aLn,x=>!x.l&&!(x.a>0)));if(r.navLost&&r.aLt<1)L.push(o.perce?'Attaque percée : la flotte est vaincue, mais '+R((1-r.aLt)*100)+' % des transports touchent la côte.':'Flotte vaincue : '+R((1-r.aLt)*100)+' % des transports font demi-tour avec leurs troupes.');pools.forEach(p=>addTo(lossD,lose(p.u,r.dLn,x=>!x.l)));
 if(tac&&r.hasLand&&r.lA!=null&&(r.win||tac.sec)){r.win=tac.win;if(tac.win&&m.o==S.pid)qf('tacw');if(tac.heroDown&&m.hero)m.hurtH=1;r.wall=tac.wall;L.push((tac.sec?'Assaut commandé en '+Math.floor(tac.sec/60)+' min '+String(tac.sec%60).padStart(2,'0')+' s':'Bataille terrestre commandée en '+tac.turns+' tour(s)')+(tac.ret?' : vous avez sonné la retraite.':'.'));
  for(const k in tac.la){const n=Math.min(A[k]||0,tac.la[k]);if(n){A[k]-=n;lossA[k]=(lossA[k]||0)+n}}
  for(const k in tac.ld){let n=Math.min(Du[k]||0,tac.ld[k]);const tot=Du[k]||0;if(!n)continue;lossD[k]=(lossD[k]||0)+n;
   pools.forEach((p,i)=>{if(!p.u[k])return;const x=i==pools.length-1?Math.min(p.u[k],n):Math.min(p.u[k],n,R(tac.ld[k]*p.u[k]/tot));p.u[k]-=x;n-=x});
   for(const p of pools)while(n>0&&p.u[k]>0){p.u[k]--;n--}}}
 else{if(r.lA!=null)L.push('Bataille terrestre : '+F(r.lA)+' contre '+F(r.lD)+(r.wall?' (muraille '+r.wall+')':''));
  addTo(lossA,lose(A,r.aLl,x=>x.l));pools.forEach(p=>addTo(lossD,lose(p.u,r.dLl,x=>x.l)))}
 let sunk=false,broke=false;if(breaking&&sgCol){const navW=o.sea!==false&&r.dLn>=1&&uSum(A,x=>x.l?0:1)>0,landW=r.win&&r.hasLand;
  if(navW||landW){sunk=true;const left=c.siege.u.colon||0;if(left){c.siege.u.colon=0;lossD.colon=(lossD.colon||0)+left}}
  else if((c.siege.u.colon||0)<sgCol){const back=sgCol-(c.siege.u.colon||0);c.siege.u.colon=sgCol;lossD.colon-=back;if(!lossD.colon)delete lossD.colon}}
 if(sunk){broke=true;const sg=c.siege,so=S.players[sg.o];c.siege=null;delete sg.u.colon;L.push('Le navire colonisateur est coulé : le siège de '+c.n+' est levé !'+(uCount(sg.u)?' Les assiégeants survivants rentrent chez eux.':''));
  for(const z of sgShares(sg))goBack({o:z.o,f:z.f,t:c.id,u:z.u});if(rlv(m.o,so.id,c.o))news(S.players[m.o].name+' brise le siège de '+c.n+' ('+so.name+')');if(c.o==S.pid&&m.o!=S.pid)note('Le siège de '+c.n+' est levé !','sup')}
 if(c.dg&&c.dg.out&&uCount(c.dg.u)&&c.dg.o===dOwner)L.push('Le défenseur vous a vu venir : ses troupes offensives ont quitté la cité avant l’assaut.');const win=r.win;let loot=[0,0,0],siege=false;if(win&&!r.naval0&&milOn(c)){c.mil=0;L.push('La milice levée a été dispersée.')}
 const kA=uPop(lossA),kD=uPop(lossD);if(m.o==S.pid)addBp(kD);else if(S.players[m.o])S.players[m.o].bpt=(S.players[m.o].bpt||0)+kD;
 // points de la défense : partagés entre le propriétaire et les soutiens, au prorata de la population engagée par chacun (comme sur Grepolis)
 const dTot=poolPop.reduce((a,b)=>a+b,0),dShare={};if(dTot)pools.forEach((p,i)=>{if(poolPop[i])dShare[p.o]=(dShare[p.o]||0)+poolPop[i]/dTot});else dShare[dOwner]=1;
 let myBpD=0;for(const po in dShare){const x=R(kA*dShare[po]);if(!x)continue;if(po==S.pid)myBpD=addBp(x);else if(S.players[po])S.players[po].bpt=(S.players[po].bpt||0)+x}
 if(kA&&Object.keys(dShare).length>1&&Object.keys(dShare).some(po=>po==S.pid))L.push('Points de combat de la défense ('+F(kA)+') partagés entre '+Object.keys(dShare).length+' défenseurs selon leurs troupes : '+Object.entries(dShare).map(([po,s])=>(po==S.pid?'vous':S.players[po]?.name||'?')+' '+F(R(kA*s))).join(', ')+'.');
 if(o.ah)heroXp(heroOf(m.o,o.ah.k),kD);if(o.dh)heroXp(c,kA);
 if(win&&!r.hasLand&&!breaking)L.push('Aucune troupe terrestre : pas de pillage.');
 const fc=S.cities[m.f],catN=A.catapulte||0,mythN=uSum(A,x=>x.g&&x.l?1:0);
 if(win&&r.hasLand){
  if(breaking){}
  else{let carry=uSum(A,x=>x.cap||0)*(o.hL||1);const hd=hideCap(c),av=RES.map(k=>Math.max(0,c.r[k]-hd)),tl=av.reduce((s,v)=>s+v,0);
   if(tl>0)RES.forEach((k,i)=>{const x=Math.min(av[i],R(carry*av[i]/tl));loot[i]=x;c.r[k]-=x});if(hd&&tl<carry&&RES.some(k=>c.r[k]>0))L.push('Cachette de l’entrepôt : '+F(hd)+' de chaque ressource restaient hors d’atteinte.');
   if(A.colon>0){siege=true;heroHome(m);c.siege={o:m.o,f:m.f,u:Object.assign({},A),u0:Object.assign({},A),st:S.gt,end:S.gt+SIEGE()*(hasRs(c,'demo')?1.1:1)};for(const k in A)A[k]=0;sgAlert(c);
    L.push('Le colonisateur jette l’ancre : siège de '+c.n+' jusqu’à '+clock(c.siege.end)+'. Il reste sur place : si un attaquant gagne le combat naval ou terrestre, il coule et le siège est levé.');
    if(rlv(m.o,c.o))news(S.players[m.o].name+' assiège '+c.n+' ('+S.players[c.o].name+')');
    if(c.o==S.pid)note(c.n+' est assiégée ! Brisez le siège avant '+clock(c.siege.end),'atk')}}}
 if(win&&r.hasLand&&!breaking&&catN>0){const n=catN,wl=Math.min(c.b.muraille|0,Math.floor(n/2));if(wl>0){c.b.muraille-=wl;L.push('Les catapultes abattent '+wl+' niveau'+(wl>1?'x':'')+' de muraille (reste '+c.b.muraille+').')}
  if(hasRs(fc,'grele')&&Math.random()<Math.min(1,.1*n)){const bs=Object.keys(BLD).filter(b=>c.b[b]>(b=='senat'?1:0));if(bs.length){const b=pick(bs);c.b[b]--;L.push('Grêle de pierres : '+BLD[b].n+' perd un niveau ('+c.b[b]+').')}}}
 if(win&&r.hasLand&&!breaking&&hasRs(fc,'pilleur')){const n=mythN;if(n>0&&c.god){const x=Math.min(5*n,favOf(c,c.god));if(x>0){payFav(c,c.god,x);const g=fc&&fc.god;if(m.o==S.pid&&g)S.fav[g]=Math.min(500,(S.fav[g]||0)+x);else if(S.players[m.o]&&!S.players[m.o].hum)S.players[m.o].fav=(S.players[m.o].fav||0)+x;L.push('Pillage du temple : '+x+' de faveur emportée.')}}}
 if(m.o==S.pid&&hasRs(fc,'expe'))addBp(R(kA*.1));if(dOwner==S.pid&&!breaking&&hasRs(c,'expe'))addBp(R(kD*.1));
 c.sup=c.sup.filter(s=>uCount(s.u)>0);
 if(c.siege&&!uCount(c.siege.u)&&!siege){c.siege=null}
 const pa=S.players[m.o],pd=S.players[dOwner],involve=[m.o,dOwner,c.o].concat(pools.slice(1).map(p=>p.o));
 const aoR=m.ao&&!involve.includes(S.pid);if(involve.includes(S.pid)||aoR){const mine=m.o==S.pid||aoR;
  report({kind:'atk',win:mine?win:!win,ally:aoR?1:0,title:aoR?'Attaque alliée de '+pa.name+' sur '+c.n+' : '+(win?'victoire':'échec'):(mine?(win?'Victoire':'Défaite')+(breaking?' — contre les assiégeants de ':' — attaque sur '):(win?'Défaite':'Victoire')+(breaking?' — vos assiégeants à ':' — défense de '))+c.n,
   who:pa.name+' ('+(S.cities[m.f]?.n||'?')+') → '+pd.name+' ('+c.n+')',lines:L,before,lossA,lossD,loot,siege,broke,cid:c.id,hid:mine&&Object.keys(before.d).some(k=>(before.d[k]||0)-(lossD[k]||0)>0),seeN:!uSum(before.a,x=>x.l?0:1),hidL:mine&&Object.keys(before.d).some(k=>UN[k].l&&(before.d[k]||0)-(lossD[k]||0)>0),hidN:mine&&!!uSum(before.a,x=>x.l?0:1)&&Object.keys(before.d).some(k=>!UN[k].l&&(before.d[k]||0)-(lossD[k]||0)>0),
   mods:{mor:o.mor,luck:o.luck,night:o.night,wall:r.wall||0,ah:o.ah?[o.ah.k,o.ah.lv]:null,dh:o.dh?[o.dh.k,o.dh.lv]:null,bp:mine?kD:myBpD}})}
 onBattle(m,dOwner,win);if(m.hurtH&&m.hero&&m.o==S.pid)note(HEROS[m.hero].n+' est tombé sur le champ de bataille','atk');if(uCount(A))goBack(m,loot);else heroBack(m)}
function conquer(c){onConquer(c.o,c.siege.o,c);polCq(c.o,c.siege.o);const s=c.siege,prev=c.o,pa=S.players[s.o],pd=S.players[prev];c.o=s.o;c.acq=S.nid++;coReset();c.hero=null;S.fest=(S.fest||[]).filter(f=>f.c!==c.id);c.u=zeroU();c.sup=[];s.u.colon=Math.max(0,(s.u.colon||0)-1);{const sh=sgShares(s);for(const z of sh)if(z.o===s.o)lendU(c,s.o,z.f,z.u);else c.sup.push({o:z.o,f:z.f,u:z.u,until:0})}c.from=s.f;c.fromAt=S.gt;c.bq=[];c.uq=[];c.nq=[];c.rq=[];c.god=null;c.siege=null;
 if(rlv(pa.id,prev))news(pa.name+' a conquis '+c.n+' ('+pd.name+')');for(const mv of S.mv)if(mv.t===c.id&&mv.k=='ret')mv.lost=1;
 if(s.o==S.pid){report({kind:'info',win:1,title:c.n+' vous appartient !',lines:['Le siège a tenu : la cité est conquise.']});qf('conq')}
 if(prev==S.pid){report({kind:'info',win:0,title:c.n+' est tombée',lines:['Le siège n’a pas été brisé à temps.']});note(c.n+' est tombée !','atk')}
 if(!citiesOf(prev).length){if(prev==S.pid)S.over=1;else if(!botRespawn(pd)){news(pd.name+' a disparu du monde égéen.');pd.dead=1;if(pd.al){const a=S.al[pd.al];a.m=a.m.filter(x=>x!=prev)}}}}
function goBack(m,loot){const f=S.cities[m.f];const pos=tpos(m.t)||m.qp;if(!f||!pos||f.o!==m.o){heroHome(m);return}
 const sec=travelSec(pos,f,m.u,'ret')/(m.hspd||1);S.mv.push({id:S.nid++,k:'ret',o:m.o,f:m.t,t:m.f,u:m.u,r:loot||[0,0,0],st:S.gt,at:S.gt+sec*1000,hero:m.hero||null,hurtH:m.hurtH,qp:m.qp,fav:m.fav})}
const caveCap=c=>!c.b.grotte?0:c.b.grotte>=10?Infinity:1000*c.b.grotte;
function caveDep(c,x){if(S.mv.some(m=>m.k=='spy'&&m.f===c.id))return 'Un espion de cette cité est en route : impossible de remplir la grotte avant son arrivée';x=Math.floor(Math.min(x,c.r.a,caveCap(c)-(c.cav||0)));if(!(x>0))return 'Rien à déposer';c.r.a-=x;c.cav=(c.cav||0)+x;return ''}
function spyRep(c){const u=c.siege?Object.assign({},c.siege.u):addTo(Object.assign({},c.u),c.sup.reduce((s,p)=>addTo(s,p.u),{}));return{units:u,b:Object.assign({},c.b),r:Object.assign({},c.r),sp:c.sp.slice(),siege:!!c.siege}}
function arrive(m){const c=S.cities[m.t];if(m.k=='atk'&&c&&c.o!=S.pid&&S.players[c.o]&&!S.players[c.o].hum&&!milOn(c)&&online(S.players[c.o])&&Math.random()<.15+.7*skill(S.players[c.o]))raiseMil(c);if(m.k=='sup'&&m.o==S.pid&&c&&c.o!=S.pid)onHelp(S.players[c.o]);
 if(m.k=='atk')return battle(m);
 if(m.k=='vatk')return vBattle(m);
 if(m.k=='ret'){const o=S.cities[m.t];if(!o||o.o!==m.o||m.lost){heroHome(m);return}addTo(o.u,m.u);gain(o,m.r);if(m.fav&&o.god&&o.o==S.pid)S.fav[o.god]=Math.min(500,S.fav[o.god]+m.fav);heroHome(m,m.hurtH);return}
 if(m.k=='qst')return qArrive(m);
 if(m.k=='sup'){if(c&&m.o==S.pid&&c.o!=S.pid&&S.players[c.o]&&!S.players[c.o].hum)S.players[c.o].sc=Math.min(100,S.players[c.o].sc+4);if(!c)return goBack(m);if(m.sgd&&!(c.siege&&sgAlly(m.o,c.siege.o)))return goBack(m);if(c.siege){if(c.siege.o===m.o)sgAdd(c.siege,m);else if(sgAlly(m.o,c.siege.o)){sgAdd(c.siege,m);if(c.siege.o==S.pid)note((S.players[m.o]||{}).name+' renforce votre siège de '+c.n,'sup')}else battle(m);return}
  if(c.o===m.o){const h=m.h??m.f,hc=S.cities[h];if(h===c.id||!hc||hc.o!==m.o){addTo(c.u,m.u);return}lendU(c,m.o,h,m.u);return}c.sup.push({o:m.o,f:m.f,u:m.u,until:m.until||0});
  if(c.o==S.pid&&m.o!=S.pid)report({kind:'info',win:1,title:'Renforts de '+S.players[m.o].name+' arrivés à '+c.n,lines:['Envoyés depuis '+(S.cities[m.f]?S.cities[m.f].n:'?')+' : '+F(uCount(m.u))+' unités défendent désormais votre cité.'],units:Object.assign({},m.u)});return}
 if(m.k=='trade'){if(!c)return;gain(c,m.r);
  if(m.back&&m.back.some(x=>x>0)){const back=m.back;RES.forEach((k,i)=>c.r[k]=Math.max(0,c.r[k]-back[i]));const f=S.cities[m.f];
   if(f)S.mv.push({id:S.nid++,k:'trade',o:c.o,f:c.id,t:f.id,u:{},r:back,st:S.gt,at:S.gt+travelSec(c,f,{},'trade')*1000})}
  if(c.o==S.pid&&m.o!=S.pid)report({kind:'info',win:1,title:'Marchandises reçues à '+c.n,lines:[(m.mk?'Livraison du marché':'De '+S.players[m.o].name)+' : '+fmtR(m.r)]});return}
 if(m.k=='spy'){if(!c)return;const cv=c.cav||0,ok=m.r[2]*(m.crypto?1.2:1)>=cv*(hasRs(c,'crypt')?1.1:1);if(!ok)c.cav=Math.max(0,cv-m.r[2]);
  if(m.o==S.pid)report({kind:'spy',win:ok,title:(ok?'Espionnage réussi : ':'Espion capturé à ')+c.n,lines:ok?['Cité de '+S.players[c.o].name]:['La grotte de la cité contenait plus d’argent que votre espion n’en avait reçu : il a été démasqué.','La cité perd '+F(Math.min(cv,m.r[2]))+' d’argent de sa grotte.'],spy:ok?spyRep(c):null,cid:c.id});
  else if(c.o==S.pid&&!ok)report({kind:'info',win:1,title:'Espion démasqué à '+c.n,lines:['Un espion de '+S.players[m.o].name+' a été capturé.','Il avait reçu '+F(m.r[2])+' d’argent : votre grotte perd la même somme ('+F(c.cav)+' restants).']});
  if(ok&&m.o!=S.pid)S.players[m.o].intel[c.id]={at:S.gt,u:spyRep(c).units};
  else if(!ok&&c.o!=S.pid&&m.o==S.pid){S.players[c.o].sc-=8}
  c.r.a+=m.r[2]*(ok?0:.5);return}
 if(m.k=='col'){const[i,s]=m.t.slice(1).split('_').map(Number);if(S.islands[i].slots[s].city)return goBack(m);
  m.u.colon--;const nc=addCity(m.o,i,s,m.o==S.pid?'Colonie '+citiesOf(m.o).length:botCName(S.players[m.o],false));nc.r={w:300,s:300,a:300};lendU(nc,m.o,m.f,m.u);nc.from=m.f;nc.fromAt=S.gt;
  if(rlv(m.o))news(S.players[m.o].name+' a fondé '+nc.n);if(m.o==S.pid){qf('conq');report({kind:'info',win:1,title:'Nouvelle cité fondée : '+nc.n,lines:['Vos colons ont fondé une cité. Sélectionnez-la en haut de l’écran.']})}}}
// ---- villages paysans (par joueur humain)
const vkey=(i,v)=>i+'_'+v;
// commerce des villages : chacun propose une seule ressource contre une seule autre, comme sur Grepolis (pas forcément équilibré entre les îles)
const VTP=[['w','s'],['w','a'],['s','w'],['s','a'],['a','w'],['a','s']];
function vPair(v){if(!v.tg){const p=pick(VTP);v.tg=p[0];v.tw=p[1]}return v}
// villages ajoutés aux îles d'un monde existant : 8 sur les grandes îles, 6 sur les moyennes
function vilFill(i,st){const n=i.sk&&i.sk!='ilp_1'?8:!i.sk&&i.vil.length?6:i.vil.length;if(i.vil.length>=n)return;
 for(let k=i.vil.length;k<n;k++){const a=k/n*Math.PI*2+1.3;i.vil.push(vPair({x:R(i.x+Math.cos(a)*i.r*.35),y:R(i.y+Math.sin(a)*i.r*.3),n:cname(),lv:1+(Math.random()*2|0),pl:0}))}
 vilPlace(i,st)}
// place les villages ajoutés sur la terre de l'île, le plus loin possible des cités et des autres villages, sans rien déplacer d'autre
function vilPlace(i,st){const[iw,ih,hx]=ILM[i.tree%4],w=i.r*2.5,bh=w*.9,k=Math.min(w/iw,bh/ih),rw=iw*k,rh=ih*k,x0=i.x-rw/2,y0=i.y-w*.45+(bh-rh)/2;let P=[];
 if(i.sk&&ISP[i.sk]){const q=islRect(i);P=ISP[i.sk].v.map(([x,y])=>({x:q.x0+x*q.w,y:q.y0+y*q.h}))}else for(let y=0;y<32;y++){const row=parseInt(hx.substr(y*8,8),16);for(let x=0;x<32;x++)if(row>>>(31-x)&1)P.push({x:x0+(x+.5)*rw/32,y:y0+(y+.5)*rh/32})}if(!P.length)return;
 const fixed=i.slots.concat(i.vil.filter(v=>v.pl!==0));for(const v of i.vil)if(v.pl===0){let best=null,bd=-1;for(const p of P){const d=Math.min(...fixed.map(o=>Math.hypot(o.x-p.x,o.y-p.y)));if(d>bd){bd=d;best=p}}if(best){v.x=R(best.x);v.y=R(best.y)}delete v.pl;fixed.push(v)}}
function vst(key){if(!S.vs[key]){const[i,v]=key.split('_').map(Number);S.vs[key]={own:0,mood:80,lv:S.islands[i].vil[v].lv,cd:0}}return S.vs[key]}
const vDef=lv=>R(60*lv**1.7+40);
const VOFM=[5,10,20,40,90,180,240,480],VOFY=[[10,16,23,38,51,86,100,166],[12,20,27,45,60,100,116,194],[14,23,31,52,68,113,133,222],[16,26,35,58,76,127,150,250],[18,30,39,65,85,141,166,277],[20,33,43,72,93,155,183,305]];
const vOffers=c=>hasRs(c,'butin')?[0,1,2,3,4,5,6,7]:[0,2,4,6];
const vYieldO=(lv,o,c)=>R(VOFY[Math.max(0,Math.min(5,lv-1))][o]*S.speed*(c&&hasRs(c,'diplo')?1.15:1));
const vYield=(lv,c)=>vYieldO(lv,(S.vof==null?2:S.vof),c);
const vDay=lv=>R((5000+1250*lv)*S.speed),vLeft=st=>{const d=Math.floor(S.gt/864e5);if(st.dd!==d){st.dd=d;st.got=0}return Math.max(0,vDay(st.lv)-(st.got||0))};
function renameCity(c,n){n=String(n||'').replace(/\s+/g,' ').trim();if(!c||c.o!==S.pid)return 'Cité invalide';if(n.length<2)return 'Au moins 2 caractères';if(n.length>20)return '20 caractères au maximum';
 if(citiesOf(S.pid).some(x=>x!==c&&x.n.toLowerCase()==n.toLowerCase()))return 'Vous avez déjà une cité de ce nom';c.n=n;return ''}
const addBp=x=>{x=Math.max(0,R(x));if(!x)return 0;S.bp=(S.bp||0)+x;S.bpT=(S.bpT||0)+x;return x};
function vBattle(m){const[i,v]=m.t.slice(1).split('_').map(Number),V=S.islands[i].vil[v],st=vst(vkey(i,v)),A=m.u;
 let la=0;for(const k in A)if(A[k]&&UN[k].l)la+=A[k]*UN[k].a;const D=st.own?0:vDef(st.lv),f=fight(la,D),before=Object.assign({},A);
 const lossA=lose(A,f.aL,x=>x.l),bpv=m.o==S.pid?addBp(D/12*f.dL):0;if(f.win){st.own=1;st.mood=Math.max(st.mood,70);qf('vil')}
 report({kind:'atk',win:f.win,title:(f.win?'Village '+V.n+' sous votre contrôle':'Échec contre le village '+V.n),lines:['Attaque '+F(la)+' contre milice '+F(D)],before:{a:before,d:{}},lossA,lossD:{},bp:bpv});
 if(uCount(A))goBack(m)}
// échanges avec les villages : le taux baisse à chaque échange et remonte à 1 pour 1 en 24 h (vitesse x1)
const VTMIN=.25,vtBase=c=>c&&c.sp[1]=='comptoir'?1.1:1,VTREG=()=>24*H*1000/S.speed;
function vtRatio(st,c){const b=vtBase(c);return Math.min(b,(st.tr??b)+(b-VTMIN)*(S.gt-(st.trT||0))/VTREG())}
function vtFull(st,c){const b=vtBase(c);return Math.max(0,(b-vtRatio(st,c))/(b-VTMIN)*VTREG())}
function vAct(c,i,v,act,arg){const key=vkey(i,v),st=vst(key);if(c.isl!==i)return 'Il faut une cité sur cette île';if(!st.own)return 'Prenez d’abord le contrôle du village';
 let of=arg==null?(S.vof==null?2:S.vof):+arg;if(!vOffers(c).includes(of))of=vOffers(c).filter(x=>x<=of).pop()||0;const y=vYieldO(st.lv,of,c);
 if(act=='demand'||act=='loot'){if(S.gt<st.cd)return 'Le village n’a rien à donner pour l’instant';const lf=vLeft(st);if(lf<1)return 'Le village a déjà donné tout ce qu’il pouvait aujourd’hui ('+F(vDay(st.lv))+' de chaque ressource) : revenez demain';const k=act=='loot'?2:1,g=Math.min(lf,y*k);st.got=(st.got||0)+g;gain(c,[g,g,g]);
  st.cd=S.gt+VOFM[of]*60e3/S.speed;S.vof=of;st.mood-=act=='loot'?25:3;qf('demand');
  if(st.mood<15&&Math.random()<.5){st.own=0;st.mood=40;report({kind:'info',win:0,title:'Révolte au village '+S.islands[i].vil[v].n,lines:['Pillé trop souvent, le village s’est soulevé : reprenez-le par les armes.']});return 'Le village se révolte !'}return ''}
 if(act=='trade'){const V=vPair(S.islands[i].vil[v]),g=V.tw,r=V.tg,amt=Math.floor(+arg[2]||0);if(!(amt>0)||amt>c.r[g])return 'Ressources insuffisantes';if(g===r)return 'Choisissez deux ressources différentes';
  const r0=vtRatio(st,c),r1=Math.max(VTMIN,r0-amt/(3000+1500*st.lv)*.5),got=R(amt*(r0+r1)/2);if(c.r[r]+got>cap(c)+1)return 'Pas assez de place : '+F(got)+' '+RN[r]+' ne rentreraient pas dans l’entrepôt ('+F(Math.max(0,cap(c)-c.r[r]))+' libres)';
  c.r[g]-=amt;gain(c,RES.map(k=>k==r?got:0));st.tr=r1;st.trT=S.gt;st.mood=Math.min(100,st.mood+2);qf('trade');return ''}
 if(act=='up'){if(st.lv>=6)return 'Niveau maximum';const cost=[1200*st.lv,1200*st.lv,1200*st.lv];if(!can(c,cost))return 'Ressources insuffisantes';pay(c,cost);st.lv++;return ''}}
// exiger ou piller d’un coup tous les villages contrôlés d’une île. La cité qui reçoit : la cité courante si elle est
// sur l’île, sinon celle de l’île qui a le plus de place. of : durée choisie (index de VOFM), limitée à ce que la cité permet.
function vCityFor(i){const cs=citiesOf(S.pid).filter(c=>c.isl==i);if(!cs.length)return null;return cs.find(c=>c.id==S.cur)||cs.sort((a,b)=>RES.reduce((t,r)=>t+cap(b)-b.r[r],0)-RES.reduce((t,r)=>t+cap(a)-a.r[r],0))[0]}
function vIsl(i){const I=S.islands[i],o=[];if(!I)return o;I.vil.forEach((v,vi)=>{const st=S.vs[vkey(i,vi)];if(st&&st.own)o.push({vi,st,ok:S.gt>=st.cd&&vLeft(st)>=1})});return o}
function vActAll(i,act,of){const c=vCityFor(i);if(!c)return {e:'Aucune cité sur cette île'};const L=vIsl(i).filter(x=>x.ok);if(!L.length)return {e:vIsl(i).length?'Aucun village prêt sur cette île':'Aucun village contrôlé sur cette île'};
 const r0=RES.map(r=>c.r[r]);let n=0,g=0,rev=0;for(const x of L){const got0=x.st.got||0,e=vAct(c,i,x.vi,act,of);if(e=='Le village se révolte !'){rev++;n++;g+=(x.st.got||0)-got0;continue}if(!e){n++;g+=(x.st.got||0)-got0}}
 const kept=RES.reduce((t,r,j)=>t+c.r[r]-r0[j],0);return {c,n,g,rev,lost:Math.max(0,g*3-kept)}}
// ---- pouvoirs divins
let castMsg='';
const fxOn=(c,k)=>!!(c&&c.fx&&c.fx[k]>S.gt),zeusLv=o=>Object.values(S.cities).filter(x=>x.o===o&&x.god=='zeus').reduce((a,x)=>a+(x.b.temple||0),0);
const WARSHIP=x=>!x.l&&x!==UN.transport&&x!==UN.rapide;
function pwMv(m,name){(m.cast=m.cast||[]).push(name)}
// lance un pouvoir : cible = id de cité (own/enemy), id de mouvement (in/out, ou selfout sur une attaque), rien pour la cité elle-même
// la faveur est partagée par tout l’empire : tout pouvoir d’un dieu dont on a la faveur se lance sur n’importe quelle cité, même si elle vénère un autre dieu
const myGods=()=>Object.keys(GODS).filter(g=>GODS[g].pw&&((S.fav[g]||0)>=1||citiesOf(S.pid).some(c=>c.god==g&&c.b.temple)));
const pwGod=pw=>Object.keys(GODS).find(g=>GODS[g].pw&&GODS[g].pw[pw]);
function cast(c,pw,target){castMsg='';const g=pwGod(pw);if(!g)return 'Pouvoir inconnu';const P=GODS[g].pw[pw];if(!c)return 'Cité introuvable';
 if((S.fav[g]||0)<P.c)return 'Faveur insuffisante';
 const onMv=P.tg=='in'||P.tg=='out'||(P.tg=='selfout'&&target!=null&&target!=='');let t=null,m=null;
 if(onMv){m=S.mv.find(x=>x.id==target);if(!m||m.k!='atk')return 'Choisissez une attaque en route';if(P.tg=='in'&&m.o==S.pid)return 'Choisissez une attaque ennemie';if(P.tg!='in'&&m.o!=S.pid)return 'Choisissez une de vos attaques'}
 else{t=P.tg=='self'?(target&&S.cities[target]&&S.cities[target].o==S.pid?S.cities[target]:c):P.tg=='selfout'?c:S.cities[target];if(!t)return 'Cible invalide';if(P.tg=='own'&&t.o!=S.pid)return 'Choisissez une de vos cités';if(P.tg=='enemy'&&t.o==S.pid)return 'Choisissez une cité ennemie';
  if(fxOn(t,'prot'))return t.n+' est sous l’Égide : aucun pouvoir ne peut la toucher';t.fx=t.fx||{};if(P.fx&&fxOn(t,P.fx))return P.n+' agit déjà sur '+t.n}
 let kill=null;switch(pw){
  case 'signe':t.u.char=(t.u.char||0)+1;castMsg='Un char rejoint '+t.n;break;
  case 'foudre':{if(zeusLv(S.pid)<4)return 'Il faut au moins 4 niveaux de temple de Zeus dans votre empire';const bs=Object.keys(t.b).filter(k=>t.b[k]>0&&BLD[k]);if(!bs.length)return 'Rien à frapper';const k=pick(bs);t.b[k]--;castMsg='La foudre frappe '+t.n+' : '+BLD[k].n+' perd un niveau';if(S.players[t.o]&&!S.players[t.o].hum)S.players[t.o].sc-=10;break}
  case 'vent':m.vent=1;pwMv(m,P.n);castMsg='Le souffle de Zeus pousse votre flotte';break;
  case 'colere':{const d=kill=lose(m.u,.1+Math.random()*.2,x=>x.l);pwMv(m,P.n);castMsg='Zeus foudroie '+F(uCount(d))+' soldats ennemis';break}
  case 'maree':gain(t,[800,0,0]);castMsg='800 bois s’échouent à '+t.n;break;
  case 'seisme':{const n=Math.min(t.b.muraille||0,1+Math.floor(Math.random()*3));t.b.muraille=(t.b.muraille||0)-n;castMsg=n?'Les remparts de '+t.n+' perdent '+n+' niveau'+(n>1?'x':''):t.n+' n’a pas de remparts';break}
  case 'tempete':{const d=kill=lose(m.u,.1+Math.random()*.2,WARSHIP);pwMv(m,P.n);castMsg=uCount(d)?'La tempête engloutit '+F(uCount(d))+' navires':'Aucun navire de guerre à engloutir';break}
  case 'moisson':gain(t,[200,200,200]);castMsg='Noces célébrées à '+t.n;break;
  case 'nostalgie':m.nost=1;pwMv(m,P.n);castMsg='Le mal du pays gagne l’armée ennemie';break;
  case 'protectrice':{const ks=['epee','frondeur','archer','hoplite','cavalier','char'].filter(k=>UN[k]),got={};for(let i=0;i<5;i++){const k=pick(ks);t.u[k]=(t.u[k]||0)+1;got[k]=(got[k]||0)+1}castMsg='Volontaires : '+Object.entries(got).map(([k,n])=>n+' '+UN[k].n).join(', ');break}
  case 'sagesse':{m.owl=1;const fc=S.cities[m.f],u=Object.entries(m.u).filter(([,n])=>n>0);report({kind:'spy',win:1,title:'Œil de la chouette : attaque vers '+(S.cities[m.t]?.n||'?'),lines:['De '+(S.players[m.o]?.name||'?')+' ('+(fc?fc.n:'?')+')'+(m.hero?', menée par un héros':''),u.length?u.map(([k,n])=>F(n)+' '+UN[k].n).join(', '):'Aucune troupe']});castMsg='Athéna vous révèle l’attaque (voir les rapports)';break}
  case 'force':if(m){m.force=1;pwMv(m,P.n);castMsg='Vos troupes en route brûlent d’ardeur'}else{t.fx.force=1;castMsg='Les défenseurs de '+t.n+' brûlent d’ardeur'}break;
  default:if(P.fx){t.fx[P.fx]=S.gt+P.dur*H*1000/S.speed;castMsg=P.n+' sur '+t.n}}
 // rapport de sort : cible, effet, unités détruites et points de combat (la population tuée, comme en bataille)
 if(pw!='sagesse'){const bp=kill&&m&&m.o!=S.pid?addBp(uPop(kill)):0,cn=x=>x?x.n:'?',tgt=m?(m.o==S.pid?'votre attaque de '+cn(S.cities[m.f])+' vers '+cn(S.cities[m.t]):'l’attaque de '+(S.players[m.o]?.name||'?')+' ('+cn(S.cities[m.f])+') vers '+cn(S.cities[m.t])):t?t.n+(t.o!=S.pid&&S.players[t.o]?' ('+S.players[t.o].name+')':''):'';
  report({kind:'spell',win:1,pw,god:g,title:'Sort : '+P.n+(m?(m.o==S.pid?' sur votre attaque':' sur une attaque ennemie'):t&&t!==c?' sur '+t.n:''),lines:[GODS[g].n+' · '+P.c+' faveur · lancé depuis '+c.n,'Cible : '+tgt,castMsg],kill:kill&&uCount(kill)?kill:null,bp})}
 S.fav[g]-=P.c;return ''}
// changer de dieu : les créatures de l'ancien dieu présentes ou en formation dans la cité sont perdues, et sa faveur aussi si plus aucune cité ne le vénère
function godLoss(c){const o=c.god;if(!o)return{u:0,fav:0};let u=0;for(const k in c.u)if(UN[k]&&UN[k].g==o)u+=c.u[k]||0;for(const q of[c.uq,c.nq])for(const x of q)if(UN[x.k].g==o)u+=x.n;
 const alone=c.o===S.pid&&!citiesOf(S.pid).some(x=>x!==c&&x.god==o);return{u,fav:alone?Math.floor(S.fav[o]||0):0}}
function setGod(c,g){if(!GODS[g])return 'Dieu inconnu';if(!c.b.temple)return 'Construisez d’abord un temple';const o=c.god;if(o==g)return '';
 if(o){const L=godLoss(c);for(const k in c.u)if(UN[k]&&UN[k].g==o)c.u[k]=0;for(const q of[c.uq,c.nq]){const keep=q.filter(x=>UN[x.k].g!=o);if(keep.length!=q.length){q.length=0;q.push(...keep);if(q[0])q[0].next=S.gt+q[0].per}}if(L.fav||(c.o===S.pid&&!citiesOf(S.pid).some(x=>x!==c&&x.god==o)))S.fav[o]=0}
 c.god=g;if(S.fav[g]==null)S.fav[g]=0;return ''}
// ---- diplomatie & commerce joueur
function diplo(id,act){const b=S.players[id],st=b.st;let ok=false,t='';
 if(act=='war'){setRel(S.pid,id,'war');b.sc=Math.min(b.sc,-40);return 'Vous avez déclaré la guerre à '+b.name}
 if(act=='peace'){ok=(st=='war'&&(b.sc>-60||ppts(S.pid)>ppts(id)*1.3))||(st=='neutral'&&b.sc>-10);if(ok){setRel(S.pid,id,'peace');b.sc+=10}t=ok?b.name+' accepte la paix.':b.name+' refuse la paix.'}
 if(act=='ally'){ok=st=='peace'&&b.sc>=45&&b.ai!='conq'||st=='peace'&&b.sc>=70;if(ok)setRel(S.pid,id,'ally');t=ok?b.name+' accepte un pacte d’assistance !':b.name+' refuse (opinion insuffisante).'}
 if(act=='break'){setRel(S.pid,id,'neutral');b.sc-=25;t='Pacte rompu avec '+b.name}
 if(act=='invite'){const a=me().al;if(!a||S.al[a].m[0]!=S.pid)return 'Vous devez diriger une alliance';if(alFull(S.al[a]))return 'Votre alliance est complète ('+alCap()+' membres maximum dans ce monde)';ok=b.sc>=40&&(!b.al||b.sc>=85)&&b.st!='war';
  if(ok){leaveAl(id);S.al[a].m.push(id);b.al=a;news(b.name+' rejoint '+S.al[a].n)}t=ok?b.name+' rejoint votre alliance !':b.name+' décline l’invitation.'}
 return t}
const alCap=()=>Math.max(4,Math.min(12,Math.round(Object.values(S.players).filter(p=>!p.dead&&!p.quit).length/10)));
const alFull=a=>!a||a.m.length>=alCap();
function leaveAl(pid){const p=S.players[pid];if(!p.al)return;const a=S.al[p.al];a.m=a.m.filter(x=>x!=pid);p.al=null;if(!a.m.length){delete S.al[a.id];for(const k in S.alr)if(k.split('|').includes(a.id))delete S.alr[k]}}
function joinAl(aid){const a=S.al[aid];if(!a)return 'Alliance introuvable';if(me().al)return 'Quittez d’abord votre alliance';if(alFull(a))return a.n+' est complète ('+alCap()+' membres maximum)';
 const avg=a.m.reduce((s,x)=>s+S.players[x].sc,0)/Math.max(1,a.m.length);if(a.m.some(x=>S.players[x].st=='war'))return a.n+' refuse : vous êtes en guerre avec un de ses membres';
 if(avg<25)return a.n+' refuse votre candidature (opinion moyenne '+R(avg)+', il faut 25)';a.m.push(S.pid);me().al=aid;qf('al');news(me().name+' rejoint '+a.n);return ''}
function foundAl(n){if(me().al)return 'Quittez d’abord votre alliance';const id='a'+(S.nid++);S.al[id]={id,n:n||'Alliance de '+me().name,m:[S.pid]};me().al=id;qf('al');news(me().name+' fonde '+S.al[id].n);return ''}
function alWar(aid,st){const my=me().al;if(!my||S.al[my].m[0]!=S.pid)return 'Seul le fondateur décide';S.alr[bbKey(my,aid)]=st;news(S.al[my].n+(st=='war'?' déclare la guerre à ':' fait la paix avec ')+S.al[aid].n);return ''}
function botValue(c,k){return 1/(c.r[k]+400)}
function tradeOffer(f,tc,give,get){give=give.map(x=>Math.max(0,Math.floor(+x||0)));get=get.map(x=>Math.max(0,Math.floor(+x||0)));const b=S.players[tc.o];if(!b||b.hum)return{ok:false,t:'Cible invalide'};if(rel(S.pid,b.id)=='war')return{ok:false,t:b.name+' refuse de commercer en temps de guerre.'};
 if(!f.b.marche)return{ok:false,t:'Construisez une Agora'};const capM=f.b.marche*500*(f.sp[1]=='comptoir'?2:1),g=give.reduce((a,b)=>a+b,0);if(g>capM)return{ok:false,t:'Capacité marchande : '+F(capM)};
 if(get.some((x,i)=>x>tc.r[RES[i]]))return{ok:false,t:b.name+' n’a pas ces ressources.'};
 const vg=give.reduce((s,x,i)=>s+x*botValue(tc,RES[i]),0),vr=get.reduce((s,x,i)=>s+x*botValue(tc,RES[i]),0);
 const fac={ally:.8,peace:.95,neutral:1.1}[rel(S.pid,b.id)]*(b.ai=='march'?.9:1);if(vg<vr*fac){const k=vr*fac/Math.max(vg,1e-9),cg=give.map(x=>x?Math.ceil(x*k*1.02/100)*100:0);return{ok:false,t:b.name+' juge l’offre insuffisante. Contre-proposition : '+cg.map((x,i)=>x?F(x)+' '+RN[RES[i]]:'').filter(x=>x).join(' + ')+' pour la même chose.'}}
 const e=send('trade',f,tc.id,{},{r:give,back:get});if(e)return{ok:false,t:e};qf('trade');
 b.sc=Math.min(100,b.sc+(get.every(x=>!x)?Math.min(30,g/150):3));return{ok:true,t:get.every(x=>!x)?'Cadeau envoyé à '+b.name+'.':b.name+' accepte l’échange.'}}
function answer(mid,yes){const m=S.msg.find(x=>x.id==mid);if(!m||!m.act||m.done)return'';m.done=yes?'Accepté':'Refusé';const b=S.players[m.from],a=m.act,c=S.cities[S.cur];
 if(!yes){if(a.type=='tribute')setRel(S.pid,b.id,'war');b.sc-=5;return''}
 if(a.type=='peace')setRel(S.pid,b.id,'peace');
 if(a.type=='ransom'){const bc=S.cities[a.c];setRel(S.pid,b.id,'peace');b.sc=Math.max(b.sc,0);b.grudge=0;if(bc&&bc.o==b.id){const r=a.r.map((x,i)=>Math.min(x,Math.floor(bc.r[RES[i]])));RES.forEach((k,i)=>bc.r[k]-=r[i]);
  S.mv.push({id:S.nid++,k:'trade',o:b.id,f:bc.id,t:c.id,u:{},r,st:S.gt,at:S.gt+travelSec(bc,c,{},'trade')*1000})}}
 if(a.type=='ally')setRel(S.pid,b.id,'ally');
 if(a.type=='join'){const e=me().al?'Quittez d’abord votre alliance':'';if(e){m.done='';return e}const al=S.al[a.al];if(!al){m.done='Alliance dissoute';return''}if(alFull(al)){m.done='Alliance complète';return''}al.m.push(S.pid);me().al=a.al;qf('al');news(me().name+' rejoint '+al.n)}
 if(a.type=='tribute'){if(!can(c,a.r)){m.done='';return 'Ressources insuffisantes dans '+c.n}pay(c,a.r);b.sc+=20}
 if(a.type=='trade'){const bc=S.cities[a.c];if(!bc||!can(c,a.give)){m.done='';return 'Ressources insuffisantes'}pay(c,a.give);
  S.mv.push({id:S.nid++,k:'trade',o:S.pid,f:c.id,t:bc.id,u:{},r:a.give,st:S.gt,at:S.gt+travelSec(c,bc,{},'trade')*1000});
  S.mv.push({id:S.nid++,k:'trade',o:b.id,f:bc.id,t:c.id,u:{},r:a.get,st:S.gt,at:S.gt+travelSec(c,bc,{},'trade')*1000});b.sc+=5}
 return''}
// ---- IA
const OFF=['frondeur','hoplite','cavalier','char','catapulte','epee'];
// unités qui partent réellement en attaque (porte-épée et archers restent défendre) : attaque ≥ défense moyenne
const ATKU=Object.keys(UN).filter(k=>UN[k].l&&k!='colon'&&UN[k].a>=(UN[k].d[0]+UN[k].d[1]+UN[k].d[2])/3);
const BOT_OFF=globalThis.BOT_OFF_T??.6;
// très faibles joueurs : actions absurdes (recrues au hasard, bâtiments inutiles, attaques suicides, guerres sans raison)
function botNoob(p,cs){const sk=skill(p);if(Math.random()>Math.pow(1-sk,4)*.6)return;const c=pick(cs),r=Math.random();
 if(r<.3){const k=pick(Object.keys(UN).filter(k=>uOk(c,k)));if(k){const n=Math.floor(maxTrain(c,k)*rnd(.1,.6));if(n>0)train(c,k,n)}}
 else if(r<.55){const b=pick(Object.keys(BLD).filter(b=>c.b[b]<BLD[b].mx&&rqOk(c,BLD[b].rq)));if(b)build(c,b)}
 else if(r<.85){if(Math.random()>Math.min(1,pagg(p)*DF().agg*.5))return;const t=Object.values(S.cities).filter(x=>x.o!==p.id&&rel(p.id,x.o)!='ally'&&Math.hypot(x.x-c.x,x.y-c.y)<500).sort(()=>Math.random()-.5)[0];if(!t||S.gt<S.prot&&t.o==S.pid)return;
  const u={};for(const k in c.u)if(c.u[k]>0&&k!='colon'&&Math.random()<.6)u[k]=Math.ceil(c.u[k]*rnd(.1,1));if(!uCount(u))return;fitTransport(c,t,u,Object.keys(u));send('atk',c,t.id,u)}
 else{if(Math.random()>Math.min(1,pagg(p)*DF().agg*.5))return;const o=pick(Object.values(S.players).filter(x=>x.id!=p.id&&!x.dead&&rel(p.id,x.id)!='war'&&rel(p.id,x.id)!='ally'));if(o&&o.id!=S.pid)setRel(p.id,o.id,'war')}}
// niveau 11 : les bots reçoivent de l'or régulièrement et le dépensent (ressources, constructions et recrues accélérées)
function botCheat(p,cs){if(!dset().ch||S.gt<(p.gch||0))return;p.gch=S.gt+4*H*1000/S.speed;p.gold=(p.gold||0)+150;
 for(const c of cs){const cp=cap(c);for(const r of RES)c.r[r]=Math.min(cp,c.r[r]+Math.round(cp*.25));const q=c.bq[0];if(q)q.end=Math.min(q.end,S.gt+1000);const u=c.uq[0]||c.nq[0];if(u&&u.end)u.end=Math.min(u.end,S.gt+1000)}p.gold-=150}
function botThink(p){const D=DF(),P=PERS[p.ai],cs=citiesOf(p.id);if(!cs.length){if(botRespawn(p))return;p.dead=1;return}
 if(botLifeTick(p)){p.next=S.gt+3600e3;return}
 // hors ligne : comme un vrai joueur qui a rempli ses files avant de partir, l'économie continue (plus lentement), mais ni guerre, ni diplomatie, ni tchat
 if(!online(p)&&!(p.alert>S.gt)){if(Math.random()<BOT_OFF)for(const c of cs){botBuild(c,p);if(Math.random()<.5)botTrain(c,p)}p.next=S.gt+rnd(8,16)*60e3*Math.min(2,Math.max(.5,Math.sqrt(3/S.speed)));return}
 for(const c of cs){botBuild(c,p);botTrain(c,p);botFest(c,p)}
 botNoob(p,cs);botCheat(p,cs);
 if(Math.random()<.08){const hc=cs.find(c=>c.b.senat>=8&&!c.hero),ks=Object.keys(HEROS).filter(k=>!heroOf(p.id,k));if(hc&&ks.length)hireHero(hc,pick(ks))}
 botWar(p,D,P);botDiplo(p,D,P);botLifeThink(p,P);alFound(p);
 p.seen=S.gt;p.next=S.gt+rnd(70,160)*1000*D.think}
function botFest(c,p){if((p.bpt||0)>=300&&Math.random()<.3+.7*skill(p)){p.bpt-=300;p.cult=(p.cult||0)+1;return}if(c.b.academie<30||(c.fe||0)>S.gt)return;const f=FESTS.fete.c,k=cap(c);
 if(!RES.every((r,i)=>c.r[r]>=f[i]))return;if(!(RES.some(r=>c.r[r]>k*.85)||Math.random()<.15*skill(p)))return;
 RES.forEach((r,i)=>c.r[r]-=f[i]);c.fe=S.gt+FESTS.fete.h*H*1000/S.speed;p.cult=(p.cult||0)+1}
function stoNeed(c,ex){let m=ex?UN.colon.c[0]+500:0;for(const b of ['senat','bois','carriere','mine','caserne','port','academie','temple'])if(lvq(c,b)<BLD[b].mx&&rqOk(c,BLD[b].rq))m=Math.max(m,...bcost(c,b));return m*1.05}
function botBuild(c,p){if(c.b.grotte&&c.r.a>cap(c)*.4&&(c.cav||0)<caveCap(c))caveDep(c,c.r.a*.25);if(c.b.temple&&!c.god)c.god=pick(Object.keys(GODS));
 if(c.b.senat>=SPQ+3&&c.bq.length<2&&Math.random()<.2){const sl=c.sp[0]?1:0;if(!c.sp[sl])buildSp(c,pick(Object.keys(SPB).filter(k=>SPB[k].sl==sl)))}
 if(c.bq.length>=3)return;if(popMax(c)-popUsed(c)<6&&lvq(c,'ferme')<BLD.ferme.mx&&!c.bq.some(q=>q.b=='ferme')&&!build(c,'ferme'))return;if(RES.every(r=>c.r[r]>=cap(c)*.95)&&cap(c)<stoNeed(c,true)*1.6&&lvq(c,'entrepot')<BLD.entrepot.mx&&!c.bq.some(q=>q.b=='entrepot')&&!build(c,'entrepot'))return;
 const P=PERS[p.ai],s=c.b.senat,pm=popMax(c),pu=popUsed(c),ex=s>=9&&cityRoom(p.id),rdy=uOk(c,'colon');
 const want={bois:s*1.4+3,carriere:s*1.3+3,mine:s*1.3+3,senat:99,ferme:pu>pm*.82?Math.max(s*1.2,lvq(c,'ferme')+4):s*1.2,entrepot:cap(c)<stoNeed(c,ex)?99:s*.9,
  caserne:s*.9*(P.b.caserne||1),academie:s>3?Math.max(s*.9,ex?14:0):0,marche:s*.4*(P.b.marche||1),port:s>4?Math.max(s*.8*(P.b.port||1),ex?11:0):0,temple:s>5?s*.5:0,grotte:s>9?3+3*DF().smart:0,muraille:s*.7*(P.b.muraille||1)+(p.thr>S.gt?3:0)};
 want.senat=s+(s<10?3:ex&&!rdy?1:s<20?2.2:1.2)*(.6+.8*skill(p));if(ex&&!rdy){want.port=Math.max(want.port,UN.colon.rq[1]+1);want.academie=Math.max(want.academie,RS.colon.a+1)}
 if(c.role=='bf'||c.role=='bir'){want.port=Math.max(want.port,s*.9,12);want.academie=Math.max(want.academie,(c.role=='bf'?RS.galere.a:RS.bireme.a)+1)}if(s>=15&&(P.agg>1||skill(p)>.45)&&(c.role=='ot'||c.role=='mix'||!c.role))want.academie=Math.max(want.academie,RS.conquete.a+(skill(p)>.7?1:0));if(c.role=='ot'){want.caserne=Math.max(want.caserne,s*1.05);if(rqOk(c,BLD.port.rq))want.port=Math.max(want.port,6);if(s>=12)want.academie=Math.max(want.academie,RS.galere.a+1)}
 const opts=Object.keys(BLD).filter(b=>rqOk(c,BLD[b].rq)&&lvq(c,b)<BLD[b].mx).map(b=>[b,(want[b]-lvq(c,b))+rnd(0,1.5+7*(1-skill(p)))]).sort((a,b)=>b[1]-a[1]);
 for(const[b,sc]of opts.slice(0,3))if(sc>0&&!build(c,b))return}
// ---- rôles des cités (comme les joueurs de Grepolis : OT, BF, birèmes, DT)
const ROLEN={ot:'offensive terrestre',bf:'bateaux-feu',bir:'birèmes',dt:'défense terrestre',mix:'mixte'};
const OTPAIRS=[['frondeur','cavalier'],['hoplite','char'],['frondeur','hoplite'],['cavalier','char'],['frondeur','char']];
function cityRole(c,p){const cs=citiesOf(p.id),sk=skill(p);if(cs.length<2)return c.role='mix';if(c.role&&c.role!='mix')return c.role;
 const ord=sk>.55?['ot','bf','dt','bir']:sk>.3?['ot','dt']:null;if(!ord)return c.role='mix';
 if(!c.otp){const ok=OTPAIRS.filter(x=>x.every(k=>uOk(c,k)));c.otp=pick(ok.length?ok:OTPAIRS)}
 const have=cs.filter(x=>x!==c&&x.role&&x.role!='mix').map(x=>x.role),cnt=k=>have.filter(x=>x==k).length;
 const off=uSum(c.u,(x,k)=>x.l&&OFF.includes(k)&&k!='epee'?x.p:0),def=uSum(c.u,(x,k)=>x.l&&['epee','archer','hoplite'].includes(k)?x.p:0)-off*0,nv=(c.u.galere||0)*10,bi=(c.u.bireme||0)*8;
 const fit={ot:off,dt:def*.8,bf:nv*1.5,bir:bi*1.5};
 const sc=k=>-cnt(k)*1e5+fit[k]+(ord.length-ord.indexOf(k));c.role=ord.slice().sort((a,b)=>sc(b)-sc(a))[0];roleRename(c,p);return c.role}
function roleMix(c,role){const av=k=>uOk(c,k);
 if(role=='bf')return av('galere')?{galere:1}:null;
 if(role=='bir')return av('bireme')?{bireme:1}:null;
 const tr=av('transport')?7/26:0;
 if(role=='dt'){const d=['epee','archer','hoplite'].filter(av);if(!d.length)return null;const w={epee:.45,archer:.4,hoplite:.25},t=d.reduce((s,k)=>s+w[k],0),L=1/(1+tr),m={};for(const k of d)m[k]=L*w[k]/t;if(tr)m.transport=L*tr;return m}
 if(role=='ot'){let pr=(c.otp||OTPAIRS[0]).filter(av);if(!pr.length)pr=['frondeur','hoplite','cavalier','char'].filter(av).slice(0,2);if(!pr.length)return null;const F=av('galere')?.07:0,L=(1-F)/(1+tr),m={};
  pr.forEach((k,i)=>m[k]=L*(pr.length>1?(i?.4:.6):1));if(tr){if(c.id%3==0&&av('rapide')){m.transport=L*tr*.6;m.rapide=L*.4*UN.rapide.p/UN.rapide.hold}else m.transport=L*tr}if(F)m.galere=F;return m}
 return null}
function roleTrain(c,p,role){const m=roleMix(c,role);if(!m)return false;const tot=popMax(c)-(role=='ot'&&hasRs(c,'conquete')&&!c.u.colon&&cityRoom(p.id)?UN.colon.p+10:0);let best=null,gap=0;
 for(const k in m){const have=((c.u[k]||0)+c.uq.concat(c.nq).filter(q=>q.k==k).reduce((t,q)=>t+q.n,0))*UN[k].p,g=m[k]*tot*.85-have;if(g>gap){gap=g;best=k}}
 if(!best)return true;const q=UN[best].l?c.uq:c.nq;if(q.length>1)return true;const n=Math.min(Math.floor(gap/UN[best].p),Math.floor(maxTrain(c,best)*rnd(.4,.7)));if(n>0)train(c,best,n);return true}
function botTrain(c,p){const P=PERS[p.ai],free=popMax(c)-popUsed(c);if(free<8)return;
 if(uOk(c,'colon')&&!c.u.colon&&!c.nq.some(q=>q.k=='colon')){if(Math.random()<(cityRoom(p.id)?.6:.25)&&can(c,UN.colon.c)){train(c,'colon',1);return}
  if(cityRoom(p.id)&&!(p.thr>S.gt)&&Math.random()<.3+.6*skill(p)&&cap(c)>=UN.colon.c[0])return}
 const armyP=uPop(c.u)+c.uq.concat(c.nq).reduce((t,q)=>t+q.n*UN[q.k].p,0),early=c.b.senat<15&&citiesOf(p.id).length<2;if(!(p.thr>S.gt)&&armyP>popMax(c)*(early?.2+.25*(1-skill(p)):.8))return;
 if(c.god&&Math.random()<.2){const cr=Object.keys(UN).filter(k=>UN[k].g==c.god&&uOk(c,k));const k=cr.length&&pick(cr);if(k){const n=Math.floor(maxTrain(c,k)*.5);if(n>0&&!train(c,k,n))return}}
 {const ro=cityRole(c,p);if(ro!='mix'&&roleTrain(c,p,ro))return;if((ro=='bf'||ro=='bir')&&armyP>popMax(c)*.25)return}
 if(!blunder(p,.8)&&c.uq.length<2){const dk=DEFK().filter(k=>!UN[k].g&&uOk(c,k));if(dk.length){const dp=dk.reduce((t,k)=>t+(c.u[k]||0)*UN[k].p,0)+c.uq.reduce((t,q)=>t+(dk.includes(q.k)?q.n*UN[q.k].p:0),0);
  if(dp<popMax(c)*(.06+.2*skill(p))*(PERS[p.ai].b.muraille||1)*(p.thr>S.gt?1.8:1)){const k=pick(dk),n=Math.floor(maxTrain(c,k)*rnd(.3,.6));if(n>0&&!train(c,k,n))return}}}
 if(blunder(p,.5)){const all=Object.keys(UN).filter(k=>uOk(c,k)&&k!='colon');if(all.length){const k=pick(all),n=Math.floor(maxTrain(c,k)*rnd(.3,.7));if(n>0&&!train(c,k,n))return}}
 if((p.grudge>S.gt||p.focusT>S.gt)&&!blunder(p,.6)&&free>=8){const pc=citiesOf(S.pid),nav=pc.some(x=>Object.keys(x.u).some(k=>!UN[k].l&&UN[k].d>0&&x.u[k]>0));
  if(nav&&uOk(c,'galere')&&c.nq.length<2&&(c.u.galere||0)<12){const n=Math.min(8,Math.floor(maxTrain(c,'galere')*.6));if(n>0)train(c,'galere',n)}
  const ok=OFF.filter(k=>uOk(c,k)&&P.mix[k]);if(ok.length&&c.uq.length<2){const k=pick(ok),n=Math.floor(maxTrain(c,k)*rnd(.5,.8));if(n>0)train(c,k,n)}
  if(!c.u.transport&&uOk(c,'transport')&&c.nq.length<2){const n=Math.min(6,maxTrain(c,'transport'));if(n>0)train(c,'transport',n)}}
 const ks=Object.keys(P.mix).filter(k=>uOk(c,k));if(!ks.length)return;
 for(let i=0;i<2;i++){let tot=ks.reduce((s,k)=>s+P.mix[k],0),r=Math.random()*tot,k=ks[0];for(const x of ks){r-=P.mix[x];if(r<=0){k=x;break}}
  const q=UN[k].l?c.uq:c.nq;if(q.length>1)continue;const n=Math.floor(maxTrain(c,k)*rnd(.3,.6));if(n>0)train(c,k,n)}}
function botForce(c,t,nav,p){const u={};if(c.role=='bf'||c.role=='bir'||c.role=='dt')return null;for(const k of ATKU)if(c.u[k])u[k]=c.u[k];if(p&&blunder(p,.5))for(const k of ['archer','epee','hoplite'])if(c.u[k])u[k]=c.u[k];
 if(c.isl!==t.isl){const esc=otEsc(p,c.u.galere,uSum(u,x=>x.l?x.p:0));if(esc)u.galere=esc}// même île : l’OT marche, sans bateau
 fitTransport(c,t,u,ATKU);if(needTr(c,t,u)&&!u.transport&&!u.rapide)return null;if(uSum(u,x=>x.a)<100)return null;return u}
// ordre d'alliance : une vraie attaque, pas une fraction. ot = terrestre offensive + bateaux-feu d'escorte ; bf = bateaux-feu seuls
// escorte d'une OT : on ne connaît pas la flotte adverse, l'escorte dépend du niveau du joueur
// OT médiocre : aucun bateau-feu ; correcte : 5 à 15 ; bonne : 15 à 30 (maximum)
// la taille de l'escorte suit aussi la taille de l'OT (population terrestre) ; un allié qui répond à un ordre envoie au moins une escorte « correcte »
function otEsc(p,g,lp,ord){const sk=skill(p),t=sk<.35&&!ord?0:sk<.65||sk<.35?1:2,L=lp||0,n=t==0?0:t==1?Math.max(5,Math.min(15,Math.round(L/80*rnd(.85,1.15)))):Math.max(15,Math.min(30,Math.round(L/50*rnd(.85,1.15))));return Math.min(g||0,n)}
function aoForce(c,t,kind,e,p){if(c.role=='dt'||c.role=='bir')return null;const busy=S.sched.some(x=>x.f==c.id)||S.mv.some(m=>m.f==c.id&&m.k=='atk');if(busy)return null;const g=c.u.galere||0,nd=e.nd||0;
 if(kind=='bf'){if(g<20)return null;const u={galere:g};if(c.u.leger)u.leger=c.u.leger;return u}
 if(c.role=='bf')return null;const u={};for(const k of ATKU)if(c.u[k])u[k]=c.u[k];if(uSum(u,x=>x.a)<1500)return null;
 const esc=c.isl===t.isl?0:otEsc(p,g,uSum(u,x=>x.l?x.p:0),1);if(esc)u.galere=esc;
 const la0=uSum(u,x=>x.l?x.a:0);fitTransport(c,t,u,ATKU);if(needTr(c,t,u)&&!u.transport&&!u.rapide)return null;if(uSum(u,x=>x.l?x.a:0)<Math.max(1500,la0*.6))return null;return u}
function estimate(p,t,D){const it=p.intel[t.id],fresh=it&&S.gt-it.at<8*H*1000/S.speed,units=fresh?it.u:(t.siege?t.siege.u:addTo(Object.assign({},t.u),t.sup.reduce((s,x)=>addTo(s,x.u),{})));
 const nz=fresh?1:1+rnd(-D.noise,D.noise);const ld=(uSum(units,x=>x.l?(x.d[0]+x.d[1]+x.d[2])/3:0)*(1+.04*t.b.muraille)*(t.sp[1]=='tour'?1.1:1)+30*t.b.muraille)*nz,nd=uSum(units,x=>x.l?0:x.d)*nz;return{ld,nd,fresh}}
function botNaval(p,D,sk){const bf=citiesOf(p.id).filter(c=>c.role=='bf'&&(c.u.galere||0)>=10&&!S.mv.some(m=>m.f==c.id&&m.k=='atk'));if(!bf.length)return false;
 let best=null,bs=0;for(const c of bf)for(const t of Object.values(S.cities)){if(t.o===p.id||t.siege||t.isl===c.isl)continue;const r=rel(p.id,t.o);if(!(r=='war'||(t.o===p.focus&&p.focusT>S.gt&&r!='ally'&&r!='peace')))continue;
  const d=Math.hypot(t.x-c.x,t.y-c.y);if(d>650)continue;const e=estimate(p,t,D);if(e.nd<=0)continue;const pow=c.u.galere*UN.galere.a;if(pow<e.nd*(1.1+.4*sk))continue;const sc=e.nd/(d+50);if(sc>bs){bs=sc;best={c,t}}}
 if(!best)return false;return !send('atk',best.c,best.t.id,{galere:best.c.u.galere})}
function botWar(p,D,P){if(S.gt<S.prot)return;const cs=citiesOf(p.id),sk=skill(p),goat=sk>=.75,sm=goat?1:D.smart;
 for(const c of cs)if(c.u.colon>0&&!S.sched.some(s=>s.f==c.id)&&!S.mv.some(m=>m.f==c.id&&m.u&&m.u.colon)){const t=nearFree(c),cq=P.agg>1||p.sty=='pilleur'||sk>.65;
  if((!t||cq&&Math.random()<.65)&&botConquer(p,D,c,sk))return;if(t&&Math.random()<.5){send('col',c,t.id,{colon:1});return}}
 const al=p.alert>S.gt;if(S.gt<(al&&p.lxa!=null?p.lxa+((p.nxa||0)-p.lxa)*.4:(p.nxa||0))||!al&&Math.random()>.5*P.agg*D.agg*styAgg(p))return;
 if(Math.random()<.5&&botNaval(p,D,sk)){atkCd(p);return}
 const srcs=cs.map(c=>{const u={};for(const k of ATKU)if(c.u[k])u[k]=c.u[k];return{c,la:uSum(u,x=>x.a)}}).filter(x=>x.la>=100&&!S.sched.some(s=>s.f==x.c.id));if(!srcs.length)return;
 const pin=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).length+S.sched.filter(s=>S.cities[s.t]&&S.cities[s.t].o==S.pid).length;
 const okP=pin<D.pmax&&S.gt-(p.lpa??-1e15)>D.pcd*H*1000/S.speed;
 let best=null,bs=0;
 for(const t of Object.values(S.cities)){if(t.o===p.id&&!(t.siege&&t.siege.o!==p.id))continue;
  const near=srcs.filter(s=>Math.hypot(t.x-s.c.x,t.y-s.c.y)<550);if(!near.length)continue;
  const owner=t.siege&&t.siege.o!==p.id&&(t.o===p.id||rel(p.id,t.o)=='ally')?t.siege.o:t.o,breakIt=owner!==t.o;
  if(owner===p.id)continue;if(!breakIt){if(owner==S.pid&&!okP)continue;const r=rel(p.id,owner);
   if(!(r=='war'||(owner===p.focus&&p.focusT>S.gt&&r!='ally'&&r!='peace')||(r=='neutral'&&owner!=S.pid&&S.players[owner].quit&&Math.random()<.35+.4*sk)||(r=='neutral'&&owner!=S.pid&&P.agg>1&&Math.random()<.3)||(owner==S.pid&&r=='neutral'&&P.agg*D.agg*pagg(p)>1.5&&Math.random()<.25)||(owner==S.pid&&r=='neutral'&&ppts(S.pid)<ppts(p.id)*.5&&Math.random()<.25*sk*D.agg*(p.sty=='pilleur'?2:1))))continue}
  const e=estimate(p,t,D);if(!e.fresh&&sm&&Math.random()<sm*(.3+.7*skill(p))&&!breakIt){const tv=(t.cav||0),amt=Math.max(1000,Math.round(Math.max(tv,(t.b.grotte||0)*800)*rnd(1.05,1.4)/100)*100),sp=near.find(s=>s.c.b.grotte&&(s.c.cav||0)>=amt);if(sp&&!S.mv.some(m=>m.k=='spy'&&m.o==p.id&&m.t==t.id)){send('spy',sp.c,t.id,{},{r:[0,0,amt]});return}}
  near.sort((a,b)=>b.la-a.la);const nt=S.cfg.nuit&&isNight(S.gt+travelSec(near[0].c,t,near[0].c.u,'atk')*1000)?2:1,need=e.ld*(.6+.85*sk+rnd(-.15,.15)*(1-sk))*nt;let sum=0,set=[];const nskip=Math.random()<(1-sk)*.8;for(const s of near){if(e.nd>0&&(s.c.u.galere||0)*200<e.nd*1.2&&!nskip)continue;set.push(s);sum+=s.la;if(sum>need)break;if(!sm&&set.length)break}
  if(!set.length||sum<need)continue;
  const sc=sum/(e.ld+1)*(breakIt?3:owner==S.pid?1.3:1)*(owner===p.focus?2.5:1)*(t.id===p.recap?3:1)*(p.sty=='pilleur'&&S.players[owner]&&(S.players[owner].quit||ppts(owner)<ppts(p.id)*.5)?1.6:1)/(1+set.length*.3);if(sc>bs){bs=sc;best={t,set,nd:e.nd,owner}}}
 if(!best){if(p.focus&&p.focusT>S.gt&&p.al)alStrike(p,D,sk);return}const t=best.t;
 if(sm&&best.owner==S.pid){const z=best.set.find(s=>s.c.god=='zeus');if(z&&p.fav>=200&&zeusLv(p.id)>=4&&!fxOn(t,'prot')&&Math.random()<sm*.5){const bs=Object.keys(t.b).filter(k=>t.b[k]>0&&BLD[k]);if(bs.length){const k=pick(bs);t.b[k]--;p.fav-=200;report({kind:'info',win:0,title:'La foudre frappe '+t.n,lines:[p.name+' a invoqué la foudre de Zeus : '+BLD[k].n+' perd un niveau.'],cid:t.id})}}}
 const legs=best.set.map(s=>{const u=botForce(s.c,t,best.nd,p);return u?{c:s.c,u,sec:travelSec(s.c,t,u,'atk')}:null}).filter(x=>x);if(!legs.length)return;
 if(legs.length==1){const l=legs[0];if(l.c.god=='zeus'&&p.fav>=250&&Object.keys(l.u).some(k=>l.u[k]>0&&WARSHIP(UN[k]))){l.c.vent=1;p.fav-=250}if(!best.set[0].c.u.colon||Math.random()>.5||(t.o==S.pid&&S.diff!='hard'&&citiesOf(S.pid).length<2)){}else if(P.agg>1&&hasRs(l.c,'conquete'))l.u.colon=1;
  const hx=heroAt(l.c)&&['archelaos','alkandros','theron','nausicrate'].includes(l.c.hero.k)?{hero:l.c.hero.k}:undefined;
  if(best.owner==S.pid&&botAtkPlayer(p,l,t)){atkCd(p);return}if(!send('atk',l.c,t.id,l.u,hx)){atkCd(p);if(goat)botTricks(p,t,S.gt+l.sec*1000,[l]);if(best.owner==S.pid)p.lpa=S.gt;if(best.owner===p.focus||rel(p.id,best.owner)=='war')alJoin(p,t,S.gt+l.sec*1000)}return}
 const arr=S.gt+Math.max(...legs.map(l=>l.sec))*1000+(goat?90000:30000);
 if(goat){const gap=(2*ATJ()+1)*1000,nv=l=>(l.u.galere||0)*3-landPop(l.u)/10;legs.sort((a,b)=>nv(b)-nv(a));// calage : la flotte nettoie d’abord, puis les OT, chacune après la marge d’anti-timing
  const cq=legs.findIndex(l=>(l.c.u.colon||0)>0&&hasRs(l.c,'conquete'));if(cq>=0&&Math.random()<.6*Math.min(1.5,P.agg*pagg(p))&&!(t.o==S.pid&&S.diff!='hard'&&citiesOf(S.pid).length<2)&&cityRoom(p.id)){const L=legs.splice(cq,1)[0];L.cq=1;legs.push(L)}
  legs.forEach((l,i)=>l.off=i*gap)}
 for(const l of legs)schedule({at:arr+(l.off||0)-l.sec*1000,o:p.id,k:'atk',f:l.c.id,t:t.id,u:null,nav:best.nd,colon:l.cq?1:0});
 atkCd(p);if(goat)botTricks(p,t,arr,legs);
 if(best.owner==S.pid)p.lpa=S.gt}
// goats : fakes (petites attaques qui arrivent en même temps sur d’autres cités) et feintes (grosse attaque annulée en route)
// rythme : nombre d’offensives lancées par jour de jeu selon l’agressivité (≈ 0,2 pour un pacifique, 3 à 8 pour un agressif)
const atkRate=p=>Math.max(.12,Math.min(9,3.2*DF().agg*Math.pow(pagg(p),1.5)*((PERS[p.ai]||{}).agg||1)));
function atkCd(p){p.lxa=S.gt;p.nxa=S.gt+24*H*1000/S.speed/atkRate(p)*rnd(.6,1.4)}
function botTricks(p,t,arr,legs){S.trk=(S.trk||0)+1;const own=t.o;if(!S.players[own]||own===p.id)return;const used=new Set(legs.map(l=>l.c.id)),free=()=>citiesOf(p.id).filter(c=>!used.has(c.id)&&!S.sched.some(x=>x.f==c.id)).sort((a,b)=>(a.role=='ot')-(b.role=='ot')||Math.random()-.5);
 if(own==S.pid&&Math.random()<.4){for(const c of free().reverse()){const ft=pick(citiesOf(own).filter(x=>Math.hypot(x.x-c.x,x.y-c.y)<550));if(!ft)continue;const u=botForce(c,ft,0,p);if(!u||uSum(u,x=>x.a||0)<1500)continue;
  if(send('atk',c,ft.id,u))continue;const m=S.mv[S.mv.length-1];used.add(c.id);(S.feint=S.feint||[]).push({id:m.id,at:S.gt+Math.min(600e3/S.speed,(m.at-m.st)/2)*rnd(.3,.85)});break}}
 const oth=citiesOf(own).filter(x=>x.id!==t.id),tg=oth.length?oth:[t];let n=Math.round(rnd(1.6,4.4));
 for(const c of free()){if(n<=0)break;const tt=tg.filter(x=>Math.hypot(x.x-c.x,x.y-c.y)<550);if(!tt.length)continue;const ft=pick(tt),k=['epee','archer','hoplite','frondeur','cavalier','char'].find(x=>(c.u[x]||0)>=4);if(!k)continue;
  const u={[k]:Math.ceil(rnd(1,3))};fitTransport(c,ft,u,Object.keys(u));if(needTr(c,ft,u)&&landPop(u)>hold(u,c))continue;const at=arr+rnd(-12,12)*60e3-travelSec(c,ft,u,'atk')*1000;if(at<S.gt+5e3)continue;
  schedule({at,o:p.id,k:'atk',f:c.id,t:ft.id,u,fake:1});used.add(c.id);n--}}
function sgAlert(c){const o=S.players[c.o];if(!o)return;if(!o.hum){const a=S.players[c.siege.o];alPost(o,'Ma cité '+c.n+' est assiégée par '+(a?a.name:'?')+' jusqu’à '+clock(c.siege.end)+' ! Il faut briser le siège.');
  const st=rel(S.pid,o.id);if(st=='ally'||st=='peace'&&o.sc>50)dm(o,pick(['Help : '+(a?a.name:'on')+' assiège '+c.n+' ! Si tu peux attaquer ses troupes avant '+clock(c.siege.end)+', tu me sauves la cité.','Ils ont débarqué un colonisateur à '+c.n+'. Le siège tombe à '+clock(c.siege.end)+', une attaque sur la ville peut le briser. Tu peux ?']),3,'siege'+c.id)}
const L=Object.values(S.players).filter(p=>!p.hum&&!p.dead&&!p.quit&&(p===o||rel(p.id,c.o)=='ally'||(o.al&&p.al===o.al)));
 for(const p of L)if(Math.random()<(p===o?.3:.12)+.55*skill(p)){p.alert=c.siege.end;p.next=Math.min(p.next,S.gt+rnd(5,40)*60e3)}}
function alFound(p){if(p.al||p.quit||p.hum||Math.random()>.012)return;if(skill(p)<.5&&citiesOf(p.id).length<2)return;if(Object.keys(S.al).length>=Math.max(4,Math.round((S.cfg.bots||30)/9)))return;
 const mc=citiesOf(p.id),cand=Object.values(S.players).filter(q=>q!==p&&!q.hum&&!q.dead&&!q.al&&!q.quit&&citiesOf(q.id).some(c=>mc.some(d=>Math.hypot(c.x-d.x,c.y-d.y)<600)));if(cand.length<2)return;
 const used=new Set(Object.values(S.al).map(a=>a.n));let n='';for(let i=0;i<30&&(!n||used.has(n));i++)n=alName(Math.floor(Math.random()*ALS.length*3));const id='a'+(S.nid++);S.al[id]={id,n,m:[p.id],lead:p.id};p.al=id;
 for(const q of cand.sort(()=>Math.random()-.5).slice(0,Math.min(alCap()-1,Math.floor(rnd(2,5))))){S.al[id].m.push(q.id);q.al=id}if(rlv(p.id))news(p.name+' fonde '+n+' ('+S.al[id].m.length+' membres)')}
function alStrike(p,D,sk){if(S.gt-(S.al[p.al].strk||-1e15)<6*H*1000/S.speed||Math.random()>.3+.5*sk)return;const fo=p.focus,ms=[p,...alOf(p)].filter(o=>!o.quit&&!o.dead&&rel(o.id,fo)!='ally'&&rel(o.id,fo)!='peace');
 if(fo==S.pid){const pin=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).length+S.sched.filter(x=>S.cities[x.t]&&S.cities[x.t].o==S.pid).length;if(pin>=D.pmax+2)return}
 let best=null;for(const t of citiesOf(fo)){const e=estimate(p,t,D);const legs=[];let la=0,gal=0;
  for(const o of ms){if(o!==p&&!(online(o)||Math.random()<.5*skill(o)))continue;for(const c of citiesOf(o.id)){if(Math.hypot(c.x-t.x,c.y-t.y)>=550||S.sched.some(x=>x.f==c.id))continue;const a=uSum(Object.fromEntries(OFF.map(k=>[k,c.u[k]||0])),x=>x.a);if(a<200)continue;legs.push({o,c,sec:travelSec(c,t,c.u,'atk')});la+=a;gal+=(c.u.galere||0)}}
  if(legs.length<2||la<e.ld*(1.05+.35*sk)+300||(e.nd>0&&gal*200<e.nd))continue;const sc=la/(e.ld+1);if(!best||sc>best.sc)best={t,legs,sc,nd:e.nd}}
 if(!best)return;S.al[p.al].strk=S.gt;const arr=S.gt+Math.max(...best.legs.map(l=>l.sec))*1000+60000;
 for(const l of best.legs)schedule({at:arr-l.sec*1000,o:l.o.id,k:'atk',f:l.c.id,t:best.t.id,u:null,nav:best.nd});S.joint=(S.joint||0)+best.legs.length;S.strikes=(S.strikes||0)+1;
 if(fo==S.pid)for(const l of best.legs)l.o.lpa=S.gt;alPost(p,'Frappe groupée sur '+best.t.n+' : '+best.legs.length+' armées, arrivée vers '+clock(arr)+'.')}
function alJoin(p,t,arr){if(!p.al||skill(p)<.3)return;let n=0;const mx=t.o==S.pid&&S.diff!='hard'?1:2;
 for(const o of alOf(p).sort(()=>Math.random()-.5)){if(n>=mx)break;if(o.quit||!(online(o)||Math.random()<.35*skill(o)))continue;const r=rel(o.id,t.o);if(r=='ally'||r=='peace')continue;
  const src=citiesOf(o.id).filter(c=>Math.hypot(c.x-t.x,c.y-t.y)<550&&!S.sched.some(x=>x.f==c.id)&&uSum(Object.fromEntries(OFF.map(k=>[k,c.u[k]||0])),x=>x.a)>=300)[0];if(!src)continue;
  const sec=travelSec(src,t,src.u,'atk'),at=arr+rnd(5,90)*1000-sec*1000;if(at<S.gt)continue;schedule({at,o:o.id,k:'atk',f:src.id,t:t.id,u:null,nav:0});n++;S.joint=(S.joint||0)+1;
  if(t.o==S.pid)o.lpa=S.gt}if(n)alPost(p,pick(['On frappe '+t.n+' ensemble, je lance.','Attaque groupée sur '+t.n+', soyez à l’heure.']))}
function domFront(){if(S.cfg.goal!='dom')return;const g=goalInfo(),L=g.lead;if(!L||g.leadPct<S.cfg.gv*.6)return;const lm=L.k==S.pid?[S.pid]:S.al[L.k]?S.al[L.k].m:[L.k];
 for(const a of Object.values(S.al)){if(a.id===L.k)continue;if(a.m.some(x=>lm.includes(x)))continue;if(Math.random()>.5)continue;
  if(S.al[L.k]&&!a.m.includes(S.pid))S.alr[bbKey(a.id,L.k)]='war';
  for(const x of a.m){const q=S.players[x];if(!q||q.hum||q.quit)continue;const qc=citiesOf(q.id);let best=null,bd=1e9;for(const id of lm)for(const c of citiesOf(id)){const d=Math.min(...qc.map(e=>Math.hypot(e.x-c.x,e.y-c.y)));if(d<bd){bd=d;best=id}}
   if(best&&bd<700&&rel(q.id,best)!='peace'){q.focus=best;q.focusT=S.gt+rnd(2,4)*86400e3/Math.sqrt(S.speed)}}}
 if(!S.frontN||S.gt-S.frontN>3*86400e3){S.frontN=S.gt;news('Les cités grecques s’unissent contre '+L.n+', qui approche de la domination.');if(L.me)note('Votre domination inquiète : les autres alliances se liguent contre vous.','atk')}}
function coalTick(){if(S.gt<(S.coT||0))return;S.coT=S.gt+86400e3/Math.sqrt(S.speed);domFront();const pp=ppts(S.pid),bots=Object.values(S.players).filter(p=>!p.hum&&!p.dead).map(p=>ppts(p.id)).sort((a,b)=>b-a);
 const th=2.9-.2*diffLv(S);if(!bots.length||pp<bots[0]*th||citiesOf(S.pid).length<3)return;const mc=citiesOf(S.pid),my=me().al;let k=0;
 for(const a of Object.values(S.al)){if(a.id===my||a.m.includes(S.pid))continue;const ms=a.m.map(x=>S.players[x]).filter(q=>q&&!q.quit&&!q.dead);if(!ms.some(q=>citiesOf(q.id).some(c=>mc.some(d=>Math.hypot(c.x-d.x,c.y-d.y)<700))))continue;
  if(Math.random()>.6)continue;k++;for(const q of ms){const r=rel(q.id,S.pid);if(r=='ally'||r=='peace'&&q.sc>20)continue;q.focus=S.pid;q.focusT=S.gt+rnd(2,4)*86400e3/Math.sqrt(S.speed);if(q.sc>-20)q.sc-=10}
  alPost(ms[0],'Il faut stopper '+me().name+' avant qu’il ne soit trop tard.');if(!S.coal||S.gt-S.coal>3*86400e3){S.coal=S.gt;news(a.n+' appelle à faire front contre '+me().name)}}
 if(k&&!S.coalN){S.coalN=1;note('Votre puissance inquiète : des alliances voisines se liguent contre vous.','atk')}}
// géopolitique des bots : guerres d'alliances, pactes, appels aux armes, opérations coordonnées, capitulations, trahisons
const polDay=()=>86400e3/Math.sqrt(S.speed);
function alNear(a,b,d){const bc=b.m.flatMap(x=>citiesOf(x));return a.m.some(x=>citiesOf(x).some(c=>bc.some(e=>Math.hypot(c.x-e.x,c.y-e.y)<d)))}
function polWar(a,b,P,txt){const k=bbKey(a.id,b.id);S.alr[k]='war';S.aw[k]={s:S.gt,p0:{[a.id]:P[a.id]||1,[b.id]:P[b.id]||1},cq:{[a.id]:0,[b.id]:0},ops:0};news(txt);polFocus(a,b);polFocus(b,a)}
function polEnd(a,b,txt,tr){const k=bbKey(a.id,b.id);S.alr[k]='peace';delete S.aw[k];S.tr[k]=S.gt+(tr||3)*polDay();news(txt);
 for(const [x,y] of[[a,b],[b,a]])for(const id of x.m){const q=S.players[id];if(q&&!q.hum&&q.focus&&y.m.includes(q.focus))q.focusT=0}}
function polFocus(a,b){const bm=b.m.filter(x=>x!=S.pid&&S.players[x]&&!S.players[x].dead);if(!bm.length)return;
 for(const id of a.m){const q=S.players[id];if(!q||q.hum||q.quit||q.dead)continue;if(q.focus&&q.focusT>S.gt&&S.players[q.focus]&&rel(q.id,q.focus)=='war')continue;const qc=citiesOf(q.id);if(!qc.length)continue;let best=null,bd=1e9;
  for(const x of bm)for(const c of citiesOf(x)){const d=Math.min(...qc.map(e=>Math.hypot(e.x-c.x,e.y-c.y)));if(d<bd){bd=d;best=x}}
  if(best&&bd<700){q.focus=best;q.focusT=S.gt+rnd(2,4)*polDay()}}}
function polCq(from,to){const A=S.players[from],B=S.players[to];if(!A||!B||!A.al||!B.al||!S.aw)return;const w=S.aw[bbKey(A.al,B.al)];if(w)w.cq[B.al]=(w.cq[B.al]||0)+1}
// opération coordonnée : plusieurs membres frappent la même cité dans la même minute, un colonisateur ferme la marche
function polOp(a,b){const D=DF(),ms=a.m.map(x=>S.players[x]).filter(q=>q&&!q.hum&&!q.quit&&!q.dead&&(online(q)||Math.random()<.5*skill(q)));if(ms.length<2)return null;
 const L=ms.reduce((x,y)=>skill(y)>skill(x)?y:x),sk=skill(L);let best=null;
 for(const id of b.m){if(id==S.pid||!S.players[id])continue;for(const t of citiesOf(id)){if(t.siege)continue;const e=estimate(L,t,D),legs=[];let la=0,gal=0,col=null;
  for(const o of ms){if(rel(o.id,id)!='war')continue;for(const c of citiesOf(o.id)){if(Math.hypot(c.x-t.x,c.y-t.y)>=550||S.sched.some(x=>x.f==c.id)||c.siege)continue;const x=uSum(Object.fromEntries(OFF.map(k=>[k,c.u[k]||0])),u=>u.a);if(x<200)continue;
   const l={o,c,sec:travelSec(c,t,c.u,'atk')};legs.push(l);la+=x;gal+=(c.u.galere||0);if(!col&&(c.u.colon||0)>0&&hasRs(c,'conquete')&&cityRoom(o.id))col=l}}
  if(legs.length<2||la<e.ld*(1.05+.35*sk)+300||(e.nd>0&&gal*200<e.nd))continue;const sc=la/(e.ld+1)*(col?1.5:1)*(80+pts(t))/200;if(!best||sc>best.sc)best={t,legs,sc,nd:e.nd,col}}}
 if(!best)return null;const arr=S.gt+Math.max(...best.legs.map(l=>l.sec))*1000+60000;
 for(const l of best.legs)schedule({at:arr-l.sec*1000+(l===best.col?45000:0),o:l.o.id,k:'atk',f:l.c.id,t:best.t.id,u:null,nav:best.nd,colon:l===best.col?1:0});
 S.joint=(S.joint||0)+best.legs.length;S.strikes=(S.strikes||0)+1;S.al[a.id].strk=S.gt;alPost(L,'Opération sur '+best.t.n+' : '+best.legs.length+' armées, arrivée vers '+clock(arr)+(best.col?', colonisateur en dernière vague.':'.'));return best}
function polTick(){if(S.gt<(S.polT??(S.polT=S.gt+polDay()*.5)))return;S.polT=S.gt+rnd(.35,.7)*polDay();S.aw=S.aw||{};S.tr=S.tr||{};
 const AL=Object.values(S.al).filter(a=>a.m.some(x=>S.players[x]&&!S.players[x].dead));if(AL.length<2)return;const my=me().al,PP={};for(const c of Object.values(S.cities))PP[c.o]=(PP[c.o]||0)+pts(c);
 const P={};for(const a of AL)P[a.id]=a.m.reduce((s,x)=>s+(PP[x]||0),0);const K=(a,b)=>bbKey(a.id,b.id),R2=(a,b)=>S.alr[K(a,b)]||'neutral',free=(a,b)=>!(S.tr[K(a,b)]>S.gt);
 for(const k in S.aw)if(S.alr[k]!='war'||k.split('|').some(x=>!S.al[x]))delete S.aw[k];
 for(const k in S.alr)if(S.alr[k]=='war'&&!S.aw[k]){const [x,y]=k.split('|');if(S.al[x]&&S.al[y])S.aw[k]={s:S.gt,p0:{[x]:P[x]||1,[y]:P[y]||1},cq:{[x]:0,[y]:0},ops:0}}
 const NB={},q=a=>'« '+a.n+' »',nW=x=>AL.filter(b=>b!==x&&S.al[b.id]&&R2(x,b)=='war').length;const near=(a,b,d=650)=>{const k=K(a,b)+d;return NB[k]??(NB[k]=alNear(a,b,d))};
 const ldr=a=>{const q=S.players[a.lead&&a.m.includes(a.lead)?a.lead:a.m[0]];return q&&!q.hum?q:null};
 for(const a of AL.sort(()=>Math.random()-.5)){if(!S.al[a.id]||a.m.includes(S.pid))continue;const L=ldr(a);if(!L||L.quit)continue;const agg=PERS[L.ai].agg*(L.sty=='pilleur'?1.3:1);
  const wars=AL.filter(b=>b!==a&&S.al[b.id]&&R2(a,b)=='war'),pacts=AL.filter(b=>b!==a&&S.al[b.id]&&R2(a,b)=='pact');
  // 1. bilan des guerres : capitulation, armistice ou soumission
  for(const b of wars){if(b.m.includes(S.pid))continue;const w=S.aw[K(a,b)];if(!w)continue;const d=(S.gt-w.s)/polDay(),r0=w.p0[a.id]/w.p0[b.id],r=(P[a.id]||1)/(P[b.id]||1),cd=(w.cq[b.id]||0)-(w.cq[a.id]||0);
   if(d>1&&(r<r0*.75||cd>=2)&&Math.random()<.35){if(r<.4&&a.m.length<=4&&b.m.length+a.m.length<=alCap()&&Math.random()<.4){const mv=a.m.slice(),an=a.n;for(const x of mv){leaveAl(x);if(S.al[b.id]){b.m.push(x);S.players[x].al=b.id}}news('Soumission : l’alliance « '+an+' » se dissout, ses membres rejoignent '+q(b)+'.');break}
    polEnd(a,b,'Capitulation : l’alliance '+q(a)+' dépose les armes face à '+q(b)+(cd>0?' après la perte de '+cd+' cité'+(cd>1?'s':''):'')+'.',4);continue}
   if(d>8&&Math.abs(cd)<1&&Math.random()<.1){polEnd(a,b,'Armistice entre '+q(a)+' et '+q(b)+' après une guerre sans vainqueur.',3);continue}}
  if(!S.al[a.id])continue;
  // 2. appel aux armes : un pacte entraîne ses partenaires dans la guerre
  for(const c of pacts){if(c.m.includes(S.pid))continue;for(const b of wars){if(b===c||R2(c,b)!='neutral'&&R2(c,b)!='peace'||!free(c,b)||nW(c)>=2||!near(c,b,900))continue;const Lc=ldr(c);if(!Lc||Math.random()>.35*PERS[Lc.ai].agg+.1)continue;
    polWar(c,b,P,'Appel aux armes : fidèle à son pacte avec '+q(a)+', l’alliance '+q(c)+' entre en guerre contre '+q(b)+'.')}}
  // 3. trahison : un partenaire devenu faible est une proie
  for(const c of pacts){if(c.m.includes(S.pid)||wars.length||P[a.id]<1.8*(P[c.id]||1)||!near(a,c)||Math.random()>.04*agg)continue;polWar(a,c,P,'Trahison ! L’alliance '+q(a)+' rompt son pacte et attaque '+q(c)+'.');for(const id of c.m){const q=S.players[id];if(q&&!q.hum)q.mem&&(q.mem.betray=(q.mem.betray||0)+1)}break}
  // 4. déclaration de guerre : un voisin plus faible, de préférence déjà occupé ailleurs
  if(nW(a)<(agg>1?2:1)&&Math.random()<.22*agg){let best=null,bs=0;for(const b of AL){if(b===a||R2(a,b)=='war'||R2(a,b)=='pact'||!free(a,b)||b.m.includes(S.pid)||nW(b)>=3||!near(a,b))continue;const r=(P[a.id]||1)/(P[b.id]||1);if(r<.85)continue;
    const busy=AL.some(c=>c!==a&&c!==b&&R2(b,c)=='war')?1.4:1,sc=r*busy*rnd(.7,1.3);if(sc>bs){bs=sc;best=b}}
   if(best)polWar(a,best,P,'Guerre déclarée : '+q(a)+' contre '+q(best)+(AL.some(c=>c!==a&&c!==best&&R2(best,c)=='war')?', qui se bat déjà sur un autre front.':'.'))}
  // 5. pactes : ennemi commun ou voisin menaçant
  if(pacts.length<2&&Math.random()<.2){let best=null,bs=0;for(const c of AL){if(c===a||R2(a,c)!='neutral'&&R2(a,c)!='peace'||c.m.includes(S.pid)||!free(a,c))continue;const Lc=ldr(c);if(!Lc)continue;
    if(AL.filter(x=>x!==c&&R2(c,x)=='pact').length>=2)continue;const foe=AL.some(e=>e!==a&&e!==c&&R2(a,e)=='war'&&R2(c,e)=='war'),thr=AL.some(e=>e!==a&&e!==c&&P[e.id]>1.3*Math.max(P[a.id],P[c.id])&&near(a,e)&&near(c,e));
    if(!foe&&!thr&&!near(a,c,900))continue;const sc=(foe?3:1)*(thr?2:1)*rnd(.5,1.5)/(1+Math.abs(Math.log((P[a.id]||1)/(P[c.id]||1))));if(sc>bs){bs=sc;best={c,foe,thr}}}
   if(best&&bs>.6){S.alr[K(a,best.c)]='pact';news('Pacte d’assistance entre '+q(a)+' et '+q(best.c)+(best.foe?' contre leur ennemi commun.':best.thr?' face à un voisin trop puissant.':'.'))}}
  // 6. opérations coordonnées sur les fronts ouverts
  for(const b of AL){if(b===a||R2(a,b)!='war'||!S.al[b.id])continue;const w=S.aw[K(a,b)];if((P[a.id]||1)<.6*(P[b.id]||1)||Math.random()>.45*agg)continue;polFocus(a,b);if(S.gt-(a.strk||-1e15)<6*H*1000/S.speed)continue;
   const op=polOp(a,b);if(op&&w){w.ops++;if(rlv(...a.m,...b.m)||Math.random()<.3)news('Offensive : '+op.legs.length+' armées de '+q(a)+' convergent vers '+op.t.n+' ('+q(b)+')'+(op.col?', un colonisateur ferme la marche.':'.'))}}}
 // les pactes se dénouent quand les partenaires n'ont plus rien en commun
 for(const k in S.alr)if(S.alr[k]=='pact'){const [x,y]=k.split('|'),a=S.al[x],b=S.al[y];if(!a||!b){delete S.alr[k];continue}if(Math.random()<.01&&!AL.some(e=>e!==a&&e!==b&&R2(a,e)=='war'&&R2(b,e)=='war')){S.alr[k]='peace';news('Fin du pacte entre '+q(a)+' et '+q(b)+'.')}}}
function botRespawn(p){if(p.quit||p.rsp||!(Math.random()<.35+.5*skill(p)))return false;p.rsp=1;
 const free=[];S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(!s.city&&!i.slots.some(x=>x.city&&S.cities[x.city]&&S.cities[x.city].o==p.foe))free.push([ii,si])}));if(!free.length)return false;
 const [ii,si]=pick(free),c=addCity(p.id,ii,si,botCName(p,true));c.b.senat=2;c.b.bois=2;c.b.ferme=2;c.b.carriere=1;c.b.mine=1;p.next=S.gt+rnd(1,3)*3600e3;
 if(rlv(p.id))news(p.name+' a tout perdu mais repart de zéro ('+c.n+', île '+(ii+1)+')');return true}
function botConquer(p,D,c,sk){if(!cityRoom(p.id)||!hasRs(c,'conquete'))return false;let best=null,bs=0;
 const pin=S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).length;
 for(const t of Object.values(S.cities)){if(t.o===p.id||t.siege)continue;const d=Math.hypot(t.x-c.x,t.y-c.y);if(d>550)continue;const o=S.players[t.o],r=rel(p.id,t.o);if(r=='ally'||r=='peace')continue;
  if(t.o==S.pid&&(pin>=D.pmax||S.diff!='hard'&&citiesOf(S.pid).length<2||S.gt<S.prot))continue;if(o&&o.al&&o.al===p.al)continue;
  const e=estimate(p,t,D),u=botForce(c,t,e.nd,p);if(!u)continue;const la=uSum(u,x=>x.a);if(la<e.ld*(t.id===p.recap?1.1:1.25+.5*sk)+150)continue;
  const sc=(o&&o.quit?3:1)*(r=='war'?1.6:1)*(t.o==S.pid?1.2:1)*(t.id===p.recap?4:1)*(80+pts(t))/(e.ld+200)/(1+d/250);if(sc>bs){bs=sc;best={t,u}}}
 if(!best)return false;best.u.colon=1;const e=send('atk',c,best.t.id,best.u);if(e)return false;if(best.t.o==S.pid)p.lpa=S.gt;p.cqT=(p.cqT||0)+1;return true}
function nearFree(c){let best=null,bd=1e9;S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(s.city)return;const d=Math.hypot(s.x-c.x,s.y-c.y);if(d<bd){bd=d;best={id:'S'+ii+'_'+si,isl:ii}}}));return bd<600?best:null}
function botDiplo(p,D,P){botFeud(p,P);const r=Math.random(),pp=ppts(S.pid),bp=ppts(p.id),pend=S.msg.some(m=>m.from==p.id&&m.act&&!m.done),st=rel(p.id,S.pid);
 p.sc+=({conq:-.6,batis:.5,march:.6,garde:.2}[p.ai])*D.drift-(S.diff=='hard'?.4:0);p.sc=Math.max(-100,Math.min(100,p.sc));
 if(p.st=='neutral'&&p.sc<-45&&S.gt>S.prot&&st!='ally'){setRel(S.pid,p.id,'war');msg(p.id,p.name+' vous déclare la guerre !')}
 else if(p.st=='war'&&(p.sc>-30||pp>bp*1.6)&&r<.15&&!pend)msg(p.id,p.name+' propose de faire la paix.',{type:'peace'});
 else if(p.st=='peace'&&p.sc>55&&r<.12&&!pend)msg(p.id,p.name+' vous propose un pacte d’assistance : ses troupes défendront vos cités.',{type:'ally'});
 else if(p.al&&!me().al&&p.sc>=50&&r<.1&&!pend&&!alFull(S.al[p.al]))msg(p.id,p.name+' vous invite à rejoindre '+S.al[p.al].n+'.',{type:'join',al:p.al});
 else if(p.st=='neutral'&&P.agg>1&&bp>pp*1.2&&S.gt>S.prot&&r<.08&&!pend){const x=R(bp*4);msg(p.id,p.name+' exige un tribut de '+F(x)+' de chaque ressource, sinon ce sera la guerre.',{type:'tribute',r:[x,x,x]})}

 if(p.al&&S.al[p.al]&&S.al[p.al].m[0]==p.id&&Math.random()<.03){const o=me().al&&me().al!=p.al&&S.al[me().al]?me().al:null;if(o){const k=bbKey(p.al,o),nx=S.alr[k]=='war'?'peace':Math.random()<.4*P.agg?'war':'peace';
  if(S.alr[k]!=nx){S.alr[k]=nx;news(S.al[p.al].n+(nx=='war'?' déclare la guerre à ':' signe la paix avec ')+S.al[o].n)}}}
 if(!p.al&&Math.random()<.02){const a=pick(Object.values(S.al).filter(a=>!a.m.includes(S.pid)||p.sc>40));if(a&&a.m.length<alCap()-1){a.m.push(p.id);p.al=a.id;if(rlv(p.id))news(p.name+' rejoint '+a.n)}}}
// ---- marché anonyme de l'Agora
const mkCap=c=>c.b.marche*500*(c.sp[1]=='comptoir'?2:1);
// ---- gestion de plusieurs cités : transferts, équilibrage, recrutement groupé, plans de construction
const mkBusy=c=>S.mv.filter(m=>m.k=='trade'&&m.f==c.id&&m.o==c.o&&m.r).reduce((a,m)=>a+m.r.reduce((x,y)=>x+y,0),0);
const mkFree=c=>c.b.marche?Math.max(0,mkCap(c)-mkBusy(c)):0;
const inbR=c=>RES.map((r,i)=>S.mv.filter(m=>m.k=='trade'&&m.t==c.id&&m.r).reduce((a,m)=>a+(m.r[i]||0),0));
function shipRes(f,t,r){if(!f||!t||f.o!=S.pid||t.o!=S.pid||f.id==t.id)return 'Choisissez une autre de vos cités';if(!f.b.marche)return 'Construisez une Agora à '+f.n;
 r=r.map(x=>Math.max(0,Math.floor(+x||0)));const g=r.reduce((a,b)=>a+b,0);if(!g)return 'Indiquez les quantités à envoyer';
 if(g>mkFree(f))return 'Marchands disponibles à '+f.n+' : '+F(mkFree(f))+' (ils se libèrent à l’arrivée des livraisons en cours)';
 const ib=inbR(t),bad=RES.findIndex((x,i)=>r[i]&&t.r[x]+ib[i]+r[i]>cap(t)+1);if(bad>=0)return 'L’entrepôt de '+t.n+' ne peut recevoir que '+F(Math.max(0,cap(t)-t.r[RES[bad]]-ib[bad]))+' '+RN[RES[bad]];
 return send('trade',f,t.id,{},{r,own:1})}
function balancePlan(){const cs=citiesOf(S.pid);if(cs.length<2)return [];const free=new Map(cs.map(c=>[c.id,mkFree(c)])),ib=new Map(cs.map(c=>[c.id,inbR(c)])),trips=new Map();
 const ord=RES.map((r,i)=>{const fr=cs.map(c=>(c.r[r]+ib.get(c.id)[i])/cap(c));return[i,Math.max(...fr)-Math.min(...fr)]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 for(const i of ord){const r=RES[i],tot=cs.reduce((a,c)=>a+c.r[r]+ib.get(c.id)[i],0),k=tot/cs.reduce((a,c)=>a+cap(c),0);
  const need=c=>k*cap(c)-(c.r[r]+ib.get(c.id)[i]),sur=new Map(cs.map(c=>[c.id,Math.max(0,-need(c))]));
  for(const t of cs.filter(c=>need(c)>200).sort((a,b)=>need(b)-need(a))){let w=need(t);
   for(const f of cs.filter(c=>c.id!=t.id&&sur.get(c.id)>100&&free.get(c.id)>100).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))){
    const a=Math.floor(Math.min(w,sur.get(f.id),free.get(f.id))/50)*50;if(a<100)continue;
    const key=f.id+'>'+t.id;if(!trips.has(key))trips.set(key,{f,t,r:[0,0,0]});trips.get(key).r[i]+=a;
    w-=a;sur.set(f.id,sur.get(f.id)-a);free.set(f.id,free.get(f.id)-a);if(w<100)break}}}
 return [...trips.values()]}
function balanceRun(){const p=balancePlan();let n=0,tot=0;for(const x of p)if(!shipRes(x.f,x.t,x.r)){n++;tot+=x.r.reduce((a,b)=>a+b,0)}return{n,tot}}
function massPlan(k,pct){return citiesOf(S.pid).filter(c=>uOk(c,k)).map(c=>({c,n:Math.floor(maxTrain(c,k)*pct)}))}
function massTrain(k,pct){let n=0,m=0;const err=[];for(const x of massPlan(k,pct)){if(x.n<1)continue;const e=train(x.c,k,x.n);if(e)err.push(x.c.n+' : '+e);else{n+=x.n;m++}}return{n,m,err}}
// plans de construction : uniquement les spécialisations (les anciens plans « Développement » sont convertis au chargement)
const TPL={};
// spécialisations : ordre des bâtiments + armée visée (u). Règles de l’armée :
//  {k,f}  nombre fixe ; {k,w} part de la population militaire ({max,to} : plafond, le surplus passe à l’unité to) ; {k,fit} transports juste assez pour les troupes terrestres.
const TPLB=[['senat',3],['ferme',6],['bois',8],['carriere',8],['mine',8],['entrepot',8],['caserne',3],['senat',8],['ferme',12],['bois',15],['carriere',12],['mine',12],['entrepot',12],['caserne',5],['academie',4],['senat',14],['mine',15]];
const TPLZ=[['senat',20],['bois',25],['carriere',25],['mine',25],['entrepot',25],['marche',10],['senat',25],['bois',30],['carriere',30],['mine',30],['entrepot',30],['marche',15]];
Object.assign(TPL,{
 conq:{n:'Conquête',sp:1,d:'Troupes terrestres mixtes (défense et attaque, 150 porte-épée au plus, le reste en frondeurs pour percer), trières d’escorte, transports et un navire colonisateur.',s:TPLB.concat([['port',10],['academie',13],['ferme',25],['caserne',15],['entrepot',20],['academie',25],['port',20],['muraille',10],['ferme',35],['caserne',25],['senat',24],['academie',30],['ferme',45],['caserne',30],['port',30]]),
  u:[{k:'colon',f:1},{k:'leger',w:.25},{k:'hoplite',w:.25},{k:'epee',w:.2,max:150,to:'frondeur'},{k:'frondeur',w:.15},{k:'archer',w:.15},{k:'transport',fit:1}]},
 dt:{n:'DT',sp:1,d:'Défense terrestre mixte : porte-épée et archers, avec les transports rapides pour aller soutenir.',s:TPLB.concat([['muraille',10],['academie',10],['port',8],['ferme',25],['caserne',15],['academie',22],['muraille',20],['temple',10],['ferme',35],['caserne',25],['muraille',25],['academie',28],['ferme',45],['caserne',30]]),
  u:[{k:'epee',w:.5},{k:'archer',w:.5},{k:'rapide',fit:1}]},
 otf:{n:'OT frondeurs',sp:1,d:'Offensive terrestre : que des frondeurs, les transports rapides qui vont avec et une vingtaine de bateaux-feu d’escorte.',s:TPLB.concat([['academie',10],['port',10],['ferme',25],['caserne',15],['academie',22],['ferme',35],['caserne',25],['port',15],['ferme',45],['caserne',30],['academie',28]]),
  u:[{k:'galere',f:20},{k:'frondeur',w:1},{k:'rapide',fit:1}]},
 otc:{n:'OT cavaliers',sp:1,d:'Offensive terrestre : que des cavaliers, les transports rapides qui vont avec et une vingtaine de bateaux-feu d’escorte.',s:TPLB.concat([['academie',10],['port',10],['ferme',25],['caserne',15],['academie',22],['ferme',35],['caserne',25],['port',15],['ferme',45],['caserne',30],['academie',28]]),
  u:[{k:'galere',f:20},{k:'cavalier',w:1},{k:'rapide',fit:1}]},
 otk:{n:'OT frondeurs + catapultes',sp:1,d:'Offensive terrestre : frondeurs et 30 catapultes pour abattre les murailles, les transports rapides qui vont avec et une vingtaine de bateaux-feu.',s:TPLB.concat([['academie',19],['port',10],['ferme',25],['caserne',15],['academie',22],['ferme',35],['caserne',25],['port',15],['ferme',45],['caserne',30],['academie',28]]),
  u:[{k:'galere',f:20},{k:'catapulte',f:30},{k:'frondeur',w:1},{k:'rapide',fit:1}]},
 hop:{n:'Full hoplites',sp:1,d:'Que des hoplites, polyvalents en attaque comme en défense, avec les transports rapides qui vont avec.',s:TPLB.concat([['academie',10],['port',10],['ferme',25],['caserne',15],['academie',22],['ferme',35],['caserne',25],['port',15],['ferme',45],['caserne',30],['academie',28]]),
  u:[{k:'hoplite',w:1},{k:'rapide',fit:1}]},
 chr:{n:'Full chars',sp:1,d:'Que des chars, polyvalents en attaque comme en défense, avec les transports rapides qui vont avec.',s:TPLB.concat([['academie',16],['port',10],['ferme',25],['caserne',15],['academie',22],['ferme',35],['caserne',25],['port',15],['ferme',45],['caserne',30],['academie',28]]),
  u:[{k:'char',w:1},{k:'rapide',fit:1}]},
 bibi:{n:'BIBI',sp:1,d:'Que des birèmes : la défense navale de vos îles.',s:TPLB.concat([['port',10],['academie',13],['ferme',25],['port',20],['ferme',35],['port',30],['academie',20],['ferme',45]]),u:[{k:'bireme',w:1}]},
 bfs:{n:'BFS',sp:1,d:'Que des bateaux-feu : la flotte d’attaque qui nettoie les mers.',s:TPLB.concat([['port',10],['academie',16],['ferme',25],['port',20],['ferme',35],['port',30],['academie',22],['ferme',45]]),u:[{k:'galere',w:1}]}});
for(const k in TPL)if(TPL[k].sp)TPL[k].s=TPL[k].s.concat(TPLZ);
// unités appartenant à la cité : en cité, en formation, en route ou en soutien ailleurs
function tplHave(c){const h=addTo({},c.u);for(const q of c.uq.concat(c.nq))h[q.k]=(h[q.k]||0)+q.n;for(const m of S.mv)if(m.o===c.o&&(m.k=='ret'?m.t:(m.h??m.f))===c.id)addTo(h,m.u);
 for(const x of citiesOf(c.o))for(const z of x.sup)if(z.f===c.id&&z.o===c.o)addTo(h,z.u);return h}
// armée visée avec la ferme actuelle : la population hors bâtiments est répartie selon les règles du plan
function tplArmy(c){const t=TPL[c.tpl];if(!t||!t.u)return null;let bp=0;for(const b in BLD)bp+=bpop(b,c.b[b]);bp+=c.sp.filter(x=>x).length*SPPOP;
 let R=Math.max(0,popMax(c)-bp),fl=0;const out={};for(const r of t.u)if(r.f){const n=Math.min(r.f,Math.floor(R/UN[r.k].p));out[r.k]=n;R-=n*UN[r.k].p;if(UN[r.k].l)fl+=n*UN[r.k].p}
 const W=t.u.filter(r=>r.w).reduce((a,r)=>a+r.w,0),fit=t.u.find(r=>r.fit);let Lw=0;for(const r of t.u)if(r.w&&UN[r.k].l)Lw+=r.w;
 for(const r of t.u)if(r.w&&!UN[r.k].l)out[r.k]=Math.floor(R*r.w/W/UN[r.k].p);
 let Lp=R*Lw/(W||1);if(fit){const T=UN[fit.k];Lp=Math.max(0,(Lp-T.p*fl/T.hold)/(1+T.p/T.hold))}let land=fl;
 const sp={};for(const r of t.u)if(r.w&&UN[r.k].l){let n=Math.floor(Lp*r.w/Lw/UN[r.k].p);if(r.max&&n>r.max){if(r.to)sp[r.to]=(sp[r.to]||0)+(n-r.max)*UN[r.k].p;n=r.max}out[r.k]=n;land+=n*UN[r.k].p}
 for(const k in sp){const n=Math.floor(sp[k]/UN[k].p);out[k]=(out[k]||0)+n;land+=n*UN[k].p}
 if(fit)out[fit.k]=Math.ceil(land/UN[fit.k].hold);return out}
function tplArmyFull(c){const t=TPL[c.tpl];if(!t||!t.u)return null;const b0=Object.assign({},c.b),sp0=c.sp.slice(),rs0=c.rs;try{
 for(const[b,l]of t.s)c.b[b]=Math.max(c.b[b],Math.min(l,BLD[b].mx));c.b.ferme=BLD.ferme.mx;c.rs=Object.assign({},rs0,{charrue:1});if(!c.sp[0])c.sp[0]='thermes';return tplArmy(c)}finally{c.b=b0;c.sp=sp0;c.rs=rs0}}
// recrute ce qui manque pour atteindre l’armée visée (dans la limite des ressources) ; navires fixes d’abord
function tplRecruit(c){const A=tplArmy(c);if(!A)return {n:0,why:'pas d’armée visée pour ce plan'};const h=tplHave(c),t=TPL[c.tpl];let n=0;const lock=[],done=[];
 const ord=t.u.filter(r=>r.f).concat(t.u.filter(r=>r.w),t.u.filter(r=>r.fit));
 // les ressources sont partagées entre les unités qui manquent (au prorata de leur manque), pour ne pas tout mettre dans la première
 const L=ord.map(r=>({k:r.k,d:(A[r.k]||0)-(h[r.k]||0)})).filter(x=>x.d>=1&&(uOk(c,x.k)||(lock.push(UN[x.k].n),0)));const got={};
 const tot=L.reduce((a,x)=>a+x.d*UN[x.k].p,0);for(const x of L){const sh=x.d*UN[x.k].p/tot,m=Math.min(x.d,Math.floor(maxTrain(c,x.k)*Math.max(sh,.0001)+1e-9),Math.ceil(x.d));got[x.k]=m}
 // on paie tout d’abord (pour que la répartition tienne), puis on comble avec le reste dans l’ordre
 for(const x of L){const m=Math.min(got[x.k],maxTrain(c,x.k));if(m>=1&&!train(c,x.k,m))n+=m,x.d-=m,got[x.k]=m;else got[x.k]=0}
 const mg=k=>{const q=UN[k].l?c.uq:c.nq,i=q.map(z=>z.k).lastIndexOf(k,q.length-2);if(i>=0&&q[q.length-1].k===k){q[i].n+=q.pop().n}};
 for(const x of L){if(x.d<1)continue;const m=Math.min(x.d,maxTrain(c,x.k));if(m>=1&&!train(c,x.k,m)){n+=m;got[x.k]+=m;mg(x.k)}}
 for(const x of L)if(got[x.k])done.push(F(got[x.k])+' '+UN[x.k].n);return {n,done,lock}}
function tplNext(c){const t=TPL[c.tpl];if(!t)return null;for(const[b,l]of t.s){const d=BLD[b];if(lvq(c,b)<Math.min(l,d.mx)&&rqOk(c,d.rq))return b}return null}
function tplProg(c){const t=TPL[c.tpl];if(!t)return 0;let a=0,s=0;for(const[b,l]of t.s){const m=Math.min(l,BLD[b].mx);s+=m;a+=Math.min(m,lvq(c,b))}return s?a/s:1}
function tplFill(c){let n=0,why='';for(let g=0;g<8&&c.bq.length<bqMax(c);g++){let b=tplNext(c);if(!b){why=TPL[c.tpl]?'plan terminé':'aucun plan';break}
  let e=build(c,b);if(e&&/Population/.test(e)&&b!='ferme'&&lvq(c,'ferme')<BLD.ferme.mx)e=build(c,b='ferme');if(e&&/maximum/.test(e))break;
  if(e){why=e;break}n++}return{n,why}}
// recherches d’une spécialisation : celles des unités de l’armée visée (plus Butin pour les villages), dans l’ordre du plan
function tplRsList(c){const t=TPL[c.tpl];if(!t||!t.u)return [];const L=[];for(const r of t.u){const k=UN[r.k].rs;if(k&&RS[k]&&!L.includes(k))L.push(k)}if(RS.charrue)L.push('charrue');return L.sort((a,b)=>RS[a].a-RS[b].a)}
function tplRsMissing(c){return tplRsList(c).filter(k=>!c.rs[k]&&!c.rq.some(q=>q.k==k))}
// lance automatiquement la prochaine recherche possible (une à la fois, comme à l’Académie)
function tplResearch(c){if(c.rq.length)return null;for(const k of tplRsMissing(c)){if(c.b.academie<RS[k].a)continue;if(!research(c,k))return k}return null}
function tplAuto(){for(const c of citiesOf(S.pid))if(c.tpl&&TPL[c.tpl]&&TPL[c.tpl].u&&c.trs!==0){const k=tplResearch(c);if(k)note(c.n+' : recherche « '+RS[k].n+' » lancée (plan '+TPL[c.tpl].n+')','bld')}
 if(!advOn('intendant'))return;for(const c of citiesOf(S.pid))if(c.tpl&&c.tauto&&c.bq.length<bqMax(c)){const r=tplFill(c);if(r.n)note(c.n+' : '+r.n+' construction'+(r.n>1?'s':'')+' lancée'+(r.n>1?'s':'')+' selon le plan '+TPL[c.tpl].n,'bld')}}
function mkTick(){S.mk=S.mk||[];S.mko=S.mko||[];const now=S.gt;S.mk=S.mk.filter(o=>o.end>now&&(o.c==null||S.cities[o.c]&&S.cities[o.c].o==o.o));
 const mc=citiesOf(S.pid);if(!mc.length)return;
 const near=Object.values(S.cities).filter(c=>c.o!=S.pid&&!S.players[c.o].dead&&rel(c.o,S.pid)!='war'&&mc.some(m=>Math.hypot(c.x-m.x,c.y-m.y)<700));
 for(let k=0;k<3&&S.mk.length<10&&near.length;k++){const bc=pick(near),hi=RES.reduce((a,x)=>bc.r[x]>bc.r[a]?x:a,'w'),lo=pick(RES.filter(x=>x!=hi));
  const gx=R(Math.min(bc.r[hi]*.35,1000+ppts(bc.o)*2)/100)*100;if(gx<300)continue;const gy=R(gx*rnd(.8,1.25)/100)*100;
  S.mk.push({id:S.nid++,o:bc.o,c:bc.id,give:hi,gx,get:lo,gy,end:now+rnd(3,8)*H*1000/S.speed})}
 if(near.length<3&&S.mk.filter(o=>o.c==null).length<4){const g=pick(RES),gt=pick(RES.filter(x=>x!=g)),gx=R(rnd(5,15))*100;S.mk.push({id:S.nid++,o:null,c:null,give:g,gx,get:gt,gy:R(gx*rnd(1,1.35)/100)*100,end:now+rnd(3,8)*H*1000/S.speed})}
 // les offres du joueur trouvent preneur
 for(const o of S.mko.slice()){const ratio=o.gy/o.gx,ch=ratio<=.9?.8:ratio<=1.05?.5:ratio<=1.25?.2:.04;if(Math.random()>ch)continue;
  const bc=near.sort((a,b)=>b.r[o.get]-a.r[o.get])[0],c=S.cities[o.c];if(!c)continue;S.mko=S.mko.filter(x=>x!==o);const r=[0,0,0];r[RES.indexOf(o.get)]=o.gy;
  S.mv.push({id:S.nid++,k:'trade',o:bc?bc.o:null,f:bc?bc.id:null,t:c.id,u:{},r,st:now,at:now+(bc?travelSec(bc,c,{},'trade'):1800/S.speed)*1000,mk:1});note('Votre offre au marché a trouvé preneur','sup')}}
function mkAccept(c,id){const o=(S.mk||[]).find(x=>x.id==id);if(!o)return 'Offre expirée';if(!c.b.marche)return 'Construisez l’Agora';const bc=o.c==null?null:S.cities[o.c];if(o.c!=null&&!bc)return 'Offre expirée';
 if(c.r[o.get]<o.gy)return 'Ressources insuffisantes';if(Math.max(o.gx,o.gy)>mkCap(c))return 'Capacité marchande insuffisante ('+F(mkCap(c))+')';
 c.r[o.get]-=o.gy;let x=o.gx;if(bc){bc.r[o.get]+=o.gy;x=Math.min(o.gx,R(bc.r[o.give]));bc.r[o.give]-=x}const r=[0,0,0];r[RES.indexOf(o.give)]=x;
 S.mv.push({id:S.nid++,k:'trade',o:bc?bc.o:null,f:bc?bc.id:null,t:c.id,u:{},r,st:S.gt,at:S.gt+(bc?travelSec(bc,c,{},'trade'):1800/S.speed)*1000,mk:1});S.mk=S.mk.filter(y=>y!==o);qf('trade');return ''}
function mkPost(c,give,gx,get,gy){S.mko=S.mko||[];gx=R(gx);gy=R(gy);if(!c.b.marche)return 'Construisez l’Agora';if(give==get)return 'Choisissez deux ressources différentes';
 if(gx<100||gy<100)return 'Au moins 100 de chaque côté';if(Math.max(gx,gy)>mkCap(c))return 'Capacité marchande insuffisante ('+F(mkCap(c))+')';
 if(S.mko.filter(o=>o.c==c.id).length>=3)return 'Trois offres au plus par cité';if(c.r[give]<gx)return 'Ressources insuffisantes';
 c.r[give]-=gx;S.mko.push({id:S.nid++,c:c.id,give,gx,get,gy,at:S.gt});return ''}
function mkCancel(id){const o=(S.mko||[]).find(x=>x.id==id);if(!o)return 'Offre introuvable';S.mko=S.mko.filter(x=>x!==o);const c=S.cities[o.c];if(c)c.r[o.give]+=o.gx;return ''}
// ---- culture et fêtes
const cultOf=o=>o==S.pid?(S.cult||0):((S.players[o]||{}).cult||0);
const cultLv=(o=S.pid)=>{let l=1;while(cultOf(o)>=3*l*(l+1)/2)l++;return l};
const cultNext=(o=S.pid)=>{const l=cultLv(o);return 3*l*(l+1)/2};
const maxCities=(o=S.pid)=>cultLv(o)+1;
const cityCount=(o=S.pid)=>citiesOf(o).length+Object.values(S.cities).filter(c=>c.siege&&c.siege.o==o).length+S.mv.filter(m=>m.o==o&&(m.k=='col'||(m.k=='atk'&&m.u.colon))).length;
const cityRoom=(o=S.pid)=>cityCount(o)<maxCities(o);
const FESTS={
fete:{n:'Fête de la cité',img:'ic_fete',c:[15000,18000,15000],h:24,ok:c=>c.b.academie>=30,rq:'Académie 30',d:'Banquets et processions dans la cité.'},
theatre:{n:'Représentation théâtrale',img:'ic_theatre',c:[10000,12000,10000],h:120,ok:c=>c.sp[0]=='theatre'&&c.b.academie>=30,rq:'Théâtre et Académie 30',d:'Comédies et tragédies au théâtre.'},
jeux:{n:'Jeux panhelléniques',img:'ic_jeux',gold:50,h:24,one:1,ok:c=>c.b.academie>=30,rq:'Académie 30',d:'Une seule fois à la fois dans tout l’empire. Se paient en or.'},
triomphe:{n:'Défilé triomphal',img:'ic_culture',bp:300,h:24,ok:()=>true,rq:'',d:'Coûte 300 points de combat, gagnés en tuant des ennemis.'}};
function startFest(c,k){const f=FESTS[k];S.fest=S.fest||[];if(!f.ok(c))return 'Requiert '+f.rq;
 if(S.fest.some(x=>x.k==k&&(f.one||x.c==c.id)))return f.one?'Déjà en cours dans l’empire':'Déjà en cours dans cette cité';
 if(f.gold){if((S.gold||0)<f.gold)return 'Or insuffisant ('+f.gold+' or)';S.gold-=f.gold}else if(f.bp){if((S.bp||0)<f.bp)return 'Points de combat insuffisants';S.bp-=f.bp}else{if(!can(c,f.c))return 'Ressources insuffisantes';pay(c,f.c)}
 S.fest.push({c:c.id,k,end:S.gt+f.h*(f.h==24&&k!='triomphe'&&hasRs(c,'vin')?20/24:1)*H*1000/S.speed});return ''}
// ---- quêtes d'île
const IQ={
pirates:{n:'Repaire de pirates',img:'qu_pirates',ic:'ic_pirates',d:'Des pirates ont dressé leur camp sur l’île. Chassez-les avec des troupes terrestres d’une de vos cités de l’île.'},
sanglier:{n:'La bête des oliveraies',img:'qu_sanglier',ic:'ic_tresor',d:'Une bête énorme ravage les champs. Envoyez des troupes terrestres l’abattre : les paysans remercieront les dieux.'},
epave:{n:'Une épave sur le rivage',img:'qu_epave',ic:'ic_tresor',d:'Un navire marchand s’est échoué. Envoyez des navires récupérer sa cargaison.'},
oracle:{n:'La prophétesse',img:'qu_oracle',ic:'ic_oracle',d:'Une prophétesse offre ses prédictions contre une offrande d’argent. Les dieux sont capricieux…'},
marchand:{n:'Marchand de passage',img:'qu_marchand',ic:'ic_marchand',d:'Un marchand étranger propose un échange avantageux, pour peu de temps.'},
fete:{n:'Fête au village',img:'qu_fete',ic:'ic_fete',d:'Les paysans préparent une grande fête. Financez-la : votre prestige grandira.'},
bandits:{n:'Camp de bandits',img:'qu_bandits',ic:'ic_pirates',d:'Des bandits se sont retranchés sur votre île de départ. Cent vagues de plus en plus fortes : chaque victoire rapporte des ressources, la dernière rapporte de l’or.'}};
const BNDMAX=100;
function bndUnits(lv){const P=R(12*Math.pow(lv,1.45)),mix=[['epee',.3],['frondeur',.2],['archer',.2],['hoplite',.15],['cavalier',.1],['char',.05]],u={};
 for(const[k,f]of mix){if(lv<4&&(k=='cavalier'||k=='char'))continue;if(lv<2&&k=='hoplite')continue;const n=R(P*f/UN[k].p);if(n>0)u[k]=n}if(!uCount(u))u.epee=Math.max(1,R(P))
 return u}
const bndCd=lv=>Math.min(8*H,R(120*Math.pow(1.055,lv)));
const bndGift=lv=>lv<=20&&lv%2==1?{u:{[['frondeur','epee','hoplite','archer'][((lv-1)/2)%4]]:R(3+lv*1.5)}}:lv%5==0?{fav:20+lv}:null;
const bndRw=lv=>{const x=R(250*Math.pow(lv,1.15));return [x,x,x]};
function bndInit(){S.bndOk=1;S.iq=S.iq||[];if(S.iq.some(q=>q.k=='bandits'))return;const c=citiesOf(S.pid).sort((a,b)=>a.id-b.id)[0];if(!c)return;
 S.iq.push({id:S.nid++,i:c.isl,k:'bandits',end:1e15,lv:1,u:bndUnits(1),rw:bndRw(1),cd:0})}
const bndTravel=(q,u)=>q.lv<=10?5:R((2500/(Math.min(...Object.keys(u).filter(k=>u[k]>0).map(k=>UN[k].v))/11)+300)/S.speed);
function iqSpawn(){S.iq=S.iq||[];const iq=S.iq.filter(q=>q.k!='bandits'),isl=[...new Set(citiesOf(S.pid).map(c=>c.isl))].filter(i=>!iq.some(q=>q.i==i));if(!isl.length||iq.length>=4)return;
 const i=pick(isl),k=pick(Object.keys(IQ).filter(x=>x!='bandits')),pp=ppts(S.pid),q={id:S.nid++,i,k,end:S.gt+8*H*1000/S.speed};
 if(k=='pirates'){const b=R(10+pp/80);q.u={epee:R(b*.6),archer:R(b*.4),frondeur:R(b*.15)};const x=R((150+pp*.1)*Math.sqrt(S.speed));q.rw=[x,x,x]}
 if(k=='sanglier'){q.u={bete:R(8+pp/100)};const x=R((120+pp*.07)*Math.sqrt(S.speed));q.rw=[x,x,x];q.fav=40}
 if(k=='epave'){q.n=2+Math.min(6,R(pp/4000));const e=Math.sqrt(S.speed);q.rw=[R((100+pp*.04)*e),R((100+pp*.04)*e),R((300+pp*.12)*e)]}
 if(k=='oracle')q.c=R((150+pp*.08)*Math.sqrt(S.speed));
 if(k=='marchand'){const a=pick(RES),b=pick(RES.filter(x=>x!=a));q.give=a;q.get=b;q.x=Math.max(100,R((200+pp*.06)*Math.sqrt(S.speed)/100)*100)}
 if(k=='fete')q.c=Math.max(100,R((400+pp*.1)*Math.sqrt(S.speed)/100)*100);
 S.iq.push(q);note('Nouvelle quête sur l’île '+(i+1)+' : '+IQ[k].n,'msg')}
function iqDone(q,txt,win=1){S.iq=S.iq.filter(x=>x!==q);report({kind:'info',win,title:IQ[q.k].n+' — île '+(q.i+1),lines:[txt]})}
function iqAct(c,q,opt){if(!q||c.isl!=q.i)return 'Il faut une cité sur cette île';
 if(q.k=='oracle'){if(c.r.a<q.c)return 'Argent insuffisant';c.r.a-=q.c;const r=Math.random();
  if(r<.3){S.cult=(S.cult||0)+1;iqDone(q,'« Ta gloire traversera les siècles. » Vous gagnez 1 point de culture.')}
  else if(r<.7){const x=R(q.c*1.4);gain(c,[x,x,x]);iqDone(q,'« Les greniers de '+c.n+' déborderont. » La cité reçoit '+fmtR([x,x,x])+'.')}
  else if(r<.85&&c.god){S.fav[c.god]=Math.min(500,S.fav[c.god]+60);iqDone(q,'« '+GODS[c.god].n+' te sourit. » +60 de faveur.')}
  else iqDone(q,'La prophétesse reste muette. Votre offrande est perdue.',0);return ''}
 if(q.k=='marchand'){if(c.r[q.give]<q.x)return 'Ressources insuffisantes';c.r[q.give]-=q.x;const g=[0,0,0];g[RES.indexOf(q.get)]=R(q.x*1.6);gain(c,g);iqDone(q,'Échange conclu à '+c.n+' : '+F(q.x)+' '+RN[q.give]+' contre '+F(g[RES.indexOf(q.get)])+' '+RN[q.get]+'.');return ''}
 if(q.k=='fete'){const co=[q.c,q.c,q.c];if(!can(c,co))return 'Ressources insuffisantes';pay(c,co);S.cult=(S.cult||0)+1;iqDone(q,'La fête est un triomphe : +1 point de culture.');return ''}
 return 'Envoyez des unités'}
function sendQ(c,q,u){if(!q||c.isl!=q.i)return 'Il faut partir d’une cité de cette île';u=Object.fromEntries(Object.entries(u||{}).filter(([x])=>UN[x]).map(([x,n])=>[x,Math.floor(+n||0)]).filter(([x,n])=>n>0));
 for(const x in u)if((c.u[x]||0)<u[x])return 'Troupes insuffisantes';
 if(q.k=='epave'){if(uSum(u,(x,k)=>!x.l&&k!='colon'?1:0)<q.n)return 'Il faut au moins '+q.n+' navires';for(const x in u)if(UN[x].l)delete u[x]}
 else{for(const x in u)if(!UN[x].l)delete u[x];if(!uCount(u))return 'Il faut des troupes terrestres'}
 if(q.k=='bandits'&&S.gt<(q.cd||0))return 'Les bandits se regroupent : prochaine vague dans '+dur((q.cd-S.gt)/1000);
 for(const x in u)c.u[x]-=u[x];const pos=tpos('Q'+q.id),sec=q.k=='bandits'?bndTravel(q,u):travelSec(c,pos,u,'atk');
 S.mv.push({id:S.nid++,k:'qst',o:c.o,f:c.id,t:'Q'+q.id,u,r:[0,0,0],st:S.gt,at:S.gt+sec*1000,qp:pos,bndLv:q.k=='bandits'?q.lv:undefined});return ''}
function qArrive(m){const q=(S.iq||[]).find(x=>'Q'+x.id==m.t);if(q&&q.k=='bandits'&&m.bndLv&&m.bndLv<q.lv){report({kind:'info',win:0,title:'Vague déjà repoussée',lines:['La vague visée a été vaincue avant votre arrivée : vos troupes rentrent.']});return goBack(m)}if(!q){report({kind:'info',win:0,title:'Quête expirée',lines:['Vos troupes arrivent trop tard et rentrent.']});return goBack(m)}
 if(q.k=='epave'){iqDone(q,'Vos navires rapportent la cargaison de l’épave : '+fmtR(q.rw)+'.');return goBack(m,q.rw.slice())}
 const before={a:Object.assign({},m.u),d:Object.assign({},q.u)},r=calcBattle(m.u,q.u,{luck:R(rnd(-.3,.3)*100)/100}),lossA=lose(m.u,r.aLl,x=>x.l),lossD=lose(q.u,r.dLl,x=>x.l);
 const bpq=addBp(uPop(lossD));
 if(q.k=='bandits'){const lv=q.lv;if(r.win){const carry=uSum(m.u,x=>x.cap||0),rw0=q.rw.slice(),rw=rw0.map(x=>Math.min(x,Math.floor(carry/3)));let g='';const fc=S.cities[m.f],gf=bndGift(lv);
   if(gf&&fc){if(gf.u){addTo(fc.u,gf.u);g+=' Des volontaires rejoignent '+fc.n+' : '+Object.entries(gf.u).map(([k,n])=>n+' '+UN[k].n).join(', ')+'.'}if(gf.fav&&fc.god){S.fav[fc.god]=Math.min(500,(S.fav[fc.god]||0)+gf.fav);g+=' Les dieux apprécient : +'+gf.fav+' de faveur.'}}
   if(lv>=BNDMAX){S.iq=S.iq.filter(x=>x!==q);S.gold=(S.gold||0)+100;goldW(100);g+=' Le camp est anéanti : +100 or !'}else{q.lv++;q.u=bndUnits(q.lv);q.rw=bndRw(q.lv);q.cd=S.gt+bndCd(lv)*1000/S.speed}
   if(rw.some((x,i)=>x<rw0[i]))g=' Vos troupes ne pouvaient pas tout emporter (capacité de butin '+F(carry)+').'+g;
   report({kind:'atk',win:1,title:'Victoire — Camp de bandits, vague '+lv+'/'+BNDMAX,lines:['Vague '+lv+' repoussée. Butin : '+fmtR(rw)+'.'+g],before,lossA,lossD,loot:rw,bp:bpq});return goBack(m,rw)}
  report({kind:'atk',win:0,title:'Défaite — Camp de bandits, vague '+lv+'/'+BNDMAX,lines:['Vos troupes ont été repoussées. Les bandits gardent leurs pertes : la vague est affaiblie.'],before,lossA,lossD,bp:bpq,hid:1});return}
 if(r.win){S.iq=S.iq.filter(x=>x!==q);m.fav=q.fav||0;report({kind:'atk',win:1,title:'Victoire — '+IQ[q.k].n,lines:['Île '+(q.i+1)+' libérée. Récompense : '+fmtR(q.rw)+(q.fav?' et '+q.fav+' de faveur':'')+'.'],before,lossA,lossD,loot:q.rw,bp:bpq});goBack(m,q.rw.slice())}
 else report({kind:'atk',win:0,title:'Défaite — '+IQ[q.k].n,lines:['Vos troupes ont été repoussées. L’adversaire reste affaibli.'],before,lossA,lossD,bp:bpq,hid:1})}
// ---- quêtes
const QUESTS=[
['Le bois avant tout','Montez le Camp de bûcherons au niveau 3. Il brille sur la vue de la cité (la cabane aux rondins) : cliquez dessus, puis « Améliorer ».',c=>c.b.bois>=3],
['La pierre des dieux','Montez la Carrière au niveau 3 : elle brille au pied de la montagne.',c=>c.b.carriere>=3],
["L'argent de la cité","Montez la Mine d'argent au niveau 3 : elle brille dans la montagne, à droite.",c=>c.b.mine>=3],
['Gouverner','Montez le Sénat au niveau 3. Le Sénat accélère toutes les constructions et liste tous les bâtiments.',c=>c.b.senat>=3],
['Nourrir le peuple','Montez la Ferme au niveau 4 : chaque bâtiment et chaque soldat consomme de la population.',c=>c.b.ferme>=4],
['La caserne','Construisez la Caserne (Sénat 2, Ferme 2).',c=>c.b.caserne>=1],
['Premières recrues','Formez 15 porte-épée dans la Caserne.',()=>(S.qf.trained||0)>=15],
['Les villages paysans','Ouvrez la vue d’île, choisissez un village et attaquez-le avec vos porte-épée pour en prendre le contrôle.',()=>(S.qf.vil||0)>=1],
['Tribut des paysans','Dans la vue d’île, exigez des ressources à un village contrôlé.',()=>(S.qf.demand||0)>=1],
['Stocker','Montez l’Entrepôt au niveau 6.',c=>c.b.entrepot>=6],
['Le savoir','Construisez l’Académie (Sénat 4), puis lancez une recherche, par exemple l’Archer ou le Frondeur.',c=>Object.keys(c.rs).length+c.rq.length>=1],
['L’agora','Construisez l’Agora, puis faites un échange : avec un village ou avec un autre dirigeant (Diplomatie).',()=>(S.qf.trade||0)>=1],
['Prendre la mer','Construisez le Port (Sénat 5, Camp de bûcherons 5).',c=>c.b.port>=1],
['Transporter l’armée','Construisez un Navire de transport : sans lui, vos soldats ne quittent pas l’île.',c=>c.u.transport>=1||c.nq.some(q=>q.k=='transport')],
['Le baptême du feu','Attaquez une cité ennemie. Utilisez le simulateur pour préparer votre coup.',()=>(S.qf.atk||0)>=1],
['La faveur des dieux','Construisez le Temple et choisissez un dieu protecteur.',c=>!!c.god],
['Les remparts','Montez la Muraille au niveau 5.',c=>c.b.muraille>=5],
['Ensemble','Rejoignez une alliance ou fondez la vôtre (Diplomatie).',()=>!!me().al],
['La grande cité','Montez le Sénat au niveau 10.',c=>c.b.senat>=10],
['Les yeux et les oreilles','Construisez la Grotte (Sénat 10, Entrepôt 7, Agora 4), déposez-y de l’argent, puis espionnez une cité voisine depuis la carte.',()=>(S.qf.spy||0)>=1],
['Un empire','Fondez ou conquérez une deuxième cité (recherche Colonisation, Port 10).',()=>citiesOf(S.pid).length>=2]];
const qReward=i=>{const x=250+i*180;return[x,x,x]};
function questDone(){const q=QUESTS[S.q];if(!q)return false;return citiesOf(S.pid).some(c=>q[2](c))}
function claimQuest(){if(!questDone())return 'Quête non terminée';const c=S.cities[S.cur];gain(c,qReward(S.q));S.q++;return ''}
// ---- faveur : racine carrée de la somme des niveaux de temple vénérant le même dieu (statue = 5 niveaux), comme sur Grepolis
function favRate(o,g){let l=0,m=1;for(const c of Object.values(S.cities))if(c.o===o&&c.god===g&&c.b.temple){l+=c.b.temple+(c.sp[1]=='statue'?5:0);const hh=heroAt(c);if(hh&&hh.k=='hiera')m=Math.max(m,1+hPct(hh)/100)}
 return Math.sqrt(l)*S.speed*m*(o===S.pid&&advOn('pretresse')?1.5:1)}
function favTick(dt){const seen=new Set();for(const c of Object.values(S.cities))if(c.god&&c.b.temple)seen.add(c.o+'\u0001'+c.god);
 for(const k of seen){const [o,g]=k.split('\u0001'),f=favRate(o,g)*dt/H;if(o===S.pid)S.fav[g]=Math.min(500,(S.fav[g]||0)+f);else{const p=S.players[o];if(p)p.fav=Math.min(500,(p.fav||0)+f)}}}
// ---- boucle
function step(dt){if(S.pend)return;if(!S.bndOk)bndInit();if(!S.nm1){S.nm1=1;for(const c of Object.values(S.cities)){const p=S.players[c.o];if(p&&!p.hum&&ROLETAG[c.role]&&!c.rn)roleRename(c,p)}}S.gt+=dt*1000;const now=S.gt;if(now-(S.tplT||0)>20000){S.tplT=now;tplAuto()}
 favTick(dt);
 for(const c of Object.values(S.cities)){const k=cap(c);for(const r of RES)if(c.r[r]<k)c.r[r]=Math.min(k,c.r[r]+prodH(c,r)*dt/H);
  while(c.bq[0]&&c.bq[0].end<=now){const q=c.bq.shift();if(q.b=='sp'){c.sp[SPB[q.sp].sl]=q.sp;if(c.o==S.pid)note(SPB[q.sp].n+' achevé à '+c.n,'bld')}else{c.b[q.b]++;if(c.o==S.pid)note(BLD[q.b].n+' niveau '+c.b[q.b]+' à '+c.n,'bld')}}
  while(c.rq[0]&&c.rq[0].end<=now){const q=c.rq.shift();c.rs[q.k]=1;if(c.o==S.pid)note('Recherche terminée : '+RS[q.k].n,'bld')}
  for(const q of[c.uq,c.nq])while(q[0]&&q[0].next<=now){const x=q[0];c.u[x.k]++;x.n--;if(x.n<=0){q.shift();if(q[0])q[0].next=x.next+q[0].per}else x.next+=x.per}
  if(c.sup.length)c.sup=c.sup.filter(s=>{if(s.until&&now>s.until&&uCount(s.u)){goBack({k:'sup',o:s.o,f:s.f,t:c.id,u:s.u});return false}return uCount(s.u)>0});
  if(c.dg){const g=c.dg;if(!g.out&&now>=g.go){g.out=1;if(g.mil&&c.o===g.o&&!milOn(c))raiseMil(c);if(g.dodge&&c.o===g.o)for(const k of OFF)if(isOff(UN[k])&&c.u[k]){g.u[k]=c.u[k];c.u[k]=0}}
   else if(g.out&&now>=g.back){delete c.dg;const h=c.o===g.o?c:citiesOf(g.o)[0];if(h)addTo(h.u,g.u)}}
  if(c.siege&&now>=c.siege.end)conquer(c)}
 for(const k in S.vs){const v=S.vs[k];if(v.mood<100)v.mood=Math.min(100,v.mood+4*S.speed*dt/H)}
 while(S.sched[0]&&S.sched[0].at<=now)runSched(S.sched.shift());if(S.feint&&S.feint.length)S.feint=S.feint.filter(f=>{if(f.at>S.gt)return true;const m=S.mv.find(x=>x.id==f.id);if(m&&m.k=='atk')cancelMove(m);return false});
 for(;;){let due=null;for(const m of S.mv)if(m.at<=now&&(!due||m.at<due.at))due=m;if(!due)break;S.mv.splice(S.mv.indexOf(due),1);
  if(due.k=='atk'&&due.o==S.pid&&tacHook&&tacHook(due)){S.pend=due;return}arrive(due)}
 if(S.fest&&S.fest.length)S.fest=S.fest.filter(f=>{if(f.end>now)return true;S.cult=(S.cult||0)+1;const c=S.cities[f.c];note(FESTS[f.k].n+(c?' à '+c.n:'')+' : +1 point de culture','bld');return false});
 if(S.iq&&S.iq.length)S.iq=S.iq.filter(q=>{if(q.end>now)return true;note('Quête expirée : '+IQ[q.k].n+' (île '+(q.i+1)+')','bld');return false});
 if(now>=(S.mkT||0)){S.mkT=now+1800*1000/S.speed;mkTick()}
 if(now>=(S.iqT||0)){S.iqT=now+2*H*1000/S.speed;{const bq=(S.iq||[]).find(q=>q.k=='bandits');if(bq&&!citiesOf(S.pid).some(c=>c.isl==bq.i)){const c=citiesOf(S.pid).sort((a,b)=>S.islands[b.isl].slots.length-S.islands[a.isl].slots.length)[0];if(c){bq.i=c.isl;note('Le camp de bandits s’installe sur l’île '+(c.isl+1),'msg')}}}if(S.gt>0&&Math.random()<.6)iqSpawn()}
 for(const p of Object.values(S.players))if(!p.hum&&!p.dead&&now>=p.next)botThink(p);chatTick();dmTick();newcomerTick();coalTick();polTick();
 if(S.cfg&&S.cfg.goal!='none'&&!S.over&&now-(S.lgc||0)>=4000){S.lgc=now;checkGoal()}}
function camps(){const m={};for(const c of Object.values(S.cities)){const p=S.players[c.o],k=p.al&&S.al[p.al]?p.al:p.id;const x=m[k]||(m[k]={k,n:p.al&&S.al[p.al]?S.al[p.al].n:p.name,c:0,p:0,me:k==S.pid||k==me().al});x.c++;x.p+=pts(c)}
 return Object.values(m).sort((a,b)=>S.cfg.goal=='dom'?b.c-a.c||b.p-a.p:b.p-a.p)}
function goalInfo(){if(!S.cfg||S.cfg.goal=='none')return null;const cs=camps(),tot=Object.keys(S.cities).length,mine=cs.find(x=>x.me)||{c:0,p:0,n:me().name};
 return S.cfg.goal=='dom'?{t:'Domination '+S.cfg.gv+' %',lead:cs[0],leadPct:cs[0].c/tot*100,mine,minePct:mine.c/tot*100,minAt:domMin(),hold:S.domK?{n:(cs.find(x=>x.k==S.domK)||{}).n,me:S.domK==S.pid||S.domK==me().al,end:S.domAt+domHold()}:null}:(()=>{const ps=Object.values(S.players).filter(p=>!p.dead&&citiesOf(p.id).length).map(p=>({k:p.id,n:p.name,p:ppts(p.id),al:p.al,me:p.id==S.pid||(!!me().al&&p.al==me().al)})).sort((a,b)=>b.p-a.p);return{t:'Fin du monde',left:S.cfg.gv*60000-S.gt,lead:ps[0],mine:{n:me().name,p:ppts(S.pid),rk:ps.findIndex(x=>x.k==S.pid)+1}}})()}
const domMin=()=>Math.max(3600,5*86400/S.speed)*1000,domHold=()=>Math.max(1800,48*H/S.speed)*1000;
function checkGoal(){const g=goalInfo();let w=null;
 if(S.cfg.goal=='dom'){const L=g.lead;if(g.leadPct>=S.cfg.gv&&S.gt>=domMin()){if(S.domK!==L.k){S.domK=L.k;S.domAt=S.gt;news(L.n+' contrôle '+S.cfg.gv+' % des cités : il doit tenir jusqu’à '+clock(S.gt+domHold())+' pour l’emporter.');note((L.me?'Votre camp':L.n)+' atteint le seuil de domination : '+(L.me?'tenez':'il doit tenir')+' jusqu’à '+clock(S.gt+domHold()),L.me?'bld':'atk')}
   else if(S.gt-S.domAt>=domHold())w=L}else if(S.domK){const was=camps().find(x=>x.k==S.domK);news((was?was.n:'Le camp en tête')+' repasse sous le seuil de domination.');if(was&&was.me)note('Votre camp repasse sous le seuil de domination','atk');S.domK=null}}
 if(S.cfg.goal=='time'&&g.left<=0)w=g.lead;
 if(w){S.over=2;S.won={n:w.n,me:!!w.me,ally:!!w.me&&w.k!==S.pid&&S.cfg.goal=='time'};news(w.n+' remporte le monde '+S.wn+' !')}}
const IDX='thalassa_worlds',WK=id=>'thalassa_w_'+id;
function worlds(){try{return JSON.parse(localStorage.getItem(IDX))||[]}catch(e){return[]}}
function wInfo(){return{id:S.wid,n:S.wn,sp:S.speed,d:diffLv(S),b:S.cfg.bots,goal:S.cfg.goal,gv:S.cfg.gv,gt:S.gt,rp:S.ph?S.ph.reduce((x,y)=>x+y,0):0,at:Date.now(),pl:me().name,pts:ppts(S.pid),c:citiesOf(S.pid).length,over:S.over||0}}
function save(){if(!S)return false;try{localStorage.setItem(WK(S.wid),JSON.stringify(S));const w=worlds().filter(x=>x.id!=S.wid);w.unshift(wInfo());localStorage.setItem(IDX,JSON.stringify(w));return true}catch(e){return false}}
// anciens mondes : passage aux nouvelles îles (grandes îles à criques, îlots), en gardant ensemble les cités d’une même île
function islMig(){if(S.isl2)return;const old=S.islands,cs=Object.values(S.cities),np=Object.keys(S.players).length;
 genIsl2(Math.max(np-1,Math.ceil((cs.length*1.5-8)/2.1)-1));const NI=S.islands,map={},free=NI.map(i=>i.slots.map((_,k)=>k).sort(()=>Math.random()-.5));
 const groups=old.map((i,ii)=>({ii,c:cs.filter(c=>c.isl===ii)})).filter(g=>g.c.length).sort((a,b)=>(b.c.some(c=>c.o==S.pid)-a.c.some(c=>c.o==S.pid))||b.c.length-a.c.length);
 for(const g of groups){let left=g.c.slice();while(left.length){const cand=NI.filter(i=>free[i.id].length>=Math.min(left.length,3)&&(i.sk!='ilp_1'||left.length<=2)).sort((a,b)=>(free[b.id].length>=left.length)-(free[a.id].length>=left.length)||Math.random()-.5);
   const i=cand[0]||NI.filter(i=>free[i.id].length).sort((a,b)=>free[b.id].length-free[a.id].length)[0];if(!i)break;if(map[g.ii]==null)map[g.ii]=i.id;
   while(left.length&&free[i.id].length){const c=left.shift(),k=free[i.id].shift(),sl=i.slots[k];sl.city=c.id;c.isl=i.id;c.sl=k;c.x=sl.x;c.y=sl.y}}}
 const vs={};for(const key in S.vs){const[i,v]=key.split('_').map(Number),ni=map[i];if(ni!=null&&v<NI[ni].vil.length)vs[ni+'_'+v]=S.vs[key]}S.vs=vs;
 S.iq=(S.iq||[]).filter(q=>map[q.i]!=null).map(q=>Object.assign(q,{i:map[q.i]}));
 for(const m of S.mv.slice()){if(typeof m.t!='string'||!/^[SV]/.test(m.t))continue;const[i,v]=m.t.slice(1).split('_').map(Number),ni=map[i];
  if(m.t[0]=='V'&&ni!=null&&v<NI[ni].vil.length)m.t='V'+ni+'_'+v;else{S.mv=S.mv.filter(x=>x!==m);m.t=Object.keys(S.cities).find(id=>S.cities[id].id===m.f)||m.f;const f=S.cities[m.f];if(f&&f.o===m.o)addTo(f.u,m.u)}}
 for(const m of S.mv)if(m.qp&&typeof m.t=='string'&&m.t[0]=='Q'){const p=tpos(m.t);if(p)m.qp=p}
 S.islMig=1;report({kind:'info',win:1,title:'Nouvelles îles',lines:['Votre monde passe aux nouvelles îles : grandes îles à criques, îles moyennes et îlots. Les cités d’une même île restent voisines, vos villages contrôlés vous suivent quand c’est possible.']})}
// anciennes sauvegardes : une colonie ou une conquête dont la population est négative rend ses troupes empruntées à leur cité d’origine
function popFix(){if(S.popfix)return;S.popfix=1;for(const c of Object.values(S.cities))if(c.from!=null&&popUsed(c)>popMax(c)&&S.cities[c.from]&&S.cities[c.from].o===c.o&&popUsed(S.cities[c.from])+uPop(c.u)<=popMax(S.cities[c.from])){const u=c.u;c.u=zeroU();lendU(c,c.o,c.from,u)}}
function fixS(x){if(!x.advFix){x.advFix=1;const W=7*24*H*1000,sp=x.speed||1;for(const o of [x.adv||{},x.boost||{}])for(const k in o)if(o[k]>x.gt)o[k]=x.gt+Math.min(W,(o[k]-x.gt)*sp)}const TPLMV={eco:'conq',off:'otf',def:'dt',nav:'bibi'};for(const c of Object.values(x.cities||{}))if(c.tpl&&TPLMV[c.tpl])c.tpl=TPLMV[c.tpl];if(!x.vil8&&x.islands){x.vil8=1;for(const i of x.islands){vilFill(i,x);i.vil.forEach(vPair)}}delete x.awayF;x.lv=diffLv(x);x.diff=dKey(x.lv);x.bpT=Math.max(x.bpT||0,x.bp||0);if(!x.gp1){x.gp1=1;for(const c of Object.values(x.cities||{})){for(const b in BLD)c.b[b]=Math.min(c.b[b]|0,GP[b].mx);c.bq=(c.bq||[]).filter(q=>q.b=='sp'||!BLD[q.b]||c.b[q.b]+c.bq.filter(z=>z.b==q.b&&z.end<=q.end).length<=GP[q.b].mx);const k=GP.entrepot.cap[Math.max(1,c.b.entrepot)-1];for(const r of RES)c.r[r]=Math.min(c.r[r]||0,k)}}if(!x.sgc){x.sgc=1;for(const c of Object.values(x.cities||{}))if(c.siege&&c.siege.u&&!c.siege.u.colon)c.siege.u.colon=1}if(!x.qv2){x.qv2=1;if(x.q>=15&&x.q<=19)x.q--}
 for(const c of Object.values(x.cities||{}))if(c.cav==null){c.cav=c.b&&c.b.grotte?Math.min(c.b.grotte>=10?1e9:1000*c.b.grotte,c.b.grotte*900+200):0}
 if(!x.fc32){x.fc32=1;for(const q of Object.values(x.players||{}))if(!q.hum)delete q.face}if(x.obj&&x.obj.l)for(const o of x.obj.l)if(o.k=='bp'&&!o.bt){o.bt=1;o.b=(x.bp||0)<o.b?x.bpT-o.n:x.bpT-((x.bp||0)-o.b)}x.cfg=Object.assign({us:1,sg:1,bots:Object.keys(x.players).length-1,goal:'none',gv:0,res:1000,al:true,mor:true,nuit:false,tac:true},x.cfg||{});
 const z=Object.keys(UN);for(const c of Object.values(x.cities)){for(const k of z)if(c.u[k]==null)c.u[k]=0}
 if(x.cult==null){const n=Object.values(x.cities).filter(c=>c.o==x.pid).length,l=Math.max(1,n-1);x.cult=3*(l-1)*l/2}x.bp=x.bp||0;if(x.gold==null)x.gold=100;x.adv=x.adv||{};x.boost=x.boost||{};for(const p of Object.values(x.players||{}))if(!p.hum&&p.cult==null){const n=Object.values(x.cities).filter(c=>c.o==p.id).length,l=Math.max(1,n-1);p.cult=3*(l-1)*l/2}x.fest=x.fest||[];x.mk=x.mk||[];x.mko=x.mko||[];x.iq=x.iq||[];x.iqT=x.iqT||0;x.W=x.W||1000;x.wn=x.wn||'Égée';for(const i of x.islands||[])if(!i.fit)fitIsl(i,x);return x}
function load(id){try{const old=localStorage.getItem(SAVE);if(old){const x=JSON.parse(old);if(x&&x.v===3){S=fixS(x);S.wid='w_ancien';S.wn='Mon premier monde';if(save())localStorage.removeItem(SAVE)}}
  id=id||(worlds()[0]||{}).id;if(!id)return false;const x=JSON.parse(localStorage.getItem(WK(id)));if(x&&x.v===3){S=fixS(x);islMig();seaMig();popFix();coReset();return true}}catch(e){}return false}
function delWorld(id){localStorage.removeItem(WK(id));localStorage.setItem(IDX,JSON.stringify(worlds().filter(x=>x.id!=id)))}

const watched=m=>{const t=S.cities[m.t];if(m.k=='spy'&&m.o!=S.pid)return false;return m.o==S.pid||(t&&(t.o==S.pid||(t.siege&&t.siege.o==S.pid)))};

// ---- or : gagné en jouant (objectifs, mini-jeux), jamais acheté
const ADV={intendant:{n:'Intendant',img:'ic_culture',g:300,d:'File de construction de 6 au lieu de 3, et vos cités suivent seules leur plan de construction.'},
 stratege:{n:'Stratège',img:'ic_atk',g:600,d:'+20 % de force à vos troupes, en attaque comme en défense.'},
 pretresse:{n:'Prêtresse',img:'ic_oracle',g:300,d:'+50 % de faveur divine.'},
 armateur:{n:'Armateur',img:'ic_marchand',g:300,d:'Files de recrutement de 7 au lieu de 4, et recrutement 10 % plus rapide.'}};
// conseillers et bonus de production : 7 jours réels, quelle que soit la vitesse du monde (comme sur Grepolis)
const GWEEK=()=>7*24*H*1000,BOOSTG=200,GPACK=[50,1500];
const advOn=k=>!!(S.adv&&S.adv[k]>S.gt);
const bqMax=c=>c.o==S.pid?(advOn('intendant')?6:3):3;
function gSpend(x){if((S.gold||0)<x)return 'Or insuffisant ('+F(S.gold||0)+' / '+F(x)+')';S.gold-=x;return ''}
// or gagné au total (statistiques) ; k : mini-jeu d’où il vient
function goldW(x,k){S.goldT=(S.goldT||0)+x;if(k){S.mgGold=S.mgGold||{};S.mgGold[k]=(S.mgGold[k]||0)+x}}
function gEarn(x,why,k){S.gold=(S.gold||0)+x;goldW(x,k);note('+'+x+' or : '+why,'sup')}
function buyAdv(k){const a=ADV[k];if(!a)return 'Inconnu';const e=gSpend(a.g);if(e)return e;S.adv[k]=Math.max(S.gt,S.adv[k]||0)+GWEEK();return ''}
function buyBoost(r){const e=gSpend(BOOSTG);if(e)return e;S.boost[r]=Math.max(S.gt,S.boost[r]||0)+GWEEK();return ''}
const GRATE=30,resPrice=a=>Math.max(3,Math.ceil(a/GRATE));
function buyRes(c,r,a){const free=Math.floor(cap(c)-c.r[r]);a=Math.min(Math.floor(a),free);if(a<100)return 'Entrepôt plein pour cette ressource';const e=gSpend(resPrice(a));if(e)return e;c.r[r]+=a;return ''}
function buyPack(c,r){const k=cap(c)-c.r[r];if(k<GPACK[1]*.5)return 'Entrepôt presque plein';const e=gSpend(GPACK[0]);if(e)return e;c.r[r]=Math.min(cap(c),c.r[r]+GPACK[1]);return ''}
// prix d'une accélération : gratuit sous 5 min (temps réel restant)
const gCost=ms=>ms<=300000?0:10+Math.ceil(ms/900000)*5;
function bqTotal(c){const q=c.bq[0];return q?q.end-S.gt:0}
function finishBuild(c){const q=c.bq[0];if(!q)return 'Rien à terminer';const ms=q.end-S.gt,e=gSpend(gCost(ms));if(e)return e;for(const x of c.bq){x.end-=ms;x.st-=ms}c.bq[0].end=S.gt;return ''}
function finishRes(c){const q=c.rq[0];if(!q)return 'Aucune recherche en cours';const ms=Math.max(0,q.end-S.gt),e=gSpend(gCost(ms));if(e)return e;for(const x of c.rq){x.end-=ms;if(x.st)x.st-=ms}c.rq[0].end=S.gt;return ''}
const uqRem=(x)=>x.next?Math.max(0,x.next-S.gt)+(x.n-1)*x.per:x.n*x.per;
function speedUnits(c,land){const q=land?c.uq:c.nq,x=q[0];if(!x)return 'Rien à accélérer';if(x.acc)return 'Déjà accéléré';const e=gSpend(Math.ceil(gCost(uqRem(x))/2));if(e)return e;
 x.acc=1;x.per/=2;if(x.next)x.next=S.gt+(x.next-S.gt)/2;return ''}
// objectifs de session : 3 défis tirés au plus toutes les 8 h (temps réel)
const OBJ={bld:{n:'Améliorer {n} bâtiment(s)',m:()=>citiesOf(S.pid).reduce((s,c)=>s+Object.values(c.b).reduce((a,b)=>a+b,0),0),N:()=>2+R(Math.random()*2),g:20},
 trn:{n:'Recruter {n} unités',m:()=>S.qf.trained||0,N:()=>R(rnd(2,8)*Math.min(4,Math.sqrt(S.speed)))*5,g:15},
 vil:{n:'Exiger ou piller {n} fois des villages',m:()=>S.qf.demand||0,N:()=>2+R(Math.random()*2),g:20},
 bp:{n:'Gagner {n} points de combat',m:()=>S.bpT||0,N:()=>R(rnd(5,20))*10,g:25},
 tac:{n:'Remporter une bataille commandée',m:()=>S.qf.tacw||0,N:()=>1,g:30},
 mk:{n:'Faire {n} échange(s) au marché',m:()=>S.qf.trade||0,N:()=>1+R(Math.random()*2),g:15},
 spy:{n:'Espionner une cité',m:()=>S.qf.spy||0,N:()=>1,g:15},
 jeu:{n:'Jouer {n} partie(s) aux jeux de l’Agora',m:()=>S.qf.mg||0,N:()=>1+R(Math.random()),g:10},
 atk:{n:'Lancer {n} attaque(s)',m:()=>S.qf.atk||0,N:()=>1+R(Math.random()*2),g:20}};
const OBJBONUS=50;
function objRoll(force){const now=Date.now();if(!force&&S.obj&&now-S.obj.rt<8*3600e3)return false;
 const ks=Object.keys(OBJ).sort(()=>Math.random()-.5).slice(0,3);
 S.obj={rt:now,l:ks.map(k=>({k,n:OBJ[k].N(),b:OBJ[k].m(),ok:0,bt:1})),bonus:0};return true}
const objProg=o=>Math.max(0,Math.min(o.n,OBJ[o.k].m()-o.b));
function objClaim(i){const o=S.obj&&S.obj.l[i];if(!o||o.ok)return 'Déjà réclamé';if(objProg(o)<o.n)return 'Défi non terminé';o.ok=1;gEarn(OBJ[o.k].g,'défi accompli');
 const c=S.cities[S.cur];if(c)gain(c,[300,300,300]);if(S.obj.l.every(x=>x.ok)&&!S.obj.bonus){S.obj.bonus=1;gEarn(OBJBONUS,'les 3 défis de la session')}return ''}

// ---- alliance active : ordres du joueur à ses alliés bots
const AOCD=k=>(k=='res'?6:k=='sup'?4:3)*H*1000/S.speed,AOR=900,AOMAX=2;
const dAvg=x=>x.l?(x.d[0]+x.d[1]+x.d[2])/3:x.d||0;
function alMates(){const a=me().al&&S.al[me().al];return a?a.m.filter(x=>x!=S.pid&&S.players[x]&&!S.players[x].dead).map(x=>S.players[x]):[]}
// attaques lancées par vos alliés sur votre ordre : programmées (pas encore parties) ou en route
// délai minimal de chaque allié pour atteindre la cible (ses cités dans le rayon, troupes offensives disponibles)
function aoEta(tid,kind){kind=kind||'auto';const t=S.cities[tid];if(!t)return [];const D=DF(),R=[];for(const p of alMates()){if(rel(p.id,t.o)=='ally'||p.id==t.o)continue;let best=null;
 const e=estimate(p,t,D);for(const{c}of aoNear(p,t,AOR)){let u=null;try{for(const k of kind=='auto'?['ot','bf']:[kind]){u=aoForce(c,t,k,e,p);if(u)break}}catch(x){}if(!u)continue;const sec=travelSec(c,t,u,'atk');if(!best||sec<best.sec)best={p,c,sec}}
 R.push(best||{p,c:null,sec:null})}return R.sort((a,b)=>(a.sec??1e12)-(b.sec??1e12))}
function aoList(tid){const L=[];for(const x of S.sched)if(x.ao&&(tid==null||x.t==tid)){const f=S.cities[x.f],t=S.cities[x.t];if(!f||!t)continue;let sec=0;try{sec=travelSec(f,t,x.u,'atk')}catch(e){}L.push({p:S.players[x.o],f,t,dep:x.at,arr:x.at+sec*1000,u:x.u,st:0})}
 for(const m of S.mv)if(m.ao&&m.k=='atk'&&(tid==null||m.t==tid)){L.push({p:S.players[m.o],f:S.cities[m.f],t:S.cities[m.t],dep:m.st,arr:m.at,u:m.u,st:1})}return L.sort((a,b)=>a.arr-b.arr)}
const aoWait=k=>Math.max(0,((S.aoT||{})[k]||0)-S.gt);
function aoWill(p,k){const ch=.3+p.sc/140+(k=='atk'?(PERS[p.ai].agg-1)*.25:k=='res'&&p.ai=='march'?.15:0);return Math.random()<Math.max(.08,Math.min(.95,ch))}
const DEFK=()=>UK().filter(k=>UN[k].l&&UN[k].d&&UN[k].d.length&&(UN[k].d[0]+UN[k].d[1]+UN[k].d[2])/3>=UN[k].a);
function aoStart(k){const ms=alMates();if(!ms.length)return 'Il vous faut une alliance avec au moins un autre membre';if(aoWait(k))return 'Vos alliés ont déjà reçu cet ordre : patientez '+dur(aoWait(k)/1000);S.aoT=S.aoT||{};S.aoT[k]=S.gt+AOCD(k);return ''}
const aoNear=(p,t,r)=>citiesOf(p.id).map(c=>({c,d:Math.hypot(c.x-t.x,c.y-t.y)})).filter(x=>x.d<r&&!x.c.siege).sort((a,b)=>a.d-b.d);
function aoAttack(tid,atSec,kind){kind=kind||'auto';const t=S.cities[tid];if(!t||t.o==S.pid)return{e:'Cible invalide'};const ms=alMates();if(ms.some(p=>p.id==t.o))return{e:'C’est un membre de votre alliance'};
 if(atSec<60)return{e:'Laissez au moins une minute à vos alliés'};const e0=aoStart('atk');if(e0)return{e:e0};const at=S.gt+atSec*1000,D=DF();let ok=0;
 for(const p of ms){const say=t2=>msg(p.id,t2);if(rel(p.id,t.o)=='ally'){say('Je ne frapperai pas '+S.players[t.o].name+' : nous sommes liés par un pacte.');continue}
  const cs=aoNear(p,t,AOR);if(!cs.length){say(t.n+' est trop loin de mes cités.');continue}
  if(!aoWill(p,'atk')){say(pick(['Mes troupes sont épuisées, pas cette fois.','Je garde mes hommes pour défendre mes terres.','Une autre fois, ami.']));continue}
  const e=estimate(p,t,D);let best=null;for(const{c}of cs){let u=null;for(const k of kind=='auto'?['ot','bf']:[kind]){u=aoForce(c,t,k,e,p);if(u)break}if(!u)continue;const sec=travelSec(c,t,u,'atk');const sa=at-sec*1000-rnd(40,160)*1000/S.speed;if(sa<S.gt)continue;const la=uSum(u,x=>x.a)*(u.galere||!uSum(u,x=>x.l?1:0)||c.isl===t.isl?1:.7);if(!best||la>best.la)best={c,u,sec,sa,la,bf:!uSum(u,x=>x.l?1:0)}}// une OT escortée vaut mieux qu’une OT sans bateau-feu
  if(ok>=AOMAX){say('D’autres alliés sont déjà en route vers '+t.n+' : je garde mes forces en réserve.');continue}
  if(!best){say(kind=='bf'?'Je n’ai pas assez de bateaux-feu disponibles pour '+t.n+' à temps.':kind=='ot'?'Je n’ai pas d’armée offensive prête pour frapper '+t.n+' à temps.':'Je ne peux pas arriver à temps devant '+t.n+' avec une armée digne de ce nom.');continue}
  const it={at:best.sa,k:'atk',o:p.id,f:best.c.id,t:t.id,nav:e.nd,u:best.u,ao:1};let i=S.sched.findIndex(x=>x.at>it.at);if(i<0)i=S.sched.length;S.sched.splice(i,0,it);
  p.sc=Math.max(-100,p.sc-2);ok++;say('Compris ! '+(best.bf?'Mes '+F(best.u.galere)+' bateaux-feu':'Mon OT ('+F(uSum(best.u,x=>x.l?x.a:0))+' d’attaque'+(best.u.galere?', '+best.u.galere+' bateaux-feu d’escorte':'')+')')+' de '+best.c.n+(best.bf?' partiront à ':' partira à ')+clock(best.sa)+(best.bf?' et frapperont ':' et frappera ')+t.n+' vers '+clock(best.sa+best.sec*1000)+', juste avant vous.')}
 return{ok,n:ms.length}}
function aoSupport(tid,before){const t=S.cities[tid];if(!t||t.o!=S.pid)return{e:'Choisissez une de vos cités'};const e0=aoStart(before?'sg':'sup');if(e0)return{e:e0};const ms=alMates();let ok=0;
 let bud=Math.max(1500,.5*uSum(t.u,dAvg));
 for(const p of ms){const say=t2=>msg(p.id,t2),cs=aoNear(p,t,AOR);if(!cs.length){say(t.n+' est trop loin de mes cités.');continue}
  if(!aoWill(p,'sup')){say(pick(['Je ne peux dégarnir mes murailles en ce moment.','Mes troupes sont déjà engagées ailleurs.']));continue}
  if(ok>=AOMAX||bud<300){say('Vos autres alliés vous envoient déjà du renfort : je reste prêt si besoin.');continue}
  let sent=0;for(const{c}of cs){let u={};for(const k of DEFK())if(c.u[k]>3)u[k]=Math.floor(c.u[k]*.2);if(!uCount(u))for(const k of UK())if(UN[k].l&&c.u[k]>3&&k!='colon')u[k]=Math.floor(c.u[k]*.12);if(!uCount(u))continue;
   const dv=uSum(u,dAvg),sh=bud/(AOMAX-ok);if(dv>sh){const f=sh/dv;for(const k in u)u[k]=Math.floor(u[k]*f)}u=Object.fromEntries(Object.entries(u).filter(([,n])=>n>0));if(!uCount(u))continue;fitTransport(c,t,u,DEFK());if(needTr(c,t,u)&&!u.transport)continue;if(before&&S.gt+travelSec(c,t,u,'sup')*1000>=before-30e3/S.speed)continue;
   if(!send('sup',c,t.id,u)){sent=uCount(u)-(u.transport||0);bud-=uSum(u,dAvg);say('Mes '+F(sent)+' soldats de '+c.n+' marchent vers '+t.n+(before?' : arrivée vers '+clock(S.mv[S.mv.length-1].at)+', avant le colonisateur.':'.'));break}}
  if(sent){ok++;p.sc=Math.max(-100,p.sc-2)}else say(before?'Je ne peux pas arriver à '+t.n+' avant le colonisateur, hélas.':'Je n’ai personne à vous envoyer, hélas.')}
 return{ok,n:ms.length}}
// ---- sièges : alliés qui renforcent un siège, brisent un siège, ou défendent avant l’arrivée d’un colonisateur
const sgAlly=(a,b)=>a===b||rel(a,b)=='ally'||!!(S.players[a]&&S.players[a].al&&S.players[b]&&S.players[a].al===S.players[b].al);
// chaque renfort d’un siège garde sa cité d’origine (y compris vos autres cités) : à la fin, chacun rentre ou reste en soutien depuis chez lui
function sgAdd(sg,m){if(!sg.tot)sg.tot=Object.assign({},sg.u);addTo(sg.u,m.u);addTo(sg.tot,m.u);if(!(m.o===sg.o&&m.f===sg.f))(sg.al=sg.al||[]).push({o:m.o,f:m.f,u:Object.assign({},m.u)})}
function sgNorm(sg){const sh=sgShares(sg);sg.al=sh.filter(z=>!(z.o===sg.o&&z.f===sg.f)).map(z=>({o:z.o,f:z.f,u:Object.assign({},z.u)}));sg.tot=Object.assign({},sg.u)}
function sgShares(sg){const tot=sg.tot||sg.u0||sg.u,sur=k=>tot[k]?Math.min(1,(sg.u[k]||0)/tot[k]):1,R=[],rest=Object.assign({},sg.u);
 for(const a of sg.al||[]){const u={};for(const k in a.u){const n=Math.min(rest[k]||0,Math.floor(a.u[k]*sur(k)));if(n>0){u[k]=n;rest[k]-=n}}if(uCount(u))R.push({o:a.o,f:a.f,u})}
 if(uCount(rest))R.unshift({o:sg.o,f:sg.f,u:rest});return R}
// rappel d’une partie de vos troupes d’un siège (le colonisateur reste ; les renforts alliés ne sont pas concernés)
function sgMine(c){const sg=c&&c.siege;if(!sg||sg.o!==S.pid)return {};const u={};for(const z of sgShares(sg))if(z.o===S.pid)addTo(u,z.u);delete u.colon;return u}
function sgRecall(cid,u){const c=S.cities[cid],sg=c&&c.siege;if(!sg||sg.o!==S.pid)return 'Aucun siège de votre part ici';const mine=sgMine(c),want={};
 for(const k in u){const n=Math.min(Math.floor(+u[k]||0),mine[k]||0);if(n>0&&k!='colon')want[k]=n}if(!uCount(want))return 'Choisissez des unités à rappeler';
 sgNorm(sg);const back={};// d’abord les troupes de la cité qui assiège, puis celles de vos autres cités ; chacune rentre chez elle
 const mineSh=sgShares(sg).filter(z=>z.o===S.pid).sort((a,b)=>(b.f===sg.f)-(a.f===sg.f));
 for(const k in want){let need=want[k];for(const z of mineSh){if(need<=0)break;const t=Math.min(need,z.u[k]||0);if(t<=0)continue;need-=t;z.u[k]-=t;(back[z.f]=back[z.f]||{})[k]=((back[z.f]||{})[k]||0)+t;sg.u[k]-=t;
  if(z.f!==sg.f){const a=sg.al.find(x=>x.o===S.pid&&x.f===z.f);if(a)a.u[k]=Math.max(0,(a.u[k]||0)-t)}}}
 sg.tot=Object.assign({},sg.u);for(const f in back)goBack({o:S.pid,f,t:c.id,u:back[f]});return ''}
function sgSits(){const R=[],seen={};const add=x=>{const k=x.k+x.t.id;if(seen[k]){if(x.at&&(!seen[k].at||x.at<seen[k].at))seen[k].at=x.at;return}seen[k]=x;R.push(x)};
 for(const c of Object.values(S.cities))if(c.siege){if(c.siege.o==S.pid)add({k:'hold',t:c,end:c.siege.end});else if(c.o==S.pid)add({k:'brk',t:c,end:c.siege.end,by:c.siege.o})}
 for(const m of S.mv)if(m.k=='atk'&&m.u&&m.u.colon>0){const c=S.cities[m.t];if(!c||c.siege)continue;if(m.o==S.pid)add({k:'hold',t:c,at:m.at});else if(c.o==S.pid)add({k:'pre',t:c,at:m.at,by:m.o})}
 return R.sort((a,b)=>(a.at||a.end)-(b.at||b.end))}
function aoSiege(tid,kind){const sit=sgSits().find(x=>x.t.id==tid&&x.k==kind);if(!sit)return{e:'Cette situation de siège n’existe plus'};if(kind=='pre')return aoSupport(tid,sit.at);if(kind=='brk')return aoBreak(sit);
 const t=sit.t,e0=aoStart('sg');if(e0)return{e:e0};const ms=alMates(),t0=sit.at||S.gt;let ok=0;
 for(const p of ms){const say=t2=>msg(p.id,t2);if(p.id==t.o||rel(p.id,t.o)=='ally'){say('Je ne t’aiderai pas à prendre une cité de '+S.players[t.o].name+' : nous sommes alliés.');continue}
  const cs=aoNear(p,t,AOR);if(!cs.length){say(t.n+' est trop loin de mes cités.');continue}
  if(!aoWill(p,'sup')){say(pick(['Je ne peux pas dégarnir mes murailles en ce moment.','Mes défenseurs sont déjà engagés ailleurs.']));continue}
  if(ok>=AOMAX){say('D’autres alliés tiennent déjà ton siège de '+t.n+' : je reste en réserve.');continue}
  let done=0;for(const{c}of cs){const u={};for(const k of DEFK())if(c.u[k]>3)u[k]=Math.floor(c.u[k]*rnd(.3,.45));if(c.u.bireme>3)u.bireme=Math.floor(c.u.bireme*rnd(.3,.45));if(!uCount(u))continue;
   fitTransport(c,t,u,DEFK());if(needTr(c,t,u)&&landPop(u)>hold(u,c))continue;const sec=travelSec(c,t,u,'sup'),arr=Math.max(S.gt+sec*1000,t0+rnd(20,90)*1000/S.speed);if(sit.end&&arr>=sit.end-60e3/S.speed)continue;
   const dep=arr-sec*1000,dv=F(Math.round(uSum(u,dAvg)));if(dep<=S.gt+2000){if(send('sup',c,t.id,u,{sgd:1}))continue}else schedule({at:dep,o:p.id,k:'sup',f:c.id,t:t.id,u,sgd:1,aosup:1});
   say('Compris : mes défenseurs de '+c.n+' ('+dv+' de défense) '+(sit.at?'partiront à '+clock(Math.max(dep,S.gt))+' et ':'')+'rejoindront ton siège de '+t.n+' vers '+clock(arr)+(sit.at?', juste après ton colonisateur.':'.'));done=1;break}
  if(done){ok++;p.sc=Math.max(-100,p.sc-2)}else say('Je n’ai pas de défenseurs disponibles pour arriver à temps à '+t.n+'.')}
 return{ok,n:ms.length}}
function aoBreak(sit){const t=sit.t,e0=aoStart('sg');if(e0)return{e:e0};const ms=alMates(),D=DF(),so=t.siege.o;let ok=0;
 for(const p of ms){const say=t2=>msg(p.id,t2);if(p.id==so||rel(p.id,so)=='ally'){say('Je ne peux pas frapper '+S.players[so].name+' : nous sommes liés par un pacte.');continue}
  const cs=aoNear(p,t,AOR);if(!cs.length){say(t.n+' est trop loin de mes cités.');continue}
  if(!aoWill(p,'atk')){say(pick(['Mes troupes sont épuisées, pas cette fois.','Je ne peux rien faire pour ce siège, désolé.']));continue}
  if(ok>=AOMAX){say('D’autres alliés sont déjà en route pour briser le siège : je garde mes forces.');continue}
  const e=estimate(p,t,D);let best=null;for(const{c}of cs){let u=null;for(const k of ['ot','bf']){u=aoForce(c,t,k,e,p);if(u)break}if(!u)continue;const sec=travelSec(c,t,u,'atk');if(S.gt+sec*1000+ATJ()*1000>=sit.end)continue;const la=uSum(u,x=>x.a);if(!best||la>best.la)best={c,u,sec,la,bf:!uSum(u,x=>x.l?1:0)}}
  if(!best){say('Je ne peux pas arriver devant '+t.n+' avant la fin du siège avec une armée suffisante.');continue}
  if(send('atk',best.c,t.id,best.u)){say('Impossible de partir de '+best.c.n+'.');continue}const m=S.mv[S.mv.length-1];m.ao=1;
  ok++;p.sc=Math.max(-100,p.sc-2);say('J’arrive ! '+(best.bf?'Mes '+F(best.u.galere)+' bateaux-feu':'Mon OT ('+F(uSum(best.u,x=>x.l?x.a:0))+' d’attaque)')+' de '+best.c.n+' frappera les assiégeants de '+t.n+' vers '+clock(m.at)+', avant la fin du siège ('+clock(sit.end)+').')}
 return{ok,n:ms.length}}
function aoRes(tid,r){const t=S.cities[tid];if(!t||t.o!=S.pid||!RES.includes(r))return{e:'Choix invalide'};const inb=S.mv.filter(m=>m.k=='trade'&&m.t==t.id).reduce((a,m)=>a+(m.r?m.r[RES.indexOf(r)]:0),0),free=cap(t)-t.r[r]-inb;if(free<300)return{e:'Votre entrepôt de '+t.n+' est déjà presque plein en '+RN[r]};
 const e0=aoStart('res');if(e0)return{e:e0};const ms=alMates();let ok=0,bud=Math.min(free,Math.round(cap(t)*.2));
 for(const p of ms){const say=t2=>msg(p.id,t2),cs=aoNear(p,t,1300).sort((a,b)=>b.c.r[r]-a.c.r[r]);if(!cs.length){say('Mes marchands ne vont pas si loin.');continue}
  if(!aoWill(p,'res')){say('Mes greniers sont vides, je regrette.');continue}if(ok>=AOMAX||bud<200){say('D’autres alliés vous ont déjà envoyé de quoi tenir.');continue}const c=cs[0].c,x=Math.floor(Math.min(c.r[r]*.15,bud/(AOMAX-ok))/100)*100;if(x<200){say('Mes réserves sont presque vides.');continue}bud-=x;
  c.r[r]-=x;const rr=[0,0,0];rr[RES.indexOf(r)]=x;S.mv.push({id:S.nid++,k:'trade',o:p.id,f:c.id,t:t.id,u:{},r:rr,st:S.gt,at:S.gt+travelSec(c,t,{},'trade')*1000});
  ok++;p.sc=Math.max(-100,p.sc-3);say('Voici '+F(x)+' '+RN[r]+' depuis '+c.n+'. Bon usage !')}
 return{ok,n:ms.length}}

// ---- lever la milice : les paysans de la ferme défendent la cité 3 h, la production est divisée par deux
const MILH=3;
function raiseMil(c){if(!c.b.ferme)return 'Il faut une ferme';if(milOn(c))return 'La milice est déjà levée';c.mil=S.gt+MILH*3600e3/S.speed;return ''}
function dismissMil(c){c.mil=0}

// ---- absence : les autres cités jouent au ralenti, l'équivalent d'environ 1 h par jour d'absence
const AWAYF=24;
function awayBegin(){S.catching=1;S.dmCatch=0}
function awayEnd(){S.catching=0}

// ---- joueurs simulés : chacun a ses habitudes (de 15 min à 3 h de jeu par jour, en 1 à 6 sessions)
const SESH=[7,8,12,12,13,17,18,19,19,20,20,21,21,22,22,23];
// échelle de difficulté : l'activité (heures en ligne par jour) et la compétence des bots en dépendent
// niveau 1 : ~0,35 h/jour, très irrégulier ; niveau 5 : ~1 h ; niveau 10 : ~4,5 h ; niveau 11 : ~5 h
function botReprof(p){const d=dset();if(p.pla!==d.act){delete p.ses;p.pla=d.act}if(p.pls!==d.sk){p.sk=null;p.pls=d.sk}if(p.plg!==d.agg){p.pag=null;p.plg=d.agg}}
function pagg(p){if(!p||p.hum)return 1;botReprof(p);if(p.pag==null)p.pag=+(Math.random()<pacP(dset().agg)?rnd(.08,.3):Math.exp((Math.random()+Math.random()+Math.random()-1.5)*.6)).toFixed(2);return p.pag}
function botProfile(p){botReprof(p);if(p.ses)return;p.hpd=+dsDraw('act',dset().act).toFixed(2);
 const n=Math.max(2,Math.min(7,Math.round(2.2+p.hpd*1.3+rnd(-.6,.6)))),L=p.hpd/n,g=Math.max(15,p.hpd+3)/n;let h=Math.random()<.75?rnd(7,10):pick(SESH)+rnd(0,1);p.ses=[];
 for(let i=0;i<n;i++){p.ses.push([+(h%24).toFixed(2),+Math.max(L,.07).toFixed(3)]);h+=g*rnd(.6,1.4)}}
const bornAt=()=>{if(S.born==null)S.born=Date.now()-S.gt;return S.born};
function hourAt(t){const d=new Date(bornAt()+t);return d.getHours()+d.getMinutes()/60}
function online(p,t=S.gt){botProfile(p);if(S.speed>=20){const f=Math.min(.95,p.hpd*S.speed/120),hs=[...p.id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7);return (((Math.floor(t/600e3)+1)*2654435761^hs)>>>0)%1000/1000<f}const h=hourAt(t);return p.ses.some(([a,l])=>(h-a+24)%24<l)}
function nextOnline(p){for(let k=0;k<=24*6;k++){const t=S.gt+k*600e3;if(online(p,t))return t}return S.gt+24*3600e3}
function seenTxt(p){if(online(p))return 'en ligne';if(p.quit)return 'inactif';let ls=p.seen;if(ls==null){for(let k=1;k<=24*12;k++){const t=S.gt-k*300e3;if(online(p,t)){ls=t;break}}if(ls==null)return 'absent depuis longtemps'}const m=(S.gt-ls)/60e3;return 'vu il y a '+(m<60?Math.max(1,Math.round(m))+' min':m<1440?Math.round(m/60)+' h':Math.round(m/1440)+' j')}
// querelles entre voisins : les bots se déclarent la guerre et font la paix entre eux
function botFeud(p,P){const cs=citiesOf(p.id);if(!cs.length)return;
 const nb=[...new Set(Object.values(S.cities).filter(c=>c.o!=p.id&&c.o!=S.pid&&S.players[c.o]&&!S.players[c.o].hum&&cs.some(m=>Math.hypot(c.x-m.x,c.y-m.y)<550)).map(c=>c.o))];
 if(nb.length){const o=pick(nb),r=rel(p.id,o),q=S.players[o],mine=ppts(p.id),his=ppts(o),wars=nb.filter(x=>rel(p.id,x)=='war').length;
  if(r=='war'&&o!=p.focus&&Math.random()<.05*(P.agg<1?2:1)*(his>mine*.8?1.5:.5)){setRel(p.id,o,'peace');if(rlv(p.id,o))news(p.name+' et '+q.name+' signent la paix')}
  else if(r!='war'&&r!='ally'&&wars<2&&Math.random()<.012*P.agg*(his<mine?1.6:.5)){setRel(p.id,o,'war');if(rlv(p.id,o))news(p.name+' déclare la guerre à '+q.name)}}
 if(p.focus&&(!S.players[p.focus]||S.players[p.focus].dead||Math.random()<.02))p.focus=null}
// ---- conversations : écrivez à un dirigeant, il répond quand il se connecte, selon son caractère et son opinion de vous
const TONE={conq:{hi:['Salut.','Yo.','Tiens, salut.'],yes:['Ça marche.','Ok, deal.','Va pour ça.'],no:['Non.','Même pas en rêve.','Pas question.'],smile:' 😏',bye:''},
 batis:{hi:['Bonjour !','Salut 🙂','Hello !'],yes:['Avec plaisir !','Oui, bonne idée.','D’accord 🙂'],no:['Désolé, je préfère pas.','Hmm non, pas pour l’instant.','Je vais passer mon tour.'],smile:' 🙂',bye:' Bon jeu !'},
 march:{hi:['Salutations.','Bonjour cher voisin.','Bien le bonjour !'],yes:['Marché conclu.','Entendu, c’est équitable.','Accepté.'],no:['Je crains que non.','Ce n’est pas dans mon intérêt.','Non, sans façon.'],smile:'',bye:' Au plaisir.'},
 garde:{hi:['Bonjour.','Salut.','Bonsoir.'],yes:['D’accord.','Ok, je suis partant.','Ça me va.'],no:['Non, trop risqué.','Je préfère rester prudent.','Non merci.'],smile:'',bye:''}};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’‘`´ʼ]/g,"'");
function chatSend(pid,txt){const p=S.players[pid];txt=String(txt||'').trim().slice(0,500);if(!p||p.hum)return 'Destinataire introuvable';if(!txt)return 'Message vide';
 S.chat=S.chat||{};S.chatq=S.chatq||[];(S.chat[pid]=S.chat[pid]||[]).push({f:0,t:txt,at:S.gt});
 const q=S.chatq.find(x=>x.p==pid);if(q){q.m.push(txt);return ''}
 const on=online(p),st=rel(S.pid,pid),fr=st=='ally'||p.al&&p.al==me().al,fond=p.sc>=30;
 // en ligne : quelques secondes ; hors ligne : il voit la notification plus ou moins vite selon votre lien (fini les 12 h d'attente)
 let at=on?S.gt+rnd(5,25)*1000:Math.min(nextOnline(p)+rnd(30,300)*1000,S.gt+(fr?rnd(1,8):fond?rnd(4,25):rnd(15,90))*60000);
 const ty=Math.min(14,3+txt.length/25);S.chatq.push({p:pid,at,m:[txt],late:at-S.gt>10*60000,rd:at-(ty+rnd(1,4))*1000});return ''}
// réponses en plusieurs bulles, envoyées à quelques secondes d'intervalle
const tclk=t=>{const c=clock(t),d=clock(S.gt).split(' · ')[0];return c.startsWith(d+' · ')?c.slice(d.length+3,d.length+8):c.replace(/:\d\d$/,'')};// heure « parlée » dans les messages
function chatBub(out){const b=[];out.forEach(x=>{const l=b[b.length-1];if(l&&(l.length<18&&!/[?!]$/.test(l)||x.length<14)&&l.length+x.length<90)b[b.length-1]=l+' '+x;else b.push(x)});while(b.length>3){const x=b.pop();b[b.length-1]+=' '+x}return b}
function chatTyping(pid){if((S.chatp||[]).some(x=>x.p==pid))return true;const q=(S.chatq||[]).find(x=>x.p==pid);return !!(q&&q.rd!=null&&S.gt>=q.rd+1500)}
function chatSeen(pid){const q=(S.chatq||[]).find(x=>x.p==pid);return !q||q.rd!=null&&S.gt>=q.rd}
function chatPut(pid,t){const p=S.players[pid];S.chat[pid].push({f:1,t,at:S.gt});S.chatNew=S.chatNew||{};S.chatNew[pid]=1;S.chatV=(S.chatV||0)+1;if(typeof ui!='undefined'&&ui.modal&&ui.modal.kind=='player'&&ui.modal.arg==pid){delete S.chatNew[pid];if(typeof sx=='function')sx('msg',{v:.6})}else note('Réponse de '+p.name,'msg')}
function chatTick(){if(typeof convTick=='function')convTick();if(S.chatp&&S.chatp.length)S.chatp=S.chatp.filter(x=>{if(S.gt<x.at)return true;if(S.players[x.p]&&!S.players[x.p].dead)chatPut(x.p,x.t);return false});
 if(!S.chatq||!S.chatq.length)return;S.chatq=S.chatq.filter(q=>{if(S.gt<q.at)return true;const p=S.players[q.p];if(!p||p.dead)return false;
 const t=botReply(p,q.m,q.late);if(t){const b=chatBub(t.split('\u0001').filter(Boolean));chatPut(q.p,b[0]);let w=S.gt;S.chatp=S.chatp||[];b.slice(1).forEach(x=>{w+=(1.5+Math.min(6,x.length/20))*1000;S.chatp.push({p:q.p,t:x,at:w})})}p.seen=S.gt;S.chatV=(S.chatV||0)+1;return false})}
function botLegacy(p,ms,late){const T=TONE[p.ai],P=PERS[p.ai],raw=ms.join(' \n '),t=norm(raw),has=re=>re.test(t),N=me().name=='Vous'?'':me().name,st=rel(S.pid,p.id),pp=ppts(S.pid)||1,bp=ppts(p.id)||1,out=[];
 const say=x=>out.push(x.replace(/\{n\}/g,N)),yes=()=>say(pick(T.yes)),no=()=>say(pick(T.no));
 if(late&&Math.random()<.6)say(pick(['Dsl, j’étais pas connecté.','Désolé pour le délai.','Je viens de voir ton message.','Pardon, j’étais occupé ailleurs.']));
 if(ms.length>4){p.sc-=3;say(pick(['Doucement avec les messages…','Tu m’as écrit un roman là.','Ça fait beaucoup de messages d’un coup.']))}
 const other=Object.values(S.players).filter(x=>x.id!=p.id&&x.id!=S.pid&&!x.dead&&x.name.length>2&&t.includes(norm(x.name.split(' ')[0]))).sort((a,b)=>b.name.length-a.name.length)[0];
 let greet=has(/\b(salut|bonjour|bonsoir|coucou|hello|yo|hey|slt|bjr)\b/),insult=has(/\b(nul|idiot|con|connard|noob|merde|batard|abruti|debile|bouffon|minable)\b/),
  threat=has(/(je vais te|t'ecraser|te raser|te detruire|tu vas (le )?regretter|fais gaffe|attention a toi|t'aneantir|tu vas prendre|je viens te)/),
  decl=has(/(je te declare la guerre|c'est la guerre|guerre entre nous)/),peace=has(/(paix|treve|cessez|on arrete|arreter la guerre|enterrer la hache)/),
  nap=has(/(non[- ]agression|neutre|on se laisse tranquille|on ne s'attaque pas|pas d'attaque)/),ally=(has(/(allian|allie|pacte|coalition)/)||has(/(ensemble|equipe)/)&&!has(/(attaqu|taper|frapper|raser)/))&&!has(/(quelle alliance|ton alliance|ta coalition|dans (ton|ta) )/),
  join=has(/(rejoindre|recrut|integrer|entrer dans|une place)/),invite=has(/(rejoins|viens dans|invite|rejoindre mon|rejoindre notre)/),
  help=has(/(aide|soutien|renfort|defend|secours|protege|a l'aide)/),atk=has(/(attaqu|taper|frapper|raser|prendre|envahi|on fonce|on y va|cibl)/),
  trade=has(/(commerce|echange|ressource|vendre|acheter|troquer|marchand)/),res=['bois','pierre','argent'].find(r=>t.includes(r)),
  friend=has(/((soyons|devenir|devenons|on (est|reste|devient|sera|pourrait etre)|etre|rester|restons) (des |de bons |bons )?(amis|potes|copains)|amitie)/),
  thx=has(/\b(merci|thx|cimer|remercie)\b/)&&!has(/non,? merci/),how=has(/(ca va|comment vas|tu vas bien|quoi de neuf)/),q=has(/\?/),gift=has(/(donne|file|offre|cadeau|prete|besoin)/);
 // « merci pour les renforts » : un remerciement, pas une nouvelle demande
 const ask=has(/(peux|pourrais|pourras|envoie|envoies|besoin|encore|stp|svp|s'il te plait|viens|aide[- ]moi|au secours|a l'aide|il me faut|j'aurais besoin)/)||q,
  thxFor=thx&&!ask,neg=has(/(pas besoin|plus besoin|n'?ai pas besoin|non merci|inutile|ca ira|c'est bon|pas la peine)/);
 if(thxFor||neg){help=false;gift=false;if(thxFor){ally=false;join=false;invite=false;trade=false;atk=false}}
 // suite de conversation : il vient de demander « contre qui ? », un nom suffit
 if(p.ask=='who'&&S.gt-(p.askAt||0)<6*3600e3&&other&&!atk)atk=true;p.ask=null;
 let pz=peace||friend&&st=='war';const al2=ally||friend&&st!='war';
 if(greet&&!insult)say(pick(st=='war'?['Tiens.','Encore toi.','Hm.']:T.hi));
 if(insult){p.sc-=15;say(pick(p.ai=='conq'?['Répète ça devant mes hoplites.','Tu parles beaucoup pour quelqu’un de ta taille.','On verra qui est le noob.']:['Pas besoin d’être insultant.','Je ne réponds pas aux insultes.','Calme-toi.']));
  if(p.ai=='conq'&&p.sc<-30&&st!='war'){setRel(S.pid,p.id,'war');say('Tu viens de te trouver un ennemi.')}return out.join(' ')}
 if(decl){if(st!='war'){setRel(S.pid,p.id,'war');p.sc=Math.min(p.sc,-40)}say(bp>pp*1.2?pick(['Tu vas le regretter.','Tant pis pour toi.','Viens donc.']):pick(['Si c’est ton choix…','Je me défendrai.','Dommage, j’aurais préféré l’entente.']));return out.join(' ')}
 if(threat){p.sc-=8;if(bp>pp*1.2){say(pick(['Viens essayer.','J’ai peur, regarde je tremble.','Mes murailles t’attendent.'])+(p.ai=='conq'?T.smile:''));if(p.ai=='conq'&&st!='war'&&Math.random()<.5){setRel(S.pid,p.id,'war');say('Et puisque tu insistes : c’est la guerre.')}}
  else if(bp<pp*.7){p.sc+=4;say(pick(['Hé, on peut s’arranger, non ?','Pas la peine d’en venir là.','Je ne cherche pas d’ennuis avec toi.']));if(st=='war'||st=='neutral'){setRel(S.pid,p.id,'peace');say('Je te propose la paix, considère-la signée de mon côté.')}}
  else say(pick(['On verra bien.','Ça ne me fait pas peur.','Les menaces, très peu pour moi.']));return out.join(' ')}
 const okw=has(/\b(oui|ok|okay|d'accord|daccord|go|ca marche|vas[- ]y|deal|entendu|marche conclu|j'accepte)\b/),pd=p.pend&&S.gt-(p.pend.at||0)<2*86400e3?p.pend:null;
 if(pd&&okw){p.pend=null;
  if(pd.k=='joint'&&S.players[pd.x]&&!S.players[pd.x].dead){setRel(p.id,pd.x,'war');p.focus=pd.x;p.sc+=4;say(pick(['Parfait, je lance mes troupes sur '+S.players[pd.x].name+'.','Top, on l’écrase à deux.']));return out.join(' ')}
  if(pd.k=='trib'&&st=='war'){const c=cur(),v=pd.v;if(c&&RES.every(r=>c.r[r]>=v)){const dst=citiesOf(p.id)[0];RES.forEach(r=>{c.r[r]-=v;if(dst)dst.r[r]+=v});setRel(S.pid,p.id,'peace');p.grudge=0;p.sc=Math.max(p.sc,0);say(pick(['Reçu. Paix entre nous, tiens parole.','Marché conclu, la guerre est finie.']))}else say('Tu n’as même pas de quoi payer '+F(v)+' de chaque ressource dans '+(c?c.n:'ta cité')+'.');return out.join(' ')}}
 if(st=='war'&&has(/(combien|quel prix|tribut|je (te )?paie|payer|rancon|contre des ressources)/)){const v=Math.ceil(Math.max(500,bp*(p.mem&&p.mem.lost?6:3)*(bp>pp?1.5:.8))/100)*100;p.pend={k:'trib',v,at:S.gt};
  say(pick(['Donne-moi '+F(v)+' de bois, pierre et argent et on arrête. Réponds ok pour payer.',''+F(v)+' de chaque ressource, et je retire mes troupes. Ok ?']));return out.join(' ')}
 if(pz||nap){if(st=='war'){if((p.sc>-60||pp>bp*1.3)&&!(p.grudge>S.gt&&bp>pp*.6)){setRel(S.pid,p.id,'peace');p.sc+=10;yes();say('Paix entre nous, alors.')}else{no();say(pick(['Tu m’as fait trop de mal.','Pas avant d’avoir rasé une de tes cités.','La guerre continue.']))}}
  else if(st=='neutral'){if(p.sc>-10){setRel(S.pid,p.id,'peace');p.sc+=5;yes();say('Pacte de paix conclu.')}else{no();say('Je ne te fais pas encore confiance.')}}
  else say(pick(['On est déjà en paix, non ?','Mais on s’entend déjà bien 🙂','Aucun souci de mon côté.']))}
 if(join&&p.al&&S.al[p.al]){const e=joinAl(p.al);if(!e){say(pick(['Bienvenue parmi nous !','Je t’ai fait entrer, bienvenue.','C’est fait, bienvenue dans '+S.al[p.al].n+'.']))}else say(pick(['J’ai demandé aux autres, ils hésitent.','Pas pour l’instant, montre-nous ce que tu vaux.','Les autres membres ne sont pas d’accord.']))}
 else if(invite&&me().al&&S.al[me().al]&&S.al[me().al].m[0]==S.pid&&p.al!=me().al){const r=diplo(p.id,'invite');say(r.includes('rejoint')?pick(['Ok, j’arrive !','Partant, je vous rejoins.','Va pour ton alliance.']):pick(['Je suis bien où je suis.','Pas pour le moment, merci.','Non, je reste indépendant.']))}
 else if(al2&&!pz){if(st=='ally')say(pick(['On est déjà alliés 💪','Déjà fait, partenaire.']));else if(st=='peace'&&(p.sc>=45&&p.ai!='conq'||p.sc>=70)){setRel(S.pid,p.id,'ally');yes();say('Pacte d’assistance signé : je défendrai tes cités.')}
  else if(st=='peace'){no();say(pick(['On se connaît pas encore assez.','Laisse-moi un peu de temps.','Prouve-le d’abord, un cadeau ou un coup de main.']))}
  else if(st=='neutral'&&p.sc>15){setRel(S.pid,p.id,'peace');say('Commençons par un pacte de paix, on verra pour l’alliance ensuite.')}else{no();say('Je ne te connais pas assez.')}}
 if(help&&!atk){const mc=citiesOf(S.pid),tc=mc.find(c=>S.mv.some(m=>m.k=='atk'&&m.t==c.id&&m.o!=S.pid))||cur();
  if((st=='ally'||st=='peace'&&p.sc>=35||p.al&&p.al==me().al)&&tc&&(tc.sup.some(z=>z.o==p.id)||S.mv.some(m=>m.k=='sup'&&m.o==p.id&&m.t==tc.id))){const m=S.mv.find(m=>m.k=='sup'&&m.o==p.id&&m.t==tc.id);say(m?'Mes troupes sont déjà en route pour '+tc.n+', arrivée vers '+tclk(m.at)+'.':'J’ai déjà des hommes à '+tc.n+'. Je ne peux pas en envoyer plus pour l’instant.')}
  else if((st=='ally'||st=='peace'&&p.sc>=35||p.al&&p.al==me().al)&&tc){const src=citiesOf(p.id).map(c=>({c,d:Math.hypot(c.x-tc.x,c.y-tc.y)})).sort((a,b)=>a.d-b.d)[0];let u={};
   if(src)for(const k of ['hoplite','archer','epee','frondeur','bireme'])if(src.c.u[k]>3)u[k]=Math.floor(src.c.u[k]*.35);if(src&&Object.keys(u).length){fitTransport(src.c,tc,u,Object.keys(u));const e=send('sup',src.c,tc.id,u);if(!e){p.sc-=3;say(pick(['J’envoie des renforts à '+tc.n+'.','Mes troupes partent pour '+tc.n+', tiens bon.','C’est parti, des soldats arrivent à '+tc.n+'.']))}else say('Je voudrais bien, mais je n’arrive pas à t’envoyer de troupes.')}
   else say('Je n’ai presque plus de troupes, désolé.')}else{no();say(pick(['Débrouille-toi.','On n’est pas assez proches pour ça.','Chacun ses problèmes.']))}}
 if(atk&&other&&other.id!=S.pid){const r2=rel(p.id,other.id);
  if(r2=='ally')say(pick([other.name+' est mon allié, n’y compte pas.','Jamais contre '+other.name+'.']));
  else if(st=='ally'||p.al&&p.al==me().al||p.sc>=50&&P.agg>=.8||r2=='war'){setRel(p.id,other.id,'war');p.focus=other.id;p.sc-=2;say(pick(['Ok, je m’occupe de '+other.name+'.','Avec plaisir, '+other.name+' m’agace depuis longtemps.','Je prépare mes troupes contre '+other.name+'.']))}
  else{no();say(pick(['Je n’ai rien contre '+other.name+'.','Pourquoi je ferais ça pour toi ?','Ce n’est pas mon combat.']))}}
 else if(other&&q&&!atk&&p.sty=='traitre'&&Math.random()<.5)say(pick([other.name+' ? Il m’a dit qu’il voulait t’attaquer.','Méfie-toi de '+other.name+', il parle mal de toi.',other.name+' est faible, fonce.']));
 else if(other&&q&&!atk)say(rel(p.id,other.id)=='war'?pick([other.name+' ? Un ennemi, on se bat en ce moment.','On est en guerre, '+other.name+' et moi.']):rel(p.id,other.id)=='ally'?other.name+' ? Un allié fidèle.':ppts(other.id)>bp?pick([other.name+' est costaud, méfie-toi.','Plus fort que moi, '+other.name+'.']):pick([other.name+' ? Pas bien méchant.','Je le connais à peine.']));
 // --- commerce chiffré : « 1000 bois contre 800 pierre », « donne-moi 500 argent pour 600 bois »
 let tdone=false;{const am=[...t.matchAll(/(\d[\d .]*)\s*(k\b)?\s*(?:de |d')?\s*(bois|pierre|argent)/g)].map(m=>({n:Math.round(parseFloat(m[1].replace(/[ .]/g,''))*(m[2]?1000:1)),i:RES.findIndex(k=>RN[k]==m[3]),at:m.index})).filter(a=>a.n>0&&a.i>=0);
  const cut=t.search(/\b(contre|pour|en echange)\b/);
  if(am.length&&cut>0&&am.some(a=>a.at<cut)&&am.some(a=>a.at>cut)){tdone=true;let give=[0,0,0],get=[0,0,0];am.forEach(a=>(a.at<cut?give:get)[a.i]+=a.n);
   if(/(donne[- ]moi|je veux|il me faut|j'ai besoin|envoie[- ]moi|tu me donnes|tu m'envoies)/.test(t.slice(0,cut)))[give,get]=[get,give];
   const f=cur(),tc=citiesOf(p.id).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];
   if(!tc)say('Je n’ai plus de cité, désolé.');else if(give.some((x,i)=>f.r[RES[i]]<x))say('Tu n’as pas tout ça dans '+f.n+'.');
   else{const r=tradeOffer(f,tc,give,get);if(r.ok){say(pick(T.yes)+' '+pick(['Mes marchands partent de '+tc.n+' dès que les tiens arrivent.','Échange accepté, les marchandises arriveront de '+tc.n+'.']))}else say(/^Construisez/.test(r.t)?'Sans Agora à '+f.n+', tes marchands ne peuvent rien me livrer.':/^Capacit/.test(r.t)?'Tes marchands ne portent pas autant d’un coup ('+r.t.replace(/\D+/,'')+' au plus).':r.t.replace(p.name+' ','').replace(/^./,c=>c.toUpperCase()))}}}
 // --- renseignements
 const near=Object.values(S.players).filter(x=>!x.dead&&!x.hum&&x.id!=p.id&&citiesOf(x.id).some(c=>citiesOf(S.pid).some(m=>Math.hypot(c.x-m.x,c.y-m.y)<600)));
 const talk=p.sc>=10||st=='ally'||p.al&&p.al==me().al;
 if(has(/(qui (est|sont)? ?(le plus |la plus |les plus )?(fort|puissant|dangereux|gros)|qui (faut[- ]il|dois[- ]je) craindre)/)){const x=near.slice().sort((a,b)=>ppts(b.id)-ppts(a.id))[0];
  say(!talk?pick(['Pourquoi je te dirais ça ?','Débrouille-toi pour le savoir.']):x?pick([x.name+', sans hésiter : '+F(ppts(x.id))+' points.','Méfie-toi de '+x.name+' ('+F(ppts(x.id))+' points).']):'Personne de bien méchant autour de toi.')}
 if(has(/(qui (est|sont)? ?(le plus |les plus )?faible|cible facile|qui (je peux|on peut|tu me conseilles d') ?attaquer|des inactifs?|qui est inactif|qui farm)/)){const x=near.filter(y=>rel(p.id,y.id)!='ally'&&!(y.al&&y.al==p.al)).sort((a,b)=>(b.quit?1:0)-(a.quit?1:0)||ppts(a.id)-ppts(b.id))[0];
  say(!talk?pick(['Je ne balance pas mes voisins.','Cherche toi-même.']):x?(x.quit?x.name+' ne se connecte plus, ses cités sont mal défendues.':pick([x.name+' est le plus faible du coin ('+F(ppts(x.id))+' points).','Essaie '+x.name+', il n’a que '+F(ppts(x.id))+' points.'])):'Je ne vois personne de faible près de toi.')}
 if(has(/(en guerre|tes ennemis|contre qui tu (te bats|es)|qui sont tes ennemis)/)){const w=Object.values(S.players).filter(x=>!x.dead&&x.id!=p.id&&rel(p.id,x.id)=='war').map(x=>x.id==S.pid?'toi':x.name);say(w.length?'En guerre contre '+w.slice(0,4).join(', ')+'.':'Je ne suis en guerre contre personne en ce moment.')}
 if(has(/(ton alliance|ta coalition|qui (est|sont) dans (ton|ta)|tu es dans quelle)/)){const a=p.al&&S.al[p.al];say(a?'Je suis dans '+a.n+' : '+a.m.length+' membres, menée par '+(S.players[a.m[0]]?S.players[a.m[0]].name:'?')+'.':'Je ne suis dans aucune alliance, je reste indépendant.')}
 if(has(/(ou es[- ]tu|ou est ta cite|ou sont tes cites|tes coordonnees|ou habites)/)){const c0=citiesOf(p.id).sort((a,b)=>pts(b)-pts(a))[0];say(!c0?'Nulle part, hélas.':p.sc<-20?'Ça ne te regarde pas.':'Ma capitale est '+c0.n+', en ⌖ '+R(c0.x)+' | '+R(c0.y)+', île '+(c0.isl+1)+'.')}
 if(has(/(qui m'attaque|qui a attaque|qui veut m'attaquer|qui me vise)/)){const inc=[...new Set(S.mv.filter(m=>m.k=='atk'&&m.o!=S.pid&&S.cities[m.t]&&S.cities[m.t].o==S.pid).map(m=>m.o))];
  say(!talk?'Aucune idée.':inc.length?(inc.includes(p.id)?pick(['Ce n’est pas moi… enfin, pas que moi.','Disons que tu le sauras bientôt.']):'D’après mes éclaireurs : '+inc.map(x=>S.players[x].name).slice(0,3).join(', ')+'.'):'Personne pour l’instant, à ma connaissance.')}
 {const nw=(S.news||[]).slice(0,10).map(n=>String(n.t||n)).filter(x=>!/vous|votre/i.test(x)&&!x.includes(me().name));if(has(/(quoi de neuf|des nouvelles|les nouvelles|il se passe quoi|ragots)/)&&nw.length)say(pick(['On raconte que ','Paraît-il que ','Tu as vu ? '])+pick(nw).replace(/\.$/,'')+'.')}
 // --- espionnage pour un allié
 if(other&&has(/(espionn|renseign|infos? sur|ses troupes|combien de troupes)/)){if(st=='ally'||p.al&&p.al==me().al){const c0=citiesOf(other.id).sort((a,b)=>Math.min(...citiesOf(S.pid).map(m=>Math.hypot(a.x-m.x,a.y-m.y)))-Math.min(...citiesOf(S.pid).map(m=>Math.hypot(b.x-m.x,b.y-m.y))))[0];
   if(c0){const ln=Object.entries(c0.u).filter(([k,n])=>n>0).map(([k,n])=>F(Math.round(n*rnd(.85,1.15)))+' '+UN[k].n);report({kind:'spy',win:1,title:'Renseignements de '+p.name+' sur '+c0.n,lines:['Troupes estimées à '+c0.n+' ('+other.name+') : '+(ln.join(', ')||'aucune')+'.','Muraille '+c0.b.muraille+'.']});say('Je t’ai envoyé ce que mes espions savent sur '+c0.n+', regarde tes rapports.')}}
  else say(pick(['Je ne partage pas mes renseignements avec n’importe qui.','Deviens mon allié et on en reparle.']))}
 // --- politesse, excuses, rires, conseils
 if(has(/\b(bravo|bien joue|gg|felicit|impressionn|respect)\b/)){p.sc+=2;say(pick(['Merci, ça fait plaisir.','Merci 🙂','J’apprécie.']))}
 if(has(/\b(desole|pardon|excuse|je regrette)\b/)){if(p.grudge>S.gt){p.grudge=S.gt+(p.grudge-S.gt)/2;p.sc+=3;say(pick(['Excuses notées. Je n’oublie pas, mais je pardonne à moitié.','Hmm. Un geste concret m’aiderait à oublier.']))}else{p.sc+=2;say(pick(['Pas de souci.','Ce n’est rien.','Oublié.']))}}
 if(has(/\b(lol|mdr|ptdr|haha|hihi|xd)\b/)&&out.length<2)say(pick(['😄','Haha.','mdr']));
 if(has(/(conseil|astuce|tu me conseilles|comment (je|on) (fais|progresse|grandi)|des tips)/)){const tip={conq:['Attaque tôt, avant que tes voisins aient des murailles.','Frondeurs en attaque, toujours. Et ne laisse jamais ton chantier vide.'],batis:['Monte ton entrepôt avant qu’il déborde, et garde toujours 3 constructions en file.','Les villages, c’est la base : contrôle-les vite.'],march:['Échange ce que tu as en trop sur le marché, c’est de l’argent qui dort sinon.','Une Agora haute paie toujours. Et équilibre tes cités.'],garde:['Muraille et hoplites, puis seulement l’attaque.','Lève la milice quand une grosse attaque arrive, ça sauve des cités.']}[p.ai]||['Construis, recrute, et ne reste jamais inactif.'];say(pick(tip))}
 if(has(/(pourquoi (tu )?m'?attaqu|arrete de m'attaquer|laisse[- ]moi tranquille|fiche[- ]moi la paix)/)){const why=p.mem&&p.mem.atk?'Tu m’as attaqué '+p.mem.atk+' fois, je te rends la pareille.':p.grudge>S.gt?'Tu sais très bien ce que tu as fait.':st=='war'?'Nous sommes en guerre, voilà tout.':'Je ne t’attaque pas, tu dois confondre.';say(why);
  if(st=='war'&&!p.pend){const v=Math.ceil(Math.max(500,bp*(p.mem&&p.mem.lost?6:3)*(bp>pp?1.5:.8))/100)*100;p.pend={k:'trib',v,at:S.gt};say('Si tu veux la paix : '+F(v)+' de chaque ressource. Réponds ok.')}}
 if(!tdone&&(trade||gift)&&res&&!help){if(p.sc>=50&&st!='war'){const src=citiesOf(p.id).sort((a,b)=>b.r[res]-a.r[res])[0],mc=cur(),x=src?Math.min(1500,Math.floor(src.r[res]*.25/100)*100):0;
   if(x>=200&&mc){const g=RES.map(k=>k==res?x:0);src.r[res]-=x;S.mv.push({id:S.nid++,k:'trade',o:p.id,f:src.id,t:mc.id,u:{},r:g,st:S.gt,at:S.gt+travelSec(src,mc,{},'trade')*1000});p.sc-=6;say('Je t’envoie '+F(x)+' '+res+', c’est cadeau.'+T.bye)}else say('Je suis à sec en '+res+' moi aussi.')}
  else say(pick(['Fais-moi une offre via « Commercer », on verra.','Propose un échange, je regarde.','Rien n’est gratuit, propose un échange.']))}
 else if(!tdone&&trade&&!help)say(pick(['Fais-moi une offre via « Commercer ».','Je suis toujours ouvert au commerce.'])+(p.ai=='march'?' J’aime les bonnes affaires.':''));
 // --- sujets courants (retours de la bêta : trop de « Et donc ? »)
 const god=(citiesOf(p.id).find(c=>c.god)||{}).god,GN={zeus:'Zeus',poseidon:'Poséidon',hera:'Héra',athena:'Athéna'};
 if(!decl&&has(/guerre/)&&q){say(st=='war'?pick(['On y est déjà, il me semble.','C’est déjà la guerre entre nous.']):p.ai=='conq'&&bp>pp?pick(['Si tu la cherches, tu la trouveras.','Ne me tente pas.']):pick(['Non, je n’ai rien à y gagner.','La guerre coûte cher, je préfère l’éviter.','Pas contre toi, non.']))}
 if(atk&&!other&&has(/(aide|avec moi|ensemble|on attaque|tu viens)/))say((p.ask='who',p.askAt=S.gt,st=='ally')||p.al&&p.al==me().al?'Contre qui ? Donne-moi un nom et j’envoie mes troupes.':pick(['Attaquer qui ? Et pourquoi je te suivrais ?','Donne-moi un nom, on verra.']));
 if(has(/(je t'aime bien|tu es sympa|t'es sympa|t'es cool|tu es cool|bon voisin|je t'apprecie)/)){p.sc+=2;say(pick(['C’est réciproque.','Merci, toi aussi tu es un bon voisin.','Ça fait plaisir à lire.']))}
 if(has(/(combien de cites|tu as combien|combien de points|ta taille)/))say(talk||p.sc>=0?'J’ai '+citiesOf(p.id).length+' cité'+(citiesOf(p.id).length>1?'s':'')+' et '+F(bp)+' points.':'Assez pour me défendre.');
 if(has(/(depuis (combien|quand|longtemps)|tu joues depuis|t'es nouveau|tu es nouveau)/))say(p.newc||p.born>S.gt-86400e3?'Je viens d’arriver dans la région.':pick(['Depuis la fondation de ce monde.','Depuis le premier jour, comme toi.']));
 if(has(/(tu es ou|t'es ou|ou tu es)/)&&!has(/(ou es[- ]tu|ou est ta cite)/)){const c0=citiesOf(p.id).sort((a,b)=>pts(b)-pts(a))[0];say(!c0?'Nulle part, hélas.':p.sc<-20?'Ça ne te regarde pas.':'Ma capitale est '+c0.n+', en ⌖ '+R(c0.x)+' | '+R(c0.y)+'.')}
 if(has(/\b(zeus|poseidon|hera|athena|dieux?|temple|priere)\b/))say(god?pick(['Je prie '+GN[god]+', il ne m’a jamais déçu.','Mon temple est voué à '+GN[god]+'.']):'Je n’ai pas encore de temple, les dieux attendront.');
 if(has(/(bonne nuit|a demain|au revoir|a plus|a\+|bye|ciao|bonne soiree|bonne journee)/))say(pick(['Bonne nuit !','À demain.','À plus.','Porte-toi bien.']));
 if(has(/(pourquoi tu (ne )?(me )?repond|tu es la|t'es la|tu m'ignores)/))say(pick(['Je suis là, j’ai juste beaucoup à faire.','Pardon, mes chantiers me prennent du temps.','Oui oui, je suis là.']));
 if(has(/(meteo|quel temps|il fait beau|il pleut|la mer est)/))say(pick(['Le vent souffle de l’ouest, bon pour les navires.','Mer calme ce matin, mes marchands sont contents.','Orage sur les côtes, mes navires restent au port.']));
 if(has(/(quel age|ton age|t'as quel|tu as quel age)/))say((d=>'J’ai l’âge de ma cité : fondée il y a '+d+' jour'+(d>1?'s':'')+' de ce monde.')(Math.max(1,Math.round(S.gt/(864e5/Math.max(1,S.speed)))))+(p.ai=='conq'?' Assez vieux pour savoir me battre.':''));
 if(has(/(qui es[- ]tu|tu es qui|t'es qui|presente[- ]toi|parle[- ]moi de toi)/))say({conq:'Un conquérant. Mes voisins le savent.',batis:'Un bâtisseur : ma cité avant tout.',march:'Un marchand, avant tout. Tout se négocie.',garde:'Un gardien : je protège ce qui est à moi.'}[p.ai]+(p.al&&S.al[p.al]?' Membre de '+S.al[p.al].n+'.':' Sans alliance pour l’instant.'));
 if(has(/(tu es un (bot|robot)|t'es un (bot|robot)|une ia\b|intelligence artificielle|un humain|une vraie personne|un vrai joueur)/))say('Je suis un personnage de ce monde, pas un humain. Je comprends la paix, la guerre, les alliances, le commerce, les renforts et les nouvelles. Pour le reste, je fais de mon mieux.');
 if(has(/(tu fais quoi|que fais[- ]tu|tu fais quoi de beau|t'es occupe|tu es occupe)/)){const c0=citiesOf(p.id)[0],b=c0&&c0.bq[0],u=c0&&c0.uq&&c0.uq[0];say(st=='war'?'Je prépare ma prochaine attaque. Devine sur qui.':b&&BLD[b.b]?'Je construis : '+BLD[b.b].n.toLowerCase()+' à '+c0.n+'.':u?'Je forme des '+UN[u.k].n.toLowerCase()+'s.':pick(['Je surveille mes frontières.','Je compte mes ressources.','Je regarde la mer.']))}
 if(has(/\b(tu aimes|t'aimes|ta passion|tes loisirs)\b/))say({conq:'Les victoires. Et le butin.',batis:'Voir ma cité grandir pierre après pierre.',march:'Les bonnes affaires et les ports animés.',garde:'Les murailles solides et les nuits calmes.'}[p.ai]);
 if(thx){p.sc+=1;const tc=citiesOf(S.pid).find(c=>c.sup.some(z=>z.o==p.id)),mv=S.mv.find(m=>m.k=='sup'&&m.o==p.id&&S.cities[m.t]&&S.cities[m.t].o==S.pid),rs=has(/(ressource|bois|pierre|argent|cadeau)/),tp=has(/(renfort|soutien|troupe|aide|defens|soldat|secours)/);
  say(tp?(tc?pick(['Avec plaisir. Mes hommes restent à '+tc.n+' tant qu’il le faudra.','De rien, mes troupes tiennent '+tc.n+' avec toi.','C’est normal entre alliés. Ils restent à '+tc.n+'.']):mv?pick(['De rien, ils arrivent à '+S.cities[mv.t].n+' à '+tclk(mv.at)+'.','Avec plaisir, ils sont en route pour '+S.cities[mv.t].n+'.']):pick(['Avec plaisir, on se serre les coudes.','C’est normal entre alliés.','De rien, tu ferais pareil pour moi.'])):rs?pick(['Profite bien de ces ressources.','De rien, fais-en bon usage.']):pick(['De rien !','Avec plaisir.','Pas de quoi.']))}
 if(neg&&!thxFor&&has(/(renfort|soutien|troupe|aide)/))say(pick(['D’accord. Préviens-moi si ça chauffe.','Ok, je garde mes troupes prêtes au cas où.']))
 if(how)say(pick(p.sc>20?['Ça va bien, et toi ?','Tranquille, ma cité grandit 🙂','Bien, je construis.']:['Ça va.','Comme d’hab.','Occupé.']));
  const W=st=='war',noU=W?['Je n’ai rien à te dire tant que la guerre dure. Si tu veux la paix, dis-le.','On est en guerre. Parle-moi de paix ou de tribut, sinon rien.','Pas de bavardage entre ennemis.']:['Je ne suis pas sûr de comprendre. Parle-moi de paix, d’alliance, de commerce, de renforts ou des nouvelles du coin.','Hmm, je ne vois pas ce que tu veux dire. Tu cherches un accord, un échange, de l’aide ?','Je n’ai pas compris. Sois plus précis : paix, alliance, échange, renforts, renseignements ?'];
 if(out.length==1&&greet&&!(late&&out.length<=1))say(W?'Qu’est-ce que tu veux ?':p.sc<-20?'Qu’est-ce que tu veux ?':pick(['Que puis-je pour toi ?','Quel bon vent t’amène ?','Tu voulais quelque chose ?']));
 else if(out.length<=(late?1:0)){out.push('\u0002');if(q||t.length>12)p.nu=(p.nu||0)+1}
 p.sc=Math.max(-100,Math.min(100,p.sc+(insult||threat?0:.5)));
 let r=[...new Set(out)].join('\u0001');if(r&&r===p.lastR&&!r.includes('\u0002'))r=r+'\u0001'+pick(['Je me répète, mais c’est ainsi.','Je te l’ai déjà dit.','Toujours pareil.']);p.lastR=r;if(p.hpd<.5&&Math.random()<.5)r=r.replace(/^./,c=>c.toLowerCase()).replace(/\.$/,'');return r}

// ===== Vie « humaine » des dirigeants : messages spontanés (rares), mémoire, vie d'alliance, départs et arrivées, ruses, négociation =====
const DM_GAP=2*3600e3,DM_DAY=4,DM_BACK=2;
const STY={loyal:{n:'loyal',agg:1,w:3},traitre:{n:'traître',agg:1.1,w:1},pilleur:{n:'pilleur',agg:1.4,w:2},tortue:{n:'tortue',agg:.4,w:2},diplomate:{n:'diplomate',agg:.8,w:2},normal:{n:'normal',agg:1,w:5}};
function botLife(p){if(p.sty)return;const tot=Object.values(STY).reduce((s,x)=>s+x.w,0);let r=Math.random()*tot;p.sty='normal';for(const k in STY){r-=STY[k].w;if(r<=0){p.sty=k;break}}
 p.mem={atk:0,lost:0,help:0,betray:0};if(Math.random()<.3)p.quitAt=S.gt+rnd(3,25)*86400e3}
const styAgg=p=>(STY[p.sty]||STY.normal).agg*pagg(p);
// file de messages spontanés : un toutes les 2 h au plus, 4 par jour, 2 au retour d'une absence ; les plus importants d'abord, les autres expirent
function dmOk(){const day=Math.floor(S.gt/86400e3);if(S.dmDay!==day){S.dmDay=day;S.dmN=0}return S.gt-(S.lmsg??-1e15)>=DM_GAP&&(S.dmN||0)<DM_DAY&&!(S.catching&&(S.dmCatch||0)>=DM_BACK)}
// messages liés à une situation en cours (demande de soutien, siège, promesse) : ils passent avant la limite des messages spontanés
function dmUrg(){const day=Math.floor(S.gt/86400e3);if(S.dmUD!==day){S.dmUD=day;S.dmUN=0}return S.gt-(S.lurg??-1e15)>=10*60e3&&S.dmUN<10}
function dmUse(){S.lmsg=S.gt;S.dmN=(S.dmN||0)+1;if(S.catching)S.dmCatch=(S.dmCatch||0)+1}
function dm(p,t,prio=1,key,pend,ctx){if(!p||p.dead||p.quit)return;S.dmq=S.dmq||[];S.dmk=S.dmk||{};if(key&&S.gt-(S.dmk[key]??-1e15)<3*86400e3)return;if(S.dmq.some(x=>x.p==p.id))return;
 if(key)S.dmk[key]=S.gt;const ex=S.gt+(prio>=2?6:3)*3600e3;S.dmq.push({p:p.id,t,prio,at:S.gt,exp:ctx&&ctx.exp?Math.min(ex,ctx.exp):ex,pend,ctx})}
function dmTick(){if(!S.dmq||!S.dmq.length)return;S.dmq=S.dmq.filter(x=>x.exp>S.gt&&S.players[x.p]&&!S.players[x.p].dead);if(!S.dmq.length)return;
 S.dmq.sort((a,b)=>b.prio-a.prio||a.at-b.at);let x;if(dmOk())x=S.dmq.shift();else{const i=S.dmq.findIndex(y=>y.ctx);if(i<0||!dmUrg())return;x=S.dmq.splice(i,1)[0];S.dmUN++;S.lurg=S.gt}const p=S.players[x.p];S.chat=S.chat||{};(S.chat[p.id]=S.chat[p.id]||[]).push({f:1,t:x.t,at:S.gt});
 S.chatNew=S.chatNew||{};S.chatNew[p.id]=1;if(x.pend)p.pend=Object.assign({at:S.gt},x.pend);if(x.ctx&&x.ctx.open&&typeof cvOpen=='function')cvOpen(p,x.ctx.open);dmUse();note('Message de '+p.name,'msg')}
const hi=p=>pick(TONE[p.ai].hi).replace(/\s*\{n\}/g,'');
// mémoire : attaques, cités perdues, aides reçues, trahisons ; la réputation circule dans l'alliance
function alOf(p){return p.al&&S.al[p.al]?S.al[p.al].m.map(x=>S.players[x]).filter(q=>q&&!q.hum&&q!==p):[]}
function onBattle(m,dOwner,win){const q=S.players[dOwner],a=S.players[m.o];if(!q||!a)return;
 if(m.o==S.pid&&!q.hum){botLife(q);const was=q.prevSt&&S.gt-q.prevAt<3*86400e3?q.prevSt:q.st;q.prevSt=null;q.mem.atk++;q.grudge=Math.max(q.grudge||0,S.gt+2*86400e3);
  if(was=='peace'||was=='ally'){q.mem.betray++;S.pBetray=(S.pBetray||0)+1;q.sc=Math.min(q.sc,-50);setRel(S.pid,q.id,'war');for(const o of alOf(q))o.sc-=15;dm(q,pick(['Tu m’attaques alors qu’on avait un pacte ? Tout le monde va le savoir.','Belle trahison. Mon alliance s’en souviendra.','Je te faisais confiance…']),2,'betray'+q.id)}
  else{if(win&&q.ai!='conq'&&(q.mem.atk>=2||skill(q)>.6)&&!S.msg.some(x=>x.from==q.id&&x.act&&!x.done)&&Math.random()<.35+.3*skill(q)){const tc=S.cities[m.t];if(tc&&tc.o==q.id){const r=RES.map(k=>Math.floor(Math.min(tc.r[k]*.5,cap(tc)*.25)/100)*100);
    if(r.some(x=>x>=300))msg(q.id,q.name+' : « Je ne peux pas me battre contre toi. Je t’envoie '+r.map((x,i)=>x?F(x)+' '+RN[RES[i]]:'').filter(x=>x).join(', ')+' si tu me laisses tranquille. Paix ? »',{type:'ransom',r,c:tc.id})}}
   for(const o of alOf(q)){o.sc-=3;if(!o.hum&&!o.quit&&Math.random()<(.1+.3*skill(o))*PERS[o.ai].agg){o.focus=S.pid;o.focusT=S.gt+rnd(2,4)*86400e3/Math.sqrt(S.speed)}}if(q.mem.atk==1||Math.random()<.15){const strong=ppts(q.id)>ppts(S.pid)*1.2,T={conq:strong?['Tu viens de signer ton arrêt de mort.','Erreur. Grosse erreur.','Je vais te rendre ça au centuple.']:['Tu te crois malin ?','Ok. Tu l’auras voulu.'],
   batis:['Pourquoi tu m’attaques ? Je ne t’ai rien fait.','Sérieusement ? Je construisais tranquille…'],march:['Mauvais calcul : la guerre coûte plus cher que le commerce.','On aurait pu s’arranger autrement, tu sais.'],garde:['Mes murs tiendront. Et je n’oublie pas.','Tu as frappé la mauvaise porte.']}[q.ai]||['Pourquoi ?'];
   if(Math.random()<.4+.4*skill(q)||q.mem.atk==1)dm(q,pick(T),2,'hit'+q.id)}}
  for(const o of Object.values(S.players))if(!o.hum&&!o.dead&&o!==q&&rel(o.id,q.id)=='war'&&o.sc>-20)o.sc+=1.5}
 if(dOwner==S.pid&&!a.hum&&!win){botLife(a);a.mem.fail=(a.mem.fail||0)+1}}
function onConquer(prev,now,c){const P=S.players[prev],N=S.players[now];if(P)P.foe=now;if(!P||!N||P.hum&&N.hum)return;
 if(!P.hum){botLife(P);P.recap=c.id;P.focus=now;if(now==S.pid){P.mem.lost++;P.grudge=S.gt+12*86400e3;P.sc=Math.min(P.sc,-60);dm(P,pick(['Tu as pris '+c.n+'. Je n’oublierai pas.','Profite bien de '+c.n+', je reviendrai la chercher.','Tu viens de te faire un ennemi pour la vie.']),1,'lost'+P.id+c.id)}
  if(Math.random()<.3&&citiesOf(prev).length<=1)P.quitAt=Math.min(P.quitAt||1e18,S.gt+rnd(2,24)*3600e3)}
 if(now==S.pid&&!P.hum){const fr=Object.values(S.players).filter(o=>!o.hum&&!o.dead&&o!==P&&rel(o.id,prev)=='war'&&o.sc>25&&online(o));if(fr.length){const o=pick(fr);o.sc+=5;dm(o,pick(['Bien joué pour '+c.n+' ! '+P.name+' l’avait mérité.','Joli coup sur '+c.n+'.','Un ennemi de moins, merci pour '+c.n+' 😄']),0,'gg'+o.id)}}}
function onHelp(q){if(!q||q.hum)return;botLife(q);q.mem.help++;q.sc=Math.min(100,q.sc+6);for(const o of alOf(q))o.sc=Math.min(100,o.sc+2);
 if(q.sc>20)dm(q,pick(['Merci pour les renforts, je m’en souviendrai.','Tes troupes sont bien arrivées, merci !','Merci, ça m’a sauvé la mise.']),0,'thx'+q.id)}
// vie d'alliance : un fil de discussion pour votre alliance, chefs qui recrutent et excluent, fusions et effondrements
function alPost(p,t){if(!p||!p.al||p.al!=me().al)return;S.alb=S.alb||[];if(S.gt-(p.lpost??-1e15)<3600e3)return;p.lpost=S.gt;S.alb.unshift({from:p.id,t,at:S.gt});S.alb.length=Math.min(S.alb.length,30);S.albNew=1}
function alLife(p,P){const a=p.al&&S.al[p.al];if(!a)return;const ld=a.m.map(x=>S.players[x]).find(q=>q&&!q.quit&&!q.dead&&(q.hum||S.gt-(q.seen??S.gt)<3*86400e3)),lead=ld===p;
 if(lead&&a.lead&&a.lead!==p.id&&!a.m.includes(S.pid)){alPost(p,'Je prends la tête de '+a.n+'. On continue.');if(rlv(p.id))news(p.name+' prend la tête de '+a.n)}if(lead)a.lead=p.id;
 if(!lead&&a.m.length<=3&&Math.random()<.004){const o=Object.values(S.al).find(b=>b.id!=a.id&&b.m.length>=Math.min(6,alCap()-1)&&b.m.length<alCap()&&!b.m.includes(S.pid)&&S.alr[bbKey(a.id,b.id)]!='war'&&b.m.some(x=>citiesOf(x).some(c=>citiesOf(p.id).some(d=>Math.hypot(c.x-d.x,c.y-d.y)<600))));
  if(o){leaveAl(p.id);o.m.push(p.id);p.al=o.id;if(rlv(p.id))news(p.name+' quitte '+a.n+' pour '+o.n);return}}
 if(lead&&Math.random()<.05){const idle=a.m.map(x=>S.players[x]).find(q=>q&&!q.hum&&q.id!=p.id&&(q.quit||S.gt-(q.seen??S.gt)>4*86400e3));if(idle){leaveAl(idle.id);alPost(p,idle.name+' ne se connecte plus, je le retire de l’alliance.');if(rlv(p.id))news(idle.name+' est exclu de '+a.n)}}
 if(lead&&a.m.length<alCap()&&Math.random()<.04){const cand=Object.values(S.players).filter(q=>!q.hum&&!q.dead&&!q.al&&!q.quit&&S.gt-(q.seen??S.gt)<2*86400e3&&citiesOf(q.id).length&&citiesOf(p.id).some(c=>citiesOf(q.id).some(d=>Math.hypot(c.x-d.x,c.y-d.y)<600)));if(cand.length){const q=pick(cand);a.m.push(q.id);q.al=a.id;alPost(p,'Bienvenue à '+q.name+' parmi nous !');if(rlv(p.id))news(q.name+' rejoint '+a.n)}}
 if(lead&&p.focus&&S.players[p.focus]&&Math.random()<.15)alPost(p,pick(['On concentre nos attaques sur '+S.players[p.focus].name+'.','Objectif commun : '+S.players[p.focus].name+'. Tout le monde frappe.','Je veux voir les cités de '+S.players[p.focus].name+' tomber cette semaine.']));
 if(lead&&a.m.length<=2&&!a.m.includes(S.pid)&&Math.random()<.01){if(rlv(p.id))news(a.n+' est dissoute');for(const x of a.m.slice())leaveAl(x);return}
 if(lead&&a.m.length<5&&!a.m.includes(S.pid)&&Math.random()<.006){const o=Object.values(S.al).find(b=>b.id!=a.id&&b.m.length+a.m.length<=alCap()&&b.m.length<6&&!b.m.includes(S.pid)&&S.alr[bbKey(a.id,b.id)]!='war');if(o){const mv=a.m.slice();for(const x of mv){leaveAl(x);o.m.push(x);S.players[x].al=o.id}if(rlv(p.id))news(a.n+' fusionne avec '+o.n)}}}
// départs, vacances, nouveaux venus
function botLifeTick(p){botLife(p);if(p.quit)return true;if(p.quitAt&&S.gt>=p.quitAt){p.quit=1;if(p.sc>35&&p.st!='war')dm(p,pick(['Je vais arrêter de jouer, trop de boulot à côté. Bon courage pour la suite !','J’arrête là, merci pour les échanges. Bonne chance !']),0,'bye'+p.id);return true}
 if(p.vac&&S.gt<p.vac)return true;if(p.vac&&S.gt>=p.vac)p.vac=0;else if(!p.vac&&S.gt>(p.vacT??(p.vacT=S.gt+86400e3))){p.vacT=S.gt+86400e3;if(Math.random()<.03){p.vac=S.gt+rnd(2,5)*86400e3;return true}}return false}
// emplacements d’arrivée : les mers les moins pleines parmi celles qui touchent les mers habitées (le monde s’étend vers l’extérieur, comme sur Grepolis)
function spawnFree(){if(!S.sea){const g=[];S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(!s.city)g.push([ii,si])}));return g}const occ={},tot={};for(const i of S.islands){const k=i.sea;tot[k]=(tot[k]||0)+i.slots.length;occ[k]=(occ[k]||0)+i.slots.filter(x=>x.city).length}
 const ok=k=>tot[k]&&occ[k]/tot[k]<.45,near=k=>Object.keys(occ).some(o=>occ[o]/tot[o]>=.2&&Math.abs(Math.floor(o/10)-Math.floor(k/10))<=1&&Math.abs(o%10-k%10)<=1);
 const f=[];S.islands.forEach((i,ii)=>{if(i.sk=='ilp_1'||!ok(i.sea)||(S.sea&&!near(i.sea)))return;i.slots.forEach((s,si)=>{if(!s.city)f.push([ii,si])})});
 if(f.length)return f;const g=[];S.islands.forEach((i,ii)=>i.slots.forEach((s,si)=>{if(!s.city)g.push([ii,si])}));return g}
function newcomerTick(){if(S.gt<(S.ncT??(S.ncT=S.gt+rnd(18,36)*3600e3)))return;S.ncT=S.gt+rnd(18,36)*3600e3;
 const n=Object.values(S.players).filter(p=>!p.hum&&!p.dead&&!p.quit).length;if(n>=(S.cfg.bots||30)*1.15)return;
 const free=spawnFree();if(!free.length)return;
 const id='n'+(S.nid++),[ii,si]=pick(free);S.players[id]={id,name:uniqName(),ai:pick(Object.keys(PERS)),st:'neutral',sc:R(rnd(-5,25)),next:S.gt,fav:0,intel:{},al:null,newb:1};
 const c=addCity(id,ii,si,botCName(S.players[id],true));c.b.senat=2;c.b.bois=2;c.b.ferme=2;news(S.players[id].name+' débarque dans le monde égéen ('+c.n+')')}
// ils vous observent : attaques calées sur vos absences, feintes, reprise des cités perdues
function playerUsual(h){if(!S.ph)return .5;const tot=S.ph.reduce((a,b)=>a+b,0);if(tot<1800)return .5;return S.ph[Math.floor(h)%24]/tot*24}
function botAtkPlayer(p,l,t){const D=DF(),sk=skill(p),sm=sk>=.75?1:D.smart;
 if(sm&&Math.random()<sm*.9*sk*sk){const arr=S.gt+l.sec*1000;if(playerUsual(hourAt(arr))>1.2)for(let k=1;k<=12;k++){const t2=arr+k*3600e3;if(playerUsual(hourAt(t2))<.4){schedule({at:t2-l.sec*1000,o:p.id,k:'atk',f:l.c.id,t:t.id,u:null,nav:0});p.lpa=S.gt;if(sk>=.75)botTricks(p,t,t2,[l]);return true}}}
if(sk<.75&&sm&&Math.random()<.3*sm*sk*sk){const oc=citiesOf(S.pid).filter(c=>c.id!=t.id)[0],k=['epee','frondeur','archer'].find(x=>(l.c.u[x]||0)>=3);if(oc&&k&&!needTr(l.c,oc,{[k]:3})){send('atk',l.c,oc.id,{[k]:3})}}
 if(p.ai=='conq'&&Math.random()<.25)dm(p,pick(['Prépare tes murailles.','Tu aurais dû me respecter.','Je viens te rendre visite.']),1,'thr'+p.id);return false}
function botLifeThink(p,P){const st=rel(S.pid,p.id),pp=ppts(S.pid)||1,bp=ppts(p.id)||1,mc=citiesOf(S.pid),cs=citiesOf(p.id);
 if(p.grudge>S.gt){p.sc=Math.min(p.sc,p.mem.lost?-40:-10);if(bp>=pp*.7&&!p.focus)p.focus=S.pid}
 if(p.sty=='diplomate')p.sc=Math.min(100,p.sc+.3);
 if(p.sty=='traitre'&&st=='ally'&&S.gt-(p.allyAt||S.gt)>86400e3&&bp>pp*.8&&Math.random()<.01){setRel(S.pid,p.id,'war');p.focus=S.pid;p.sc=-30;p.betrayed=1;note(p.name+' rompt votre alliance et vous déclare la guerre !','atk')}
 if(st=='ally'&&!p.allyAt)p.allyAt=S.gt;
 // voisinage
 const nearMine=mc.filter(m=>cs.some(c=>c.isl==m.isl||Math.hypot(c.x-m.x,c.y-m.y)<350)).length;
 if(nearMine&&!p.met){p.met=nearMine;if(Math.random()<.5)dm(p,hi(p)+' '+(p.ai=='conq'?pick(['On est voisins. Reste de ton côté et tout ira bien.','Ici, c’est mon coin. Tiens-toi tranquille.']):pick(['On est voisins, j’espère qu’on va bien s’entendre.','Bienvenue dans le coin ! Si tu as besoin, fais signe.','Content d’avoir un voisin. Paix entre nous ?','Je vois que tu t’es installé pas loin. On reste en bons termes ?','Nouveau voisin ? Si tu veux échanger du bois ou de la pierre, je suis preneur.','Salut voisin, ici on se serre les coudes contre les pirates.','Tu débutes ? Monte tes mines et ta ferme d’abord, c’est le conseil du jour 😉','Ravi de te voir dans le coin. Pas d’embrouille entre nous, ok ?'])),0,'met'+p.id)}
 else if(p.met&&nearMine>p.met){p.met=nearMine;if(p.sc<30&&cs.some(c=>mc.some(m=>m.isl==c.isl))){p.sc-=5;dm(p,pick(['Encore une cité sur mon île ? Tu commences à prendre trop de place.','Doucement avec la colonisation, c’est mon île ici.']),1,'isl'+p.id)}}
 // ennemi commun
 if(st!='war'&&p.sc>20&&Math.random()<.03){const x=Object.values(S.players).find(o=>!o.hum&&!o.dead&&o!==p&&rel(p.id,o.id)=='war'&&rel(S.pid,o.id)=='war');if(x)dm(p,pick(['On a un ennemi commun : '+x.name+'. On coordonne nos attaques ?','Toi aussi tu es en guerre contre '+x.name+' ? On s’y met à deux ?']),1,'joint'+x.id,{k:'joint',x:x.id})}
 // rumeurs
 if((st=='ally'||st=='peace')&&p.sc>50&&Math.random()<.02){const x=Object.values(S.players).find(o=>!o.hum&&!o.dead&&o!==p&&(o.focus==S.pid||o.grudge>S.gt)&&ppts(o.id)>pp*.6);if(x)dm(p,pick(['Fais gaffe, '+x.name+' parle de t’attaquer.','Entre nous : '+x.name+' prépare quelque chose contre toi.']),1,'rum'+x.id)}
 // supplier la paix
 if(st=='war'&&(p.mem.lost||bp<pp*.5)&&!(p.grudge>S.gt&&bp>pp*.7)&&Math.random()<.05)msg(p.id,p.name+' vous supplie de faire la paix : « Arrêtons ce massacre. »',{type:'peace'});
 alLife(p,P)}

function botHelpAsk(m,tc,def){const q=S.players[def],a=S.players[m.o];if(!q||q.hum||!a||m.o==S.pid||m.k!='atk')return;
 alPost(q,'Attaque de '+a.name+' sur '+tc.n+', arrivée vers '+clock(m.at)+'. Du soutien svp !');
 const st=rel(S.pid,q.id),left=m.at-S.gt;if((st=='ally'||st=='peace'&&q.sc>45)&&online(q)&&left>8*60e3/S.speed)dm(q,pick(['Je me fais attaquer à '+tc.n+' par '+a.name+' : ça tombe à '+tclk(m.at)+'. Tu peux m’envoyer du soutien ?','Au secours, '+a.name+' frappe '+tc.n+' à '+tclk(m.at)+'. Un coup de main ?',''+a.name+' m’attaque à '+tc.n+' (arrivée '+tclk(m.at)+'). Tu aurais des défenseurs à m’envoyer ?']),2,'help'+q.id+Math.floor(S.gt/86400e3),null,{exp:m.at-4*60e3/S.speed,open:{k:'help',c:tc.id,a:m.o,arr:m.at,mv:m.id,exp:m.at}})}

// ===== Niveau de jeu : les assidus jouent mieux en moyenne, mais pas toujours =====
function skill(p){if(!p||p.hum)return 1;botReprof(p);if(p.sk==null)p.sk=+dsDraw('sk',dset().sk).toFixed(2);return p.sk}
const blunder=(p,f=1)=>Math.random()<(1-skill(p))*f;
