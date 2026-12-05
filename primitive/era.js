const eras=['원시시대','고대시대','중세시대','근세시대','근대시대','현대시대'];
const cultures=[{id:'egypt',name:'이집트',biome:'사막'},{id:'greece',name:'그리스',biome:'해안'},{id:'maya',name:'마야',biome:'밀림'},{id:'china',name:'중국',biome:'초원'},{id:'norse',name:'바이킹',biome:'설원'}];
function recommendedCulture(){return cultures.find(c=>c.biome===s.biome)}
function normalizeEra(){s.era??='원시시대';s.culture??=null;s.originBiome??=s.biome;s.eraHistory??=[{era:'원시시대',year:0}];s.customs??={};s.dynasty??=null;s.culturePlan??=null;}
