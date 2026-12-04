(() => {
 const elements = window.ELEMENTS || [];
 const grid = document.getElementById("periodicGrid");
 const search = document.getElementById("searchInput");
 const count = document.getElementById("visibleCount");
 const filters = document.getElementById("filters");
 const empty = document.getElementById("detailEmpty");
 const detail = document.getElementById("detailCard");
 const randomButton=document.getElementById("randomElement");
 const clearButton=document.getElementById("clearSelection");
 const status=document.getElementById("tableStatus");
 let activeFilter = "all", selected = null, query = "";
 const categoryNames = {alkali:"فلز قلیایی",alkaline:"فلز قلیایی خاکی",transition:"فلز واسطه",post:"فلز پس‌واسطه",metalloid:"شبه‌فلز",nonmetal:"نافلز",noble:"گاز نجیب",lanthanoid:"لانتانید",actinoid:"اکتینید"};
 const classNames = {alkali:"cat-alkali",alkaline:"cat-alkaline",transition:"cat-transition",post:"cat-post",metalloid:"cat-metalloid",nonmetal:"cat-nonmetal",noble:"cat-noble",lanthanoid:"cat-lanthanoid",actinoid:"cat-actinoid"};
 const faNum = n => String(n).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
 const normalizeText = value => String(value).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/ي/g,"ی").replace(/ك/g,"ک").toLowerCase();
 function render(){
  grid.innerHTML = "";
  elements.forEach(el=>{
   const node = document.createElement("button");
   node.type="button"; node.className="element "+(classNames[el.category]||"cat-unknown");
   node.style.gridColumn=el.group; node.style.gridRow=el.period;
   node.dataset.number=el.number;
   node.innerHTML = '<span class="number">'+faNum(el.number)+'</span><span class="symbol">'+el.symbol+'</span><span class="name">'+el.name+'</span>';
   const matchesText = !query || [el.name,el.en,el.symbol,String(el.number)].some(v=>normalizeText(v).includes(query));
   const matchesFilter = activeFilter==="all" || el.category===activeFilter;
   if(!matchesText || !matchesFilter) node.classList.add("dimmed");
   if(selected===el.number) node.classList.add("selected");
   node.setAttribute("aria-label",el.name+" ("+el.en+"), "+el.symbol+", "+el.number);
   node.addEventListener("click",()=>selectElement(el));
   grid.appendChild(node);
  });
  const visible=elements.filter(el=>(!query||[el.name,el.en,el.symbol,String(el.number)].some(v=>normalizeText(v).includes(query)))&&(activeFilter==="all"||el.category===activeFilter)).length;
  count.textContent=faNum(visible);
  status.textContent=visible===0?"هیچ عنصری با این جست‌وجو پیدا نشد":faNum(visible)+" عنصر از "+faNum(elements.length)+" عنصر نمایش داده می‌شود";
 }
 function selectElement(el){
  selected=el.number; render(); empty.classList.add("hidden"); detail.classList.remove("hidden");
  detail.className="detail-card "+(classNames[el.category]||"cat-unknown");
  detail.innerHTML = '<div class="detail-identity"><div class="big-symbol">'+el.symbol+'</div><div class="big-number">عدد اتمی '+faNum(el.number)+'</div><div class="big-name">'+el.name+'</div></div><div class="detail-info"><h3>'+el.name+'</h3><div class="latin">'+el.en+'</div><p>عنصر <b>'+categoryNames[el.category]+'</b> در گروه '+faNum(el.group)+' و دورهٔ '+faNum(el.period)+' جدول تناوبی قرار دارد. جرم اتمی درج‌شده برای این عنصر: '+el.mass+' واحد جرم اتمی. در دمای اتاق، وضعیت فیزیکی آن '+el.state+' است.</p><div class="detail-facts"><div class="fact"><span>نماد شیمیایی</span><b>'+el.symbol+'</b></div><div class="fact"><span>عدد اتمی</span><b>'+faNum(el.number)+'</b></div><div class="fact"><span>تعداد پروتون</span><b>'+faNum(el.number)+'</b></div><div class="fact"><span>الکترون در اتم خنثی</span><b>'+faNum(el.number)+'</b></div><div class="fact"><span>جرم اتمی</span><b>'+el.mass+' u</b></div><div class="fact"><span>دسته‌بندی</span><b>'+categoryNames[el.category]+'</b></div><div class="fact"><span>گروه</span><b>'+faNum(el.group)+'</b></div><div class="fact"><span>دوره</span><b>'+faNum(el.period)+'</b></div><div class="fact"><span>وضعیت در دمای اتاق</span><b>'+el.state+'</b></div><div class="fact"><span>نام لاتین</span><b>'+el.en+'</b></div></div></div>';
  if(window.innerWidth<700) detail.scrollIntoView({behavior:"smooth",block:"center"});
 }
 randomButton.addEventListener("click",()=>{const el=elements[Math.floor(Math.random()*elements.length)];selectElement(el);});
 clearButton.addEventListener("click",()=>{selected=null;detail.classList.add("hidden");empty.classList.remove("hidden");render();});
 search.addEventListener("input",e=>{query=normalizeText(e.target.value.trim());render()});
 filters.addEventListener("click",e=>{const btn=e.target.closest("[data-filter]");if(!btn)return;activeFilter=btn.dataset.filter;filters.querySelectorAll("button").forEach(b=>{b.classList.toggle("active",b===btn);b.setAttribute("aria-pressed",String(b===btn))});render()});
 document.addEventListener("keydown",e=>{if(e.key==="/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();search.focus()}if(e.key==="Escape"){search.value="";query="";search.blur();render()}});
 render();
})();