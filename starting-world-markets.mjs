// Commercial circulation uses the existing goods, treasury, knowledge and
// travel owners. These are opening assets and public quotes, not infinite stock.
export const marketRoutes=[
 {id:'grain-road',from:'valedorn',to:'dravaryn',item:'highmere-grain',name:'Highmere grain',kind:'food',buy:3,sell:7,merchant:'Anwen Pike',traits:[80,86,73,51,78]},
 {id:'glass-road',from:'asteria',to:'elaris',item:'luminspire-glass',name:'Luminspire glass',kind:'material',buy:4,sell:9,merchant:'Varek Linn',traits:[86,77,69,57,72]},
 {id:'salt-road',from:'lythria',to:'valedorn',item:'tidehaven-salt',name:'Tidehaven salt',kind:'material',buy:3,sell:6,merchant:'Mira Quay',traits:[72,88,80,60,75]}
];
const markets={
 valedorn:['Highmere Charter Exchange','power-graincompact'],
 asteria:['Luminspire Artisans Exchange','power-glassleague'],
 dravaryn:['Ironwatch Convoy Exchange','power-winterwatch'],
 lythria:['Tidehaven Cargo Exchange','power-tidecompact'],
 elaris:['Silvergrove Stewardship Exchange','power-grovekeepers']
};
export function regionalMarketBatch(h){
 const {batch,entity,link,fact,person,career}=h,b=batch();b.items={};
 for(const [region,[name,partner]] of Object.entries(markets)){
  const id='market-'+region,location=region+'-capital';
  b.entities[id]=entity('market',name,'Local trading exchange with finite opening inventories and published purchase orders.',[link('entity',location),link('entity',partner)]);
  b.accounts.push(id);b.stocks[id]=region==='dravaryn'?{'tidehaven-salt':12}:{};
 }
 for(const x of marketRoutes){
  const source='market-'+x.from,dest='market-'+x.to,actor='merchant-'+x.id,info='fact-'+x.id,buy=x.id+'-buy',sell=x.id+'-sell';
  b.items[x.item]={name:x.name,kind:x.kind};b.stocks[source][x.item]=24;
  b.facts[info]=fact(source,x.name+' has a reference quotation for lots of two of '+x.buy+' copper at '+markets[x.from][0]+'. '+markets[x.to][0]+' posts a '+x.sell+'-copper minimum purchase order per lot. Actual stock, regional conditions, price and available funds can change before arrival.');
  const location=x.from+'-capital',base={cost:0,seconds:300,dc:0,uses:12,item:x.item,quantity:2};
  b.targets[buy]={location,progress:0,goods:{...base,kind:'buy',vendor:source,price:x.buy,market:{stockTarget:24,minPercent:50,maxPercent:200,location,...(x.kind==='food'?{seasonPercent:{winter:125,autumn:80}}:{})},tradeStudy:{profession:'commerce',skill:'accounting',challenge:30}}};
  b.targets[sell]={location:x.to+'-capital',progress:0,goods:{...base,kind:'sell',vendor:dest,price:x.sell,market:{stockTarget:2,minPercent:100,maxPercent:200,location:x.to+'-capital',...(x.kind==='food'?{seasonPercent:{winter:125,autumn:80}}:{})},tradeStudy:{profession:'commerce',skill:'accounting',challenge:40}}};
  person(b,{id:actor,name:x.merchant,location,age:32,story:x.merchant+' is an independent travelling merchant who knows the published '+x.name+' quotations.',traits:x.traits,job:career('commerce',['accounting'],9,8),org:source,share:[info]});
  b.actors[actor].agency.livelihood={coinReserve:2,stock:{},opportunities:{[buy]:info,[sell]:info},commerce:[{buy,sell,margin:1}]};
  b.targets['read-'+x.id]={location,progress:0,social:{npc:actor,kind:'request-knowledge',topic:info,seconds:300}};
  for(const region of [x.from,x.to])b.targets['notice-'+x.id+'-'+region]={location:region+'-capital',progress:0,context:{publicNotice:true,description:'Read the posted '+x.name+' trade quotation',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[info]}};
 }
 // Ordinary expedition supplies are actual finite inventory, available separately from trade cargo.
 for(const [item,name,kind,price,quantity] of [['trail-rations','Trail rations','food',1,40],['drinking-water','Sealed drinking water','food',1,40],['field-shelter','Field shelter roll','tool',5,8]]){
  b.items[item]={name,kind};for(const region of Object.keys(markets)){const vendor='market-'+region;b.stocks[vendor][item]=quantity;b.targets['buy-'+region+'-'+item]={location:region+'-capital',progress:0,goods:{kind:'buy',cost:0,seconds:60,dc:0,uses:quantity,vendor,item,quantity:1,price}};}
 }
 // Explicit authored price tiers, not universal grade multipliers. Ordinary
 // food and wages retain their original small-unit benchmark.
 for(const [item,name,kind,price,stock,region] of [['iron-training-weights','Iron training weights','tool',30,6,'valedorn'],['smith-tool-set','Smith tool set','tool',120,4,'dravaryn'],['surveyors-field-kit','Surveyor field kit','tool',80,4,'lythria'],['fine-steel-sword','Fine steel sword','weapon',250,3,'dravaryn'],['aether-crystal-lot','Refined aether crystal lot','material',1200,2,'asteria'],['exceptional-aether-crystal','Exceptional aether crystal','material',15000,1,'asteria']]){
  const vendor='market-'+region,location=region+'-capital';b.items[item]={name,kind,...(kind==='material'?{material:{grade:price>=10000?5:2,rarity:price>=10000?'rare':'uncommon',purity:price>=10000?95:75,condition:100,origin:'Luminspire',form:'crystal',unit:'piece',category:'crystal',properties:{conductivity:price>=10000?85:35,resonance:price>=10000?85:30},traits:[]}}:{})};b.stocks[vendor][item]=stock;
  b.targets['buy-'+item]={location,progress:0,goods:{kind:'buy',cost:0,seconds:60,dc:0,uses:stock,vendor,item,quantity:1,price,market:{stockTarget:stock,minPercent:60,maxPercent:200,location}}};
 }
 return b;
}

// Ordinary bilateral trade charters link existing institutions to existing
// exchange inventories. A posted proposal is not an active treaty or grant.
export const regionalTradeCharters=[
 {id:'highmere-warden-provision',region:'valedorn',from:'power-graincompact',to:'power-bridgewardens',market:'market-valedorn',item:'highmere-grain',quantity:3,price:4,uses:8}
];
export function regionalTradeCharterBatch(h,spec){
 const {fact}=h,{id,region,from,to,market,item,quantity,price,uses}=spec,location=region+'-capital',info='fact-'+id;
 const proposal=from+'-leader',counterpart=to+'-leader';
 const terms='Members of the receiving institution may purchase '+quantity+' units of '+item+' for '+price+' coins from the existing exchange, subject to actual stock and funds.';
 const action=(org,kind,extra={},priority=95)=>({location,progress:0,political:{org,kind,seconds:300,cost:0,uses:1,treaty:id,...extra},opportunity:{intent:kind,motive:'duty',priority,knowledge:info,opensAt:0,closesAt:Number.MAX_SAFE_INTEGER,uses:1}});
 return {info,leaders:[proposal,counterpart],inputs:{facts:{[info]:fact(from,'A proposed bilateral provisioning charter. '+terms+' Both institutions must independently agree before access is available.')},targets:{
  [id+'-propose']:action(from,'propose-treaty',{other:to,type:'trade',terms}),
  [id+'-ratify']:action(to,'ratify-treaty'),
  [id+'-refuse']:action(to,'reject-treaty'),
  [id+'-end']:{location,progress:0,political:{org:from,kind:'end-treaty',treaty:id,cost:0,seconds:300,uses:1}},
  [id+'-purchase']:{location,progress:0,treatyAccess:{treaty:id,org:to},goods:{kind:'buy',cost:0,seconds:300,dc:0,uses,item,quantity,vendor:market,price,requiresKnowledge:[info]}},
  [id+'-read']:{location,progress:0,social:{npc:proposal,kind:'request-knowledge',topic:info,seconds:60}}
 }}};
}
