/* Shared static definitions; excluded from save data. */
const maleNames=["아루","카이","나루","타르","오르","이란","바루","카론","라칸","토르","우칸","아칸","바칸","로칸","타칸","루칸","마칸","하룬","가룬","다룬","사룬","아론","바론","카룬","타론","로안","카안","라온","마론","나칸","우르","아르","바르","카르","라르","타르크","오란","우란","가란","다란","마란","사란","하란","쿠란","테란","로탄","카탄","바탄","아탄","루탄","마탄","우탄","가탄","세탄","하탄","오탄","나탄","라탄","쿠르","가르","다르","마르","사르","하르","투르","루르","코르","모르","노르","아툰","바툰","카툰","라툰","우툰","타룬","아몬","카몬","라몬","바몬","타몬","루몬","오몬","하몬","나몬","가몬","다몬","사몬"], femaleNames=["미라","세나","루아","라나","키라","아라","나라","사라","타라","우라","오라","마라","하라","리나","미나","티나","시나","카나","아나","유나","루나","모나","소나","하나","레나","리아","미아","니아","티아","시아","키아","아야","나야","라야","마야","사야","타야","우야","카야","하야","아미","나미","라미","타미","카미","루미","세라","네라","테라","메라","베라","케라","에라","아리","나리","라리","마리","사리","타리","유리","카리","하리","루리","이리","아린","나린","라린","마린","사린","타린","카린","하린","루린","아샤","나샤","라샤","마샤","타샤","카샤","루샤","아엘","라엘","미엘","세엘","나엘"], names=[...maleNames,...femaleNames], biomes=['초원','밀림','사막','해안','설원'], traits=['정직함','탐욕','용맹','신중함','친절함','야심'];
const artifacts=[{key:'red',name:'붉은 보석',stat:'power',bonus:3,effect:'힘 +3',color:'#e65a42'},{key:'blue',name:'푸른 보석',stat:'cunning',bonus:3,effect:'지략 +3',color:'#54aaff'},{key:'green',name:'녹색 보석',stat:'beauty',bonus:3,effect:'외모 +3',color:'#70d477'},{key:'slab',name:'신의 돌판',stat:'speech',bonus:3,effect:'화술 +3 · 명성 획득 2배',color:'#777b88'},{key:'bottle',name:'투명한 보석 그릇',stat:'luck',bonus:20,effect:'운 +20 · 교역 수익 50% 증가',color:'#9ee5df'}];
const facilityTypes=['창고','밭','가축우리','작업장','경비초소'];
const animals={닭:{capacity:3,rate:1.5},돼지:{capacity:2,rate:2},소:{capacity:1,rate:5}};
const statKeys=["power","speech","cunning","beauty"];
const eras=['원시시대','고대시대','중세시대','근세시대','근대시대','현대시대'];
const cultures=[{id:'egypt',name:'이집트',biome:'사막'},{id:'greece',name:'그리스',biome:'해안'},{id:'maya',name:'마야',biome:'밀림'},{id:'china',name:'중국',biome:'초원'},{id:'norse',name:'바이킹',biome:'설원'}];
const lifeKeys=['longLife','fertile'],lifeNames={longLife:'장수',fertile:'다산',everYoung:'불로장생',immortal:'불멸'};
const longevityFood={밀림:'암리타',사막:'생명의 풀',초원:'불로초',해안:'암브로시아',설원:'황금 사과'};
const regionalCrop={밀림:'옥수수',사막:'밀',초원:'조',해안:'보리',설원:'호밀'};
const cropUnlocks={'원시시대':Object.values(regionalCrop),'고대시대':['벼']};
const gearSlots=['hand','body','decor'],gearSlotLabels={hand:'손',body:'몸',decor:'장식'},gearRanks=['일반','황금','무지개'],hideKinds=['곰','늑대','사자','호랑이','악어','멧돼지'];
const equipmentDefs={
 axeStone:{name:'돌도끼',material:'돌',slot:'hand',direct:true,combat:[5,10,20]},
 spearStone:{name:'돌창',material:'돌',slot:'hand',direct:true,combat:[5,10,20],hunt:[5,10,20]},
 axeOre:{name:'광석 도끼',material:'광석',slot:'hand',combat:[8,15,25]},
 spearOre:{name:'광석 창',material:'광석',slot:'hand',combat:[8,15,25],hunt:[8,15,25]},
 boneArmor:{name:'뼈 갑옷',material:'뼈 장식',slot:'body',armor:[10,20,35]},
 boneNecklace:{name:'뼈 목걸이',material:'뼈 장식',slot:'decor',persuade:[3,6,10]},
 shellNecklace:{name:'조개 목걸이',material:'조개',slot:'decor',persuade:[5,10,15]},
 hideCape:{name:'가죽 망토',material:'맹수 가죽',slot:'decor',persuade:[5,10,15]}
};
