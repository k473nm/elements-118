(() => {
 const elements=window.ELEMENTS||[],details=window.ELEMENT_DETAILS||{};
 const $=id=>document.getElementById(id);
 const fa=n=>String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
 const norm=s=>String(s).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[\\u200c\\u200f\\u202a-\\u202e]/g,"").trim().toLowerCase();
 const byNumber=new Map(elements.map(e=>[e.number,e]));
 const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function mass(e){const n=parseFloat(String(e.mass).replace(/[\[\]]/g,""));return Number.isFinite(n)?n:null;}
 function selectOptions(){return elements.map(e=>'<option value="'+e.number+'">'+fa(e.number)+' · '+e.name+' ('+e.symbol+')</option>').join("");}
 $("compareA").innerHTML=selectOptions();$("compareB").innerHTML=selectOptions();$("compareA").value="1";$("compareB").value="8";
 const props=[
  ["جرم اتمی (u)",e=>mass(e)],
  ["چگالی (g/cm³)",e=>details[e.number]?.density],
  ["الکترونگاتیوی پاولینگ",e=>details[e.number]?.electronegativity],
  ["انرژی یونش نخست (kJ/mol)",e=>details[e.number]?.ionizationEnergies?.[0]],
  ["نقطهٔ ذوب (°C)",e=>Number.isFinite(details[e.number]?.meltingPointK)?details[e.number].meltingPointK-273.15:null],
  ["نقطهٔ جوش (°C)",e=>Number.isFinite(details[e.number]?.boilingPointK)?details[e.number].boilingPointK-273.15:null]
 ];
 function fmt(v){return v===null||v===undefined||!Number.isFinite(Number(v))?"داده موجود نیست":Number(v).toLocaleString("en-US",{maximumFractionDigits:4});}
 function renderCompare(){
  const a=byNumber.get(Number($("compareA").value)),b=byNumber.get(Number($("compareB").value));
  $("compareResult").innerHTML='<div class="compare-head"><span>ویژگی</span><span>'+escape(a.name)+' · '+a.symbol+'</span><span>'+escape(b.name)+' · '+b.symbol+'</span></div>'+props.map(([label,get])=>'<div class="compare-row"><span>'+label+'</span><b>'+fmt(get(a))+'</b><b>'+fmt(get(b))+'</b></div>').join("");
 }
 $("compareA").addEventListener("change",renderCompare);$("compareB").addEventListener("change",renderCompare);renderCompare();
 function parseFormula(formula){
  const s=formula.replace(/\s+/g,"");let i=0;
  function group(stop){
   const counts={};
   while(i<s.length&&s[i]!==stop){
    if(s[i]==="("){i++;const inner=group(")");if(s[i]!==")")throw Error("پرانتز بسته نشده است.");i++;const n=readNumber();Object.keys(inner).forEach(k=>counts[k]=(counts[k]||0)+inner[k]*n);}
    else if(/[A-Z]/.test(s[i])){let sym=s[i++];if(i<s.length&&/[a-z]/.test(s[i]))sym+=s[i++];if(!elements.some(e=>e.symbol===sym))throw Error("نماد عنصر «"+sym+"» در جدول پیدا نشد.");counts[sym]=(counts[sym]||0)+readNumber();}
    else throw Error("فرمول در بخش «"+s.slice(i)+"» قابل تشخیص نیست.");
   }
   return counts;
  }
  function readNumber(){const start=i;while(i<s.length&&/[0-9]/.test(s[i]))i++;return start===i?1:Number(s.slice(start,i));}
  if(!s)throw Error("ابتدا فرمول شیمیایی را وارد کن.");
  const result=group(null);if(i!==s.length)throw Error("ساختار فرمول کامل نیست.");return result;
 }
 function calculate(){
  try{
   const formula=$("formulaInput").value.trim(),counts=parseFormula(formula);let total=0;
   const parts=Object.entries(counts).map(([sym,n])=>{const el=elements.find(e=>e.symbol===sym),m=mass(el);if(m===null)throw Error("جرم اتمی "+sym+" در داده‌ها موجود نیست.");const sub=m*n;total+=sub;return '<span>'+sym+' × '+fa(n)+' = '+fmt(sub)+'</span>';});
   $("molarResult").innerHTML='<strong>جرم مولی تقریبی: '+fmt(total)+' g/mol</strong><div class="formula-breakdown">'+parts.join("")+'</div><small>برای عناصر دارای جرم اتمی داخل کروشه، از عدد جرمی نماینده استفاده شده است.</small>';
  }catch(err){$("molarResult").textContent=err.message;}
 }
 $("calculateMass").addEventListener("click",calculate);$("formulaInput").addEventListener("keydown",e=>{if(e.key==="Enter")calculate();});
 function findElement(q){
  const v=norm(q);
  if(!v)return null;
  if(/^\\d{1,3}$/.test(v)){const n=Number(v);if(n>=1&&n<=118)return byNumber.get(n)||null;}
  return elements.find(e=>norm(e.name)===v||norm(e.en)===v||norm(e.symbol)===v)||null;
 }
 function lookup(){
  const input=$("elementLookup"),output=$("electronResult");
  const e=findElement(input.value);
  if(!e){output.textContent="عنصری با این نام، نماد یا عدد اتمی پیدا نشد. مثلاً Fe، آهن یا ۲۶ را امتحان کن.";return;}
  const d=details[String(e.number)]||details[e.number]||{};
  const config=d.electronConfigurationSemantic||d.electronConfiguration;
  const shellText=Array.isArray(d.shells)&&d.shells.length?d.shells.map(fa).join("، "):"دادهٔ آرایش لایه‌ای موجود نیست";
  output.innerHTML='<strong>'+escape(e.name)+' ('+e.symbol+') · عدد اتمی '+fa(e.number)+'</strong><code dir="ltr">'+escape(config||"آرایش الکترونی در داده‌ها موجود نیست")+'</code><div>آرایش لایه‌ای: '+shellText+'</div><small>پیکربندی حالت پایه؛ برای برخی عناصر سنگین، مقدار ممکن است پیش‌بینی‌شده باشد.</small>';
 }
 $("lookupElement").addEventListener("click",lookup);$("elementLookup").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();lookup();}});
 const trendDefs={
  electronegativity:{get:e=>details[e.number]?.electronegativity,label:"الکترونگاتیوی"},
  ionization:{get:e=>details[e.number]?.ionizationEnergies?.[0],label:"انرژی یونش"},
  density:{get:e=>details[e.number]?.density,label:"چگالی"},
  melting:{get:e=>Number.isFinite(details[e.number]?.meltingPointK)?details[e.number].meltingPointK-273.15:null,label:"نقطهٔ ذوب"},
  boiling:{get:e=>Number.isFinite(details[e.number]?.boilingPointK)?details[e.number].boilingPointK-273.15:null,label:"نقطهٔ جوش"}
 };
 function renderTrend(){
  const def=trendDefs[$("trendProperty").value],values=elements.map(e=>def.get(e)).filter(v=>Number.isFinite(v)),min=Math.min(...values),max=Math.max(...values),range=max-min||1;
  $("trendGrid").innerHTML=elements.map(e=>{const v=def.get(e),valid=Number.isFinite(v),pct=valid?(v-min)/range:0,alpha=.12+pct*.78,row=e.period,col=e.group;return '<button class="trend-cell '+(valid?"":"unknown")+'" style="grid-column:'+col+';grid-row:'+row+';'+(valid?'background:rgba(55,217,239,'+alpha.toFixed(2)+')':'')+'" title="'+escape(e.name)+': '+(valid?fmt(v):"بدون داده")+'" aria-label="'+escape(e.name)+' '+(valid?fmt(v):"بدون داده")+'"><small>'+fa(e.number)+'</small><b>'+e.symbol+'</b></button>';}).join("");
 }
 $("trendProperty").addEventListener("change",renderTrend);renderTrend();
})();