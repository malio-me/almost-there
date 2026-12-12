// Bible §48. Copper is the accounting quantum in newly initialized worlds.
// Earlier campaigns deliberately remain unlabeled: no assumed exchange rate.
export const currencyUnit='copper';
export function moneyText(amount,unit){
 if(unit!==currencyUnit||!Number.isSafeInteger(amount))return amount;
 let n=Math.abs(amount),parts=[];
 for(const [label,value] of [['platinum',1000000],['gold',10000],['silver',100],['copper',1]]){
  const count=Math.floor(n/value);n%=value;if(count)parts.push(count+' '+label);
 }
 return (amount<0?'−':'')+(parts.join(' · ')||'0 copper');
}
export function monetaryRows(windows,unit){
 if(unit!==currencyUnit)return windows;
 const rows=rs=>rs.map(r=>{
  if(r.unit!=='coins'&&r.label!=='Coins'&&r.label!=='Treasury spent')return r;
  const n=typeof r.value==='string'&&/^[+-]?\d+$/.test(r.value)?Number(r.value):r.value;
  if(!Number.isSafeInteger(n))return r;
  const {unit:discard,...row}=r;return {...row,value:(typeof r.value==='string'&&r.value.startsWith('+')?'+':'')+moneyText(n,unit)};
 });
 return windows.map(w=>({...w,rows:rows(w.rows),...(w.sections?{sections:w.sections.map(section=>({...section,rows:rows(section.rows)}))}:{})}));
}
