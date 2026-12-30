// Names, foods, charms, gifts and who lives where. Change words and numbers here.
import{REGIONS}from'./world.js';
import{HORSES}from'./breeds.js';import{wildHorse,NATURES,needs}from'./herd.js';
const h32=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0)/4294967296};export{h32};
// e: energy it gives back. b: what else it does for a while
export const FOODS={
 apple:{n:'Apple',e:22,c:'#b3261c',s:'fruit'},clover:{n:'Clover',e:12,c:'#4f8f3a',s:'patch'},carrot:{n:'Wild carrot',e:20,c:'#e0761f',s:'root'},
 moss:{n:'Snow moss',e:14,c:'#9fb86a',s:'patch'},frostberry:{n:'Frostberries',e:18,c:'#7fb6e8',s:'berry',b:'heart',t:'Stamina lasts longer'},
 mushroom:{n:'Amber mushrooms',e:16,c:'#c9762c',s:'shroom'},honey:{n:'Honeycomb',e:45,c:'#e8a92c',s:'comb',b:'calm',t:'Wild horses trust you sooner'},blueberry:{n:'Blueberries',e:16,c:'#3b4c9c',s:'berry'},
 lilyroot:{n:'Lily root',e:20,c:'#f0e2ea',s:'lily'},heatherbloom:{n:'Heather bloom',e:14,c:'#a85fa6',s:'patch',b:'calm',t:'Wild horses trust you sooner'},
 kelp:{n:'Sweet kelp',e:18,c:'#5f7a2a',s:'kelp',b:'heart',t:'Stamina lasts longer'},melon:{n:'Beach melon',e:34,c:'#5fa04a',s:'melon'},
 cactusfruit:{n:'Cactus fruit',e:26,c:'#d2325f',s:'fruit',b:'swift',t:'Runs faster'},date:{n:'Dates',e:30,c:'#7a3f1c',s:'berry'},
 pear:{n:'Golden pear',e:24,c:'#d9b53a',s:'fruit'},chestnut:{n:'Sweet chestnuts',e:26,c:'#6b3718',s:'berry',b:'heart',t:'Stamina lasts longer'},
 // fantasy food, rare, glows
 starfruit:{n:'Starfruit',e:70,c:'#ffe27a',s:'star',glow:1,b:'swift',t:'Runs faster'},moonpetal:{n:'Moonpetals',e:40,c:'#a9c4ff',s:'lily',glow:1,b:'calm',t:'Wild horses trust you at once'},heartapple:{n:'Heart apple',e:60,c:'#ff6f8f',s:'fruit',glow:1,b:'bond',t:'Every friendship in your herd grows'}};
export const RARE=['starfruit','moonpetal','heartapple'];
// one fantasy treasure in every region. It opens for horses that are friends
export const CHARMS={
 home:{id:'ribbon',n:'Friendship ribbon',c:'#ff8fb0',t:'Friendships with this horse grow twice as fast.'},
 peaks:{id:'feather',n:'Cloud wings',c:'#d9ecff',t:'Wings of light open when this horse jumps. It flies three times as far.'},
 pines:{id:'lantern',n:'Firefly lantern',c:'#d6ff6a',t:'Lights the night and shows food and horses nearby on the map.'},
 lakes:{id:'silver',n:'Moonsilver shoes',c:'#9fd0ff',t:'Gallop on water. Hooves leave glowing rings.'},
 moor:{id:'bell',n:'Pixie bell',c:'#e6a8ff',t:'Shy horses are not afraid of whoever wears it.'},
 strand:{id:'pearl',n:'Pearl halter',c:'#fff3e2',t:'The whole herd gets its strength back in water.'},
 canyon:{id:'ember',n:'Ember mane',c:'#ff7a2a',t:'Mane and tail burn like coals.'},
 dunes:{id:'shield',n:'Sunglass shield',c:'#ffd76a',t:'This horse tires half as fast.'},
 gold:{id:'horn',n:'Unicorn horn',c:'#f6e6ff',t:'Wild horses trust its rider sooner.'}};
export const CH_BY=Object.fromEntries(Object.entries(CHARMS).map(([r,c])=>[c.id,{...c,r}]));
// what each horse gives a friend
export const GIFT={W:{n:'Wind',c:'#8fd0ff',t:'lends speed'},H:{n:'Heart',c:'#ff8f9f',t:'gives strength back'},T:{n:'Thunder',c:'#ffc24a',t:'brings picked food back'},B:{n:'Courage',c:'#ff7a4a',t:'impresses wild horses'},K:{n:'Keen eyes',c:'#b8f07a',t:'finds food and horses'}};
export const DUO={WW:'Twin Winds',HW:'The Long Road',TW:'Rolling Storm',BW:'Lightning Charge',KW:'Swift Eyes',HH:'Deep Breath',HT:'Mountain Heart',BH:'Shield Wall',HK:'Quiet Spring',TT:'Earthquake',BT:'Iron Hooves',KT:'Crack Finder',BB:'Lionhearts',BK:'Clever Ambush',KK:'Sixth Sense'};
export const LV=[[0,'Strangers'],[15,'Companions'],[40,'Friends'],[70,'Best friends'],[92,'Heartbound']];
export const lv=f=>{let i=0;while(i<4&&f>=LV[i+1][0])i++;return i};
const LIVE={home:['Mustang','Quarter Horse','Welsh Pony','Shetland Pony','Paint Horse'],peaks:['Fjord','Icelandic','Haflinger','Black Forest Horse','Fjord'],pines:['Shire','Haflinger','Clydesdale','Black Forest Horse','Exmoor Pony'],lakes:['Gypsy Cob','Connemara Pony','Friesian','Welsh Pony','Connemara Pony'],moor:['Exmoor Pony','Shetland Pony','Welsh Pony','Icelandic','Shetland Pony'],strand:['Thoroughbred','Connemara Pony','Andalusian','Arabian','Thoroughbred'],canyon:['Mustang','Paint Horse','Appaloosa','Quarter Horse','Mustang'],dunes:['Arabian','Akhal-Teke','Marwari','Arabian','Marwari'],gold:['Lipizzaner','Lusitano','Knabstrupper','Clydesdale','Welsh Pony']};
const HOME_OF={thoroughbred:'strand',arabian:'dunes',friesian:'lakes',andalusian:'gold',akhalteke:'dunes',appaloosa:'canyon',gypsy:'home',blackforest:'pines',marwari:'canyon',knabstrupper:'peaks',lusitano:'moor'};
const NEED={gypsy:0,appaloosa:1,thoroughbred:1,arabian:1,friesian:2,andalusian:2,akhalteke:3,blackforest:3,marwari:4,knabstrupper:5,lusitano:6};
const SNAT={mustang:'Steady',thoroughbred:'Fiery',arabian:'Shy',friesian:'Proud',andalusian:'Playful',akhalteke:'Wild',appaloosa:'Curious',gypsy:'Gentle',blackforest:'Dreamy',marwari:'Proud',knabstrupper:'Curious',lusitano:'Gentle'};
const giftOf=c=>{if(['Curious','Dreamy','Shy'].includes(c.nature)&&h32(c.id+'k')<.6)return'K';const s=c.stats,i=s.indexOf(Math.max(...s));return['W','H','T','B'][i]};
export function roster(){const A=[];for(const h of HORSES){const age=parseInt(h.sex.split(',')[1]);A.push({...h,story_:1,kg:h.kg??Math.round(500*(h.height/1.6)**3*(h.id=='gypsy'?1.32:h.id=='friesian'||h.id=='blackforest'?1.18:1)),sexN:h.sex.split(',')[0],age,nature:SNAT[h.id],spirit:NATURES[SNAT[h.id]].at,region:HOME_OF[h.id]??'home',need:NEED[h.id]??0,camp:!['gypsy','mustang'].includes(h.id),mesh:h.id})}
  REGIONS.forEach((R,ri)=>LIVE[R.id].forEach((b,i)=>{let s=ri*40+i*7+3,c;const used=new Set(A.map(q=>q.name));do c=wildHorse(s++,null,b);while(used.has(c.name)||c.age<3||c.rarity=='legendary');A.push({...c,id:R.id+i,region:R.id,sexN:c.sex,hands:c.height,need:0})}));
  // a foal who follows her mother
  const m=A.find(q=>q.id=='lakes1'),f=wildHorse(77,'common','Connemara Pony');A.push({...f,id:'foal',name:'Pip',mesh:'foal',breed:'Connemara foal',age:0,sex:'Filly',sexN:'Filly',height:.98,kg:95,region:'lakes',need:0,mother:m.id,hair:{...f.hair,mane:.08,stand:.9,tail:.34,fore:.04,feather:0},stats:[5,4,1,6],nature:'Playful',spirit:4,coat:m.coat});
  const by=Object.fromEntries(A.map(q=>[q.id,q]));const pair=(a,b)=>{by[a].pal=b;by[b].pal=a};
  // in every band two pairs, and one horse who lost its friend: the friend lives in another region
  const ids=REGIONS.map(R=>R.id);for(const r of ids){pair(r+0,r+1);pair(r+2,r+3)}[['home','moor'],['peaks','strand'],['pines','canyon'],['dunes','gold']].forEach(([a,b])=>{pair(a+4,b+4);by[a+4].lost=by[b+4].lost=1});by.lakes4.pal='gypsy';by.gypsy.pal='lakes4';by.foal.pal='lakes1';
  pair('thoroughbred','marwari');pair('arabian','akhalteke');pair('friesian','blackforest');pair('andalusian','lusitano');pair('appaloosa','knabstrupper');for(const q of['thoroughbred','marwari','arabian','akhalteke','friesian','blackforest','andalusian','lusitano','appaloosa','knabstrupper'])by[q].lost=1;
  const all=Object.keys(FOODS).filter(k=>!RARE.includes(k));for(const q of A){q.gift_=q.gift;q.g=q.id=='foal'?'K':giftOf(q);const lf=REGIONS.find(R=>R.id==q.region).foods;q.fav=h32(q.id+'f')<.7?lf[Math.floor(h32(q.id+'g')*lf.length)]:all[Math.floor(h32(q.id+'h')*all.length)]}
  return A}
// how easily two horses get along: close natures do, and a little luck
export const suits=(a,b)=>{const d=Math.abs(a.spirit-b.spirit),k=[a.id,b.id].sort().join();return Math.max(.45,1.35-d*.13+(h32(k)-.5)*.5)};
export const STORY_HELP={thoroughbred:'Clear the machines from Long Strand first.',arabian:'Clear the Glass Dunes first.'};
