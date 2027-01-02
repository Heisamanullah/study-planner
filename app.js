
{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const tm=s=>{if(!s)return 0;const[a,b]=s.split(':').map(Number);return a*60+(b||0)};
const ft=m=>{m=Math.round(m);return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
const clk=x=>{let m=typeof x==='number'?Math.round(x):tm(x);if(S&&S.profile&&is12()){let h=Math.floor(m/60)%24,mm=m%60;const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+pad(mm)+' '+ap}return ft(m)};
const ft12=m=>{m=Math.round(m);let h=Math.floor(m/60)%24,mm=m%60;const ap=h>=12?'pm':'am';h=h%12||12;return h+(mm?':'+pad(mm):'')+ap};
const di=d=>(d.getDay()+6)%7;
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const DAYL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const today=()=>ymd(new Date());
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const monday=(off=0)=>{const d=new Date();d.setHours(0,0,0,0);return addD(d,-di(d)+7*off)};
const daysBetween=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const hrs=m=>{const h=m/60;return (Math.round(h*10)/10).toString().replace(/\.0$/,'')+'h'};
const COLORS=['#0a8f55','#2257e0','#cf2f2a','#d99a00','#7a3fc4','#0b94ad','#6d9410','#e0417f','#8a4f2d','#4a6585','#9b1c6b'];
const freeCol=()=>COLORS.find(x=>!S.courses.some(c=>c.color===x))||COLORS[S.courses.length%COLORS.length];
/* courses saved with the first, duller set of colours get the matching new one */
const RECOL={'#2d6a4f':'#0a8f55','#3d5a80':'#2257e0','#b5654a':'#cf2f2a','#a07c2c':'#d99a00','#6d4c7d':'#7a3fc4','#2a7f86':'#0b94ad','#7a8b3a':'#6d9410','#9c4f6b':'#e0417f'};
const DIFF=['','Easy','Fair','Medium','Hard','Very hard'];
const CATS=['Homework','Assignment','Essay','Reading','Revision','Practical','Group project','Exam prep','Personal'];
/* notifications: a small card like a phone or Facebook notification. Long messages stay longer; tap × to close */
const toast=t=>{if(planAnim.on){planAnim.q=t;return}const e=$('#toast');if(!e)return;const ms=Math.min(9000,Math.max(3200,String(t).length*65));
 const ic=($('link[rel=icon]')||{}).href||'';e.innerHTML=`<span class="tic" aria-hidden="true"${/^data:image\/png;base64,[A-Za-z0-9+\/=]+$/.test(ic)?` style="background-image:url(${ic})"`:''}></span><span class="tbody"><span class="thd"><b>Dirasa</b><span>now</span></span><span class="tmsg">${esc(t)}</span></span><button type="button" class="tx" data-act="toast-x" aria-label="Dismiss">×</button>`;
 e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms)};

const UNI={
"Ghana":["University of Ghana","Kwame Nkrumah University of Science and Technology (KNUST)","University of Cape Coast","University of Education, Winneba","University for Development Studies","University of Mines and Technology","University of Health and Allied Sciences","University of Energy and Natural Resources","University of Professional Studies, Accra (UPSA)","Ghana Institute of Management and Public Administration (GIMPA)","Ghana Communication Technology University","Ashesi University","Academic City University College","Central University","Valley View University","Methodist University Ghana","Pentecost University","Lancaster University Ghana","Regent University College of Science and Technology","Wisconsin International University College","Accra Technical University","Kumasi Technical University","Takoradi Technical University","Ho Technical University","C. K. Tedam University of Technology and Applied Sciences","Simon Diedong Dombo University of Business and Integrated Development Studies","Akenten Appiah-Menka University of Skills Training and Entrepreneurial Development","University of Environment and Sustainable Development"],
"Nigeria":["University of Lagos","University of Ibadan","Obafemi Awolowo University","Ahmadu Bello University","University of Nigeria, Nsukka","University of Benin","University of Ilorin","University of Port Harcourt","Bayero University Kano","Nnamdi Azikiwe University","Lagos State University","Federal University of Technology, Akure","Federal University of Technology, Minna","Covenant University","Babcock University","Pan-Atlantic University","American University of Nigeria","Landmark University"],
"Kenya":["University of Nairobi","Kenyatta University","Moi University","Jomo Kenyatta University of Agriculture and Technology","Strathmore University","Egerton University","Maseno University","Technical University of Kenya","United States International University – Africa","Mount Kenya University"],
"South Africa":["University of Cape Town","University of the Witwatersrand","Stellenbosch University","University of Pretoria","University of Johannesburg","University of KwaZulu-Natal","Rhodes University","University of the Western Cape","North-West University","University of South Africa (UNISA)","Nelson Mandela University","Cape Peninsula University of Technology","Tshwane University of Technology"],
"Uganda":["Makerere University","Kyambogo University","Mbarara University of Science and Technology","Uganda Christian University","Gulu University","Kampala International University","Uganda Martyrs University","Busitema University"],
"Tanzania":["University of Dar es Salaam","Sokoine University of Agriculture","University of Dodoma","Muhimbili University of Health and Allied Sciences","Nelson Mandela African Institution of Science and Technology","Ardhi University","Mzumbe University","Open University of Tanzania"],
"Rwanda":["University of Rwanda","Carnegie Mellon University Africa","African Leadership University","University of Kigali","Adventist University of Central Africa"],
"Ethiopia":["Addis Ababa University","Jimma University","Bahir Dar University","Mekelle University","University of Gondar","Hawassa University","Haramaya University","Adama Science and Technology University"],
"Egypt":["Cairo University","Ain Shams University","Alexandria University","The American University in Cairo","Al-Azhar University","Mansoura University","Assiut University","Helwan University","Zagazig University","German University in Cairo"],
"Cameroon":["University of Yaoundé I","University of Buea","University of Douala","University of Dschang","University of Bamenda","University of Ngaoundéré","University of Maroua"],
"Côte d'Ivoire":["Université Félix Houphouët-Boigny","Université Alassane Ouattara","Institut National Polytechnique Félix Houphouët-Boigny"],
"Senegal":["Cheikh Anta Diop University","Gaston Berger University"],
"Togo":["University of Lomé","University of Kara"],
"Sierra Leone":["Fourah Bay College, University of Sierra Leone","Njala University"],
"Liberia":["University of Liberia","Cuttington University"],
"Zambia":["University of Zambia","Copperbelt University"],
"Zimbabwe":["University of Zimbabwe","National University of Science and Technology, Zimbabwe","Midlands State University"],
"India":["Indian Institute of Technology Bombay","Indian Institute of Technology Delhi","Indian Institute of Technology Madras","Indian Institute of Technology Kanpur","Indian Institute of Technology Kharagpur","Indian Institute of Science","University of Delhi","Jawaharlal Nehru University","Anna University","Banaras Hindu University","Jadavpur University","University of Mumbai","Manipal Academy of Higher Education","Vellore Institute of Technology","Amity University","BITS Pilani"],
"Pakistan":["National University of Sciences and Technology (NUST)","Lahore University of Management Sciences (LUMS)","Quaid-i-Azam University","University of the Punjab","COMSATS University Islamabad","FAST National University of Computer and Emerging Sciences","University of Karachi","Aga Khan University","University of Engineering and Technology, Lahore","Institute of Business Administration, Karachi"],
"Bangladesh":["University of Dhaka","Bangladesh University of Engineering and Technology","North South University","BRAC University","Jahangirnagar University","University of Chittagong","University of Rajshahi","Independent University, Bangladesh"],
"Malaysia":["University of Malaya","Universiti Kebangsaan Malaysia","Universiti Putra Malaysia","Universiti Sains Malaysia","Universiti Teknologi Malaysia","International Islamic University Malaysia","Taylor's University","Sunway University","Monash University Malaysia","Asia Pacific University of Technology & Innovation","UCSI University","Multimedia University"],
"Indonesia":["Universitas Indonesia","Institut Teknologi Bandung","Universitas Gadjah Mada","IPB University","Institut Teknologi Sepuluh Nopember","Universitas Airlangga","Universitas Padjadjaran","Universitas Brawijaya","Universitas Diponegoro","Binus University"],
"Philippines":["University of the Philippines Diliman","Ateneo de Manila University","De La Salle University","University of Santo Tomas","Mapúa University","Far Eastern University","University of San Carlos","Polytechnic University of the Philippines"],
"Turkey":["Middle East Technical University","Boğaziçi University","Istanbul Technical University","Koç University","Sabancı University","Bilkent University","Hacettepe University","Ankara University","Istanbul University","Ege University"],
"Saudi Arabia":["King Abdulaziz University","King Saud University","King Fahd University of Petroleum and Minerals","King Abdullah University of Science and Technology","Imam Abdulrahman Bin Faisal University","Umm Al-Qura University","Princess Nourah bint Abdulrahman University","Alfaisal University","Islamic University of Madinah"],
"United Arab Emirates":["Khalifa University","United Arab Emirates University","American University of Sharjah","University of Sharjah","New York University Abu Dhabi","Zayed University","American University in Dubai","Abu Dhabi University","Heriot-Watt University Dubai","University of Dubai"],
"United Kingdom":["University of Oxford","University of Cambridge","Imperial College London","University College London","King's College London","London School of Economics and Political Science","University of Edinburgh","University of Manchester","University of Bristol","University of Warwick","University of Glasgow","University of Birmingham","University of Leeds","University of Sheffield","University of Nottingham","University of Southampton","Durham University","Lancaster University","Queen Mary University of London","Coventry University"],
"United States":["Harvard University","Massachusetts Institute of Technology","Stanford University","University of California, Berkeley","University of California, Los Angeles","Princeton University","Yale University","Columbia University","University of Chicago","University of Michigan","New York University","Georgia Institute of Technology","University of Texas at Austin","University of Washington","Carnegie Mellon University","Cornell University","University of Pennsylvania","Purdue University","Arizona State University","Howard University"],
"Canada":["University of Toronto","University of British Columbia","McGill University","University of Waterloo","McMaster University","University of Alberta","University of Ottawa","Western University","Queen's University","University of Calgary","York University","Toronto Metropolitan University","Concordia University","Dalhousie University"],
"Australia":["University of Melbourne","University of Sydney","Australian National University","UNSW Sydney","University of Queensland","Monash University","University of Western Australia","University of Adelaide","University of Technology Sydney","RMIT University","Macquarie University","Deakin University"],
"Germany":["Technical University of Munich","Ludwig Maximilian University of Munich","Heidelberg University","Humboldt University of Berlin","Free University of Berlin","Technical University of Berlin","RWTH Aachen University","Karlsruhe Institute of Technology","University of Hamburg","University of Bonn","University of Freiburg","University of Göttingen"]};
const CITIES={"Accra":[5.6037,-0.187],"Kumasi":[6.6885,-1.6244],"Tamale":[9.4008,-0.8393],"Cape Coast":[5.1053,-1.2466],"Takoradi":[4.8845,-1.7554],"Ho":[6.6008,0.4713],"Lagos":[6.5244,3.3792],"Abuja":[9.0765,7.3986],"Kano":[12.0022,8.592],"Ibadan":[7.3775,3.947],"Nairobi":[-1.2921,36.8219],"Kampala":[0.3476,32.5825],"Dar es Salaam":[-6.7924,39.2083],"Kigali":[-1.9441,30.0619],"Addis Ababa":[9.03,38.74],"Johannesburg":[-26.2041,28.0473],"Cape Town":[-33.9249,18.4241],"Cairo":[30.0444,31.2357],"Dakar":[14.7167,-17.4677],"Abidjan":[5.36,-4.0083],"Lomé":[6.1256,1.2254],"Freetown":[8.4657,-13.2317],"Monrovia":[6.3156,-10.8074],"Lusaka":[-15.3875,28.3228],"Harare":[-17.8252,31.0335],"Yaoundé":[3.848,11.5021],"Mecca":[21.3891,39.8579],"Medina":[24.5247,39.5692],"Riyadh":[24.7136,46.6753],"Jeddah":[21.4858,39.1925],"Dubai":[25.2048,55.2708],"Abu Dhabi":[24.4539,54.3773],"Istanbul":[41.0082,28.9784],"Karachi":[24.8607,67.0011],"Lahore":[31.5204,74.3587],"Islamabad":[33.6844,73.0479],"Dhaka":[23.8103,90.4125],"Delhi":[28.7041,77.1025],"Mumbai":[19.076,72.8777],"Kuala Lumpur":[3.139,101.6869],"Jakarta":[-6.2088,106.8456],"Manila":[14.5995,120.9842],"London":[51.5072,-0.1276],"Manchester":[53.4808,-2.2426],"Birmingham":[52.4862,-1.8904],"New York":[40.7128,-74.006],"Chicago":[41.8781,-87.6298],"Houston":[29.7604,-95.3698],"Toronto":[43.6532,-79.3832],"Montreal":[45.5019,-73.5674],"Sydney":[-33.8688,151.2093],"Melbourne":[-37.8136,144.9631],"Berlin":[52.52,13.405],"Munich":[48.1351,11.582]};
const PROGS=["Computer Science","Information Technology","Software Engineering","Computer Engineering","Electrical and Electronic Engineering","Mechanical Engineering","Civil Engineering","Chemical Engineering","Mathematics","Statistics","Actuarial Science","Physics","Chemistry","Biochemistry","Biology","Medicine and Surgery","Nursing","Pharmacy","Medical Laboratory Science","Law","Economics","Accounting","Finance","Business Administration","Marketing","Human Resource Management","Political Science","Psychology","Sociology","Communication Studies","English","Architecture","Agriculture","Education"];
const SEMS=["Year 1 · Semester 1","Year 1 · Semester 2","Year 2 · Semester 1","Year 2 · Semester 2","Year 3 · Semester 1","Year 3 · Semester 2","Year 4 · Semester 1","Year 4 · Semester 2","Level 100 · First semester","Level 100 · Second semester","Level 200 · First semester","Level 200 · Second semester","Level 300 · First semester","Level 300 · Second semester","Level 400 · First semester","Level 400 · Second semester","Masters · Semester 1","Masters · Semester 2"];

function lvlOf(p){if(p.level)return p.level;const m=/Level\s*(\d)00/.exec(p.semester||'')||/Year\s*(\d)/.exec(p.semester||'');return m?String(Math.min(4,+m[1])*100):'100'}
function semOf(p){if(p.sem)return p.sem;return /Second|Semester 2/.test(p.semester||'')?'Second semester':'First semester'}
function levelSem(p){const L=lvlOf(p),M=semOf(p);return `<div class="two"><label>Level<select name="level">${['100','200','300','400'].map(v=>`<option value="${v}"${v===L?' selected':''}>Level ${v}</option>`).join('')}</select></label><label>Semester<select name="sem2">${['First semester','Second semester'].map(v=>`<option${v===M?' selected':''}>${v}</option>`).join('')}</select></label></div><p class="hint" style="margin:-4px 0 0">There are only two semesters in a year, and levels run from 100 to 400.</p>`}
function applyLevel(p,d){if(d.level){p.level=d.level;p.sem=d.sem2||'First semester';p.semester='Level '+p.level+' · '+p.sem}}
/* ---------- app language: built-in translations in /i18n/<code>.json, applied to the screen as it is drawn; what users type stays as typed ---------- */
const LANGS=[['en','English'],['fr','Français'],['es','Español'],['pt','Português'],['ar','العربية'],['ru','Русский'],['zh','中文'],['hi','हिन्दी'],['bn','বাংলা'],['ur','اردو'],['id','Bahasa Indonesia'],['tr','Türkçe'],['de','Deutsch'],['sw','Kiswahili'],['ha','Hausa'],['fa','فارسی'],['ja','日本語'],['ko','한국어'],['kk','Қазақша']];
const RTL=['ar','ur','fa'];
let LANG=(()=>{try{const v=localStorage.getItem('isp-lang');if(v&&LANGS.some(l=>l[0]===v))return v}catch(e){}const n=(navigator.languages||[navigator.language||'en']).map(x=>String(x).toLowerCase().split('-')[0]).find(x=>LANGS.some(l=>l[0]===x));return n||'en'})();
const LOC=()=>LANG==='zh'?'zh-CN':LANG==='uz'?'uz-Latn':LANG;
let TRD=null;const trDone=new WeakMap(),TSKIP=new Set(['SCRIPT','STYLE','TEXTAREA','CODE','NOSCRIPT']);
const TNUM=/\d{1,2}:\d{2}(?:\s?(?:am|pm))?|\d+(?:\.\d+)?/g;
let TRP=null;const trPat=()=>{if(TRP)return TRP;TRP=[];for(const k in TRD)if(k.includes('{s}')){const src='^'+k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{n\}/g,'(\\d+(?:[.:]\\d+)?(?:\\s?(?:am|pm))?)').replace(/\{s\}/g,'(.+?)')+'$';try{TRP.push([new RegExp(src),TRD[k]])}catch(e){}}return TRP};
function trOne(t){if(!TRD)return null;const k=String(t).replace(/\s+/g,' ').trim();if(!k||!/\p{L}/u.test(k))return null;let v=TRD[k];if(v)return v;
 const nums=[],kk=k.replace(TNUM,m=>{nums.push(m);return '{n}'});if(nums.length&&(v=TRD[kk])){let i=0;return v.replace(/\{(n|\d)\}/g,(m,x)=>x==='n'?nums[i++]||'':nums[+x-1]||'')}
 if(k.includes(' · ')){const a=k.split(' · '),b=a.map(x=>trOne(x)||x);if(b.some((x,i)=>x!==a[i]))return b.join(' · ')}
 const m=k.match(/^(\S+)(\s+[\d{].*)$/);if(m&&TRD[m[1]])return TRD[m[1]]+m[2];
 for(const [rx,tv] of trPat()){const g=k.match(rx);if(g){const vals=g.slice(1);let i=0;return tv.replace(/\{([ns]|\d)\}/g,(m,x)=>/\d/.test(x)?vals[+x-1]||'':vals[i++]||'')}}
 if(window.__trMiss)window.__trMiss.add(k);return null}
function trNode(n){if(n.nodeType===3){const p=n.parentNode;if(!p||TSKIP.has(p.nodeName)||(p.closest&&p.closest('[data-nt]')))return;const cur=n.nodeValue;if(trDone.get(n)===cur)return;const v=trOne(cur);let nv=cur;if(v!=null){nv=cur.match(/^\s*/)[0]+v+cur.match(/\s*$/)[0]}trDone.set(n,nv);if(nv!==cur)n.nodeValue=nv}
 else if(n.nodeType===1){if(TSKIP.has(n.nodeName)||n.hasAttribute('data-nt'))return;for(const a of ['placeholder','title','aria-label']){const x=n.getAttribute(a);if(x){const v=trOne(x);if(v&&v!==x)n.setAttribute(a,v)}}n.childNodes.forEach(trNode)}}
let trObs=null;
function trStart(){if(!TRD||!document.body)return;trNode(document.body);if(trObs)return;trObs=new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(trNode);else trNode(m.target)}});trObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']})}
function langInit(){const h=document.documentElement;h.lang=LANG;h.dir=RTL.includes(LANG)?'rtl':'ltr';if(RTL.includes(LANG)){const st=document.createElement('style');st.textContent='[dir=rtl] :is(small,.t,.next p,.rvt b,.rvt span,.cap,.muted small,.pill){unicode-bidi:plaintext}';(document.head||h).appendChild(st)}if(LANG==='en')return;fetch('/i18n/'+LANG+'.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;TRD=j;trStart();const t=trOne(document.title);if(t)document.title=t}).catch(()=>{})}
function setLang(l){if(!LANGS.some(x=>x[0]===l)||l===LANG)return;try{localStorage.setItem('isp-lang',l)}catch(e){}if(S&&S.profile){S.profile.lang=l;try{save()}catch(e){}}setTimeout(()=>location.reload(),150)}
const langSelect=(nm,cls)=>`<select name="${nm}" class="${cls||''}" data-nt aria-label="Language">${LANGS.map(([k,n])=>`<option value="${k}"${k===LANG?' selected':''}>${n}</option>`).join('')}</select>`;
langInit();
/* every country, with its universities from the open university-domains-list (Hipo) dataset, served as /unis.json and loaded only when needed */
const CCODES='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ');
const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019`]/g,"'").toLowerCase().trim();
const CALIAS={'russian federation':'RU','turkey':'TR','turkiye':'TR','ivory coast':'CI',"cote d'ivoire":'CI','swaziland':'SZ','eswatini':'SZ','czech republic':'CZ','czechia':'CZ','usa':'US','united states of america':'US','us':'US','uk':'GB','great britain':'GB','england':'GB','scotland':'GB','wales':'GB','south korea':'KR','korea':'KR','korea, republic of':'KR','north korea':'KP','viet nam':'VN','vietnam':'VN','iran':'IR','syria':'SY','laos':'LA','tanzania':'TZ','bolivia':'BO','venezuela':'VE','moldova':'MD','palestine':'PS','macedonia':'MK','north macedonia':'MK','burma':'MM','myanmar':'MM','cape verde':'CV','cabo verde':'CV','dr congo':'CD','drc':'CD','congo-kinshasa':'CD','democratic republic of the congo':'CD','congo-brazzaville':'CG','republic of the congo':'CG','holland':'NL','uae':'AE','emirates':'AE','taiwan':'TW','hong kong':'HK','macau':'MO','macao':'MO','brunei':'BN','gambia':'GM','the gambia':'GM','bahamas':'BS','the bahamas':'BS','vatican':'VA','kyrgyz republic':'KG','kazakstan':'KZ'};
const CNL=(()=>{const m={};if(LANG==='en')return m;let dn=null;try{dn=new Intl.DisplayNames([LOC(),'en'],{type:'region'})}catch(e){}if(dn)CCODES.forEach(c=>{try{const n=dn.of(c);if(n&&n!==c)m[c]=n.replace(/\u2019/g,"'")}catch(e){}});return m})();
const CNAMES=(()=>{let dn=null;try{dn=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}const m={};CCODES.forEach(c=>{let n='';try{n=dn?dn.of(c):''}catch(e){}m[c]=(n&&n!==c?n:c).replace(/\u2019/g,"'")});return m})();
function ccOf(name){const f=fold(name);if(!f)return '';if(CALIAS[f])return CALIAS[f];const c=CCODES.find(c=>fold(CNAMES[c])===f||(CNL[c]&&fold(CNL[c])===f));if(c)return c;const u=f.toUpperCase();return CCODES.includes(u)?u:''}
function countryList(){const L=CCODES.map(c=>CNL[c]||CNAMES[c]).filter(n=>n.length>2);Object.keys(UNI).forEach(k=>{if(!ccOf(k))L.push(k)});return [...new Set(L)].sort((a,b)=>a.localeCompare(b))}
let UNIW=null,uniLoad=null;
function loadUnis(){if(UNIW)return Promise.resolve(UNIW);if(!uniLoad)uniLoad=fetch('/unis.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{UNIW=j;const a=document.activeElement;if(a&&a.dataset&&a.dataset.cb==='uni')cbShow(a,!a.value);return j}).catch(()=>{uniLoad=null;return null});return uniLoad}
const ukey=x=>fold(x).replace(/\([^)]*\)/g,'').replace(/^the /,'').replace(/[^a-z0-9]+/g,'');
function unisFor(country){const c=ccOf(country);const k=Object.keys(UNI).find(x=>fold(x)===fold(country)||(c&&ccOf(x)===c));const cur=k?UNI[k]:[];const seen=new Set(cur.map(ukey));const more=(c&&UNIW&&UNIW[c]||[]).filter(n=>{const q=ukey(n);if(!q||seen.has(q))return false;seen.add(q);return true}).sort((a,b)=>a.localeCompare(b));return cur.concat(more)}
function countryLabel(country){const c=ccOf(country);return c?(CNL[c]||CNAMES[c]):String(country||'').trim()}
function cbList(key,inp){if(key==='country')return countryList();if(key==='city')return Object.keys(CITIES).sort();if(key==='prog')return PROGS;if(key==='sem')return SEMS;
 if(key==='slen')return SLENS.map(durText);if(key==='blen')return BLENS.map(durText);if(key==='course')return S.courses.map(cLab);if(key==='uni'){const f=inp.form,cv=f&&f.country?f.country.value.trim():'';if(cv)return unisFor(cv);return [].concat(...Object.values(UNI)).sort((a,b)=>a.localeCompare(b))}return[]}
const cb=(name,key,val,ph)=>`<div class="cb"><input name="${name}" data-cb="${key}" value="${esc(val||'')}" placeholder="${esc(ph||'Type or pick from the list')}" autocomplete="off" role="combobox" aria-expanded="false"><button type="button" class="cbt" data-act="cbopen" tabindex="-1" aria-label="Show options">▾</button><div class="cbl" role="listbox" hidden></div></div>`;
let cbAct=-1;
function cbShow(inp,all){const box=inp.parentNode.querySelector('.cbl'),q=all?'':fold(inp.value);if(inp.dataset.cb==='uni'||inp.dataset.cb==='country')loadUnis();let L=cbList(inp.dataset.cb,inp);if(q){const st=L.filter(x=>fold(x).startsWith(q)),inn=L.filter(x=>!fold(x).startsWith(q)&&fold(x).includes(q));L=st.concat(inn)}
 if(inp.dataset.cb==='uni'&&!L.length&&!q)L=[];cbAct=-1;
 box.innerHTML=L.length?L.slice(0,80).map(x=>`<button type="button" class="cbo" data-act="cbpick" tabindex="-1">${esc(x)}</button>`).join(''):`<p class="cbe">${q?'No match. Keep typing to use your own.':'Nothing to pick yet.'}</p>`;
 if(inp.dataset.cb==='uni'){const f=inp.form,cv=f&&f.country?f.country.value.trim():'';const n=cv?unisFor(cv).length:0;box.insertAdjacentHTML('afterbegin',`<p class="cbh">${!cv?'Choose your country first to see its universities':!UNIW&&uniLoad?'Loading universities in '+esc(countryLabel(cv))+'…':n?n+(n===1?' university':' universities')+' in '+esc(countryLabel(cv))+(n>80&&!q?'. Type to search':''):'No list for '+esc(countryLabel(cv))+' yet. Type your university\'s name'}</p>`)}
 box.hidden=false;inp.setAttribute('aria-expanded','true')}
function cbHide(inp){const box=inp&&inp.parentNode.querySelector('.cbl');if(box){box.hidden=true;inp.setAttribute('aria-expanded','false')}}
document.addEventListener('focusin',e=>{if(e.target.dataset&&e.target.dataset.cb)cbShow(e.target,true)});
document.addEventListener('focusout',e=>{if(e.target.dataset&&e.target.dataset.cb){const t=e.target;setTimeout(()=>{if(!t.parentNode.contains(document.activeElement))cbHide(t)},180)}});
document.addEventListener('keydown',e=>{const t=e.target;if(!(t.dataset&&t.dataset.cb))return;const box=t.parentNode.querySelector('.cbl'),os=[...box.querySelectorAll('.cbo')];
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(box.hidden)cbShow(t,true);cbAct=Math.max(0,Math.min(os.length-1,cbAct+(e.key==='ArrowDown'?1:-1)));os.forEach((o,i)=>o.classList.toggle('on',i===cbAct));os[cbAct]&&os[cbAct].scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'&&!box.hidden&&os[cbAct]){e.preventDefault();cbSet(t,os[cbAct].textContent)}else if(e.key==='Escape'){cbHide(t)}});
function cbSet(inp,v){inp.value=v;cbHide(inp);inp.dispatchEvent(new Event('input',{bubbles:true}));if(inp.dataset.cb==='country'){loadUnis();const u=inp.form&&inp.form.uni;if(u&&u.value&&UNIW&&!unisFor(v).includes(u.value))u.value=''}}
/* ---------- state ---------- */
/* ---------- cloud accounts: one planner per email, opened with a PIN ---------- */
const FBCFG={apiKey:'AIzaSyBB2dPcnxdR2Ol0qpsDSi3W7MWUB2751dY',authDomain:'dirasa-f0586.firebaseapp.com',projectId:'dirasa-f0586',appId:'1:467483411150:web:83909577ed103c13ae469f'};
const CLOUD=!(window.claude&&window.claude.use);const AU={ready:false,user:null,mode:(()=>{try{if(localStorage.getItem('isp2-known'))return 'in';for(let i=0;i<localStorage.length;i++)if((localStorage.key(i)||'').startsWith('isp2:'))return 'in'}catch(e){}return 'up'})(),busy:false,fail:false,synced:0};
const KEY2='isp2:';let CUR=null;try{CUR=localStorage.getItem('isp2-current')}catch(e){}
const blank=()=>({v:2,updatedAt:0,onboarded:false,setupStep:0,
 profile:{email:'',name:'',uni:'',semester:'',country:'',programme:'',wake:'06:30',sleep:'23:00',weeklyHours:20,sessionLen:60,breakLen:15,maxConsec:2,energy:'morning afternoon evening',studyDays:[1,1,1,1,1,1,0],meals:true,mode:'hybrid',
  factors:{weight:25,difficulty:20,confidence:15,deadline:20,exam:20},religion:'none',prayers:'on',clock:'12',leisure:{hours:0,items:[]},
  prayer:{city:'Accra',lat:5.6037,lng:-0.187,method:'MWL',asr:'standard',buffer:20},dailyMax:5},
 courses:[],lectures:[],routines:[],tasks:[],sessions:[],focus:[]});
let S=blank();
/* saved data can arrive from a backup or an import link, so every field that goes into the page unescaped is forced back to the shape the app itself writes */
function cleanState(o){return tidyCourses(cleanState0(o))}
function cleanState0(o){const ID=/^[\w.-]{1,64}$/,COL=/^#[0-9a-f]{3,8}$/i,DATE=/^\d{4}-\d{2}-\d{2}$/,TIME=/^\d{1,2}:\d{2}$/,IMG=/^data:image\/(png|jpe?g|webp|gif);base64,[a-z0-9+\/=]+$/i;
 const fix=(v,k)=>{if(Array.isArray(v))return v.map(x=>fix(x,k));if(v&&typeof v==='object'){const out={};for(const kk in v){if(kk==='__proto__'||kk==='constructor'||kk==='prototype')continue;out[kk]=fix(v[kk],kk)}return out}
  const NUM=/^(weight|difficulty|confidence|credits|est|spent|planned|actual|day|weeklyHours|sessionLen|breakLen|maxConsec|dailyMax|hours|lat|lng|buffer|cycles|updatedAt|setupStep|priority)$/;
  if(NUM.test(k)&&typeof v!=='boolean'&&v!==null&&v!==''){const n=Number(v);return isFinite(n)?n:0}
  if(k==='days'&&typeof v==='number')return v;
  if(typeof v!=='string')return typeof v==='number'?(isFinite(v)?v:0):v;
  if(/^(id|courseId|taskId|sessionId|leisureId)$/.test(k))return ID.test(v)?v:v.replace(/[^\w.-]/g,'').slice(0,64);
  if(/^(color|c)$/.test(k))return COL.test(v)?RECOL[v.toLowerCase()]||v:'#6b7c86';
  if(/^(date|due|exam|created)$/.test(k))return DATE.test(v)?v:'';
  if(/^(start|end|wake|sleep)$/.test(k))return TIME.test(v)?v:'00:00';
  if(k==='photo')return IMG.test(v)&&v.length<400000?v:'';
  if(/^(kind|cat|type|when|status|clock|bg|bg2|level|sem2|mode|energy|religion|prayers|priority|semKey|gender)$/.test(k))return v.replace(/[^\w .&\/-]/g,'').slice(0,40);
  return v};
 return fix(o&&typeof o==='object'?o:{},'')}
function loadFor(email){S=blank();try{const raw=localStorage.getItem(KEY2+email);if(raw){const o=cleanState(JSON.parse(raw));S=Object.assign(blank(),o);S.profile=Object.assign(blank().profile,o.profile)}}catch(e){}S.profile.email=email}
if(CUR&&!CLOUD)loadFor(CUR);
let db=null,dbDoc=null,saveT=null;
let DEMO=false;
function save(){if(DEMO||!S.profile.email)return;S.updatedAt=Date.now();try{localStorage.setItem(KEY2+S.profile.email,JSON.stringify(S));localStorage.setItem('isp2-current',S.profile.email)}catch(e){}
 clearTimeout(saveT);saveT=setTimeout(()=>{if(dbDoc)dbDoc.set(JSON.parse(JSON.stringify(S))).catch(()=>{});if(cloudOn())cloudPut(AU.user,S).catch(()=>{})},900)}
function cloudOn(){return CLOUD&&!DEMO&&!AU.del&&AU.user&&AU.user.emailVerified&&S.profile.email===(AU.user.email||'').toLowerCase()}
function fbAuth(){if(fbAuth.p)return fbAuth.p;return fbAuth.p=(async()=>{const r=await (async()=>{const b='https://www.gstatic.com/firebasejs/13.5.0/';const [A,U]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js')]);const auth=U.getAuth(A.initializeApp(FBCFG));return {auth,U}})();fbAuth.v=r;return r})()}
const FSURL='https://firestore.googleapis.com/v1/projects/dirasa-f0586/databases/(default)/documents/planners/';
async function cloudGet(u){const t=await u.getIdToken();const r=await fetch(FSURL+encodeURIComponent(u.uid),{headers:{Authorization:'Bearer '+t}});if(r.status===404)return null;if(!r.ok)throw new Error('cloud '+r.status);const f=(await r.json()).fields||{};return {data:f.data&&f.data.stringValue,updatedAt:+((f.updatedAt&&(f.updatedAt.integerValue||f.updatedAt.doubleValue))||0)}}
async function cloudPut(u,st){const snap=JSON.parse(JSON.stringify(st)),t=await u.getIdToken();const r=await fetch(FSURL+encodeURIComponent(u.uid),{method:'PATCH',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({fields:{data:{stringValue:JSON.stringify(snap)},updatedAt:{integerValue:String(Math.round(snap.updatedAt||Date.now()))},email:{stringValue:u.email}}})});if(!r.ok)throw new Error('cloud '+r.status);AU.synced=Math.max(AU.synced,snap.updatedAt||0)}
async function cloudDel(u){const t=await u.getIdToken();const r=await fetch(FSURL+encodeURIComponent(u.uid),{method:'DELETE',headers:{Authorization:'Bearer '+t}});if(!r.ok&&r.status!==404)throw new Error('cloud '+r.status)}
async function openPlanner(u){const em=(u.email||'').toLowerCase();try{localStorage.setItem('isp2-known','1')}catch(e){}setTimeout(()=>{try{const pl=S.profile&&S.profile.lang;if(pl&&pl!==LANG&&!localStorage.getItem('isp-lang')&&LANGS.some(x=>x[0]===pl)){localStorage.setItem('isp-lang',pl);location.reload()}}catch(e){}},2500);DEMO=false;loadFor(em);let cl=null,off=false;try{cl=await cloudGet(u)}catch(e){off=true}
 let o=null;if(cl&&cl.data){try{o=cleanState(JSON.parse(cl.data))}catch(e){}}
 if(o&&(o.updatedAt||0)>=(S.updatedAt||0)){S=Object.assign(blank(),o);S.profile=Object.assign(blank().profile,o.profile);S.profile.email=em;try{localStorage.setItem(KEY2+em,JSON.stringify(S))}catch(e){}AU.synced=o.updatedAt||0}
 else if(!off&&(!cl||(S.updatedAt||0)>0)){if(!S.updatedAt)S.updatedAt=Date.now();try{localStorage.setItem(KEY2+em,JSON.stringify(S))}catch(e){}cloudPut(u,S).catch(()=>{})}
 try{localStorage.setItem('isp2-current',em)}catch(e){}if(off)toast('Offline: showing the copy saved on this device')}
function authMsg(e){const c=(e&&e.code)||'';return /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)?'That email and password don\'t match. New to Dirasa? Tap Sign up. Forgot it? Tap Forgot password.':/too-many-requests/.test(c)?'Too many tries. Wait a few minutes, or reset your password.':/email-already-in-use/.test(c)?'That email already has an account. Sign in instead.':/invalid-email/.test(c)?'Check your email address.':/weak-password/.test(c)?'Use at least 8 characters for your password.':/network/.test(c)?'No connection. Check your internet and try again.':'Something went wrong. Please try again.'}
if(CLOUD)fbAuth().then(({auth,U})=>{U.onAuthStateChanged(auth,async u=>{AU.user=u;if(u&&!u.emailVerified){try{await u.reload()}catch(e){}}if(u&&u.emailVerified&&!DEMO)await openPlanner(u);else if(u&&!DEMO){loadFor((u.email||'').toLowerCase());verifyWatch()}else if(!u&&!DEMO){S=blank()}AU.ready=true;AU.busy=false;render()})}).catch(()=>{AU.ready=true;AU.fail=true;render()});
addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!cloudOn())return;cloudGet(AU.user).then(cl=>{if(!cl||!cl.data||cl.updatedAt<=(S.updatedAt||0))return;const o=cleanState(JSON.parse(cl.data));const em=S.profile.email;S=Object.assign(blank(),o);S.profile=Object.assign(blank().profile,o.profile);S.profile.email=em;AU.synced=cl.updatedAt;try{localStorage.setItem(KEY2+em,JSON.stringify(S))}catch(e){}if(!document.querySelector('#sheet.open'))render()}).catch(()=>{})});
const C=id=>S.courses.find(c=>c.id===id);
const T=id=>S.tasks.find(t=>t.id===id);

/* ---------- prayer times (PrayTimes-style calculation) ---------- */
const dtr=d=>d*Math.PI/180,rtd=r=>r*180/Math.PI;
const dsin=d=>Math.sin(dtr(d)),dcos=d=>Math.cos(dtr(d)),dtan=d=>Math.tan(dtr(d));
const darcsin=x=>rtd(Math.asin(x)),darccos=x=>rtd(Math.acos(Math.max(-1,Math.min(1,x)))),darctan2=(y,x)=>rtd(Math.atan2(y,x)),darccot=x=>rtd(Math.atan(1/x));
const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
const METHODS={MWL:{n:'Muslim World League',f:18,i:17},ISNA:{n:'ISNA (North America)',f:15,i:15},Egypt:{n:'Egyptian Authority',f:19.5,i:17.5},Makkah:{n:'Umm al-Qura, Makkah',f:18.5,i:'90min'},Karachi:{n:'Karachi',f:18,i:18},Jafari:{n:"Shia Ithna Ashari (Ja'fari)",f:16,i:14,m:4}};
function sunPos(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*dsin(g)+.02*dsin(2*g),360),e=23.439-.00000036*D;
 const RA=darctan2(dcos(e)*dsin(L),dcos(L))/15;return{decl:darcsin(dsin(e)*dsin(L)),eqt:q/15-fix(RA,24)}}
function prayerTimes(date,P){const y=date.getFullYear(),m=date.getMonth()+1,d=date.getDate();
 let Y=y,M=m;if(M<=2){Y-=1;M+=12}const A=Math.floor(Y/100),B=2-A+Math.floor(A/4);
 const jd=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5-P.lng/(15*24);
 const tz=-date.getTimezoneOffset()/60,meth=METHODS[P.method]||METHODS.MWL;
 const mid=t=>fix(12-sunPos(jd+t).eqt,24);
 const ang=(a,t,ccw)=>{const dc=sunPos(jd+t).decl,n=mid(t),T=darccos((-dsin(a)-dsin(dc)*dsin(P.lat))/(dcos(dc)*dcos(P.lat)))/15;return n+(ccw?-T:T)};
 const asrF=P.asr==='hanafi'?2:1;
 const asr=t=>{const dc=sunPos(jd+t).decl;return ang(-darccot(asrF+dtan(Math.abs(P.lat-dc))),t)};
 const adj=h=>(h+tz-P.lng/15)*60;
 const r={Fajr:adj(ang(meth.f,5/24,true)),Sunrise:adj(ang(.833,6/24,true)),Dhuhr:adj(mid(12/24))+1,Asr:adj(asr(13/24)),Maghrib:adj(ang(meth.m||.833,18/24))};
 r.Isha=meth.i==='90min'?r.Maghrib+90:adj(ang(meth.i,18/24));return r}
const PRAYERS=['Fajr','Dhuhr','Asr','Maghrib','Isha'];

/* ---------- day items ---------- */
function dayBusy(date,{skipSessions}={}){const ds=ymd(date),dIdx=di(date),p=S.profile,out=[];
 S.lectures.filter(l=>l.day===dIdx).forEach(l=>{const c=C(l.courseId);out.push({kind:'lecture',id:l.id,start:tm(l.start),end:tm(l.end),title:(c?cLab(c):l.title||'Lecture'),sub:(l.type||'Lecture')+(l.group?' · Group '+l.group:'')+(l.venue?' · '+l.venue:'')+(l.lecturer?' · '+l.lecturer:''),color:c?c.color:'#6b6560',fixed:1})});
 S.routines.filter(r=>r.days.includes(dIdx)).forEach(r=>out.push({kind:'routine',id:r.id,start:tm(r.start),end:tm(r.end),title:r.label,sub:'Weekly activity',fixed:1}));
 if(prays(p)){const pt=prayerTimes(date,p.prayer);PRAYERS.forEach(n=>{const len=(n==='Dhuhr'&&dIdx===4)?60:p.prayer.buffer;out.push({kind:'prayer',start:pt[n],end:pt[n]+len,title:n==='Dhuhr'&&dIdx===4?"Jumu'ah":n,sub:'',fixed:1})})}
 if(p.meals){out.push({kind:'meal',start:750,end:795,title:'Lunch',fixed:1});out.push({kind:'meal',start:1140,end:1185,title:'Dinner',fixed:1})}
 if(!skipSessions)S.sessions.filter(s=>s.date===ds).forEach(s=>{if(s.kind==='leisure'){const x=LI(s.leisureId);out.push({kind:'session',leisure:1,id:s.id,start:tm(s.start),end:tm(s.end),title:x?x.name:'Free time',sub:'Free time',color:'#d9921f',locked:s.locked,status:s.status});return}const c=C(s.courseId),t=T(s.taskId);out.push({kind:'session',id:s.id,start:tm(s.start),end:tm(s.end),title:(c?c.name:'Study'),sub:t?t.title:(s.kind==='revision'?'Revision':'Study block'),color:c?c.color:'#2d6a4f',locked:s.locked,status:s.status})});
 return out.sort((a,b)=>a.start-b.start)}

/* ---------- scheduling engine ---------- */
function scores(fromDate){const f=S.profile.factors,ft0=Object.values(f).reduce((a,b)=>a+b,0)||1,tw=S.courses.reduce((a,c)=>a+(+c.weight||0),0)||1,td=ymd(fromDate);
 const raw=S.courses.map(c=>{
  const w=(+c.weight||0)/tw,d=(+c.difficulty||3)/5,cf=1-((+c.confidence||3)-1)/4;
  const pend=S.tasks.filter(t=>t.courseId===c.id&&t.status!=='done'&&t.due&&t.due>=td);
  let dl=0;pend.forEach(t=>{const days=Math.max(1,daysBetween(td,t.due)),rem=Math.max(0,(+t.est||1)-(+t.spent||0));if(days<=14)dl+=rem/days});
  let ex=0;if(c.exam&&c.exam>=td){const dd=daysBetween(td,c.exam);if(dd<=28)ex=1-dd/28}
  return{c,parts:{weight:w,difficulty:d,confidence:cf,deadline:Math.min(1,dl/2),exam:ex}}});
 const maxes={};['weight','difficulty','confidence','deadline','exam'].forEach(k=>maxes[k]=Math.max(...raw.map(r=>r.parts[k]),0)||1);
 return raw.map(r=>{let s=0;for(const k in maxes)s+=(f[k]/ft0)*(r.parts[k]/maxes[k]);return{c:r.c,s:Math.max(s,.04)}})}
function allocation(hours,fromDate=new Date()){const sc=scores(fromDate),tot=sc.reduce((a,b)=>a+b.s,0)||1;
 let rows=sc.map(x=>({c:x.c,h:Math.round(hours*x.s/tot*2)/2}));
 const diff=hours-rows.reduce((a,b)=>a+b.h,0);if(rows.length&&diff){rows.sort((a,b)=>b.h-a.h);rows[0].h=Math.max(0,rows[0].h+diff)}
 return rows.sort((a,b)=>b.h-a.h)}
/* bedtime after midnight (e.g. 00:30) means the day runs to the end of the evening, not to half past midnight that morning */
function is12(){const p=S&&S.profile;return!p||!p.clockV||p.clock!=='24'}
function bedMin(p){p=p||S.profile;const w=tm(p.wake),z=tm(p.sleep);return z<=w?1440:z}
function freeSlots(date,taken){const p=S.profile,L=+p.sessionLen,B=+p.breakLen,maxC=+p.maxConsec;
 let lo=tm(p.wake)+30,hi=bedMin(p)-30;if(ymd(date)===today()&&!freeSlots.all)lo=Math.max(lo,Math.ceil((nowMin()+10)/15)*15);
 const busy=dayBusy(date,{skipSessions:true}).concat(taken).map(b=>b.kind==='prayer'?[b.start-10,b.end+5]:[b.start,b.end]).sort((a,b)=>a[0]-b[0]);
 const up5=x=>Math.ceil(x/5)*5,dn5=x=>Math.floor(x/5)*5;
 const free=[];let cur=lo;for(const[s,e]of busy){if(s>cur)free.push([up5(cur),dn5(Math.min(s,hi))]);cur=Math.max(cur,e)}if(cur<hi)free.push([up5(cur),dn5(hi)]);
 const slots=[];for(const[a,b]of free){let t=a,run=0;while(b-t>=30){const len=Math.min(L,b-t);slots.push({start:t,end:t+len});run++;t+=len+(run>=maxC?Math.max(30,B*2):B);if(run>=maxC)run=0}}
 return slots}
/* study times: any mix of morning (before 12), afternoon (12–5) and evening (after 5) */
const PERIODS=[['morning','Morning','before 12 pm'],['afternoon','Afternoon','12 pm – 5 pm'],['evening','Evening','after 5 pm']];
function periodOf(m){return m<720?'morning':m<1020?'afternoon':'evening'}
function periodsOf(p){p=p||S.profile;if(!p.perV)return PERIODS.map(x=>x[0]);const e=String(p.energy||'').toLowerCase();const o=PERIODS.map(x=>x[0]).filter(x=>e.includes(x));return o.length?o:PERIODS.map(x=>x[0])}
function periodsText(p){const o=periodsOf(p);return o.length===3?'any time of day':o.length===2?'in the '+o[0]+' and '+o[1]:'in the '+o[0]}
function periodPick(p,name){const on=periodsOf(p);return `<div class="perpick" role="group" aria-label="Study times">${PERIODS.map(([k,l,h])=>`<label class="perchip"><input type="checkbox" name="${name}_${k}"${on.includes(k)?' checked':''}><span><b>${l}</b><small>${h}</small></span></label>`).join('')}</div><style>.perpick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:6px}.perchip{display:flex!important;flex-direction:row!important;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;cursor:pointer;font-weight:400}.perchip span{display:flex;flex-direction:column}.perchip small{color:var(--mute);font-size:12px}.perchip:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}@media(max-width:520px){.perpick{grid-template-columns:1fr}}</style>`}
/* free time in setup: hours a week and the kinds of things you enjoy; names, weights and times can be changed later in Profile */
function leisDaily(L){return L&&L.daily!=null?+L.daily:Math.round((+(L&&L.hours)||0)/7*2)/2}
function setupLeisure(p){const L=p.leisure||{hours:0,items:[]},has=k=>(L.items||[]).some(x=>x.kind===k);return `<div class="f" style="margin-top:6px"><span style="font-weight:600">Free time <span class="cap" style="font-weight:400">(optional)</span></span><span class="cap">Hobbies and fun get their own time too, placed around your classes and study.</span>
 <label style="max-width:300px">Free-time hours per day<input type="number" name="lh" min="0" max="12" step="0.5" value="${leisDaily(L)}"><small class="muted" style="font-weight:400">For example 1.5 = an hour and a half each day.</small></label>
 <div class="leispick">${LEIS_KINDS.filter(k=>k!=='Other').map((k,i)=>`<label class="pill"><input type="checkbox" name="lk_${i}"${has(k)?' checked':''}>${k}</label>`).join('')}</div>
 <label>Something else? <span class="cap" style="font-weight:400">(optional)</span><input name="lother" value="${esc((L.items||[]).filter(x=>x.kind==='Other').map(x=>x.name).join(', '))}" placeholder="e.g. Football, Netflix, Gym" maxlength="120"><small class="muted" style="font-weight:400">Separate several with commas. Leave it empty if there's nothing else.</small></label>
 <span class="cap">You can rename them, set weights and choose evenings or weekends later in Profile, under Free time.</span></div><style>.leispick{display:flex;flex-wrap:wrap;gap:8px}</style>`}
function readSetupLeisure(p,d){const L=p.leisure=p.leisure||{hours:0,items:[]};L.items=L.items||[];const kinds=LEIS_KINDS.filter(k=>k!=='Other');
 kinds.forEach((k,i)=>{const on=!!d['lk_'+i],ex=L.items.filter(x=>x.kind===k);if(on&&!ex.length)L.items.push({id:uid(),kind:k,name:k,weight:3,when:k==='Family time'?'weekend':k==='Sports'?'afternoon':'evening'});if(!on&&ex.length)L.items=L.items.filter(x=>x.kind!==k)});
 if(d.lother!==undefined){const names=String(d.lother).split(',').map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,6);const old=L.items.filter(x=>x.kind==='Other');L.items=L.items.filter(x=>x.kind!=='Other');names.forEach(n=>{const o=old.find(x=>nk(x.name)===nk(n));L.items.push(o||{id:uid(),kind:'Other',name:n,weight:3,when:'evening'})})}
 L.daily=Math.max(0,Math.min(12,+d.lh||0));if(L.items.length&&!L.daily)L.daily=1;L.hours=L.daily*7}
/* durations typed or picked: "1 hour 30 min", "1h30", "1:30", "90", "1.5" all mean 90 minutes */
function parseDur(v,def){v=String(v==null?'':v).trim().toLowerCase();if(!v)return def;let m=v.match(/^(\d{1,2}):(\d{1,2})$/);if(m)return +m[1]*60+(+m[2]);
 const h=v.match(/(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours)(?![a-z])/),mi=v.match(/(\d+)\s*(m|min|mins|minute|minutes)(?![a-z])/);
 if(h||mi)return Math.round((h?parseFloat(h[1])*60:0)+(mi?+mi[1]:0))||def;
 m=v.match(/^(\d+(?:\.\d+)?)$/);if(m){const n=parseFloat(m[1]);return n<=6?Math.round(n*60):Math.round(n)}return def}
function durText(m){m=Math.round(+m||0);const h=Math.floor(m/60),mm=m%60;return h?(h+(h===1?' hour':' hours')+(mm?' '+mm+' min':'')):mm+' min'}
const SLENS=[25,30,45,60,75,90,105,120,150,180],BLENS=[5,10,15,20,25,30,45,60,90,120];
function perDayPick(p){const v=+p.perDay||0;return `<div class="pdbox"><label>Study sessions per day <span class="cap" style="font-weight:400">(optional)</span><select name="perDay">${['<option value="0">Let Dirasa decide</option>',...[1,2,3,4,5,6,7,8].map(n=>`<option value="${n}"${v===n?' selected':''}>${n} ${n===1?'session':'sessions'} a day</option>`)].join('')}</select></label><span class="cap pdnote">${v?pdNote(p,v):'Pick a number and your weekly study hours are worked out for you. Leave it and Dirasa uses your weekly hours instead.'}</span></div><style>.pdbox{padding:14px;border:2px solid var(--acc);border-radius:14px;background:rgba(42,155,197,.08);display:grid;gap:6px}.pdbox label{font-weight:700}</style>`}
function pdNote(p,n,len,days){len=len||+p.sessionLen||60;days=days!=null?days:p.studyDays.filter(Boolean).length;const h=Math.round(n*len*days/30)/2;return `${n} × ${durText(len)} on ${days} study ${days===1?'day':'days'} = <b>${h} hours a week</b>.`}
function syncPerDay(f){if(!f)return;const sel=f.querySelector('[name=perDay]');if(!sel)return;const n=+sel.value||0,note=f.querySelector('.pdnote'),wh=f.querySelector('[name=weeklyHours]');const len=parseDur((f.querySelector('[name=sessionLen]')||{}).value,+S.profile.sessionLen||60);
 const dz=[...f.querySelectorAll('[name^=sd]')];const days=dz.length?dz.filter(x=>x.checked).length:S.profile.studyDays.filter(Boolean).length;
 if(n){const h=Math.round(n*len*days/30)/2;if(wh){wh.value=h;wh.readOnly=true}if(note)note.innerHTML=pdNote(S.profile,n,len,days)}else{if(wh)wh.readOnly=false;if(note)note.textContent='Pick a number and your weekly study hours are worked out for you. Leave it and Dirasa uses your weekly hours instead.'}}
function readStudyRhythm(p,d){p.sessionLen=Math.max(15,Math.min(240,parseDur(d.sessionLen,+p.sessionLen||60)));p.breakLen=Math.max(0,Math.min(120,parseDur(d.breakLen,+p.breakLen||15)));
 if(d.perDay!==undefined)p.perDay=Math.max(0,Math.min(12,+d.perDay||0));if(d.weeklyHours!==undefined&&+d.weeklyHours)p.weeklyHours=+d.weeklyHours}
function applyPerDay(p){if(+p.perDay){const days=p.studyDays.filter(Boolean).length;p.weeklyHours=Math.max(0.5,Math.round(p.perDay*p.sessionLen*days/30)/2)}}
function periodsFrom(d,name){const o=PERIODS.map(x=>x[0]).filter(k=>d[name+'_'+k]);return(o.length?o:PERIODS.map(x=>x[0])).join(' ')}
function energyBonus(start){const o=periodsOf();return o.length<3&&o.includes(periodOf(start))}
/* ---------- habits: learns from the last 4 weeks of done and missed sessions. Times of day you skip get fewer sessions; times you keep get more. Session length changes only when you tap the suggestion ---------- */
function habits(){const from=ymd(addD(new Date(),-28)),td=today(),P={},D={};let done=0,miss=0,lenDone=0;
 S.sessions.filter(s=>s.kind!=='leisure'&&s.date>=from&&s.date<=td&&(s.status==='done'||s.status==='missed')).forEach(s=>{const k=periodOf(tm(s.start)),w=new Date(s.date+'T12:00').getDay(),ok=s.status==='done';
  P[k]=P[k]||{d:0,m:0};D[w]=D[w]||{d:0,m:0};(ok?(P[k].d++,D[w].d++,done++,lenDone+=tm(s.end)-tm(s.start)):(P[k].m++,D[w].m++,miss++))});
 const rate=o=>o?(o.d+1)/(o.d+o.m+2):.5,n=o=>o?o.d+o.m:0;
 const per=PERIODS.map(([k,lab])=>({k,lab,rate:rate(P[k]),n:n(P[k]),d:P[k]?P[k].d:0})),total=done+miss;
 const best=per.filter(x=>x.n>=3).sort((a,b)=>b.rate-a.rate)[0]||null,weak=per.filter(x=>x.n>=4&&x.rate<.35);
 const days=[0,1,2,3,4,5,6].map(w=>({w,rate:rate(D[w]),n:n(D[w])})),weakDay=days.filter(x=>x.n>=3&&x.rate<.3).sort((a,b)=>a.rate-b.rate)[0]||null;
 const L=+S.profile.sessionLen||60,recent=S.sessions.filter(s=>s.kind!=='leisure'&&(s.status==='done'||s.status==='missed')&&s.date<=td).sort((a,b)=>(b.date+b.start).localeCompare(a.date+a.start)).slice(0,8),rd=recent.filter(s=>s.status==='done').length;
 const nudge=recent.length>=6?(rd/recent.length>=.8&&L<120?{to:L+5,why:'up'}:rd/recent.length<=.4&&L>30?{to:Math.max(30,L-10),why:'down'}:null):null;
 return{per,best,weak,weakDay,total,done,miss,nudge,on:S.profile.learn!=='off'&&total>=6}}
/* periods to fill first: the ones you chose, minus any you keep skipping (they stay as a fallback), best first */
function habitPeriods(want){const h=habits();if(!h.on)return want;const r=Object.fromEntries(h.per.map(x=>[x.k,x])),weak=new Set(h.weak.map(x=>x.k));let w=want.filter(k=>!weak.has(k));if(!w.length)w=want.slice();return w.sort((a,b)=>(r[b].n>=3?r[b].rate:.5)-(r[a].n>=3?r[a].rate:.5))}
function habitCard(){const h=habits(),WD=[0,1,2,3,4,5,6].map(i=>new Date(2024,0,7+i).toLocaleDateString(LOC(),{weekday:'long'}));
 if(h.total<6)return `<section class="card"><h3>Your habits</h3><p class="muted" style="margin:6px 0 0">Mark a few sessions as done or missed (the little check-in cards help). After about 6, the planner starts learning when you actually study.</p></section>`;
 const bars=h.per.map(x=>`<div class="hbr"><span>${x.lab}</span><span class="hbt"><i style="width:${Math.round(x.rate*100)}%;${x.n<3?'opacity:.3':''}"></i></span><span class="muted">${x.n?`${x.d}/${x.n}`:'–'}</span></div>`).join('');
 return `<section class="card"><h3>Your habits</h3><p class="cap" style="margin:2px 0 10px">sessions kept, last 4 weeks</p>${bars}
  <ul class="hbl">${h.best?`<li>${({morning:'You keep morning sessions best.',afternoon:'You keep afternoon sessions best.',evening:'You keep evening sessions best.'})[h.best.k]}${h.on?' <span>The planner fills that time first.</span>':''}</li>`:''}
  ${h.weak.map(x=>`<li>${({morning:'Morning sessions often get skipped.',afternoon:'Afternoon sessions often get skipped.',evening:'Evening sessions often get skipped.'})[x.k]}${h.on?' <span>The planner uses that time last.</span>':''}</li>`).join('')}
  ${h.weakDay?`<li><span>Your hardest day:</span> <b data-nt>${WD[h.weakDay.w]}</b>. <span>Try a lighter plan then.</span></li>`:''}</ul>
  ${h.nudge?`<div class="hbn"><span>${h.nudge.why==='up'?`You finish almost every session. Ready for ${h.nudge.to}-minute sessions?`:`Shorter sessions may be easier to keep. Try ${h.nudge.to} minutes?`}</span><button class="sm pri" data-act="habit-len" data-to="${h.nudge.to}">Yes, ${h.nudge.to} min</button></div>`:''}
  <label class="hbo"><input type="checkbox" data-act="habit-learn"${S.profile.learn!=='off'?' checked':''}> Plan around my habits</label></section>`}
function generate(weekOff=0,opt={}){const p=S.profile,mon=monday(weekOff),td=opt.all?ymd(mon):today(),days=[...Array(7)].map((_,i)=>addD(mon,i)).filter(d=>ymd(d)>=td);
 // keep locked, completed, past and manually added sessions; remove unlocked future generated ones
 S.sessions=S.sessions.filter(s=>{const inWeek=days.some(d=>ymd(d)===s.date);if(!inWeek)return true;if(s.locked||s.status!=='planned'||s.manual)return true;if(s.date===td&&tm(s.end)<=nowMin())return true;return false});
 const weekDates=[...Array(7)].map((_,i)=>ymd(addD(mon,i)));
 const kept=S.sessions.filter(s=>weekDates.includes(s.date)&&s.status!=='missed'&&s.kind!=='leisure');
 const used=kept.reduce((a,s)=>a+(tm(s.end)-tm(s.start)),0)/60;
 let budget=Math.max(0,+p.weeklyHours-used);
 const studyDays=days.filter(d=>p.studyDays[di(d)]);if(!studyDays.length||!S.courses.length)return{added:0};
 const perDayCap=+p.perDay?+p.perDay*(+p.sessionLen||60):Math.min(+p.dailyMax||6,Math.ceil(budget/studyDays.length+1))*60;
 const pool=[],dayUsed={};
 studyDays.forEach(d=>{const ds=ymd(d);const taken=S.sessions.filter(s=>s.date===ds).map(s=>({start:tm(s.start),end:tm(s.end)}));dayUsed[ds]=taken.reduce((a,b)=>a+b.end-b.start,0);freeSlots(d,taken).forEach(sl=>pool.push({...sl,date:ds,di:di(d)}))});
 const add=(sl,courseId,taskId,kind)=>{const len=sl.end-sl.start;S.sessions.push({id:uid(),date:sl.date,start:ft(sl.start),end:ft(sl.end),courseId,taskId:taskId||null,locked:false,status:'planned',kind});sl.used=1;dayUsed[sl.date]+=len;budget-=len/60;return len};
 let added=0;
 // 1) tasks with deadlines: spread before due date
 const tasks=S.tasks.filter(t=>t.status!=='done'&&t.due&&t.due>=td).sort((a,b)=>a.due.localeCompare(b.due)||(b.priority-a.priority));
 const assigned={};
 for(const t of tasks){const planned=S.sessions.filter(s=>s.taskId===t.id&&s.status!=='missed').reduce((a,s)=>a+(tm(s.end)-tm(s.start)),0)/60;
  let need=Math.max(0,(+t.est||1)-(+t.spent||0)-planned)*60;if(need<=0)continue;
  const wantT=habitPeriods(periodsOf()),cands=pool.filter(sl=>!sl.used&&sl.date<=t.due&&(!Array.isArray(t.days)||!t.days.length||t.days.includes(sl.di))).sort((a,b)=>(wantT.includes(periodOf(b.start))-wantT.includes(periodOf(a.start)))||a.start-b.start);const byDay={};cands.forEach(sl=>(byDay[sl.date]=byDay[sl.date]||[]).push(sl));
  let guard=0;while(need>0&&guard++<40){let placed=false;for(const ds of Object.keys(byDay).sort()){if(need<=0)break;const sl=byDay[ds].find(x=>!x.used);if(!sl||dayUsed[ds]>=perDayCap+60)continue;
    if(need<sl.end-sl.start&&need>=30)sl.end=sl.start+Math.ceil(need/15)*15;need-=add(sl,t.courseId,t.id,'task');added++;placed=true;assigned[t.courseId]=(assigned[t.courseId]||0)}if(!placed)break}}
 // 2) course allocation for the rest
 const alloc=allocation(+p.weeklyHours,mon);const deficit={};alloc.forEach(a=>{const have=S.sessions.filter(s=>weekDates.includes(s.date)&&s.courseId===a.c.id&&s.status!=='missed').reduce((x,s)=>x+(tm(s.end)-tm(s.start)),0)/60;deficit[a.c.id]=a.h-have});
 let prev=null;
 const want=habitPeriods(periodsOf()),inP=sl=>want.includes(periodOf(sl.start));
 const spread=list=>{const byD={};list.forEach(sl=>(byD[sl.date]=byD[sl.date]||[]).push(sl));const o=[];Object.keys(byD).sort().forEach(ds=>{const q={};byD[ds].sort((a,b)=>a.start-b.start).forEach(sl=>(q[periodOf(sl.start)]=q[periodOf(sl.start)]||[]).push(sl));let more=true;while(more){more=false;for(const k of want){if(q[k]&&q[k].length){o.push(q[k].shift());more=true}}}});return o};
 let spill=0;const free=pool.filter(sl=>!sl.used),rest=[...spread(free.filter(inP)),...free.filter(sl=>!inP(sl)).sort((a,b)=>{const ix=x=>PERIODS.findIndex(q=>q[0]===x),dist=sl=>Math.min(...want.map(w=>Math.abs(ix(w)-ix(periodOf(sl.start))))),late=want.every(w=>ix(w)>=1);return a.date.localeCompare(b.date)||dist(a)-dist(b)||(late?b.start-a.start:a.start-b.start)})];
 for(const sl of rest){if(budget<=.25)break;if(dayUsed[sl.date]>=perDayCap)continue;if(+p.perDay&&S.sessions.filter(x=>x.date===sl.date&&x.kind!=='leisure'&&x.status!=='missed').length>=+p.perDay)continue;
  const lastOnDay=S.sessions.filter(s=>s.date===sl.date&&tm(s.end)<=sl.start).sort((a,b)=>tm(b.end)-tm(a.end))[0];prev=lastOnDay&&tm(lastOnDay.end)>=sl.start-40?lastOnDay.courseId:null;
  const pc=prev&&C(prev);
  let best=null,bv=-1e9;for(const c of S.courses){const df=deficit[c.id]||0;if(df<=.2)continue;if(c.id===prev)continue;if(pc&&+pc.difficulty>=4&&+c.difficulty>=4)continue;
   const v=df*(energyBonus(sl.start)?1+(+c.difficulty)/8:1)+(opt.jitter?Math.random()*1.2:0);if(v>bv){bv=v;best=c}}
  if(!best)continue;const len=Math.min(sl.end-sl.start,Math.round(deficit[best.id]*60/15)*15||30);sl.end=sl.start+Math.max(30,len);
  const exSoon=best.exam&&best.exam>=sl.date&&daysBetween(sl.date,best.exam)<=14;
  const got=add(sl,best.id,null,exSoon?'revision':'study');if(want.length<3&&!inP(sl))spill+=got;deficit[best.id]-=got/60;added++}
 added+=planLeisure(days,weekDates);
 save();return{added,spill}}
const LEIS_KINDS=['Movies','Games','Entertainment','Sports','Social time','Reading for fun','Music','Family time','Other'];
const LEIS_WHEN={evening:'Evenings',afternoon:'Afternoons',weekend:'Weekends',any:'Any time'};
function LI(id){const L=(S.profile.leisure||{}).items||[];return L.find(x=>x.id===id)}
function planLeisure(days,weekDates){const L=S.profile.leisure||{hours:0,items:[]};const items=(L.items||[]).filter(x=>x.name&&(+x.weight||0)>0);const hrsW=+L.hours||0;if(!items.length||hrsW<=0)return 0;
 const have={};S.sessions.filter(s=>weekDates.includes(s.date)&&s.kind==='leisure'&&s.status!=='missed').forEach(s=>have[s.leisureId]=(have[s.leisureId]||0)+(tm(s.end)-tm(s.start)));
 const tw=items.reduce((a,x)=>a+(+x.weight),0);const need={};items.forEach(x=>need[x.id]=Math.max(0,Math.round(hrsW*60*(+x.weight)/tw/30)*30-(have[x.id]||0)));
 const pool=[];days.forEach(d=>{const ds=ymd(d);const taken=S.sessions.filter(s=>s.date===ds).map(s=>({start:tm(s.start),end:tm(s.end)}));freeSlots(d,taken).forEach(sl=>pool.push({...sl,date:ds,wd:di(d)}))});
 const perDay={};S.sessions.filter(s=>weekDates.includes(s.date)&&s.kind==='leisure').forEach(s=>perDay[s.date]=(perDay[s.date]||0)+(tm(s.end)-tm(s.start)));
 const fit=(x,sl)=>{const w=x.when||'evening',we=sl.wd>=5;return w==='evening'?(sl.start>=1020?3:sl.start>=900?1:0.2):w==='afternoon'?(sl.start>=720&&sl.start<1020?3:0.5):w==='weekend'?(we?(sl.start>=600?3:1):0):(sl.start>=600?1:0.4)};
 let added=0,guard=0;
 while(guard++<60){const x=items.filter(i=>need[i.id]>=30).sort((a,b)=>need[b.id]-need[a.id])[0];if(!x)break;
  let best=null,bv=0;for(const sl of pool){if(sl.used||(perDay[sl.date]||0)>=180)continue;const v=fit(x,sl)+(sl.date===today()?0.1:0)-(perDay[sl.date]||0)/120;if(v>bv){bv=v;best=sl}}
  if(!best)break;const len=Math.min(best.end-best.start,need[x.id],x.name==='Movies'?120:60);if(len<30){best.used=1;continue}
  S.sessions.push({id:uid(),date:best.date,start:ft(best.start),end:ft(best.start+len),courseId:null,taskId:null,leisureId:x.id,locked:false,status:'planned',kind:'leisure'});
  best.used=1;need[x.id]-=len;perDay[best.date]=(perDay[best.date]||0)+len;added++;
  // the rest of the slot stays free for later blocks
  if(best.end-(best.start+len)>=45)pool.push({start:best.start+len+15,end:best.end,date:best.date,wd:best.wd})}
 return added}
function leisureCard(){const L=S.profile.leisure||{hours:0,items:[]};const opt=(v,list)=>list.map(k=>`<option${k===v?' selected':''}>${k}</option>`).join('');
 const row=(x,i)=>`<div class="lsr" data-i="${i}"><select data-lf="kind" aria-label="Activity">${opt(LEIS_KINDS.includes(x.kind)?x.kind:'Other',LEIS_KINDS)}</select><input data-lf="name" value="${esc(x.name||'')}" placeholder="Name it, e.g. Football" aria-label="Name"><select data-lf="weight" aria-label="Weight">${[1,2,3,4,5].map(w=>`<option value="${w}"${+x.weight===w?' selected':''}>Weight ${w}</option>`).join('')}</select><select data-lf="when" aria-label="When">${Object.entries(LEIS_WHEN).map(([k,n])=>`<option value="${k}"${(x.when||'evening')===k?' selected':''}>${n}</option>`).join('')}</select><button type="button" class="sm ghost" data-act="leis-del" data-i="${i}" aria-label="Remove">×</button></div>`;
 return `<section class="card" style="margin-top:18px"><h3>Free time</h3><p class="muted" style="margin:4px 0 12px;font-size:14px">Add the things you enjoy, like movies, games or sport. Give each a weight: higher weight gets more of your free-time hours. They are placed around your classes, prayers and study.</p>
 <form id="leisureForm" class="f"><label style="max-width:300px">Free-time hours per day<input type="number" name="lhours" min="0" max="12" step="0.5" value="${leisDaily(L)}"></label>
 <div class="lsl">${(L.items||[]).map(row).join('')||'<p class="muted" style="margin:0;font-size:14px">Nothing added yet.</p>'}</div>
 <div class="row"><button type="button" class="sm" data-act="leis-add">Add an activity</button><button class="pri sm" type="submit">Save and plan my week</button></div></form></section>`}
function readLeisure(){const L=S.profile.leisure=S.profile.leisure||{hours:0,items:[]};const f=$('#leisureForm');if(!f)return L;L.daily=Math.max(0,Math.min(12,+(f.querySelector('[name=lhours]').value)||0));L.hours=L.daily*7;
 f.querySelectorAll('.lsr').forEach(r=>{const x=L.items[+r.dataset.i];if(!x)return;const g=k=>r.querySelector(`[data-lf=${k}]`).value;x.kind=g('kind');x.name=(g('name').trim()||(x.kind!=='Other'?x.kind:''));x.weight=+g('weight');x.when=g('when')});return L}
function planTask(t){const td=today(),end=t.due||ymd(addD(new Date(),7));const before=S.sessions.length;
 const only=Array.isArray(t.days)&&t.days.length?t.days:null,ok=d=>only?only.includes(di(d)):S.profile.studyDays[di(d)];
 const days=[];for(let d=new Date();ymd(d)<=end;d=addD(d,1)){if(ok(d))days.push(new Date(d))}
 if(!days.length&&only){for(let d=new Date(),i=0;i<14&&!days.length;d=addD(d,1),i++)if(ok(d))days.push(new Date(d))}
 if(!days.length)days.push(new Date());
 const planned=S.sessions.filter(s=>s.taskId===t.id&&s.status!=='missed').reduce((a,s)=>a+(tm(s.end)-tm(s.start)),0);
 let need=Math.max(0,((+t.est||1)-(+t.spent||0))*60-planned);const per=Math.max(30,Math.ceil(need/days.length/15)*15);
 let rounds=0;while(need>0&&rounds++<4){for(const d of days){if(need<=0)break;const ds=ymd(d);const taken=S.sessions.filter(s=>s.date===ds).map(s=>({start:tm(s.start),end:tm(s.end)}));
  const sl=freeSlots(d,taken)[0];if(!sl)continue;const len=Math.min(per,need,sl.end-sl.start);if(len<30&&need>=30)continue;
  S.sessions.push({id:uid(),date:ds,start:ft(sl.start),end:ft(sl.start+len),courseId:t.courseId,taskId:t.id,locked:true,status:'planned',kind:'task',manual:1});need-=len}}
 save();return S.sessions.length-before}

/* ---------- icons + nav ---------- */
const IC={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',timetable:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',tasks:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',focus:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',courses:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',analytics:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',notes:'<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7z"/><path d="M10 20.5h4"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'};
const VIEWS=[['home','Home'],['timetable','Calendar'],['tasks','Tasks'],['focus','Focus'],['courses','Courses'],['analytics','Stats'],['profile','Profile']];const EXTRA=['about','wrap','notes'];
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>';
function drawNav(cur){if(cur==='wrap')cur='analytics';const nn=noteBell(),A=([k,n])=>'<a href="#'+k+'" class="'+(k===cur?'on':'')+'">'+icon(k)+n+(k==='notes'&&nn?'<em data-nt>'+nn+'</em>':'')+'</a>';$('#nav').innerHTML='<div class="grp">My desk</div>'+VIEWS.slice(0,3).map(A).join('')+A(['notes','Notifications'])+'<div class="grp">Study</div>'+VIEWS.slice(3,6).map(A).join('')+'<div class="grp">You</div>'+A(VIEWS[6]);
 $('#bnav').innerHTML=VIEWS.slice(0,4).concat([['courses','Courses']]).map(([k,n])=>'<a href="#'+k+'" class="'+(k===cur?'on':'')+'">'+icon(k)+n+'</a>').join('')}

/* ---------- sheet ---------- */
function sheet(html){$('#sheetBox').innerHTML=html;$('#sheet').classList.add('open');setTimeout(()=>{const f=$('#sheetBox input:not([type=hidden]):not([type=radio]):not([type=checkbox]):not([data-cb]),#sheetBox select');if(f&&!matchMedia('(max-width:600px)').matches)f.focus();$('.dlg').scrollTop=0},30)}
function closeSheet(){$('#sheet').classList.remove('open')}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
/* a course shows as "DCIT 401 · Social, Legal…" when it has both a code and a title */
const CODE_RX=/^[A-Za-z]{2,6}\s?\d{3}[A-Za-z]?$/;
const nk=x=>String(x||'').toLowerCase().replace(/\s+/g,'');
function cLab(c){if(!c)return'';const n=String(c.name||'').trim(),k=String(c.code||'').trim();return k&&n&&nk(k)!==nk(n)?k+' · '+n:(n||k)}
/* course codes: "DCIT407 E9", "DCIT 407 (Grp B)", "dcit-407 Software Eng" all mean course DCIT 407. What's left becomes the room, group or title */
const CODE_IN=/(^|[^A-Za-z])([A-Za-z]{2,6})\s?[-_]?\s?(\d{3}[A-Za-z]?)(?![A-Za-z0-9])/;
function codeSplit(t){t=String(t||'').trim();const m=t.match(CODE_IN);if(!m)return null;const code=(m[2]+' '+m[3]).toUpperCase(),rest=(t.slice(0,m.index+m[1].length)+' '+t.slice(m.index+m[0].length)).replace(/^[\s·:–—\-_/|,]+|[\s·:–—\-_/|,]+$/g,'').trim();
 const o={code,title:'',group:'',venue:'',type:''};if(!rest)return o;const r=rest.replace(/^[(\[]\s*|\s*[)\]]$/g,'').trim();
 let g;if((g=r.match(/^(?:grp|group|sec|section|g)\.?\s*([A-Za-z0-9]{1,3})$/i)))o.group=g[1].toUpperCase();
 else if(/^(l|lec|lecture|t|tut|tutorial|p|prac|practical|lab|sem|seminar)$/i.test(r))o.type=/^(t|tut)/i.test(r)?'Tutorial':/^(p|prac|lab)/i.test(r)?'Lab':/^sem/i.test(r)?'Seminar':'Lecture';
 else if(/^[A-Za-z]$/.test(r))o.group=r.toUpperCase();
 else if(/^[A-Za-z]{0,4}\s?-?\d{1,4}[A-Za-z]?$/.test(r)&&r.length<=7)o.venue=r.toUpperCase();
 else if(/[A-Za-z]{3,}/.test(r)&&r.length>=4)o.title=r;
 else o.venue=r.slice(0,20);return o}
/* one course per code: folds "DCIT407 E9" into "DCIT 407", moves the extra bit into the room or group, and points classes, tasks and sessions at the kept course */
function tidyCourses(o){if(!o||!Array.isArray(o.courses))return o;const by={},rm={};
 for(const c of o.courses){const k=codeSplit(c.code||c.name)||(c.code?null:null);if(!k)continue;const n2=codeSplit(c.name);
  if(n2&&(n2.venue||n2.group)&&!n2.title){(o.lectures||[]).forEach(l=>{if(l.courseId===c.id){if(n2.venue&&!l.venue)l.venue=n2.venue;if(n2.group&&!l.group)l.group=n2.group}});c.name=c.code&&!codeSplit(c.code).title?k.code:k.code}
  if(n2&&n2.title&&nk(c.name)!==nk(n2.title)){c.name=n2.title}
  if(!c.code)c.code=k.code;const key=nk(k.code),keep=by[key];if(!keep){by[key]=c;continue}
  if((!keep.name||codeSplit(keep.name))&&c.name&&!codeSplit(c.name))keep.name=c.name;
  ['exam','difficulty','confidence','credits','color'].forEach(f=>{if(keep[f]==null||keep[f]==='')keep[f]=c[f]});if(+c.weight)keep.weight=(+keep.weight||0)+(+c.weight);
  rm[c.id]=keep.id}
 if(Object.keys(rm).length){['lectures','tasks','sessions','focus'].forEach(a=>(o[a]||[]).forEach(x=>{if(rm[x.courseId])x.courseId=rm[x.courseId]}));o.courses=o.courses.filter(c=>!rm[c.id])}
 return o}
function findCourse(t){const q=nk(t);if(!q)return null;const ex=S.courses.find(c=>nk(cLab(c))===q||nk(c.name)===q||(c.code&&nk(c.code)===q));if(ex)return ex;const k=codeSplit(t);if(!k)return null;const kc=nk(k.code);return S.courses.find(c=>{const cc=codeSplit(c.code||c.name);return cc&&nk(cc.code)===kc})||null}
function splitLabel(t){t=String(t||'').trim();const m=t.match(/^([A-Za-z]{2,6}\s?\d{3}[A-Za-z]?)\s*[·:–—-]\s*(.+)$/);if(m)return{code:m[1].toUpperCase().replace(/^([A-Z]+)\s?(\d)/,'$1 $2'),name:m[2].trim()};if(CODE_RX.test(t)){const k=t.toUpperCase().replace(/^([A-Z]+)\s?(\d)/,'$1 $2');return{code:k,name:k}}const cs=codeSplit(t);if(cs)return{code:cs.code,name:cs.title||cs.code};return{code:'',name:t}}
const courseOpts=(sel,blankLbl)=>(blankLbl?'<option value="">'+blankLbl+'</option>':'')+S.courses.map(c=>'<option value="'+c.id+'"'+(c.id===sel?' selected':'')+'>'+esc(cLab(c))+'</option>').join('');

/* ---------- views ---------- */
let route='home',weekOff=0,selDay=di(new Date()),taskFilter='open';
const V={};

const pubNav=cur=>`<style>@media(max-width:480px){.pnav .pl [data-to=about]{display:none}}</style><nav class="pnav"><button class="brand ghost" data-act="go" data-to="" style="padding:0;min-height:0;box-shadow:none"><svg class="logo" aria-hidden="true"><use href="#lg"/></svg><svg class="wm" role="img" aria-label="Dirasa"><use href="#wm"/></svg></button><div class="pl">${[['how','How it works'],['demo','Try the demo'],['about','About']].map(([k,n])=>`<button class="ghost sm${cur===k?' on':''}" data-act="${k==='demo'?'demo':'go'}" data-to="${k}">${n}</button>`).join('')}<button class="sm" data-act="auth-go" data-m="in">Sign in</button><button class="sm pri" data-act="auth-go" data-m="up">Sign up</button></div></nav>`;
V.how=()=>`${pubNav('how')}
<style>.hw{max-width:980px;margin:0 auto}.hw h1{font-size:clamp(32px,4.4vw,48px);letter-spacing:-.02em;margin:26px 0 10px}.hw>p.lead{font-size:17px;color:var(--mute);max-width:60ch;margin:0 0 30px}
.stp{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin-bottom:34px}.stp .card{padding:18px}.stp svg{width:34px;height:34px;padding:7px;border-radius:9px;background:var(--soft);stroke:var(--ink);fill:none;stroke-width:1.7}.stp h3{margin:12px 0 6px;font-size:16px}.stp p{margin:0;font-size:13.5px;color:var(--mute)}
.two2{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px}.fx{display:grid;grid-template-columns:minmax(0,150px) minmax(0,1fr);gap:10px;align-items:center;font-size:14px;padding:7px 0;border-top:1px solid var(--line)}.fx:first-of-type{border-top:0}.fx i{display:block;height:8px;border-radius:8px;background:var(--acc)}
.faq details{border-top:1px solid var(--line);padding:12px 0}.faq summary{cursor:pointer;font-weight:600}.faq p{margin:8px 0 0;color:var(--mute);font-size:14.5px}
@media(max-width:900px){.stp{grid-template-columns:1fr 1fr}.two2{grid-template-columns:1fr}}@media(max-width:480px){.stp{grid-template-columns:1fr}}</style>
<div class="hw"><h1>How it works</h1><p class="lead">Five minutes of setup, then the planner does the arithmetic of your week: where your free time is, which course needs it most, and what to move when something slips.</p>
<div class="stp">${[['<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>','Add your timetable','Upload a photo, PDF, Excel or CSV of your classes, or type them in. You check every class before it is saved.'],
['<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>','Rate your courses','Weight, difficulty, how confident you feel and the exam date. These decide how hours are shared out.'],
['<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>','Set your day','Wake and sleep times, meals, prayer times for your city, and the days you can study.'],
['<path d="M5 12l4 4 10-10"/>','Approve the plan','See the proposed sessions for the next 7 days. Approve them or ask for a different arrangement.'],
['<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>','Focus and adjust','Start a focus session from any block. Missed one? The time goes back into free slots later in the week.']].map(([ic,t,d])=>`<div class="card"><svg viewBox="0 0 24 24">${ic}</svg><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
<div class="two2"><section class="card"><h3>What decides your hours</h3><p class="muted" style="margin:4px 0 12px;font-size:14px">Starting mix, which you can change on your profile.</p>
 ${[['Course weight',25],['Difficulty',20],['Low confidence',15],['Upcoming deadlines',20],['Exam proximity',20]].map(([n,v])=>`<div class="fx"><span>${n}</span><span class="row" style="flex-wrap:nowrap"><i style="width:${v*3}%"></i><small class="muted">${v}%</small></span></div>`).join('')}</section>
 <section class="card"><h3>Three ways to plan</h3>${[['Plan it with me','Lock the sessions you care about. The planner arranges the rest and only moves unlocked sessions when things change.'],['Plan it for me','Every study block is placed automatically and re-planned when you ask.'],['I\'ll plan myself','Nothing is added automatically; you drag in your own study blocks.']].map(([t,d])=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><b>${t}</b><p class="muted" style="margin:3px 0 0;font-size:14px">${d}</p></div>`).join('')}</section></div>
<section class="card faq"><h3>Questions</h3>
${[['How do I sign up or sign in?','New here? Tap Continue with Google, or sign up with your email and a password, then confirm the link we email you. Already have an account? Sign in the same way. If you signed up with a PIN, it still works. Your planner opens where you left it, on any device.'],['Can I get my timetable into Google Calendar?','Yes. Export a calendar file (.ics) for Google Calendar, Apple Calendar or Outlook, or a spreadsheet (.csv) for Excel.'],['What happens if I miss a session?','Mark it missed, press Reschedule, and the missed time is placed in free slots later in the week without touching your locked sessions.'],['Does it handle prayer times?','Optionally. Choose your city and the five daily prayers are calculated and kept free, with a longer block for Jumu\'ah on Fridays.'],['Is it free?','Yes.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
<div class="row" style="justify-content:center;margin:30px 0 10px"><button class="pri" data-act="auth-go" data-m="up">Sign up free</button><button data-act="demo">Try the demo first</button></div></div>`;
/* ---------- welcome scene: four friends at a study table, drawn in the theme's colours ---------- */
function studyScene(){const mv=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const rot=(vals,dur,b='0s')=>mv?`<animateTransform attributeName="transform" type="rotate" values="${vals}" dur="${dur}s" begin="${b}" repeatCount="indefinite"/>`:'';
 const mvT=(vals,dur,b='0s')=>mv?`<animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" begin="${b}" repeatCount="indefinite"/>`:'';
 const op=(vals,dur,b='0s')=>mv?`<animate attributeName="opacity" values="${vals}" dur="${dur}s" begin="${b}" repeatCount="indefinite"/>`:'';
 const head=(x,y,extra='')=>`<circle cx="${x}" cy="${y}" r="8" fill="var(--paper)"/>${extra}`;
 return `<svg class="scene" viewBox="0 0 400 196" role="img" aria-label="Four friends studying together around a table">
 <g stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
  <line x1="18" y1="184" x2="382" y2="184" stroke="var(--line)" stroke-width="2"/>
  <!-- C: girl behind the table, writing notes -->
  <g>
   <path d="M163 79 q-10 2 -9 16" stroke-width="3"/>${head(170,82)}
   <line x1="170" y1="90" x2="170" y2="118"/>
   <g>${mvT('0 0;3 0;-1 1;2 0;0 0',1.1)}<path d="M170 98 L180 108 L188 114"/><line x1="188" y1="114" x2="194" y2="108" stroke="var(--acc)" stroke-width="2"/></g>
   <path d="M170 98 L160 110 L176 116"/>
  </g>
  <!-- D: girl behind the table, sipping, then an idea -->
  <g>
   <g>${rot('0 236 90;-4 236 90;0 236 90;0 236 90',4)}<path d="M243 78 q9 1 8 15" stroke-width="3"/>${head(236,82)}</g>
   <line x1="236" y1="90" x2="236" y2="118"/>
   <path d="M236 98 L224 108 L222 116"/><rect x="214" y="98" width="12" height="17" rx="1.5" fill="var(--acc2)" stroke-width="1.6" transform="rotate(-10 220 106)"/>
   <g>${mvT('0 0;0 0;-6 -14;-6 -14;0 0;0 0',5)}<path d="M236 98 L248 104 L252 110"/><path d="M250 106 h9 v9 a2 2 0 0 1 -2 2 h-5 a2 2 0 0 1 -2 -2 z" fill="var(--paper)" stroke-width="1.8"/><path d="M259 108 q4 1 0 5" stroke-width="1.6"/></g>
   <g transform="translate(236 52)">${op('0;0;0;1;1;0.6;1;0',5)}<path d="M-6 -2 a7 7 0 1 1 12 0 c-2 2 -2 4 -2 6 h-8 c0 -2 0 -4 -2 -6z" fill="#f6d365" stroke="#d9a63a" stroke-width="1.6"/><path d="M-3 7 h6" stroke="#d9a63a" stroke-width="1.6"/><path d="M-13 -8 l-4 -3 M13 -8 l4 -3 M0 -15 v-5" stroke="#f2b632" stroke-width="1.6"/></g>
  </g>
  <!-- table -->
  <rect x="116" y="118" width="168" height="7" rx="2" fill="var(--ink)" stroke="none"/>
  <line x1="130" y1="125" x2="130" y2="184" stroke-width="4"/><line x1="270" y1="125" x2="270" y2="184" stroke-width="4"/>
  <rect x="122" y="109" width="26" height="5" rx="1" fill="var(--acc)" stroke="none"/><rect x="125" y="104" width="22" height="5" rx="1" fill="#e76f51" stroke="none"/><rect x="123" y="113.5" width="27" height="4.5" rx="1" fill="#f2b632" stroke="none"/>
  <rect x="180" y="114" width="26" height="4" rx="1" fill="var(--paper)" stroke-width="1.4"/>
  <g><path d="M200 109 h11 v8 a2 2 0 0 1 -2 2 h-7 a2 2 0 0 1 -2 -2 z" fill="var(--acc)" stroke="none"/><path d="M211 111 q4 1 0 5" stroke="var(--acc)" stroke-width="1.8"/>
   <g stroke="var(--mute)" stroke-width="1.5" opacity=".7">${mvT('0 2;0 -4',2.2)}${op('0;.8;0',2.2)}<path d="M203 104 q-2 -3 0 -6 q2 -3 0 -6"/><path d="M208 104 q-2 -3 0 -6 q2 -3 0 -6"/></g></g>
  <!-- A: guy on the left, reading and nodding -->
  <g>
   <path d="M76 100 V184 M76 142 H108 M106 142 V184" stroke="var(--mute)" stroke-width="3"/>
   <path d="M92 140 L98 110 M92 140 L120 140 L120 182 M120 182 h6"/>
   <g>${rot('0 99 106;5 99 106;0 99 106',2.6)}${head(103,98,'<path d="M95.5 96 q.5 -8 7.5 -8 q7 0 8 7" fill="var(--ink)" stroke-width="1.2"/>')}</g>
   <path d="M98 114 L116 110 M98 116 L117 118"/>
   <g>${rot('-12 124 112;-6 124 112;-12 124 112',2.6)}<path d="M116 100 l9 4 l9 -4 v16 l-9 4 l-9 -4 z" fill="var(--paper)" stroke-width="1.8"/><line x1="125" y1="104" x2="125" y2="120" stroke-width="1.4"/></g>
  </g>
  <!-- B: guy on the right, leaning back with his feet on the table -->
  <g>${rot('0 344 184;-4 344 184;0 344 184',3.4)}
   <path d="M346 98 L340 184 M312 144 H344 M316 144 L322 184" stroke="var(--mute)" stroke-width="3"/>
   <path d="M326 142 L338 110"/>
   ${head(343,99,'<path d="M335 97 q1 -8 8 -8 q7 0 8 8" fill="var(--ink)" stroke-width="1.2"/>')}
   <path d="M326 142 L300 128 L280 117 M280 117 l-3 -5"/><path d="M326 142 L304 134 L282 121 M282 121 l-4 -4"/>
   <path d="M336 114 L326 96 M338 116 L334 94"/>
   <g>${rot('-20 330 90;-26 330 90;-20 330 90',3.4)}<path d="M318 82 l12 5 l12 -5 v14 l-12 5 l-12 -5 z" fill="#e76f51" stroke-width="1.8"/><line x1="330" y1="87" x2="330" y2="101" stroke-width="1.4" stroke="var(--paper)"/></g>
  </g>
  <!-- a loose page drifting off the table -->
  <g transform="translate(152 92)"><g>${mvT('0 0;8 -9;14 -2;0 0',4.2)}<g>${rot('-10 6 7;12 6 7;-10 6 7',4.2)}<rect x="0" y="0" width="12" height="15" rx="1" fill="var(--paper)" stroke="var(--line)" stroke-width="1.4"/><path d="M3 5 h6 M3 8 h6 M3 11 h4" stroke="var(--line)" stroke-width="1.2"/></g></g></g>
 </g></svg>`}
V.signin=()=>pubNav('')+`
<style>.sg{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:48px;align-items:center;min-height:76vh}
.sg h1{font-size:clamp(34px,4.6vw,54px);line-height:1.08;letter-spacing:-.025em}.sg h1 span{color:var(--mute)}
.tagrow{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 18px;font-size:14.5px;font-weight:600;color:var(--ink)}
.pill3{background:var(--acc2);color:#fff;padding:7px 14px;border-radius:999px}
.keep{font-size:clamp(22px,2.6vw,30px);font-weight:800;letter-spacing:-.02em;color:var(--acc);margin:12px 0 0;line-height:1.15}
.sg .lead{font-size:17px;color:var(--mute);max-width:48ch;margin:18px 0 26px}
.feat{display:grid;gap:14px;margin:0;padding:0;list-style:none}.feat li{display:grid;grid-template-columns:34px minmax(0,1fr);gap:12px;align-items:start;font-size:14.5px}
.feat svg{width:34px;height:34px;padding:7px;border-radius:9px;background:var(--soft);stroke:var(--ink);fill:none;stroke-width:1.7}.feat b{display:block;font-size:15px}
.sgc{background:var(--paper);border:1px solid var(--line);border-radius:18px;padding:30px;box-shadow:0 18px 44px rgba(0,0,0,.07)}
.sgc h2{font-size:24px}.sgc .f{margin-top:18px}
.atabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:4px;margin:0 0 20px}
.atabs button{min-height:42px;border:0;border-radius:9px;background:transparent;box-shadow:none;font-weight:600;color:var(--mute)}
.atabs button.on{background:var(--paper);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}
@media(max-width:860px){.sg{grid-template-columns:1fr;gap:28px;min-height:0}}</style>
<section class="sg">
 <div><div class="scene-m">${studyScene()}</div><p class="tagrow"><span class="pill3">Dirasa · study planner</span><span>Classes · Prayers · Focus</span></p><h1>Your study plan,<br><span>built around your real week.</span></h1><p class="keep">Build a routine you can keep.</p>
  <p class="lead">Upload your class timetable and the planner fits study time around lectures, meals, prayers and the things you already do, then keeps adjusting when your week changes.</p>
  <ul class="feat">
   <li>${'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>'}<span><b>Reads your timetable</b>Upload a photo, PDF, Excel or CSV of your classes.</span></li>
   <li>${'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>'}<span><b>Hours go where they're needed</b>Harder courses, close exams and due work get more time.</span></li>
   <li>${'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>'}<span><b>Focus, then track it</b>A focus timer, missed-session rescheduling and honest weekly stats.</span></li>
  </ul><div class="row" style="margin-top:24px"><button class="pri sgup" data-act="auth-go" data-m="up">Sign up free</button><button data-act="demo">Try the demo</button><button class="ghost" data-act="go" data-to="how">See how it works</button></div><p class="cap" style="margin:14px 0 0;font-weight:400">Your file stays on your device. From your timetable, Dirasa saves only the classes you add.</p></div>
 <div class="sgc"><div class="scene-d">${studyScene()}</div>${CLOUD?authBox():`<h2>Sign in</h2><p class="muted" style="margin:6px 0 0">Sign in with your email.</p>
  <form id="signinForm" class="f"><label>Email<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="you@example.com"></label>
  <button class="pri" type="submit" style="min-height:46px">Continue</button></form>`}
  <p class="cap" style="margin:18px 0 0;font-weight:400"><button class="ghost sm" data-act="go" data-to="about" style="padding:0;min-height:0;text-decoration:underline">About &amp; contact</button> · ${legalLinks()}</p></div>
</section>`;

const GLOGO='<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function authBox(){const up=AU.mode==='up',dis=!AU.ready||AU.busy;
 return `<div class="atabs" role="tablist" aria-label="Account"><button type="button" role="tab" aria-selected="${!up}" class="${up?'':'on'}" data-act="auth-tab" data-m="in">Sign in</button><button type="button" role="tab" aria-selected="${up}" class="${up?'on':''}" data-act="auth-tab" data-m="up">Sign up</button></div>
  <h2>${up?'Create your account':'Welcome back'}</h2>
  <button type="button" class="gbtn" data-act="auth-google"${dis?' disabled':''}>${GLOGO}<span>Continue with Google</span></button>
  <div class="aor"><span>or use your email</span></div>
  <form id="signinForm" class="f" style="margin-top:0"><label>Email<input type="email" name="email" required autocomplete="email" inputmode="email" placeholder="you@example.com" value="${esc(AU.lastEmail||'')}"></label>
  <label>${up?'Create a password':'Password or PIN'}<span class="pwrap"><input type="password" name="pin" required autocomplete="${up?'new-password':'current-password'}" minlength="${up?8:6}" maxlength="128" placeholder="${up?'At least 8 characters':''}"><button type="button" class="pshow" data-act="pw-show" aria-label="Show password">Show</button></span>${up?'<span class="cap" style="font-weight:400">At least 8 characters. A short phrase is easy to remember and hard to guess.</span>':''}</label>
  <button class="pri" type="submit" style="min-height:46px"${dis?' disabled':''}>${!AU.ready?'Checking your sign-in…':AU.busy?'Please wait…':up?'Create my account':'Sign in'}</button></form>
  ${up?'<p class="cap" style="font-weight:400;margin:10px 0 0">We\'ll email you a link to confirm it\'s you.</p><p class="cap" style="font-weight:400;margin:6px 0 0">By signing up, you agree to the terms and privacy policy.</p>':''}
  <div class="row" style="justify-content:space-between;margin-top:10px"><span class="cap" style="font-weight:400">${up?'Already have an account?':'New to Dirasa?'} <button class="ghost sm" data-act="auth-tab" data-m="${up?'in':'up'}" style="padding:0 2px;min-height:0;text-decoration:underline">${up?'Sign in':'Sign up'}</button></span>${up?'':'<button class="ghost sm" data-act="forgot-pin">Forgot password?</button>'}</div>
  ${AU.fail?'<p class="hint" style="color:var(--acc)">Can\'t reach the sign-in service. Check your connection and reload the page.</p>':''}`}
const WEAKPW=/^(password\d*|12345678\d*|qwerty\w*|11111111|00000000|abcd1234|iloveyou|dirasa\w*)$/i;
function gMsg(e){const c=(e&&e.code)||'';return /popup-blocked/.test(c)?'Your browser blocked the Google window. Allow pop-ups for this site, then try again.':/popup-closed|cancelled-popup/.test(c)?'':/account-exists-with-different-credential/.test(c)?'This email already has a Dirasa account. Sign in with your email and password or PIN.':/operation-not-allowed|configuration-not-found/.test(c)?'Google sign-in isn\'t available yet. Use your email for now.':/unauthorized-domain/.test(c)?'Google sign-in isn\'t set up for this address yet.':authMsg(e)}
V.verify=()=>{const em=AU.user?AU.user.email:'';return `<section class="sg" style="grid-template-columns:minmax(0,560px);justify-content:center"><div class="sgc"><h2>Confirm your email</h2>
 ${AU.sendErr?`<p class="vwarn">${esc(AU.sendErr)}</p>`:''}<p class="muted">We sent a link to <b data-nt>${esc(em)}</b>. Open it, and this page moves on by itself.</p>
 ${verifyWhere()}
 <div class="row" style="margin-top:16px"><button class="pri" data-act="verify-check">I've confirmed</button><button data-act="verify-resend">Send the link again</button></div>
 <p class="hint" style="margin-top:14px"><button class="ghost sm" data-act="verify-later" style="padding:0;min-height:0;text-decoration:underline">Start setting up while you wait</button>. Your planner is saved online once you confirm.</p>
 <p class="hint">Wrong email? <button class="ghost sm" data-act="signout" style="padding:0;min-height:0;text-decoration:underline">Use a different one</button></p></div></section>`};
const VFROM='noreply@dirasa-f0586.firebaseapp.com';
function verifyWhere(){return `<div class="vwhere"><b>Can't see it? It often lands somewhere else:</b><ul>
 <li>Gmail: check Spam, and the Promotions and Updates tabs</li>
 <li>Outlook or Hotmail: check Junk Email and the Other tab</li>
 <li>Yahoo, iCloud and others: check Spam or Junk</li>
 <li>Search your mailbox for Dirasa</li>
 <li>Found it in spam? Mark it as not spam first, then open the link</li>
 <li>It can take a minute or two to arrive</li></ul><p class="vfrom">Sender: <b data-nt>${VFROM}</b></p></div>`}
function verifyTips(){return `<h2>Where to find the confirmation email</h2>${verifyWhere()}<div class="row" style="margin-top:14px"><button class="pri" data-act="verify-check">I've confirmed</button><button data-act="verify-resend">Send the link again</button><button class="ghost" data-act="close">Close</button></div>`}
function verifyLater(){try{return sessionStorage.getItem('isp2-later')==='1'}catch(e){return false}}
/* while someone is waiting to confirm, look every few seconds (and when they come back to the tab), so the app moves on by itself */
function verifyWatch(){if(verifyWatch.t)return;const tick=async()=>{const u=AU.user;if(!u||u.emailVerified||DEMO){clearInterval(verifyWatch.t);verifyWatch.t=0;return}if(document.hidden)return;try{await u.reload()}catch(e){return}if(u.emailVerified){clearInterval(verifyWatch.t);verifyWatch.t=0;try{await u.getIdToken(true)}catch(e){}try{sessionStorage.removeItem('isp2-later')}catch(e){}await openPlanner(u);render();toast('Email confirmed. Your planner is saved online now')}};verifyWatch.t=setInterval(tick,6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&verifyWatch.t)tick()})}
function verifyBar(){return CLOUD&&!DEMO&&AU.user&&!AU.user.emailVerified&&verifyLater()?`<div class="vbar"><span>Confirm your email to save your planner online. We sent a link to <b data-nt>${esc(AU.user.email||'')}</b></span><span class="row"><button class="sm" data-act="verify-tips">Can't find it?</button><button class="sm" data-act="verify-resend">Send again</button><button class="sm pri" data-act="verify-check">I've confirmed</button></span></div>`:''}
const GEN=g=>g==='male'||g==='female'?g:'';
const prays=p=>p.religion==='muslim'&&p.prayers!=='off';
const worshipOf=p=>prays(p)?'prayers':(p.religion==='service'||p.religion==='christian'||p.religion==='other'||p.religion==='custom')?'service':'none';
const pcalcOf=p=>p.prayer.method==='Jafari'?'jafari':p.prayer.asr==='hanafi'?'hanafi':'standard';
function faithBlock(p,full){const w=worshipOf(p),on=w==='prayers',pc=pcalcOf(p);
 return `<label>Keep time free for worship? (optional)<select name="worship" id="relSel"><option value="none"${w==='none'?' selected':''}>No, thanks</option><option value="prayers"${on?' selected':''}>Yes, the five daily prayers</option><option value="service"${w==='service'?' selected':''}>Yes, a weekly service (church, temple…)</option></select><span class="cap" style="font-weight:400">Only used to keep those times free in your plan.</span></label>
 <div class="relchr"${w==='service'?'':' hidden'}><div class="row" style="gap:8px;align-items:center"><button type="button" class="sm" data-act="add-church">+ Add your weekly service</button><span class="cap" style="font-weight:400">Choose the day and time; it stays free every week.</span></div></div>
 <div class="prayx"${on?'':' hidden'}><label>Prayer times<select name="pcalc"><option value="standard"${pc==='standard'?' selected':''}>Standard</option><option value="hanafi"${pc==='hanafi'?' selected':''}>Later Asr (Hanafi)</option><option value="jafari"${pc==='jafari'?' selected':''}>Shia (Ja'fari)</option></select></label>
 <div class="two"><label>Your city${cb('city','city',p.prayer.city)}</label><label>Minutes per prayer<input type="number" name="buffer" min="5" max="60" value="${p.prayer.buffer}"></label></div>
 ${full?`<div class="two"><label>Latitude<input name="lat" inputmode="decimal" value="${p.prayer.lat}"></label><label>Longitude<input name="lng" inputmode="decimal" value="${p.prayer.lng}"></label></div>`:''}</div>`}
/* keeps only what planning needs: whether to keep prayer or service time free, and how prayer times are worked out */
function applyFaith(p,d){if(d.worship!==undefined){const w=d.worship;p.religion=w==='prayers'?'muslim':w==='service'?'service':'none';p.prayers=w==='prayers'?'on':'off'}
 if(d.pcalc!==undefined&&p.religion==='muslim'){p.prayer.asr=d.pcalc==='hanafi'?'hanafi':'standard';if(d.pcalc==='jafari')p.prayer.method='Jafari';else if(p.prayer.method==='Jafari')p.prayer.method='MWL'}
 delete p.madhab;delete p.denom;delete p.relName}
const STEPS=['Start','Timetable','Courses','Your day','How to plan','Review'];
V.setup=()=>{const p=S.profile,st=S.setupStep||0;
 const head=`<div class="wz"><div class="row" style="justify-content:space-between"><span class="cap">Step ${st+1} of ${STEPS.length} · ${STEPS[st]}</span>${S.redo?'<button class="sm ghost" data-act="redo-cancel">Back to my planner</button>':`<button class="sm ghost" data-act="signout">Not ${esc(p.email)}?</button>`}</div><div class="wzbar"><i style="width:${(st+1)/STEPS.length*100}%"></i></div></div>`;
 const nav=(next='Continue')=>`<div class="row wznav">${st?'<button type="button" class="ghost" data-act="wzback">Back</button>':''}<button class="pri" type="submit">${next}</button></div>`;
 let body='';
 if(st===0)body=`<h1>Let's get started</h1><p class="muted">Two quick, optional questions. You can add more in Profile later.</p>
  <form id="wizForm" class="f card"><div class="two"><label>What should we call you? (optional)<input name="name" value="${esc(p.name)}" autocomplete="given-name" maxlength="40"></label><label>Country (optional)${cb('country','country',p.country)}<span class="cap" style="font-weight:400">Helps read timetables written in your language.</span></label></div>${nav()}</form>`;
 else if(st===1)body=`<h1>Add your class timetable</h1><p class="muted">Your lectures become fixed blocks. The planner never puts study time on top of them.</p>
  <div class="opts2">${hoopUp()}
   <div class="card up"><b>Type it in</b><span class="muted">Add each lecture, lab or tutorial with its day and time.</span><div class="row" style="margin-top:10px"><button class="sm" data-act="add-lecture">Add a class</button><button class="sm ghost" data-act="import-lectures">Paste from a sheet</button></div></div></div>
  <section class="card" style="margin-top:16px;padding:0"><div class="row" style="justify-content:space-between;padding:14px 18px"><h3>Your classes</h3><span class="cap">${S.lectures.length} added</span></div>
  ${S.lectures.length?S.lectures.slice().sort((a,b)=>a.day-b.day||tm(a.start)-tm(b.start)).map(l=>{const c=C(l.courseId);return `<div class="lrow"><div class="lmain"><span class="cap">${DAYS[l.day]} · ${clk(l.start)}–${clk(l.end)}</span><b class="lcode">${esc(c?(c.code||c.name):l.title)}</b>${c&&c.code&&nk(c.code)!==nk(c.name)?`<span class="ltitle">${esc(c.name)}</span>`:''}<span class="muted lmeta">${esc(l.type||'Lecture')}${l.group?' · Group '+esc(l.group):''}${l.venue?' · '+esc(l.venue):''}${l.lecturer?' · '+esc(l.lecturer):''}</span></div><button class="sm ghost" data-act="edit-lecture" data-id="${l.id}">Edit</button></div>`}).join(''):'<p class="muted" style="padding:0 18px 18px;margin:0">Nothing yet.</p>'}</section>
  <form id="wizForm" class="row wznav">${'<button type="button" class="ghost" data-act="wzback">Back</button>'}<button class="pri" type="submit">${S.lectures.length?'Continue':'Skip for now'}</button></form>`;
 else if(st===2){const tw=S.courses.reduce((a,c)=>a+(+c.weight||0),0);
  const card=c=>`<div class="card crs"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:12px;align-items:flex-start"><div style="flex:1;min-width:0">${c.self?'<span class="tagp">Personal learning</span>':c.code&&nk(c.code)!==nk(c.name)?`<span class="cap">${esc(c.code)}</span>`:''}<input class="cname" name="n_${c.id}" value="${esc(c.name)}" aria-label="Course name" title="Edit the course name" placeholder="${c.self?'What are you learning? e.g. Python, French, an AWS exam':'Course name'}"></div><button type="button" class="sm ghost" data-act="del-course" data-id="${c.id}">Remove</button></div>
   <div class="four"><label>Weight %<input type="number" name="w_${c.id}" min="0" max="100" value="${c.weight}"></label><label>Difficulty<select name="d_${c.id}">${[1,2,3,4,5].map(i=>`<option value="${i}"${+c.difficulty===i?' selected':''}>${DIFF[i]}</option>`).join('')}</select></label><label>Confidence<select name="c_${c.id}">${[1,2,3,4,5].map(i=>`<option value="${i}"${+c.confidence===i?' selected':''}>${['','Very low','Low','Okay','Good','Very good'][i]}</option>`).join('')}</select></label><label>${c.self?'Target date':'Exam date'}<input type="date" name="e_${c.id}" value="${c.exam||''}"></label></div></div>`;
  const tt=S.courses.filter(c=>!c.self),own=S.courses.filter(c=>c.self);
  body=`<style>.tagp{display:inline-block;font-size:12px;font-weight:600;color:var(--acc,#2a9bc5);background:rgba(42,155,197,.12);padding:2px 8px;border-radius:99px;margin-bottom:4px}.wzsec{margin:18px 0 6px;font-size:16px}</style><h1>Rate your courses</h1><p class="muted">Harder courses, lower confidence and closer exams get more study hours. Click a course name to change it.</p><details class="wexp" open><summary><b>What is weight?</b></summary><p>Weight is the share of your weekly study time a course gets. If you study 20 hours a week, a course with a weight of 25% gets about 5 of those hours. Give more weight to courses with more credits or more work. All the weights together should add up to about 100%. Dirasa fills them in evenly to start, and still adjusts for difficulty, confidence and exam dates.</p></details><style>.wexp{margin:10px 0 4px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:rgba(42,155,197,.06)}.wexp summary{cursor:pointer}.wexp p{margin:8px 0 0;line-height:1.5;color:var(--ink)}</style>
  <form id="wizForm" class="f"><h3 class="wzsec">From your timetable</h3>${tt.map(card).join('')||'<p class="muted">No courses yet. Go back and add your timetable, or add one below.</p>'}
   <h3 class="wzsec">Personal learning</h3><p class="muted" style="margin:0 0 8px">Things you're learning on your own that aren't on your timetable, like a programming language, a certificate or a skill. They get study time too.</p>${own.map(card).join('')}
   <div class="row" style="justify-content:space-between"><div class="row"><button type="button" class="sm" data-act="add-own">Add personal learning</button><button type="button" class="sm ghost" data-act="add-course">Add a course</button></div><span class="cap">weights total ${tw}%</span></div>${nav()}</form>`}
 else if(st===3)body=`<h1>Your day</h1><p class="muted">The planner keeps these times free.</p>
  <form id="wizForm" class="f card"><div class="two"><label>I wake up at<input type="time" name="wake" value="${p.wake}"></label><label>I go to sleep at<input type="time" name="sleep" value="${p.sleep}"></label></div><label>Time format<select name="clock"><option value="12"${is12()?' selected':''}>12-hour (2:30 pm)</option><option value="24"${is12()?'':' selected'}>24-hour (14:30)</option></select></label>
  <label>Language${langSelect('applang')}</label>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="meals"${p.meals?' checked':''}>Keep lunch (12:30) and dinner (19:00) free</label>
  ${faithBlock(p,false)}
  <div class="f" style="margin-top:4px"><div class="row" style="justify-content:space-between"><span style="font-weight:600">Weekly activities <span class="cap" style="font-weight:400">(optional)</span></span><button type="button" class="sm" data-act="add-routine">+ Add</button></div><span class="cap">Things you do on the same days every week, like cooking on Mondays or church on Sundays. That time is kept free.</span>${routineList()}</div>
  <input type="hidden" name="lat" value="${p.prayer.lat}"><input type="hidden" name="lng" value="${p.prayer.lng}">${nav()}</form>`;
 else if(st===4)body=`<h1>How should we plan?</h1><p class="muted">You can change this any time on your profile.</p>
  <form id="wizForm" class="f">
  <fieldset class="modes">${[['hybrid','Plan it with me','Recommended. You lock the sessions you care about; the planner fills the rest and adjusts when things change.'],['auto','Plan it for me','The planner arranges all your study time automatically.'],['manual','I\'ll plan myself','No automatic sessions. You add study blocks on the calendar yourself.']].map(([k,t,d])=>`<label class="opt"><input type="radio" name="mode" value="${k}"${p.mode===k?' checked':''}><span><b>${t}</b><br><small class="muted">${d}</small></span></label>`).join('')}</fieldset>
  <div class="card f">${perDayPick(p)}
  <div class="two"><label>Session length${cb('sessionLen','slen',durText(p.sessionLen),'e.g. 1 hour 30 min')}<small class="muted" style="font-weight:400">Type it (1h 30m, 90, 1:30) or pick from the list.</small></label><label>Break after each session${cb('breakLen','blen',durText(p.breakLen),'e.g. 15 min')}<small id="brkHint" class="muted" style="font-weight:400">How long you rest between two study sessions, up to 2 hours.</small></label></div>
  <div class="two"><label>Study hours per week<input type="number" name="weeklyHours" min="1" max="80" step="0.5" value="${p.weeklyHours}"${+p.perDay?' readonly':''}></label></div>
  <fieldset style="border:0;padding:0;margin:0"><legend class="muted" style="font-size:13px;margin-bottom:6px">Days I can study</legend><div class="row">${DAYS.map((d,i)=>`<label class="pill"><input type="checkbox" name="sd${i}"${p.studyDays[i]?' checked':''}>${d}</label>`).join('')}</div></fieldset>
  <div class="f" style="margin:4px 0 2px"><span style="font-weight:600">When should Dirasa plan your study?</span><span class="cap">Pick one, two or all three. Study sessions are spread across the times you pick.</span>${periodPick(p,'per')}</div>
  ${setupLeisure(p)}</div>${nav()}</form>`;
 else{const wd=[...Array(7)].map((_,i)=>ymd(addD(new Date(),i)));const ses=S.sessions.filter(x=>wd.includes(x.date)&&x.status!=='missed').sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
  body=`<h1>Review your plan</h1><p class="muted">${p.mode==='manual'?'You chose to plan yourself, so nothing was added automatically.':`${(()=>{const st=ses.filter(x=>x.kind!=='leisure'&&x.kind!=='task'),tk=ses.filter(x=>x.kind==='task'),lz=ses.filter(x=>x.kind==='leisure'),H=L=>hrs(L.reduce((a,x)=>a+tm(x.end)-tm(x.start),0));return `${st.length} study ${st.length===1?'session':'sessions'} (${H(st)})${tk.length?`, ${tk.length} task ${tk.length===1?'session':'sessions'} (${H(tk)})`:''}${lz.length?` and ${H(lz)} of free time`:''}`})()} over the next 7 days. Tap <b>Edit</b> on any session to change its time or course, or remove it. Approve when it looks right.`}</p>${p.mode==='manual'?'':`<div class="row" style="margin:0 0 6px;gap:8px"><button type="button" class="sm" data-act="add-session" data-d="${today()}">+ Study session</button><button type="button" class="sm" data-act="quick-task">+ Task</button><button type="button" class="sm" data-act="add-routine">+ Weekly activity</button></div><p class="cap" style="margin:0 0 12px"><b>Study session</b>: time to study a course. <b>Task</b>: something with a deadline, like an assignment; Dirasa plans time for it. <b>Weekly activity</b>: something fixed on set days, like cooking on Mondays. <b>Free time</b> comes from your hobbies.</p>`}
  ${p.mode==='manual'?'':`<section class="card" style="padding:0">${wd.filter(d=>ses.some(x=>x.date===d)).map(d=>{const dx=ses.filter(x=>x.date===d);return `<div class="rvd"><div class="rvh">${pd(d).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})}<span>${dx.length} ${dx.length===1?'session':'sessions'} · ${hrs(dx.reduce((a,x)=>a+tm(x.end)-tm(x.start),0))}</span></div>${[...dx.map(x=>({s:tm(x.start),x})),...S.routines.filter(r=>r.days.includes(di(pd(d)))).map(r=>({s:tm(r.start),r}))].sort((a,b)=>a.s-b.s).map(({x,r})=>{if(r)return `<div class="rvr" style="--c:#8a8f98"><div class="rvt"><b>${clk(r.start)}</b><span>to ${clk(r.end)}</span></div><div class="rvn"><b>${esc(r.label)}</b><span>Weekly activity · fixed</span></div><button type="button" class="sm ghost rved" data-act="edit-routine" data-id="${r.id}">Edit</button></div>`;const c=C(x.courseId),t=T(x.taskId),lz=x.kind==='leisure'?LI(x.leisureId):null,isT=x.kind==='task'&&t;return `<div class="rvr" style="--c:${c?c.color:lz?'#d9a441':'#888'}"><div class="rvt"><b>${clk(x.start)}</b><span>to ${clk(x.end)}</span></div><div class="rvn"><b>${esc(isT?t.title:c?c.name:lz?lz.name:'Study')}</b><span>${x.kind==='leisure'?'Free time':x.kind==='revision'?'Revision':isT?'Task':'Study'} · ${hrs(tm(x.end)-tm(x.start))}${isT?(c?' · '+esc(c.name):''):(t?' · '+esc(t.title):'')}${!isT&&c&&c.code&&nk(c.code)!==nk(c.name)?' · '+esc(c.code):''}${x.locked?' · 🔒 kept':''}</span></div><button type="button" class="sm ghost rved" data-act="rv-edit" data-id="${x.id}">Edit</button></div>`}).join('')}</div>`}).join('')||`<div style="padding:18px"><p class="muted" style="margin:0 0 10px">No study sessions could be planned. ${!S.courses.length?'You have no courses yet: go back and add your timetable or a course.':!p.studyDays.some(Boolean)?'No study days are ticked: go back and pick the days you can study.':!(+p.weeklyHours)?'Your study hours per week are set to 0.':'Your classes and other plans may fill the days you picked. Try more study days, more times of day, or fewer hours.'}</p><button type="button" class="sm" data-act="wz-go" data-step="4">Change study days and times</button></div>`}</section>`}
  <form id="wizForm" class="row wznav"><button type="button" class="ghost" data-act="wzback">Back</button>${p.mode==='manual'?'':'<button type="button" data-act="wzregen">Try a different arrangement</button>'}<button class="pri" type="submit">Approve and start</button></form>`}
 return `<style>.wz{max-width:760px;margin:0 auto 18px}.wzbar{height:4px;background:var(--soft);border-radius:4px;margin-top:8px}.wzbar i{display:block;height:100%;background:var(--acc);border-radius:4px}
 .wzw{max-width:760px;margin:0 auto}.wzw>h1{margin-bottom:4px}.wzw>p.muted{margin:0 0 18px}.wznav{justify-content:flex-end;margin-top:18px}
 .opts2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.up{display:flex;flex-direction:column;gap:4px;cursor:pointer;position:relative}.up:focus-within{outline:2px solid var(--acc2)}
 .lrow{display:flex;align-items:center;gap:12px;padding:12px 18px;border-top:1px solid var(--line);font-size:14px}.lmain{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.lmain .cap{font-size:12.5px}.lcode{font-size:15px;line-height:1.3}.ltitle{line-height:1.38;overflow-wrap:anywhere;white-space:normal}.lmeta{font-size:12.5px}.lrow>button{flex:none}
 .crs{padding:16px}.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:10px}.modes{border:0;padding:0;margin:0;display:grid;gap:10px}
 .rvd{border-top:1px solid var(--line)}.rvd:first-child{border-top:0}.rvh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;padding:14px 20px;background:rgba(42,155,197,.07);font-weight:700;font-size:15px}.rvh span{font-weight:500;font-size:13px;color:var(--mute)}.rvr{display:grid;grid-template-columns:104px minmax(0,1fr) auto;gap:16px;align-items:start;padding:16px 20px;border-top:1px solid var(--line);font-size:15px;line-height:1.4}.rvt{display:flex;flex-direction:column;gap:2px;font-variant-numeric:tabular-nums}.rvt b{font-size:15px}.rvt span{font-size:13px;color:var(--mute)}.rvn{display:flex;flex-direction:column;gap:4px;padding-left:12px;border-left:4px solid var(--c,#888);min-width:0}.rvn b{font-weight:600;overflow-wrap:anywhere}.rvn span{font-size:13px;color:var(--mute)}@media(max-width:480px){.rvr{grid-template-columns:72px minmax(0,1fr) auto;gap:12px;padding:14px 16px}.rvh{padding:12px 16px}}
 @media(max-width:700px){.opts2,.four{grid-template-columns:1fr 1fr}}
 @media(max-width:480px){.opts2{grid-template-columns:1fr}}</style>${head}<div class="wzw">${body}</div>`};

function stats(){const td=today(),mon=ymd(monday()),wk=S.focus.filter(f=>f.date>=mon),tday=S.focus.filter(f=>f.date===td);
 let streak=0;for(let d=new Date();;d=addD(d,-1)){const m=S.focus.filter(f=>f.date===ymd(d)).reduce((a,f)=>a+f.actual,0);if(m>=10)streak++;else if(ymd(d)!==td)break;if(streak>400)break}
 return{today:tday.reduce((a,f)=>a+f.actual,0),week:wk.reduce((a,f)=>a+f.actual,0),streak}}
const avatar=(cls='')=>{const p=S.profile,ph=p.photo;const ok=typeof ph==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(ph);const ini=(p.name||'You').split(/\s+/).map(w=>(w.match(/\p{L}/u)||[''])[0]).filter(Boolean).slice(0,2).join('').toUpperCase();return `<span class="av ${cls}">${ok?`<img src="${ph}" alt="">`:esc(ini)}</span>`};
const hb=(done,target)=>{const n=Math.max(1,Math.ceil(target),Math.ceil(done));let h='';for(let i=0;i<n;i++){const f=done-i;h+='<i class="'+(i>=Math.ceil(target)?'x':f>=1?'f':f>0?'h':'')+'"></i>'}return '<div class="hb" aria-hidden="true">'+h+'</div>'};
const KIC={session:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>',lecture:'<path d="M3 10l9-5 9 5-9 5z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/>',prayer:'<path d="M20 14a8 8 0 1 1-9.5-10A6.5 6.5 0 0 0 20 14z"/>',meal:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>',routine:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',done:'<path d="M5 12l4 4 10-10"/>'};
function itemRow(it,opts={}){const past=opts.date===today()&&it.end<nowMin();const col=it.kind==='session'||it.kind==='lecture'?it.color:'var(--mute)';
 const st=it.status==='done'?' · done':it.status==='missed'?' · missed':'';
 return `<div class="it ${it.kind}${past?' past':''}${it.status==='done'?' done':''}"${it.kind==='session'?` data-act="sess" data-id="${it.id}" role="button" tabindex="0"`:''}>
 <span class="t">${clk(it.start)}<small>${clk(it.end)}</small></span><svg class="ic" viewBox="0 0 24 24" style="--c:${it.kind==='session'||it.kind==='lecture'?col:'var(--mute)'}" aria-hidden="true">${KIC[it.status==='done'?'done':it.kind]||KIC.session}</svg>
 <span class="b"><b>${esc(it.title)}</b><small>${esc(it.sub||'')}${st}${it.locked?' · locked':''}</small></span></div>`}

V.home=()=>{const p=S.profile,d=new Date(),items=dayBusy(d),st=stats(),hr=d.getHours();
 const greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
 const sess=items.filter(i=>i.kind==='session'&&!i.leisure),next=sess.find(i=>i.end>nowMin()&&i.status==='planned');
 const due=S.tasks.filter(t=>t.status!=='done').sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,5);
 const exams=S.courses.filter(c=>c.exam&&c.exam>=today()).sort((a,b)=>a.exam.localeCompare(b.exam)).slice(0,4);
 const mon=ymd(monday()),weekPlanned=S.sessions.filter(s=>s.date>=mon&&s.date<=ymd(addD(monday(),6))).reduce((a,s)=>a+tm(s.end)-tm(s.start),0);
 const missed=S.sessions.filter(s=>s.status==='planned'&&(s.date<today()||(s.date===today()&&tm(s.end)<nowMin()-30)));
 return `
<style>.hgrid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px}.hgrid>.grid{display:flex;flex-direction:column;gap:18px}.hgrid>.grid>:last-child{flex:1}
.agenda{padding:0;overflow:hidden}.agenda .hd{padding:18px 20px 10px;display:flex;justify-content:space-between;gap:10px;align-items:end;flex-wrap:wrap}
@media(max-width:860px){.hgrid{grid-template-columns:1fr}.kpis{grid-template-columns:1fr 1fr}.kpis div:nth-child(3){border-left:0}.kpis div:nth-child(n+3){border-top:1px solid var(--line)}}</style>
<div class="top"><div><p class="dline">${d.toLocaleDateString(LANG==='en'?'en-GB':LOC(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}<span>Week ${(()=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);return Math.ceil(((t-new Date(Date.UTC(t.getUTCFullYear(),0,1)))/864e5+1)/7)})()}</span></p><div class="row" style="gap:14px;flex-wrap:nowrap"><a href="#profile" style="text-decoration:none">${avatar('md')}</a><div><h1>${greet}${p.name?', '+esc(p.name.split(' ')[0]):''}.</h1><p style="margin:2px 0 0;font-weight:700;color:var(--acc)">Build a routine you can keep.</p><a href="#profile" class="setlink" data-act="goto-setup">Change your setup</a></div></div></div>
<div class="row"><button data-act="quick-task">Add a task</button><button class="pri" data-act="go-focus">${next?'Focus on '+esc(next.title):'Start a focus session'}</button></div></div>
<div class="kpis"><div><i>Today's focus</i><b>${hrs(st.today)}</b><span>${sess.filter(x=>x.status==='done').length} of ${sess.length} blocks done</span></div><div><i>This week</i><b>${hrs(st.week)} <small style="font-size:18px;color:var(--mute)">/ ${p.weeklyHours}h</small></b><span>of your target</span></div><div><i>Streak</i><b>${st.streak}</b><span>day${st.streak===1?'':'s'} in a row</span></div><div><i>On your plate</i><b>${S.tasks.filter(t=>t.status!=='done').length}</b><span>open tasks</span></div></div>
${wrStrip()}<div class="hgrid">
 <section class="card agenda"><div class="spiral"></div><div class="hd"><div><h2>Today</h2><span class="cap">${sess.length} study block${sess.length===1?'':'s'} · ${hrs(sess.reduce((a,s)=>a+s.end-s.start,0))} planned</span></div><a href="#timetable" class="pill">Open the week</a></div>
  ${items.length?items.map(i=>itemRow(i,{date:today()})).join(''):'<p style="padding:0 20px 20px" class="muted">Nothing planned today.</p>'}
  ${!sess.length?`<div style="padding:16px 20px;border-top:1px solid var(--line)" class="row"><span class="muted" style="flex:1">No study sessions yet this week.</span><button class="grn sm" data-act="generate">Generate my week</button></div>`:''}
 </section>
 <div class="grid">
  <section class="next"><span class="lbl">${next?'Up next':'Today'}</span>${next?`<h2>${esc(next.title)}</h2><p>${clk(next.start)} – ${clk(next.end)} · ${esc(next.sub)}</p><button data-act="sess-focus" data-id="${next.id}">Start focusing</button>`:`<h2>${sess.length?'All done for today':'Nothing planned yet'}</h2><p>${sess.length?'Rest, or pull something forward from tomorrow.':'Let the planner fill your free time with study blocks.'}</p><button data-act="generate">${sess.length?'Plan the rest of the week':'Generate my week'}</button>`}</section>
  ${missed.length?`<section class="card" style="border-color:var(--warn)"><h3>${missed.length} session${missed.length>1?'s':''} slipped</h3><p class="muted" style="margin:6px 0 12px">Mark what you actually did, then let the planner move the rest into free time.</p><div class="row"><button class="sm" data-act="review-missed">Review</button><button class="sm grn" data-act="reschedule">Reschedule the rest</button></div></section>`:''}
  <section class="card"><div class="row" style="justify-content:space-between"><h3>Due soon</h3><a href="#tasks" class="cap">all tasks</a></div><div class="lst" style="margin-top:8px">${due.length?due.map(t=>{const c=C(t.courseId),dd=t.due?daysBetween(today(),t.due):null;return `<div><span class="dot" style="--c:${c?c.color:'var(--mute)'}"></span><span style="flex:1">${esc(t.title)}<br><small class="muted">${c?esc(c.name):'Personal'}</small></span><span class="pill" style="${dd!==null&&dd<=2?'color:var(--warn)':''}">${dd===null?'no date':dd<0?'overdue':dd===0?'today':dd===1?'tomorrow':'in '+dd+' days'}</span></div>`}).join(''):'<p class="muted">Nothing due. Add assignments so the planner can schedule them.</p>'}</div></section>

 </div>
</div>`};

let ttView='month',monthOff=0,dayDate=today();
function monthItems(ds){const out=[];S.sessions.filter(x=>x.date===ds).sort((a,b)=>a.start.localeCompare(b.start)).forEach(x=>{const c=C(x.courseId),t=T(x.taskId);out.push({id:x.id,act:'sess',c:c?c.color:'#6b7280',t:t?t.title:(c?c.name:'Study'),ty:x.kind==='revision'?'Revision':'Study',done:x.status==='done',miss:x.status==='missed'})});
 S.tasks.filter(t=>t.due===ds&&t.status!=='done').forEach(t=>{const c=C(t.courseId);out.unshift({id:t.id,act:'edit-task',c:c?c.color:'#6b7280',t:t.title,ty:t.cat==='Assignment'?'Assignment':t.cat==='Personal'?'Personal':t.cat==='Reading'?'Reading':'Homework',due:1})});
 S.courses.filter(c=>c.exam===ds).forEach(c=>out.unshift({id:c.id,act:'edit-course',c:c.color,t:c.name,ty:'Exam',ex:1}));return out}
const ev=e=>`<button class="ev${e.done?' done':''}${e.miss?' miss':''}${e.ex?' ex':''}" style="--c:${e.c}" data-act="${e.act}" data-id="${e.id}" title="${esc(e.t)}"><span class="evn">${esc(e.t)}</span>${e.ty?`<span class="evt">${e.ty}</span>`:''}</button>`;
V.timetable=()=>{const p=S.profile,narrow=matchMedia('(max-width:760px)').matches;let body='',title='';
 const tools=`<div class="row">${DEMO?`<button type="button" class="sm ghost prtog" data-act="demo-pray" aria-pressed="${DEMO_PRAY}" title="Optional: plan around the five daily prayers"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3a6 6 0 1 0 6 9A7 7 0 0 1 12 3z"/></svg>${DEMO_PRAY?'Prayer times on':'Prayer times'}</button>`:''}<button class="ghost" data-act="export">Export</button><button class="pri" data-act="addmenu" data-d="${ttView==='day'?dayDate:today()}">+ Add item</button></div>`;
 if(ttView==='month'){const first=new Date();first.setHours(0,0,0,0);first.setDate(1);first.setMonth(first.getMonth()+monthOff);const start=addD(first,-((first.getDay())));
  title=first.toLocaleDateString(LOC(),{month:'long',year:'numeric'});
  body=`<div class="mgrid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div class="mh">${d}</div>`).join('')}${[...Array(42)].map((_,i)=>{const d=addD(start,i),ds=ymd(d),items=monthItems(ds),out=d.getMonth()!==first.getMonth(),wk=d.getDay()===0||d.getDay()===6;
   return `<div class="mc${out?' out':''}${wk?' we':''}${ds===today()?' td':''}" data-act="addmenu" data-d="${ds}"><button class="mn" data-act="openday" data-d="${ds}" aria-label="Open ${d.toDateString()}">${d.getDate()}</button>${narrow?(items.length?`<span class="mcount">${items.length}</span>`:''):items.slice(0,3).map(ev).join('')+(items.length>3?`<button class="more" data-act="openday" data-d="${ds}">+${items.length-3} more</button>`:'')}</div>`}).join('')}</div>`}
 else if(ttView==='week'){const mon=monday(weekOff),days=[...Array(7)].map((_,i)=>addD(mon,i));
  title=`${days[0].toLocaleDateString(LOC(),{day:'numeric',month:'short'})} – ${days[6].toLocaleDateString(LOC(),{day:'numeric',month:'short',year:'numeric'})}`;
  if(narrow){body=`<div class="dtabs">${days.map((d,i)=>`<button data-act="openday" data-d="${ymd(d)}">${DAYS[i]}<b>${d.getDate()}</b></button>`).join('')}</div><p class="cap" style="padding:0 16px 16px">Tap a day to see it hour by hour.</p>`}
  else{const all=days.map(d=>dayBusy(d));const lo=Math.min(tm(p.wake),...all.flat().map(i=>i.start)),hi=Math.max(Math.min(bedMin(p),1440),...all.flat().map(i=>i.end));const H0=Math.floor(lo/60),H1=Math.min(24,Math.ceil(hi/60)),PX=46/60;
   const blk=it=>{const top=(it.start-H0*60)*PX,h=Math.max(16,(it.end-it.start)*PX-2);const col=it.kind==='session'||it.kind==='lecture'?it.color:null;
    return `<div class="blk ${it.kind} ${it.status||''}" style="top:${top}px;height:${h}px;${col?'--c:'+col:''}"${it.kind==='session'?` data-act="sess" data-id="${it.id}" role="button" tabindex="0"`:it.kind==='lecture'?` data-act="edit-lecture" data-id="${it.id}" role="button" tabindex="0"`:it.kind==='routine'?` data-act="edit-routine" data-id="${it.id}" role="button" tabindex="0"`:''} title="${esc(it.title)} ${clk(it.start)}–${clk(it.end)}"><b>${esc(it.title)}</b>${h>30?`<small>${clk(it.start)}–${clk(it.end)}</small>`:''}</div>`};
   body=`<div class="scroll"><div class="wk" style="min-width:760px"><div class="hd" style="border-left:0"></div>${days.map((d,i)=>`<div class="hd ${ymd(d)===today()?'today':''}"><button class="mn" data-act="openday" data-d="${ymd(d)}">${DAYS[i].toUpperCase()} <b>${d.getDate()}</b></button></div>`).join('')}
   <div class="hrs">${[...Array(H1-H0)].map((_,i)=>`<div>${is12()?ft12((H0+i)*60):ft((H0+i)*60)}</div>`).join('')}</div>
   ${days.map((d,i)=>{const ds=ymd(d);return `<div class="col" style="height:${(H1-H0)*46}px">${ds===today()&&nowMin()>H0*60&&nowMin()<H1*60?`<div class="nowline" style="top:${(nowMin()-H0*60)*PX}px"></div>`:''}${all[i].map(blk).join('')}</div>`}).join('')}</div></div>`}}
 else{const d=pd(dayDate),items=dayBusy(d);title=d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'});
  const due=S.tasks.filter(t=>t.due===dayDate&&t.status!=='done'),ex=S.courses.filter(c=>c.exam===dayDate);
  body=`${due.length||ex.length?`<div class="row" style="padding:12px 22px;border-bottom:1px solid var(--line)">${ex.map(c=>ev({id:c.id,act:'edit-course',c:c.color,t:c.name,ty:'Exam',ex:1})).join('')}${due.map(t=>{const c=C(t.courseId);return ev({id:t.id,act:'edit-task',c:c?c.color:'#6b7280',t:t.title,ty:'Due'})}).join('')}</div>`:''}${items.length?items.map(i=>itemRow(i,{date:dayDate})).join(''):'<p class="muted" style="padding:22px">Nothing planned for this day.</p>'}`}
 return `
<style>.ttcard{background:var(--paper);border:1px solid var(--line);border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.04)}
.tthd{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 18px;border-bottom:1px solid var(--line)}
.tthd .nav2{display:flex;align-items:center;gap:8px}.tthd .nav2 button{width:34px;height:34px;min-height:0;padding:0;border-radius:50%}
.tthd h2{font-size:18px}
.mgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.mh{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);text-align:center;padding:8px 0;border-bottom:1px solid var(--line);background:var(--soft)}
.mc{min-height:104px;padding:6px 6px 8px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:3px}
.mc:nth-child(7n+7){border-right:0}.mc.we{background:color-mix(in srgb,var(--soft) 55%,var(--paper))}.mc.out .mn{color:color-mix(in srgb,var(--mute) 55%,transparent)}
.mn{background:none;border:0;box-shadow:none;padding:0 4px;min-height:22px;font-size:12px;font-weight:500;color:var(--mute);align-self:flex-start;border-radius:999px}
.mc.td .mn{background:var(--acc);color:#fff;min-width:24px;height:24px;font-weight:700;display:grid;place-items:center;padding:0 6px}
.ev{display:block;width:100%;text-align:left;font-size:11px;font-weight:600;line-height:1.25;padding:3px 7px;min-height:0;border-radius:6px;background:color-mix(in srgb,var(--c) 16%,var(--paper));border:1px solid color-mix(in srgb,var(--c) 42%,transparent);box-shadow:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
.ev{display:flex!important;justify-content:space-between;gap:6px;align-items:center}.ev .evn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ev .evt{flex:none;font-weight:500;opacity:.65;font-size:10.5px}
.row .ev{width:auto}.mc{cursor:pointer}.mc:hover{background:color-mix(in srgb,var(--soft) 70%,var(--paper))}.ev.done{opacity:.55;text-decoration:line-through}.ev.miss{opacity:.4}.ev.ex{background:var(--c);color:#fff;border-color:var(--c)}
.more{background:none;border:0;box-shadow:none;min-height:0;padding:0 4px;font-size:11px;color:var(--mute);text-align:left}
.mcount{font-size:11px;font-weight:600;color:var(--acc)}
.wk{display:grid;grid-template-columns:52px repeat(7,minmax(0,1fr))}
.wk .hd{padding:8px 6px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);text-align:center;background:var(--soft)}
.wk .hd .mn{font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--mute);align-self:center}.wk .hd .mn b{font-size:15px;color:var(--ink);margin-left:4px}
.wk .hd.today{background:var(--accbg)}
.wk .col{position:relative;border-left:1px solid var(--line);background-image:linear-gradient(var(--soft) 1px,transparent 1px);background-size:100% 46px}
.wk .hrs div{height:46px;font-size:11px;color:var(--mute);text-align:right;padding-right:6px;transform:translateY(-7px)}
.blk{position:absolute;left:3px;right:3px;border-radius:6px;padding:3px 6px;font-size:11px;line-height:1.2;overflow:hidden}
.blk b{font-weight:600;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.blk small{opacity:.8;font-size:10.5px}
.blk.session{background:color-mix(in srgb,var(--c) 16%,var(--paper));border:1px solid color-mix(in srgb,var(--c) 42%,transparent);cursor:pointer}
.blk.session.done{opacity:.55}.blk.session.missed{opacity:.4;text-decoration:line-through}
.blk.lecture{background:color-mix(in srgb,var(--c) 85%,#000);color:#fff;cursor:pointer}
.blk.prayer,.blk.meal,.blk.routine{background:var(--soft);color:var(--mute);border:1px dashed var(--line);font-size:10.5px}.blk.prayer b,.blk.meal b,.blk.routine b{font-weight:500}
.nowline{position:absolute;left:0;right:0;height:2px;background:var(--warn);z-index:3}
.dtabs{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;padding:12px}
.dtabs button{border-radius:12px;padding:6px 0;display:grid;font-size:12px;min-height:52px}.dtabs button b{font-size:18px}
@media(max-width:760px){.mc{min-height:58px;padding:4px}.mh{font-size:10px}}</style>
<div class="top"><div><h1>Calendar</h1><p class="cap" style="margin:4px 0 0">Click any day to add something to it.</p><a href="#profile" class="setlink" data-act="goto-setup">Change your setup</a></div>${tools}</div>
<section class="ttcard"><div class="tthd"><div class="nav2"><button data-act="ttprev" aria-label="Previous">‹</button><button data-act="ttnext" aria-label="Next">›</button><div><h2>${title}</h2><span class="cap">${ttView==='month'?'tap a date to open the day':ttView==='week'?(p.mode==='hybrid'?'locked sessions stay put when you re-plan':'tap a block to edit it'):'hour by hour'}</span></div></div>
<div class="seg">${[['month','Month'],['week','Week'],['day','Day']].map(([k,n])=>`<button data-act="ttview" data-k="${k}" class="${ttView===k?'on':''}">${n}</button>`).join('')}</div></div>
${body}</section>`};
V.tasks=()=>{const list=S.tasks.filter(t=>taskFilter==='all'||(taskFilter==='open'?t.status!=='done':t.status===taskFilter)).sort((a,b)=>(a.status==='done')-(b.status==='done')||(a.due||'9').localeCompare(b.due||'9')||b.priority-a.priority);
 const cnt=k=>S.tasks.filter(t=>k==='open'?t.status!=='done':t.status===k).length;
 return `
<style>.tk{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:start;padding:16px 18px;border-top:1px solid var(--line)}
.tk:first-child{border-top:0}.tk h3{font-size:20px}.tk.done h3{text-decoration:line-through;color:var(--mute)}
.tk .meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.prog{height:5px;background:var(--soft);border-radius:9px;margin-top:9px;max-width:280px}.prog div{height:100%;background:var(--acc2);border-radius:9px}
.chk{width:26px;height:26px;border-radius:50%;border:1.5px solid var(--line);background:var(--paper);padding:0;min-height:0;display:grid;place-items:center;margin-top:2px}
.chk.on{background:var(--acc);border-color:var(--acc);color:#fff}
.subs{margin-top:8px;display:grid;gap:4px;font-size:14px}.subs label{display:flex;gap:8px;align-items:center}
@media(max-width:600px){.tk{grid-template-columns:auto minmax(0,1fr)}.tk .acts{grid-column:2}}</style>
<div class="top"><div><p class="cap">${cnt('open')} open · ${cnt('done')} finished</p><h1>Tasks</h1></div><div class="row"><button data-act="add-routine">+ Weekly activity</button><button class="pri" data-act="quick-task">Add a task</button></div></div>
<div class="seg" style="margin-bottom:16px">${[['open','Open'],['todo','To do'],['doing','In progress'],['done','Completed'],['all','All']].map(([k,n])=>`<button data-act="tfilter" data-k="${k}" class="${taskFilter===k?'on':''}">${n}</button>`).join('')}</div>
<section class="card" style="padding:0">${list.length?list.map(t=>{const c=C(t.courseId),dd=t.due?daysBetween(today(),t.due):null,pct=Math.min(100,(+t.spent||0)/(+t.est||1)*100),planned=S.sessions.filter(s=>s.taskId===t.id&&s.status==='planned').length;
 return `<div class="tk ${t.status==='done'?'done':''}"><button class="chk ${t.status==='done'?'on':''}" data-act="tdone" data-id="${t.id}" aria-label="Mark complete">${t.status==='done'?'✓':''}</button>
 <div><h3>${esc(t.title)}</h3><div class="meta"><span class="pill"><span class="dot" style="--c:${c?c.color:'var(--mute)'}"></span>${c?esc(c.name):'Personal'}</span><span class="pill">${esc(t.cat||'Task')}</span>${Array.isArray(t.days)&&t.days.length?`<span class="pill">${t.days.map(i=>DAYS[i]).join(', ')} only</span>`:''}${t.due?`<span class="pill" style="${dd!==null&&dd<=2&&t.status!=='done'?'color:var(--warn)':''}">due ${pd(t.due).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})}</span>`:''}<span class="pill">${['','Low','Medium','High'][t.priority]||'Medium'} priority</span><span class="pill">${status(t)}</span></div>
 ${t.desc?`<p class="muted" style="margin:8px 0 0">${esc(t.desc)}</p>`:''}
 ${t.subtasks&&t.subtasks.length?`<div class="subs">${t.subtasks.map((s,i)=>`<label><input type="checkbox" data-act="sub" data-id="${t.id}" data-i="${i}"${s.done?' checked':''}>${esc(s.t)}</label>`).join('')}</div>`:''}
 <div class="prog"><div style="width:${pct}%"></div></div><small class="muted">${hrs((+t.spent||0)*60)} of ${hrs((+t.est||1)*60)} done${planned?` · ${planned} session${planned>1?'s':''} planned`:''}</small></div>
 <div class="row acts">${t.status!=='done'?`<button class="sm grn" data-act="plan-task" data-id="${t.id}">Plan it</button><button class="sm" data-act="focus-task" data-id="${t.id}">Focus</button>`:''}<button class="sm ghost" data-act="edit-task" data-id="${t.id}">Edit</button></div></div>`}).join(''):'<p class="muted" style="padding:20px">No tasks here. Add an assignment, a reading or an exam to prepare for.</p>'}</section>
<p class="cap" style="margin-top:12px">“Plan it” splits the remaining hours into sessions before the deadline and locks them into your week.</p>`};
const status=t=>t.status==='done'?'Completed':t.status==='doing'?'In progress':'To do';

/* focus */
const MODES={pomodoro:{n:'Pomodoro',f:25,b:5},extended:{n:'Extended',f:50,b:10},deep:{n:'Deep work',f:90,b:15},custom:{n:'Custom',f:40,b:8}};
let F={mode:'pomodoro',f:25,b:5,phase:'focus',left:25*60,running:false,end:0,courseId:'',taskId:'',focused:0,startedAt:null,cycles:0,full:false};
let tick=null;
V.focus=()=>{const m=Math.floor(F.left/60),s=F.left%60,tot=(F.phase==='focus'?F.f:F.b)*60,pct=1-F.left/tot,c=C(F.courseId),t=T(F.taskId);
 const hist=S.focus.slice().sort((a,b)=>(b.date+b.start).localeCompare(a.date+a.start)).slice(0,4);
 return `
<style>.fz{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px}.fz>.grid{grid-template-rows:auto 1fr}
.dial{display:grid;place-items:center;align-content:center;padding:30px 20px}
.dial svg{width:min(320px,74vw);height:auto}
@keyframes beat{0%,100%{transform:scale(1)}12%{transform:scale(1.055)}24%{transform:scale(1)}36%{transform:scale(1.035)}52%{transform:scale(1)}}
@keyframes glow{0%,100%{opacity:.0}12%{opacity:.35}36%{opacity:.22}60%{opacity:0}}
.heart{position:relative;display:grid;place-items:center}.heart.on{animation:beat 1.1s ease-in-out infinite}
.heart .halo{position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,var(--hc,#c0566e) 0,transparent 70%);opacity:0;pointer-events:none}.heart.on .halo{animation:glow 1.1s ease-in-out infinite}
.dial .tm{font-size:clamp(56px,11vw,80px);line-height:1;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.full{position:fixed;inset:0;z-index:40;background:var(--bg);display:grid;place-items:center;text-align:center;padding:20px}
@media(max-width:860px){.fz{grid-template-columns:1fr}}</style>
<div class="top"><div><p class="cap">${F.phase==='focus'?'focus':'break'} · ${MODES[F.mode].n.toLowerCase()} ${F.f}/${F.b}</p><h1>Focus</h1></div></div>
<div class="fz">
 <section class="card dial paperbg" id="dialCard">
  <div class="heart${F.running&&F.phase==='focus'?' on':''}" style="--hc:${c?c.color:'#c0566e'}"><span class="halo"></span>
   <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="var(--paper)" stroke="var(--line)" stroke-width="2"/><circle id="ring" cx="100" cy="100" r="88" fill="none" stroke="${F.phase==='focus'?(c?c.color:'var(--acc)'):'var(--acc2)'}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${2*Math.PI*88}" stroke-dashoffset="${2*Math.PI*88*(1-pct)}" transform="rotate(-90 100 100)"/></svg>
   <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 17%;text-align:center;pointer-events:none"><div class="tm" id="tm">${pad(m)}:${pad(s)}</div><div class="cap" id="tmsub" title="${c?esc(c.name):''}" style="max-width:100%;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.25;font-size:clamp(11px,2.6vw,14px)">${F.phase==='focus'?(c?esc(c.name):'choose a course'):'stretch, water, eyes off the screen'}</div></div>
  </div>
  ${walker(pct,c?c.color:'var(--acc)')}
  <div class="row" style="margin-top:14px;justify-content:center">
   ${F.running?`<button class="pri" data-act="f-pause">Pause</button>`:`<button class="pri" data-act="f-start">${F.startedAt?'Resume':'Start'}</button>`}
   <button data-act="f-end"${F.startedAt?'':' disabled'}>End and save</button><button class="ghost" data-act="f-reset">Reset</button><button class="ghost" data-act="f-full">Full screen</button>
  </div>
  ${t?`<p style="margin:16px 0 0;text-align:center">Working on <b>${esc(t.title)}</b></p>`:''}
 </section>
 <div class="grid">
  <section class="card f"><h3>Set up</h3>
   <div class="seg">${Object.entries(MODES).map(([k,v])=>`<button data-act="f-mode" data-k="${k}" class="${F.mode===k?'on':''}"${F.startedAt?' disabled':''}>${v.n}</button>`).join('')}</div>
   ${F.mode==='custom'?`<div class="two"><label>Focus (min)<input type="number" id="cf" min="5" max="180" value="${F.f}"></label><label>Break (min)<input type="number" id="cb" min="1" max="60" value="${F.b}"></label></div>`:''}
   <label>Course<select id="fcourse">${courseOpts(F.courseId,'No course')}</select></label>
   <label>Task<select id="ftask"><option value="">No specific task</option>${S.tasks.filter(x=>x.status!=='done'&&(!F.courseId||x.courseId===F.courseId)).map(x=>`<option value="${x.id}"${x.id===F.taskId?' selected':''}>${esc(x.title)}</option>`).join('')}</select></label>
  </section>
  <section class="card"><div class="row" style="justify-content:space-between"><h3>Recent sessions</h3><a href="#analytics" class="cap">Stats</a></div><div class="lst" style="margin-top:8px">${hist.length?hist.map(h=>{const hc=C(h.courseId);return `<div><span class="dot" style="--c:${hc?hc.color:'var(--mute)'}"></span><span style="flex:1">${hc?esc(hc.name):'General'}<br><small class="muted">${pd(h.date).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})} · ${clk(h.start)} · ${MODES[h.mode]?MODES[h.mode].n:''}</small></span><b>${hrs(h.actual)}</b></div>`}).join(''):'<p class="muted">Your finished sessions will appear here.</p>'}</div></section>
 </div>
</div>
${F.full?`<div class="full" id="fullv"><div><p class="cap">${F.phase==='focus'?(c?esc(c.name):'focus'):'break'}${t?' · '+esc(t.title):''}</p><div class="heart${F.running&&F.phase==='focus'?' on':''}"><div class="tm" id="tm2" style="font-size:clamp(90px,22vw,180px);font-weight:600;line-height:1;font-variant-numeric:tabular-nums">${pad(m)}:${pad(s)}</div></div><div class="row" style="justify-content:center;margin-top:20px">${F.running?'<button class="pri" data-act="f-pause">Pause</button>':'<button class="pri" data-act="f-start">Resume</button>'}<button data-act="f-full">Leave full screen</button></div></div></div>`:''}`};
/* ---------- focus walk: a little stick figure walks the line as the session runs, picks up coins on the way and opens a gift at the end ---------- */
const WCOIN=[.25,.5,.75],WX0=18,WX1=262;
function walkMan(g,moving){const limb=(y,a,len)=>`<g transform="rotate(${a} 0 ${y})">${moving?`<animateTransform attributeName="transform" type="rotate" values="${a} 0 ${y};${-a} 0 ${y};${a} 0 ${y}" dur=".7s" repeatCount="indefinite"/>`:''}<line x1="0" y1="${y}" x2="0" y2="${y+len}"/></g>`;
 return `<g class="wman" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none">${moving?'<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.2;0 0" dur=".35s" repeatCount="indefinite"/>':''}
  ${g==='female'?'<path d="M-2 -34 q-8 1 -7 11" stroke-width="2.6"/>':''}
  <circle cx="0" cy="-30" r="5" fill="var(--paper)"/>
  ${g==='male'?'<path d="M-5.2 -31.5 q1 -6 5.2 -5.6 q4.4 .2 5.2 5" fill="var(--ink)" stroke-width="1.2"/>':''}
  ${limb(-23,32,10)}${limb(-23,-32,10)}
  <line x1="0" y1="-25" x2="0" y2="-13"/>
  ${g==='female'?'<path d="M-2.5 -23 L2.5 -23 L7 -11 L-7 -11 Z" fill="var(--ink)" stroke-width="1.2"/>':''}
  ${limb(-13,24,13)}${limb(-13,-24,13)}</g>`}
function walker(pct,col){if(F.phase!=='focus')pct=1;const x=WX0+(WX1-WX0)*Math.max(0,Math.min(1,pct)),moving=F.running&&F.phase==='focus',g=S.profile.gender||'';
 return `<div class="walk${pct>=1?' win':''}" id="walk" style="--wc:${col}" aria-hidden="true"><svg viewBox="0 0 300 74">
  <rect x="${WX0}" y="58" width="${WX1-WX0+22}" height="7" rx="3.5" fill="var(--soft)" stroke="var(--line)"/>
  <rect id="wfill" x="${WX0}" y="58" width="${(WX1-WX0)*pct}" height="7" rx="3.5" fill="var(--wc)"/>
  ${WCOIN.map((c,i)=>`<g class="wcoin${pct>=c?' got':''}" data-c="${c}"><circle cx="${WX0+(WX1-WX0)*c}" cy="44" r="6.5" fill="#f2b632" stroke="#c98a12" stroke-width="1.4"/><path d="M${WX0+(WX1-WX0)*c} 40.5v7" stroke="#c98a12" stroke-width="1.6" stroke-linecap="round"/></g>`).join('')}
  <g class="wgift" transform="translate(${WX1+12} 0)"><g class="wsp"><path d="M-12 22l3 3M12 22l-3 3M0 14v4M-16 34h4M16 34h-4" stroke="#f2b632" stroke-width="2" stroke-linecap="round"/></g>
   <rect x="-10" y="40" width="20" height="17" rx="2" fill="var(--wc)"/><rect x="-1.6" y="40" width="3.2" height="17" fill="var(--paper)"/>
   <g class="wlid"><rect x="-12" y="34" width="24" height="6" rx="1.5" fill="var(--wc)"/><rect x="-1.6" y="34" width="3.2" height="6" fill="var(--paper)"/><path d="M0 34c-6-7-10-2-5 0M0 34c6-7 10-2 5 0" fill="none" stroke="var(--wc)" stroke-width="2"/></g></g>
  <g id="wman" transform="translate(${x} 57) scale(1.25)">${walkMan(g,moving)}</g></svg>
  <p class="wcap"><span class="wpick" role="group" aria-label="Walker">${[['','Plain'],['female','Woman'],['male','Man']].map(([k,n])=>`<button type="button" class="${g===k?'on':''}" data-act="walker" data-g="${k}" aria-pressed="${g===k}" title="${n}">${n}</button>`).join('')}</span><span class="wcoins">🪙 <b id="wcn">${WCOIN.filter(c=>pct>=c).length}</b>/3</span><span id="wmsg">${pct>=1?'Gift unlocked. Well done!':moving?'Keep going: every coin is a bit of progress':F.startedAt?'Paused':'Start the timer to set off'}</span></p></div>`}
function walkUpd(pct){const w=$('#walk');if(!w)return;pct=Math.max(0,Math.min(1,pct));const m=$('#wman'),f=$('#wfill');if(m)m.setAttribute('transform',`translate(${WX0+(WX1-WX0)*pct} 57) scale(1.25)`);if(f)f.setAttribute('width',(WX1-WX0)*pct);
 let n=0;w.querySelectorAll('.wcoin').forEach(c=>{const got=pct>=+c.dataset.c;if(got)n++;c.classList.toggle('got',got)});const cn=$('#wcn');if(cn&&cn.textContent!=n)cn.textContent=n;
 if(pct>=1&&!w.classList.contains('win')){w.classList.add('win');const t=$('#wmsg');if(t)t.textContent='Gift unlocked. Well done!'}}
function updTimer(){const m=Math.floor(F.left/60),s=F.left%60,txt=pad(m)+':'+pad(s);const a=$('#tm'),b=$('#tm2'),r=$('#ring');if(a)a.textContent=txt;if(b)b.textContent=txt;
 if(r){const tot=(F.phase==='focus'?F.f:F.b)*60;r.setAttribute('stroke-dashoffset',2*Math.PI*88*(F.left/tot))}walkUpd(F.phase==='focus'?1-F.left/((F.f||1)*60):1);document.title=(F.running?txt+' · ':'')+(F.running?'Dirasa':'Dirasa · Free Study Planner for University Students')}
function chime(){try{const ac=chime.ac||(chime.ac=new (window.AudioContext||window.webkitAudioContext)());[0,.25].forEach((d,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=i?880:660;g.gain.setValueAtTime(.0001,ac.currentTime+d);g.gain.exponentialRampToValueAtTime(.2,ac.currentTime+d+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d+.6);o.connect(g).connect(ac.destination);o.start(ac.currentTime+d);o.stop(ac.currentTime+d+.7)})}catch(e){}}
function runTick(){clearInterval(tick);tick=setInterval(()=>{if(!F.running)return;const left=Math.max(0,Math.round((F.end-Date.now())/1000));
 if(F.phase==='focus')F.focused+=Math.max(0,F.left-left);F.left=left;
 if(left<=0){chime();if(F.phase==='focus'){if(logFocus(true))F.loggedAny=1;F.cycles++;F.phase='break';F.left=F.b*60;toast('Focus block done. Take a break.')}else{F.phase='focus';F.left=F.f*60;F.startedAt=new Date();F.focused=0;toast('Break over. Back to it.')}F.end=Date.now()+F.left*1000;render()}else updTimer()},500)}
addEventListener('pagehide',()=>{try{if(F.running&&F.phase==='focus'){F.focused+=Math.max(0,F.left-Math.max(0,Math.round((F.end-Date.now())/1000)));F.left=Math.max(0,Math.round((F.end-Date.now())/1000));logFocus(false)}}catch(e){}});
function logFocus(blockDone){const mins=Math.round(F.focused/60);if(mins<1||!F.startedAt)return 0;const st=F.startedAt;
 S.focus.push({id:uid(),date:ymd(st),start:ft(st.getHours()*60+st.getMinutes()),courseId:F.courseId||null,taskId:F.taskId||null,mode:F.mode,planned:F.f,actual:mins,completed:!!blockDone});
 const t=T(F.taskId);if(t){t.spent=Math.round(((+t.spent||0)+mins/60)*100)/100;if(t.status==='todo')t.status='doing'}
 const ses=S.sessions.find(s=>s.date===ymd(st)&&s.status==='planned'&&(F.taskId?s.taskId===F.taskId:s.courseId===F.courseId)&&Math.abs(tm(s.start)-(st.getHours()*60+st.getMinutes()))<120);if(ses&&mins>=15)ses.status='done';
 F.focused=0;F.startedAt=new Date();save();return mins}
function endFocus(){const mins=logFocus(false);if(mins)toast('Saved '+mins+' focused minutes.');else if(!F.loggedAny)toast('Session under a minute, not saved.');else toast('Focus session saved.');F.loggedAny=0;
 F=Object.assign(F,{phase:'focus',left:F.f*60,running:false,startedAt:null,focused:0,cycles:0,full:false});clearInterval(tick);document.title='Dirasa · Free Study Planner for University Students'}

/* courses */
/* this week for every course, whatever range Stats is set to */
function courseWeek(){const o=[stR,stC,fsOff];stR='week';stC='';fsOff=0;const L=stCourse(stData());[stR,stC,fsOff]=o;return L}
const cNeeds=x=>(x.s&&x.s[0]==='w')||(x.due!==undefined&&x.due<=1);
const cBar=({c,act,goal,pace},k)=>{const mx=Math.max(goal,act,1);return `<span class="cr-b" style="--c:${c.color}"><i data-k="${k+c.id}" style="width:${(act/mx*100).toFixed(1)}%"></i>${goal&&pace<1?`<em style="inset-inline-start:${goal*pace/mx*100}%"></em>`:''}</span>`};
const stTag=s=>s?`<span class="stt ${s[0]}"><i aria-hidden="true">${s[2]}</i><span>${s[1]}</span></span>`:'';
V.courses=()=>{const L=courseWeek(),tw=Math.round(S.courses.reduce((a,c)=>a+(+c.weight||0),0)),A=L.filter(cNeeds),B=L.filter(x=>!cNeeds(x));
 const all={};S.focus.forEach(f=>{const k=fKey(f);all[k]=(all[k]||0)+ +f.actual});const top=Math.max(60,...Object.values(all));
 /* a book gets thicker with every hour you have ever studied for it; its ribbon reaches the bottom when this week's goal is done */
 const bk=x=>{const c=x.c,n=c.name.length,fs=Math.max(9,Math.min(n<16?25:n<30?22:n<48?18.5:n<75?15.5:12.5,118/wordW(c.name))),p=x.goal?Math.min(1,x.act/x.goal):0,d=Math.round(20+26*Math.min(1,(all[c.id]||0)/top));
  return `<li><a class="bs" href="#course-${c.id}" style="--c:${c.color};--d:${d}px"><span class="b3"><span class="b3-f"><b data-nt style="font-size:${fs.toFixed(1)}px">${esc(c.name)}</b>${c.code?`<small data-nt>${esc(c.code)}</small>`:''}${p?`<i class="rib" style="height:${(14+p*86).toFixed(0)}%"></i>`:''}</span><span class="b3-s" aria-hidden="true"></span><span class="b3-t" aria-hidden="true"></span></span><span class="bs-l"><span data-nt><b>${flu(x.act)}</b>${x.goal?` <small>/ ${fl(x.goal)}</small>`:''}</span>${x.s&&(x.s[0]==='w'||x.s[3]===3)?`<span class="stt ${x.s[0]}" title="${x.s[1]}"><i aria-hidden="true">${x.s[2]}</i></span>`:''}<small>${x.due===undefined&&x.s?x.s[1]:x.next}</small></span></a></li>`};
 return `<div class="top"><div><p class="cap">${Math.abs(tw-100)>5&&S.courses.length>1?`${S.courses.length} courses · weights add up to ${tw}%`:S.courses.length>1?`${S.courses.length} courses`:''}</p><h1>Courses</h1></div><div class="row">${L.length?stCta(L):''}<button data-act="add-course">Add a course</button></div></div>
 ${L.length?`<ul class="shelf nite">${[...A,...B].map(bk).join('')}</ul>`:'<section class="shelf nite none"><p>No courses yet. Add one and Dirasa plans study time for it.</p></section>'}`};
/* width of the longest word of a name at 1px, so a cover can pick a size where no word has to break */
let wwX=null;function wordW(t){if(!wwX){wwX=document.createElement('canvas').getContext('2d');wwX.font='750 100px '+getComputedStyle(document.body).fontFamily}return Math.max(.1,...String(t).split(/\s+/).map(w=>wwX.measureText(w).width/100))}
/* short day name in the reader's language */
const dShort=i=>addD(monday(),i).toLocaleDateString(GLOC(),{weekday:'short'});
/* one course: this week, its tasks and what you have done */
let cId='',cPush=false,cBack=null;
function courseHTML(x){const c=x.c,td=today(),k=di(new Date());
 const day=i=>{const ds=ymd(addD(monday(),i)),ls=S.lectures.filter(l=>l.courseId===c.id&&l.day===i).map(l=>({t:tm(l.start),h:`<button class="wk-c" data-act="edit-lecture" data-id="${l.id}"><b data-nt>${clk(l.start)}</b><span>${esc(l.type||'Lecture')}</span>${l.venue?`<small data-nt>${esc(l.venue)}</small>`:''}</button>`}));
  const ss=S.sessions.filter(s=>s.courseId===c.id&&s.kind!=='leisure'&&s.date===ds).map(s=>({t:tm(s.start),h:`<button class="wk-s ${s.status==='done'?'done':s.status==='missed'||ds<td?'miss':''}" data-act="sess" data-id="${s.id}"><b data-nt>${clk(s.start)}</b><span>${s.status==='done'?'Done':s.status==='missed'||ds<td?'Missed':'Study'}</span></button>`}));
  const m=fSum(S.focus.filter(f=>f.date===ds&&fKey(f)===c.id)),all=ls.concat(ss).sort((a,b)=>a.t-b.t);
  return `<div class="wk-d${i===k?' now':''}${all.length||m?'':' nil'}"><p data-nt>${dShort(i)}</p>${all.map(y=>y.h).join('')}${m?`<strong data-nt>${fl(m)}</strong>`:''}</div>`};
 const ts=S.tasks.filter(t=>t.courseId===c.id&&t.status!=='done').sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')||b.priority-a.priority),fs=S.focus.filter(f=>fKey(f)===c.id).sort((a,b)=>(b.date+(b.start||'')).localeCompare(a.date+(a.start||''))),dt=(d,o)=>pd(d).toLocaleDateString(GLOC(),o);
 return `<header class="cx"><span class="bk big" style="--c:${c.color}" data-nt aria-hidden="true"><em>${esc(bCode(c))}</em></span><div><h2 id="cpT" data-nt>${esc(c.name)}</h2><dl>${c.code?`<div><dt>Code</dt><dd data-nt>${esc(c.code)}</dd></div>`:''}${c.exam?`<div><dt>Exam</dt><dd data-nt>${dt(c.exam,{weekday:'short',day:'numeric',month:'short'})}</dd></div>`:''}${c.credits?`<div><dt>Credits</dt><dd data-nt>${c.credits}</dd></div>`:''}</dl></div><div class="row"><button data-act="edit-course" data-id="${c.id}">Edit</button><button class="cta" data-act="focus-course" data-id="${c.id}">Start focusing</button></div></header>
 <section class="tl nite wk"><div class="wk-t"><div><h3>This week</h3><p class="num" data-nt>${flu(x.act)}${x.goal?`<small> / ${fl(x.goal)}</small>`:''}</p></div>${stTag(x.s)}</div>${cBar(x,'cx')}<div class="wk-g">${[0,1,2,3,4,5,6].map(day).join('')}</div></section>
 <div class="cx2"><section class="tl"><div class="cx-h"><h3>Tasks</h3><button class="sm" data-act="quick-task" data-c="${c.id}">Add a task</button></div>${ts.length?`<ul class="tl-l">${ts.slice(0,6).map(t=>{const d=t.due?daysBetween(td,t.due):null;return `<li><button class="tick" data-act="tdone" data-id="${t.id}" aria-label="Mark complete"></button><button class="tl-b" data-act="edit-task" data-id="${t.id}"><b data-nt>${esc(t.title)}</b><small${d!==null&&d<=1?' class="hot"':''}>${d===null?esc(t.cat||'Task'):d<0?'Overdue':d===0?'Due today':d===1?'Due tomorrow':`Due in ${d} days`}</small></button></li>`}).join('')}</ul>${ts.length>6?'<a class="cap" href="#tasks">all tasks</a>':''}`:'<p class="muted">Nothing due</p>'}</section>
 <section class="tl"><div class="cx-h"><h3>Recent sessions</h3></div>${fs.length?`<ul class="tl-l">${fs.slice(0,Math.max(4,Math.min(6,ts.length))).map(f=>{const t=f.taskId&&T(f.taskId);return `<li class="ses"><span data-nt>${dt(f.date,{weekday:'short',day:'numeric',month:'short'})}${f.start?', '+clk(f.start):''}${t?`<small>${esc(t.title)}</small>`:''}</span><b data-nt>${fl(f.actual)}</b></li>`}).join('')}</ul>`:'<p class="muted">No time yet</p>'}</section></div>`}
/* the course opens over a blurred page. Its address is #course-…, so Back closes it and a refresh keeps it open */
function coursePop(){const x=route==='courses'&&cId&&courseWeek().find(x=>x.c.id===cId);let p=$('#cpop');const app=document.querySelector('.app'),root=document.documentElement;
 if(!x){if(p){p.remove();app.inert=false;root.style.overflow=root.style.paddingInlineEnd='';const b=cBack&&document.querySelector(`.bs[href="#course-${cBack}"]`);if(b)b.focus({preventScroll:true})}cBack=null;return}
 const fresh=!p;if(fresh){p=document.createElement('div');p.id='cpop';p.className='cpop';p.innerHTML='<div class="cpb" role="dialog" aria-modal="true" aria-labelledby="cpT" tabindex="-1"><button class="cpx" data-act="cp-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="cpi"></div></div>';p.addEventListener('click',e=>{if(e.target===p)courseClose()});document.body.appendChild(p);const w=innerWidth-root.clientWidth;root.style.overflow='hidden';if(w)root.style.paddingInlineEnd=w+'px';app.inert=true}
 p.querySelector('.cpi').innerHTML=courseHTML(x);cBack=cId;if(fresh)p.querySelector('.cpb').focus({preventScroll:true})}
function courseClose(){if(cPush){cPush=false;history.back()}else{history.replaceState(null,'','#courses');render()}}
document.addEventListener('keydown',e=>{if(!$('#cpop')||CK||$('#sheet').classList.contains('open'))return;if(e.key==='Escape'){e.stopPropagation();courseClose()}else if(e.key==='Tab'){const f=[...document.querySelectorAll('#cpop button,#cpop a')],a=document.activeElement;if(!e.shiftKey&&a===f[f.length-1]){e.preventDefault();f[0].focus()}else if(e.shiftKey&&(a===f[0]||a.className==='cpb')){e.preventDefault();f[f.length-1].focus()}}},true);

/* four letters for the spine of a book: the letters of the code, or the initials of a longer name */
function bCode(c){const m=String(c.code||'').match(/[A-Za-z]{2,5}/);if(m)return m[0].toUpperCase();const w=String(c.name||'').split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>1&&!/^(and|the|of|for|in|on|to|with|et|und|der|die|des|les|la|le|de|du|en|del|el|e|y|i|ii|iii|iv)$/i.test(x));return (w.length>1?w.slice(0,4).map(x=>[...x][0]).join(''):[...(w[0]||c.name||'')].slice(0,4).join('')).toUpperCase()}
function coverText(c){const code=String(c.code||'').trim();const m=code.match(/^([A-Za-z]{2,6})\s?(\d{2,4}[A-Za-z]?)$/);if(m)return [m[1].toUpperCase(),m[2]];
 if(code&&code.length<=8)return [code.toUpperCase(),''];const w=String(c.name||'').trim().split(/\s+/).filter(Boolean);if(!w.length)return ['',''];
 return w.length===1?[w[0].slice(0,9),'']:[w[0].slice(0,9),w.slice(1).join(' ').slice(0,12)]}
/* ---------- Ctrl K: one box to do or find anything ---------- */
let CK=null;const ckT=x=>trOne(x)||x;
function ckItems(){const g=(l,v,a,x)=>({g:l,t:v,a,...x}),q='Quick actions',L=[g(q,ckT('Start focusing'),'go-focus'),g(q,ckT('Add a task'),'quick-task'),g(q,ckT('Add an exam'),'add-exam'),g(q,ckT('Add a course'),'add-course'),g(q,ckT('Generate my week'),'generate'),...(wrSlot()!==null?[g(q,ckT('Monthly wrap'),'wr-open',{id:'month'})]:[]),g(q,ckT('Export your timetable'),'export')];
 VIEWS.concat([['notes','Notifications']]).forEach(([k,n])=>L.push(g('Go to',ckT(n),'ck-go',{id:k})));S.courses.forEach(c=>L.push(g('Courses',cLab(c),'ck-go',{id:'course-'+c.id,c:c.color})));S.tasks.filter(t=>t.status!=='done').forEach(t=>L.push(g('Tasks',t.title,'edit-task',{id:t.id})));return L}
function ckDraw(){const q=fold($('#ckIn').value),L=CK.all.filter(x=>!q||fold(x.t).includes(q)),o=q?L.slice(0,12):L.filter(x=>x.g==='Quick actions');CK.list=o;CK.i=Math.max(0,Math.min(CK.i,o.length-1));let last='';
 $('#ckL').innerHTML=o.length?o.map((x,i)=>`${x.g!==last?`<p>${last=x.g}</p>`:''}<button role="option" id="ck${i}" aria-selected="${i===CK.i}" class="${i===CK.i?'on':''}" data-act="ck-run" data-i="${i}" tabindex="-1" data-nt>${x.c?`<i style="background:${x.c}"></i>`:''}${esc(x.t)}</button>`).join(''):'<p>Nothing found</p>';$('#ckIn').setAttribute('aria-activedescendant','ck'+CK.i);const on=$('#ckL .on');if(on)on.scrollIntoView({block:'nearest'})}
function ckOpen(){if(CK||WS||!S.onboarded)return;closeSheet();CK={all:ckItems(),i:0,back:document.activeElement};const d=document.createElement('div');d.className='ckm';d.id='ckm';d.innerHTML=`<div class="ckb" role="dialog" aria-modal="true" aria-label="Search"><label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="ckIn" type="text" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="ckL" placeholder="Type a command or search"><kbd data-nt>Esc</kbd></label><div id="ckL" role="listbox"></div></div>`;
 document.body.appendChild(d);d.addEventListener('mousedown',e=>{if(e.target===d)ckClose()});$('#ckIn').addEventListener('input',()=>{CK.i=0;ckDraw()});ckDraw();$('#ckIn').focus()}
function ckClose(){if(!CK)return;const b=CK.back;CK=null;$('#ckm').remove();if(b&&b.isConnected)b.focus({preventScroll:true})}
function ckRun(i){const x=CK&&CK.list[i];if(!x)return;ckClose();if(x.a==='ck-go'){location.hash=x.id;return}const b=document.createElement('button');b.hidden=true;b.dataset.act=x.a;if(x.id)b.dataset.id=x.id;document.body.appendChild(b);b.click();b.remove()}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')&&S.onboarded){e.preventDefault();CK?ckClose():ckOpen();return}if(!CK)return;if(e.key==='Escape'){e.preventDefault();ckClose()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=CK.list.length||1;CK.i=(CK.i+(e.key==='ArrowDown'?1:-1)+n)%n;ckDraw()}else if(e.key==='Enter'){e.preventDefault();ckRun(CK.i)}else if(e.key==='Tab')e.preventDefault()});

/* ---------- shared focus helpers ---------- */
/* months here are always the Gregorian ones, also where the language's own calendar differs */
const GLOC=()=>LOC()+'-u-ca-gregory';
const fl=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?h+'h'+(r?' '+r+'m':''):r+'m'};
const fCourse=f=>{const t=f.taskId&&T(f.taskId);return C(f.courseId)||(t&&C(t.courseId))||null};
const fIn=(a,b)=>S.focus.filter(f=>f.date>=a&&f.date<=b&&+f.actual>0);
const fSum=l=>l.reduce((a,f)=>a+(+f.actual||0),0);
const fBy=l=>{const m=new Map();l.forEach(f=>{const c=fCourse(f),k=c?c.id:'';const o=m.get(k)||{c,m:0};o.m+=+f.actual;m.set(k,o)});return [...m.values()].sort((a,b)=>b.m-a.m)};
const flu=m=>fl(m).replace(/[a-z]+/g,'<small>$&</small>');
const fCol=c=>c?c.color:'#7c8791',fName=c=>c?esc(c.name):'General';

/* ---------- focus week: every session drawn at the time of day it happened ---------- */
let fsOff=0;
function focusWeek(){const mon=monday(fsOff),days=[...Array(7)].map((_,i)=>addD(mon,i)),all=fIn(ymd(mon),ymd(days[6])).filter(f=>!stC||fKey(f)===stC),td=today();
 const ends=all.map(f=>Math.min(1440,tm(f.start)+ +f.actual)),lo=Math.floor(Math.min(480,...all.map(f=>tm(f.start)))/120)*120,hi=Math.min(1440,Math.ceil(Math.max(1200,...ends)/120)*120),W=hi-lo;
 const step=W>840?240:180,ticks=[];for(let t=lo;t<hi-60;t+=step)ticks.push(t);
 return `<section class="card fs"><div class="fs-h"><div><h3>When you studied</h3><p class="cap">Each block is one session, placed at the time you did it.</p></div></div>
 <div class="fs-b"><div class="fs-t">${days.map(d=>{const ds=ymd(d),l=all.filter(f=>f.date===ds);return `<div class="fs-r${ds===td?' now':''}"><span data-nt>${d.toLocaleDateString(GLOC(),{weekday:'short'})}</span><div class="fs-l">${l.map(f=>{const s=tm(f.start),e=Math.min(hi,s+ +f.actual),c=fCourse(f);return `<i style="inset-inline-start:${(s-lo)/W*100}%;width:${Math.max(.8,(e-s)/W*100)}%;background:${fCol(c)}" title="${c?esc(c.name)+' · ':''}${clk(s)} · ${fl(f.actual)}"></i>`}).join('')}</div><b data-nt>${l.length?fl(fSum(l)):''}</b></div>`}).join('')}
   <div class="fs-r fs-x" aria-hidden="true" data-nt><span></span><div class="fs-l">${ticks.map(t=>`<small style="inset-inline-start:${(t-lo)/W*100}%">${is12()?ft12(t):ft(t)}</small>`).join('')}</div><b></b></div>
   ${all.length?'':'<p class="muted">No focus time here yet. Finish a session on the Focus page and it shows up.</p>'}</div></div></section>`}

/* ---------- wrap: a month or a year of focus on one page ---------- */
let wrView='month',wrOff=null,wrDay='';
function wrRange(v,off){const n=new Date();return v==='year'?[new Date(n.getFullYear()+off,0,1),new Date(n.getFullYear()+off,11,31)]:[new Date(n.getFullYear(),n.getMonth()+off,1),new Date(n.getFullYear(),n.getMonth()+off+1,0)]}
const wrHas=(v,off)=>{const [a,b]=wrRange(v,off);return fIn(ymd(a),ymd(b)).length>0};
/* a wrap belongs to the end of the month: it opens on the last day and closes after the 3rd. 0 = this month, -1 = the one that just ended, null = closed */
function wrSlot(){const n=new Date(),o=n.getDate()<=3?-1:addD(n,1).getDate()===1?0:null;return o!==null&&wrHas('month',o)?o:null}
const wrYear=()=>{const o=wrSlot();return o!==null&&new Date().getMonth()===(o?0:11)};
function wrStart(v){wrView=v==='year'&&wrYear()?'year':'month';wrDay='';wrOff=wrSlot()||0}
function wrData(){const [a,b]=wrRange(wrView,wrOff),A=ymd(a),B=ymd(b),l=fIn(A,B),td=today(),day={},H={};
 l.forEach(f=>{(day[f.date]=day[f.date]||[]).push(f);const k=periodOf(tm(f.start));H[k]=(H[k]||0)+ +f.actual});
 const sum={};for(const k in day)sum[k]=fSum(day[k]);
 let run=0,best=0;for(let d=new Date(a);d<=b;d=addD(d,1)){run=(sum[ymd(d)]||0)>=10?run+1:0;best=Math.max(best,run)}
 const top=Object.keys(sum).sort((x,y)=>sum[y]-sum[x])[0]||'',per=Object.keys(H).sort((x,y)=>H[y]-H[x])[0];
 const ses=S.sessions.filter(s=>s.kind!=='leisure'&&s.date>=A&&s.date<=B&&(s.date<td||s.status==='done'));
 const [pa,pb]=wrRange(wrView,wrOff-1),prev=fSum(fIn(ymd(pa),ymd(pb))),tot=fSum(l);
 return {a,b,l,day,sum,run:best,top,per:per?PERIODS.find(x=>x[0]===per)[1]:'',tot,len:Math.round((b-a)/864e5)+1,n:Object.keys(sum).length,kept:ses.filter(s=>s.status==='done').length,ses:ses.length,diff:B<td&&prev?tot-prev:null,by:fBy(l),
  title:wrView==='year'?String(a.getFullYear()):a.toLocaleDateString(GLOC(),{month:'long',year:'numeric'})}}
const wrSize=(m,mx)=>Math.round(24+60*Math.sqrt(Math.min(1,m/mx)));
const wrMax=w=>Math.max(120,...Object.values(w.sum));
function wrRows(w){const d=w.top&&pd(w.top);return [['Focus time',fl(w.tot)],['Days studied',w.n+' / '+w.len],['Best day',d?d.toLocaleDateString(GLOC(),{day:'numeric',month:'short'})+', '+fl(w.sum[w.top]):'–'],['Longest run',w.run+(w.run===1?' day':' days'),1],['Favourite time',w.per||'–',1],
 ...(w.ses?[['Planned sessions kept',w.kept+' / '+w.ses]]:[]),...(w.diff!==null?[[wrView==='year'?'Change from the year before':'Change from the month before',(w.diff<0?'−':'+')+fl(Math.abs(w.diff))]]:[])]}
V.wrap=()=>{if(wrSlot()===null){const n=new Date(),f=(d)=>d.toLocaleDateString(GLOC(),{day:'numeric',month:'long'}),a=new Date(n.getFullYear(),n.getMonth()+1,0);return `<div class="wr-top"><div><a href="#analytics" class="cap">Stats</a><h1>Monthly wrap</h1></div></div><section class="card wr-off">${popper()}<div><h3>Your next wrap opens on ${f(a)}.</h3><p class="muted">It stays open until ${f(new Date(n.getFullYear(),n.getMonth()+1,3))}.</p></div></section>`}if(wrOff===null)wrStart('month');const w=wrData(),mx=wrMax(w),td=today();let cal;
 if(wrView==='month'){const lead=di(w.a);cal=`<div class="wr-cal"><div class="wr-wd" data-nt aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>`<span>${addD(monday(),i).toLocaleDateString(GLOC(),{weekday:'short'})}</span>`).join('')}</div><div class="wr-g">${'<span></span>'.repeat(lead)}${[...Array(w.len)].map((_,i)=>{const d=addD(w.a,i),ds=ymd(d),m=w.sum[ds]||0;
   return m?`<button class="wr-c${ds===wrDay?' on':''}${ds===td?' now':''}" data-act="wr-day" data-d="${ds}" aria-pressed="${ds===wrDay}" aria-label="${d.toLocaleDateString(GLOC(),{day:'numeric',month:'long'})}, ${fl(m)}" data-nt><small>${i+1}</small><i style="--s:${wrSize(m,mx)}%;background:${fCol(fBy(w.day[ds])[0].c)}"></i></button>`:`<span class="wr-c${ds===td?' now':''}" data-nt><small>${i+1}</small></span>`}).join('')}</div></div>
   ${wrDay&&w.day[wrDay]?`<p class="wr-say" role="status" data-nt><b>${pd(wrDay).toLocaleDateString(GLOC(),{weekday:'long',day:'numeric',month:'long'})}</b>${fBy(w.day[wrDay]).map(x=>`<span><i style="background:${fCol(x.c)}"></i>${x.c?esc(x.c.name):esc(trOne('General')||'General')} ${fl(x.m)}</span>`).join('')}</p>`:'<p class="cap">A bigger mark means more focus time. Its colour is the course you studied most. Tap a day for details.</p>'}`}
 else cal=`<div class="wr-y">${[...Array(12)].map((_,m)=>{const a=new Date(w.a.getFullYear(),m,1),n=new Date(w.a.getFullYear(),m+1,0).getDate();let t=0;const g=[...Array(n)].map((_,i)=>{const v=w.sum[ymd(addD(a,i))]||0;t+=v;return v?`<i style="opacity:${(.3+.7*Math.min(1,v/mx)).toFixed(2)}"></i>`:'<i class="z"></i>'}).join('');
   return `<button class="wr-m" data-act="wr-month" data-m="${m}" data-nt${t?'':' disabled'}><b>${a.toLocaleDateString(GLOC(),{month:'short'})}</b><small>${t?fl(t):''}</small><span class="wr-mg" aria-hidden="true">${'<s></s>'.repeat(di(a))}${g}</span></button>`}).join('')}</div><p class="cap">Each square is a day; darker means more focus time. Tap a month to open it.</p>`;
 if(w.l.length&&wrMode==='city')cal=`<div class="ct-w"><canvas id="city" tabindex="0" role="img" aria-label="${esc(w.title)}" data-nt></canvas><div class="tipc" hidden data-nt></div></div><p class="cap">Every day you studied is a building. The taller it is, the longer you focused. Drag to turn it.</p>`;
 return `<div class="wr-top"><div><a href="#analytics" class="cap">Stats</a><h1 data-nt>${esc(w.title)}</h1></div>
  <div class="row"><button class="ppb" id="wrPop" data-act="wr-pop" aria-label="Congratulations!">${popper()}</button>${wrYear()?`<div class="seg">${[['month','Month'],['year','Year']].map(([k,n])=>`<button data-act="wr-view" data-k="${k}" class="${wrView===k?'on':''}" aria-pressed="${wrView===k}">${n}</button>`).join('')}</div>`:''}</div></div>
 <div class="wr"><section class="card">${w.l.length?`<div class="wr-tools"><div class="seg">${[['city','City'],['cal','Calendar']].map(([k,n])=>`<button id="wm-${k}" data-act="wr-mode" data-k="${k}" class="${wrMode===k?'on':''}" aria-pressed="${wrMode===k}">${n}</button>`).join('')}</div><button class="wr-play pri" id="wsPlay" data-act="ws-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Play the wrap</span></button></div>`:''}${cal}</section>
 <section class="wr-side">${w.l.length?`<dl class="led">${wrRows(w).map(([k,v,t])=>`<div><dt>${k}</dt><dd${t?'':' data-nt'}>${v}</dd></div>`).join('')}</dl>
  <h3>Where the time went</h3><div class="wr-rib" aria-hidden="true">${w.by.map(x=>`<i style="flex:${x.m};background:${fCol(x.c)}"></i>`).join('')}</div>
  <ul class="ckey col">${w.by.map(x=>`<li><i style="background:${fCol(x.c)}"></i><span>${fName(x.c)}</span><b data-nt>${fl(x.m)}</b></li>`).join('')}</ul>
  <button data-act="wr-save">Save as picture</button>`:`<h3>Nothing to wrap up yet</h3><p class="muted">No focus time here yet. Finish a session on the Focus page and it shows up.</p><button class="pri" data-act="go-focus">Start focusing</button>`}</section></div>`};
/* the same page as a picture, drawn by hand so nothing has to be downloaded */
function wrPicture(){const w=wrData(),W=1080,H=1350,P=80,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),cs=getComputedStyle(document.documentElement),dark=curBg()==='black',v=(n,d)=>dark?d:(cs.getPropertyValue(n).trim()||d);
 const ink=v('--ink','#14161b'),mute=v('--mute','#6b7280'),line=v('--line','#e6e8ec'),acc=dark?'#14161b':v('--acc','#2a9bc5'),soft=v('--soft','#f5f6f8'),rtl=RTL.includes(LANG),tr=s=>trOne(s)||s,F=(s,wt)=>{x.font=wt+' '+s+'px "Segoe UI",system-ui,-apple-system,Roboto,Arial,sans-serif'};
 const X=p=>rtl?W-p:p,put=(s,p,y,end)=>{x.textAlign=(end?!rtl:rtl)?'right':'left';x.fillText(s,X(p),y)},cut=(s,mw)=>{if(x.measureText(s).width<=mw)return s;while(s.length>1&&x.measureText(s+'…').width>mw)s=s.slice(0,-1);return s+'…'},dot=(cx,cy,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()};
 x.direction=rtl?'rtl':'ltr';x.fillStyle=v('--paper','#ffffff');x.fillRect(0,0,W,H);x.fillStyle=ink;F(76,700);put(w.title,P,140);const mx=wrMax(w);let y=200;
 if(wrView==='month'){const c=(W-2*P)/7,lead=di(w.a),nr=Math.ceil((w.len+lead)/7),ch=Math.min(126,650/nr);for(let i=0;i<w.len;i++){const k=i+lead,cx=X(P+c*(k%7+.5)),cy=y+ch*(Math.floor(k/7)+.5),m=w.sum[ymd(addD(w.a,i))]||0;
   if(m)dot(cx,cy,wrSize(m,mx)/100*50,fCol(fBy(w.day[ymd(addD(w.a,i))])[0].c));else{x.fillStyle=mute;F(22,500);x.textAlign='center';x.fillText(i+1,cx,cy+8)}}y+=ch*nr+40}
 else{const c=(W-2*P)/4,s=24;for(let m=0;m<12;m++){const a=new Date(w.a.getFullYear(),m,1),n=new Date(w.a.getFullYear(),m+1,0).getDate(),bx=P+c*(m%4),by=y+224*Math.floor(m/4);x.fillStyle=mute;F(24,600);put(a.toLocaleDateString(GLOC(),{month:'short'}),bx,by+10);
   for(let i=0;i<n;i++){const k=i+di(a),q=w.sum[ymd(addD(a,i))]||0,px=bx+(k%7)*(s+5);x.globalAlpha=q?.3+.7*Math.min(1,q/mx):1;x.fillStyle=q?acc:soft;x.fillRect(rtl?W-px-s:px,by+26+Math.floor(k/7)*(s+3),s,s)}x.globalAlpha=1}y+=690}
 const rows=wrRows(w).slice(0,5),colW=(W-2*P-60)/2;rows.forEach(([k,q,t],i)=>{const yy=y+30+i*62;x.fillStyle=mute;F(25,500);put(cut(tr(k),colW*.55),P,yy);x.fillStyle=ink;F(27,700);put(t?tr(q):rtl&&!/[\u0600-\u06ff]/.test(q)?'\u2066'+q+'\u2069':q,P+colW,yy,1);x.fillStyle=line;x.fillRect(rtl?W-P-colW:P,yy+20,colW,2)});
 w.by.slice(0,5).forEach((o,i)=>{const yy=y+30+i*62,p0=P+colW+60;dot(X(p0+10),yy-9,10,fCol(o.c));x.fillStyle=ink;F(25,500);put(cut(o.c?o.c.name:tr('General'),colW-180),p0+34,yy);F(27,700);put(fl(o.m),W-P,yy,1)});
 x.fillStyle=ink;F(28,700);put('Dirasa',P,H-60);x.fillStyle=mute;F(24,500);put('dirasaplanner.com',W-P,H-60,1);
 cv.toBlob(b=>b&&saveFile('dirasa-wrap-'+(wrView==='year'?w.a.getFullYear():ymd(w.a).slice(0,7))+'.png',b,'image/png'),'image/png')}

/* ---------- notifications: one list per week. It is kept on this device only, and a new Monday throws the old list away ---------- */
let noteDemo=null,noteFresh=new Set();
function noteLoad(){const wk=ymd(monday());let o=noteDemo;if(!DEMO)try{o=JSON.parse(localStorage.getItem('isp-notes:'+S.profile.email)||'null')}catch(e){o=null}
 return o&&o.week===wk&&Array.isArray(o.items)?o:{week:wk,items:[],old:!!o}}
function noteStore(o){if(DEMO)noteDemo=o;else try{localStorage.setItem('isp-notes:'+S.profile.email,JSON.stringify(o))}catch(e){}}
const unmarked=()=>S.sessions.filter(s=>s.status==='planned'&&(s.date<today()||(s.date===today()&&tm(s.end)<nowMin()-30)));
/* what a saved entry says right now; null once it no longer applies */
function noteView(x){const r=String(x.ref||''),n=+x.n||0,td=today(),go=(l,a,id)=>({l,a,id:id||''});
 if(x.kind==='recap')return{t:'New week, new list',b:'Last week\'s notifications were cleared.'};
 if(x.kind==='wrap'||x.kind==='year'){if(!/^\d{4}-\d{2}$/.test(r)||wrSlot()===null||r!==ymd(wrRange('month',wrSlot())[0]).slice(0,7))return null;const d=pd(r+'-01');return{t:`Your ${x.kind==='year'?d.getFullYear():d.toLocaleDateString(GLOC(),{month:'long'})} wrap is ready`,b:x.kind==='year'?'See your whole year of studying on one page.':'See your whole month of studying on one page.',go:go('Open','wr-open',x.kind==='year'?'year':'month')}}
 if(x.kind==='streak')return x.date===td&&stats().today<10?{t:`Keep your ${n} day streak`,b:'Focus for 10 minutes before the day ends.',go:go('Start focusing','go-focus')}:null;
 if(x.kind==='run')return{t:`${n} days in a row`,b:'You have studied every day without a gap.'};
 if(x.kind==='goal')return{t:'Weekly goal reached',b:`You focused for ${fl(stats().week)} this week.`};
 if(x.kind==='missed'){const m=unmarked().length;return m?{t:m===1?'1 session to mark':`${m} sessions to mark`,b:'Did you do them? Mark them so your plan stays right.',go:go('Review','review-missed')}:null}
 if(x.kind==='due'){const t=T(r);if(!t||t.status==='done'||!t.due)return null;const d=daysBetween(td,t.due);return d>1?null:{t:esc(t.title),nt:1,w:1,b:d<0?'Overdue':d?'Due tomorrow':'Due today',go:go('Open','edit-task',t.id)}}
 if(x.kind==='exam'){const c=C(r);if(!c||!c.exam)return null;const d=daysBetween(td,c.exam);return d<0||d>7?null:{t:esc(c.name),nt:1,w:d<3,b:d===0?'Exam today':d===1?'Exam tomorrow':`Exam in ${d} days`,go:go('Start focusing','focus-course',c.id)}}
 return null}
function noteSync(){const o=noteLoad(),td=today(),n=new Date(),st=stats(),have=new Set(o.items.map(x=>x.id)),k0=o.items.length;
 const add=(id,kind,ref,num)=>{if(have.has(id))return;have.add(id);o.items.push({id,kind,ref:ref||'',n:num||0,date:td,read:false})};
 const lw=fSum(fIn(ymd(monday(-1)),ymd(addD(monday(),-1))));if(lw||o.old)add('recap','recap','',lw);
 const ws=wrSlot();if(ws!==null){const r=ymd(wrRange('month',ws)[0]).slice(0,7);add('wrap-'+r,'wrap',r);if(wrYear())add('year-'+r,'year',r)}
 if(st.streak&&st.today<10)add('streak-'+td,'streak','',st.streak);if(st.today>=10&&[3,7,14,21,30,50,75,100,150,200,300,365].includes(st.streak))add('run-'+st.streak,'run','',st.streak);
 if(+S.profile.weeklyHours&&st.week>=S.profile.weeklyHours*60)add('goal','goal');if(unmarked().length)add('missed','missed');
 S.tasks.forEach(t=>{if(t.status!=='done'&&t.due){const d=daysBetween(td,t.due);if(d<=1&&d>=-7)add('due-'+t.id,'due',t.id)}});
 S.courses.forEach(c=>{if(c.exam){const d=daysBetween(td,c.exam);if(d>=0&&d<=7)add('exam-'+c.id,'exam',c.id)}});
 if(o.items.length!==k0)noteStore(o);return o}
const noteList=()=>noteSync().items.map(x=>({x,v:noteView(x)})).filter(y=>y.v);
function noteOpen(){const o=noteSync();let ch=0;o.items.forEach(x=>{if(!x.read&&noteView(x)){noteFresh.add(x.id);x.read=true;ch=1}});if(ch)noteStore(o)}
function noteBell(){const b=$('#mbell'),n=S.onboarded?noteList().filter(y=>!y.x.read).length:0;if(b)b.innerHTML=icon('notes')+(n?`<em data-nt>${n}</em>`:'');return n}
V.notes=()=>{const all=noteList().sort((a,b)=>b.x.date.localeCompare(a.x.date)||(b.v.w?1:0)-(a.v.w?1:0)),td=today(),k=di(new Date()),left=7-k;
 const row=({x,v})=>`<li class="${noteFresh.has(x.id)?'new':''}"><div><b${v.nt?' data-nt':''}>${v.t}</b><p${v.w?' class="w"':''}>${v.b}</p></div>${v.go?`<button class="sm" data-act="${v.go.a}" data-id="${esc(v.go.id)}">${v.go.l}</button>`:''}</li>`;
 const grp=(n,l)=>l.length?`<h3>${n}</h3><ul class="nt-l">${l.map(row).join('')}</ul>`:'';
 return `<div class="nt"><h1>Notifications</h1>
 <div class="nt-w"><div class="nt-d" data-nt aria-hidden="true">${[0,1,2,3,4,5,6].map(i=>`<span class="${i<k?'p':i===k?'p on':''}"><i></i>${addD(monday(),i).toLocaleDateString(GLOC(),{weekday:'narrow'})}</span>`).join('')}</div>
  <p><b>${left===1?'Clears tomorrow':`Clears in ${left} days`}</b><span>This list is deleted every Monday and starts again for the new week.</span></p></div>
 ${grp('Today',all.filter(y=>y.x.date===td))}${grp('Earlier this week',all.filter(y=>y.x.date!==td))}</div>`};
/* a quiet strip on Home while a finished month or year is waiting to be opened */
function wrStrip(){const l=noteList().filter(y=>/^(wrap|year)$/.test(y.x.kind)&&!y.x.used),y=l.find(y=>y.x.kind==='year')||l[0];return y?`<div class="wr-strip"><div><b>${y.v.t}</b><span>${y.v.b}</span></div><button class="sm" data-act="wr-open" data-id="${y.v.go.id}">Open</button></div>`:''}

/* analytics */
/* ---------- stats: one page, two filters (time range and course). Every chart below follows both ---------- */
let stR='week',stC='',stPin=-1;const stPrev={},rmo=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const fKey=f=>{const c=fCourse(f);return c?c.id:'-'};
function stRange(off){const n=new Date();if(stR==='month')return wrRange('month',off);if(stR==='weeks')return [addD(monday(),-77+84*off),addD(monday(),6+84*off)];return [monday(off),addD(monday(off),6)]}
function stData(){const [a,b]=stRange(fsOff),[pa,pb]=stRange(fsOff-1),wk=stR==='weeks',n=wk?12:Math.round((b-a)/864e5)+1,ok=f=>!stC||fKey(f)===stC;
 const mk=(a,b)=>{const B=[...Array(n)].map((_,i)=>({d:addD(a,wk?i*7:i),m:0,by:{}}));fIn(ymd(a),ymd(b)).filter(ok).forEach(f=>{const i=Math.floor(Math.round((pd(f.date)-a)/864e5)/(wk?7:1)),x=B[i];if(!x)return;x.m+=+f.actual;const k=fKey(f);x.by[k]=(x.by[k]||0)+ +f.actual});return B};
 const all=fIn(ymd(a),ymd(b)),list=all.filter(ok),cur=mk(a,b),pre=mk(pa,pb);return {a,b,n,wk,all,list,cur,pre,tot:fSum(list),ptot:pre.reduce((s,x)=>s+x.m,0)}}
const stGoalD=()=>{const p=S.profile;return (+p.weeklyHours||0)*60/Math.max(1,p.studyDays.filter(Boolean).length)};
/* your usual week: the average of the last four full weeks that have any time in them; upTo counts only as far into the week as today */
function stUsual(upTo){const k=di(new Date());let s=0,n=0;for(let w=1;w<=4;w++){const m=monday(-w),full=fSum(fIn(ymd(m),ymd(addD(m,6))));if(!full)continue;n++;s+=upTo?fSum(fIn(ymd(m),ymd(addD(m,k)))):full}return n?s/n:0}
const stLabel=(D,i)=>{const d=D.cur[i].d,o={day:'numeric',month:'short'};return D.wk?d.toLocaleDateString(GLOC(),o)+' – '+addD(d,6).toLocaleDateString(GLOC(),o):d.toLocaleDateString(GLOC(),{weekday:'long',...o})};
const tGen=()=>esc(trOne('General')||'General');
const byRows=by=>Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,m])=>{const c=C(k);return `<span><i style="background:${fCol(c)}"></i>${c?esc(c.name):tGen()}<b>${fl(m)}</b></span>`}).join('');
function stChart(D){const goal=stC?0:D.wk?(+S.profile.weeklyHours||0)*60:stGoalD(),top=Math.max(60,...D.cur.map(x=>x.m),...D.pre.map(x=>x.m),goal?goal*1.08:0),st=[30,60,120,180,240,360,480,600,900,1200,1800,2400,3600].find(s=>top/s<=3)||6000,mx=Math.ceil(top/st)*st,td=today();
 const lab=(x,i)=>D.wk?x.d.toLocaleDateString(GLOC(),{day:'numeric',month:'short'}):stR==='week'?x.d.toLocaleDateString(GLOC(),{weekday:'short'}):String(i+1);
 const now=(x)=>D.wk?ymd(x.d)<=td&&ymd(addD(x.d,6))>=td:ymd(x.d)===td;
 return `<div class="sc" id="stChart" tabindex="0" role="group" aria-label="Focus time" data-mx="${mx}"><div class="sc-g" aria-hidden="true" data-nt>${[...Array(mx/st+1)].map((_,i)=>`<span style="bottom:${i*st/mx*100}%"><em>${i?fl(i*st):''}</em></span>`).join('')}</div>
  <div class="sc-p">${D.cur.map((x,i)=>`<div class="sc-c${now(x)?' now':''}${x.m?'':' z'}" data-i="${i}"><div class="sc-s" data-k="bar${i}" data-h="${(x.m/mx*100).toFixed(2)}">${Object.entries(x.by).sort((a,b)=>b[1]-a[1]).map(([k,m])=>`<i style="flex:${m};background:${fCol(C(k))}"></i>`).join('')}</div><small data-nt><span>${lab(x,i)}</span>${stR!=='month'&&x.m?`<b>${fl(x.m)}</b>`:''}</small></div>`).join('')}
   ${D.ptot?`<svg class="sc-l" viewBox="0 0 ${D.n} 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${D.pre.map((x,i)=>(i+.5)+','+(100-x.m/mx*100).toFixed(2)).join(' ')}"/></svg>`:''}
   ${goal?`<div class="sc-goal" style="bottom:${goal/mx*100}%"><span>Goal</span></div>`:''}</div>
  <div class="tipc" id="stTip" role="status" hidden data-nt></div></div>`}
function stShow(i){if(window.Desk3D)Desk3D.hover(i);const ch=$('#stChart'),t=$('#stTip');if(!ch||!t)return;ch.querySelectorAll('.sc-c').forEach(c=>c.classList.toggle('on',+c.dataset.i===i));if(i<0){t.hidden=true;return}const D=stShow.D,x=D.cur[i],p=D.pre[i].m,tr=s=>trOne(s)||s;
 t.innerHTML=`<b>${stLabel(D,i)}</b><strong>${x.m?fl(x.m):esc(tr('No focus time'))}</strong>${byRows(x.by)}${D.ptot?`<small>${esc(tr('Period before'))}: ${fl(p)}</small>`:''}`;t.hidden=false;
 const c=ch.querySelector(`[data-i="${i}"]`).getBoundingClientRect(),b=ch.getBoundingClientRect(),w=t.offsetWidth,g=ch.classList.contains('d3')?c.width/2+8:14,mid=c.left+c.width/2-b.left,r=mid+g+w<b.width;t.style.left=Math.max(0,Math.min(b.width-w,r?mid+g:mid-g-w))+'px';t.style.top=ch.classList.contains('d3')?Math.max(12,Math.min(b.height-t.offsetHeight-12,c.top-b.top-10))+'px':''}
/* one card per course, the one that needs you first. Choosing a card filters the chart and opens its details underneath */
function stCourse(D){const al={};allocation(+S.profile.weeklyHours).forEach(a=>al[a.c.id]=a.h*60);const live=!fsOff&&!D.wk,td=today(),len=Math.round((D.b-D.a)/864e5)+1,pace=live?Math.min(1,(Math.round((pd(td)-D.a)/864e5)+1)/len):1,A=ymd(D.a),B=ymd(D.b),tot=fSum(D.all)||1;
 return S.courses.map(c=>{const act=fSum(D.all.filter(f=>fKey(f)===c.id)),goal=live?Math.round((al[c.id]||0)*len/7):0,ex=c.exam?daysBetween(td,c.exam):null,open=S.tasks.filter(t=>t.courseId===c.id&&t.status!=='done'),left=open.reduce((a,t)=>a+Math.max(0,(+t.est||0)-(+t.spent||0))*60,0),due=open.filter(t=>t.due).map(t=>daysBetween(td,t.due)).sort((a,b)=>a-b)[0];
  const ses=S.sessions.filter(s=>s.courseId===c.id&&s.kind!=='leisure'&&s.date>=A&&s.date<=B&&(s.date<td||s.status==='done')),gap=goal*pace-act;
  const s=!goal?null:act>=goal?['g','Goal reached','✓',3]:ex!==null&&ex>=0&&ex<=7?['w','Exam soon','!',0]:!act?['n','No time yet','–',1]:act<goal*pace*.7?['w','Behind','!',1]:['g','On track','✓',2];
  const next=ex!==null&&ex>=0&&(due===undefined||ex<=due)?(ex===0?'Exam today':ex===1?'Exam tomorrow':`Exam in ${ex} days`):due===undefined?'Nothing due':due<0?'Overdue':due===0?'Due today':due===1?'Due tomorrow':`Due in ${due} days`;
  return {c,act,goal,pace,left,ses,gap,s,next,due:ex!==null&&ex>=0&&(due===undefined||ex<due)?ex:due,open:open.length,share:Math.round(act/tot*100)}}).sort((a,b)=>(a.s?a.s[3]:0)-(b.s?b.s[3]:0)||b.gap-a.gap||b.act-a.act)}
const book=c=>`<span class="bk" style="--c:${c.color}" data-nt aria-hidden="true"><em>${esc(bCode(c))}</em></span>`;
function stCourses(L){const mx0=Math.max(1,...L.map(x=>x.act));
 return `<section class="tl crs${L.length>6?' wide':''}"><h2>Courses</h2><div class="crl">${L.map(({c,act,goal,pace,s,next,ses,left,share})=>{const mx=goal?Math.max(goal,act):mx0,on=stC===c.id;return `<button class="cr${on?' on':''}" id="cs-${c.id}" data-act="st-course" data-id="${c.id}" aria-pressed="${on}">${book(c)}<span class="cr-n"><b data-nt>${esc(c.name)}</b><small>${next}</small></span><span class="cr-v" data-nt><b>${flu(act)}</b>${goal?` <small>/ ${fl(goal)}</small>`:''}</span><span class="cr-b" style="--c:${c.color}"><i data-k="cs${c.id}" data-w="${(act/mx*100).toFixed(1)}"></i>${goal&&pace<1?`<em style="inset-inline-start:${goal*pace/mx*100}%"></em>`:''}</span>${s?`<span class="stt ${s[0]}"><i aria-hidden="true">${s[2]}</i><span>${s[1]}</span></span>`:'<span></span>'}</button>${on?`<div class="cs-d"><dl><div><dt>Planned sessions kept</dt><dd data-nt>${ses.length?ses.filter(s=>s.status==='done').length+' / '+ses.length:'–'}</dd></div><div><dt>Task work left</dt><dd data-nt>${left?fl(left):'–'}</dd></div><div><dt>Share of your time</dt><dd data-nt>${share}%</dd></div></dl><div class="row"><button class="sm" data-act="edit-course" data-id="${c.id}">Edit</button><button class="sm pri" data-act="focus-course" data-id="${c.id}">Start focusing</button></div></div>`:''}`}).join('')}</div></section>`}
/* the shape: one corner for each course. A corner reaches further out the longer you focus on that course, so the whole shape grows with your time.
   The thin outline is your goal for each course, or the period before when there is no goal to show */
let rdP=null;
function stShape(D,L){const G=S.courses.map(c=>L.find(x=>x.c.id===c.id)),A=(G.length>12?[...G].sort((a,b)=>b.act-a.act).slice(0,12):G);if(A.length<3)return '';
 const live=A.some(x=>x.goal),pv={};if(!live){const [pa,pb]=stRange(fsOff-1);fIn(ymd(pa),ymd(pb)).forEach(f=>{const k=fKey(f);pv[k]=(pv[k]||0)+ +f.actual})}
 const ref=A.map(x=>live?x.goal:pv[x.c.id]||0),mx=Math.max(60,...A.map(x=>x.act),...ref),n=A.length,at=(i,r)=>{const a=i/n*2*Math.PI-Math.PI/2;return [Math.cos(a)*r,Math.sin(a)*r]},P=v=>v.map((r,i)=>at(i,r).map(q=>q.toFixed(1)).join()).join(' '),v=A.map(x=>4+96*x.act/mx);
 rdP={v,P,at,k:A.map(x=>x.c.id).join()};const cnt=id=>D.all.filter(f=>fKey(f)===id).length;
 return `<section class="tl nite shp"><h2>Where the time went</h2><div class="rd"><div class="rd-s"><svg viewBox="-106 -106 212 212" aria-hidden="true">${[25,50,75,100].map(r=>`<polygon class="g" points="${P(A.map(()=>r))}"/>`).join('')}${A.map((_,i)=>{const [x,y]=at(i,100);return `<path class="g" d="M0 0L${x.toFixed(1)} ${y.toFixed(1)}"/>`}).join('')}${ref.some(Boolean)?`<polygon class="o" points="${P(ref.map(r=>4+96*r/mx))}"/>`:''}<polygon class="s" id="rdS" points="${P(v)}"/>${v.map((r,i)=>{const [x,y]=at(i,r);return `<circle class="d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${stC===A[i].c.id?6:4}"/>`}).join('')}</svg>
</div>${A.map((x,i)=>{const c=cnt(x.c.id);return `<button class="rd-l${stC===x.c.id?' on':''}" data-act="st-course" data-id="${x.c.id}" aria-pressed="${stC===x.c.id}"><i data-nt data-n="${i+1}">${i+1}</i><span data-nt>${esc(x.c.name)}</span><em><b data-nt>${fl(x.act)}</b> <small>${c===1?'1 session':`${c} sessions`}</small></em></button>`}).join('')}</div>
  ${ref.some(Boolean)?`<p class="sc-key"><i></i><span>${live?'Goal':'Period before'}</span></p>`:''}</section>`}
/* puts every full name around the shape. It tries the biggest shape first and shrinks it until the names fit without touching.
   If names are too long for the space (a phone with many courses), corners get a number and the full names go in a list below */
function shapeFit(){const rd=$('#view .rd');if(!rd)return;const box=rd.querySelector('.rd-s'),L=[...rd.querySelectorAll('.rd-l')],W=rd.clientWidth,n=L.length;if(!W)return;rd.classList.remove('rdn');rd.style.height='';
 const put=(e,x,y)=>{e.style.left=x+'px';e.style.top=y+'px'};let ok=null;
 for(let R=Math.min(210,W*.38);R>=Math.min(84,W*.24)&&!ok;R-=6){let bad=false;const B=L.map((e,i)=>{const a=i/n*2*Math.PI-Math.PI/2,c=Math.cos(a),s=Math.sin(a),mid=Math.abs(c)<.2,room=mid?W*.5:W/2-R*Math.abs(c)-10;if(room<58){bad=true;return}e.style.maxWidth=Math.min(room,210)+'px';const sp=e.children[1];if(sp.scrollWidth>sp.clientWidth+1){bad=true;return}const w=e.offsetWidth,h=e.offsetHeight;return {e,w,h,x:mid?-w/2:c>0?R*c+8:R*c-8-w,y:R*s+s*(h/2+8)-h/2}});
  if(!bad)for(let i=0;i<n&&!bad;i++)for(let j=i+1;j<n;j++){const p=B[i],q=B[j];if(p.x<q.x+q.w+4&&q.x<p.x+p.w+4&&p.y<q.y+q.h+5&&q.y<p.y+p.h+5){bad=true;break}}
  if(!bad)ok={R,B}}
 const R=ok?ok.R:Math.min(150,W*.36),top=ok?Math.max(R,...ok.B.map(b=>-b.y)):R+26,bot=ok?Math.max(R,...ok.B.map(b=>b.y+b.h)):R+26;box.style.width=R*2.12+'px';put(box,W/2-R*1.06,top-R*1.06);
 if(ok){rd.style.height=top+bot+'px';ok.B.forEach(b=>put(b.e,W/2+b.x,top+b.y))}else{rd.classList.add('rdn');rd.style.paddingTop=top+bot+14+'px';L.forEach((e,i)=>{const a=i/n*2*Math.PI-Math.PI/2;e.style.maxWidth='';e.style.setProperty('--x',W/2+Math.cos(a)*(R+14)+'px');e.style.setProperty('--y',top+Math.sin(a)*(R+14)+'px')})}
 if(ok)rd.style.paddingTop=''}
/* this week's lamp: one light for each day with at least ten minutes */
function stStreak(st){const td=today(),k=di(new Date());return `<section class="tl nite stk"><h2>Streak</h2><p class="num stn" data-nt>${esc(trOne(`${st.streak} ${st.streak===1?'day':'days'}`)||`${st.streak} ${st.streak===1?'day':'days'}`).replace(/\d+/,'</small>$&<small>').replace(/^/,'<small>')+'</small>'}</p><div class="lt" data-nt aria-hidden="true">${[...Array(7)].map((_,i)=>{const d=addD(monday(),i),on=fSum(S.focus.filter(f=>f.date===ymd(d)))>=10;return `<span class="${on?'on':''}${i===k?' now':''}${i>k?' aft':''}"><i></i>${d.toLocaleDateString(GLOC(),{weekday:'narrow'})}</span>`}).join('')}</div><p class="cap">${st.today>=10?'Your lamp is on. You studied today.':'Focus for 10 minutes to light your lamp.'}</p></section>`}
function stKept(D,ses){const kept=ses.filter(s=>s.status==='done').length,n=ses.length,avg=D.list.length?D.tot/D.list.length:0;
 return `<section class="tl kpt"><h2>Planned sessions kept</h2><p class="num" data-nt>${n?`${kept}<small> / ${n}</small>`:'–'}</p>${n?n>36?`<div class="cr-b" style="--c:var(--ink)"><i data-k="kept" data-w="${(kept/n*100).toFixed(1)}"></i></div>`:`<div class="pg" aria-hidden="true">${[...ses].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(s=>{const c=C(s.courseId);return `<i class="${s.status==='done'?'on':''}" style="--c:${fCol(c)}"></i>`}).join('')}</div>`:''}<p class="cap"><span>Average session</span> <b data-nt>${avg?fl(avg):'–'}</b></p></section>`}
/* half a year of days; the brighter the key, the longer you studied */
function stYear(){const W=26,a=addD(monday(),-7*(W-1)),td=today(),by={};S.focus.forEach(f=>{if(!stC||fKey(f)===stC)by[f.date]=(by[f.date]||0)+ +f.actual});const v=[...Array(W*7)].map((_,i)=>{const ds=ymd(addD(a,i));return [ds,by[ds]||0]}),q=v.map(x=>x[1]).filter(Boolean).sort((x,y)=>x-y),top=Math.max(60,q[Math.floor(q.length*.9)]||0),st=Math.max(15,Math.ceil(top/4/15)*15),ex={};S.courses.forEach(c=>{if(c.exam)ex[c.exam]=1});
 let pm=-1;const mo=[...Array(W)].map((_,w)=>{const d=addD(a,w*7+6),m=d.getMonth(),t=m!==pm&&w<W-1?d.toLocaleDateString(GLOC(),{month:'short'}):'';pm=m;return `<span>${t}</span>`}).join('');
 return `<section class="tl nite act"><h2>Activity</h2><div class="act-g" id="stYear" data-nt><div class="act-m">${mo}</div><div class="act-k">${v.map(([ds,m])=>`<i${ds>td?' class="f"':ds===td?' class="td"':''}${m?` data-l="${Math.min(4,Math.ceil(m/st))}"`:''} data-d="${ds}" data-v="${m}"></i>`).join('')}</div></div><div class="act-f"><p class="cap" id="stDay">Last ${W*7} days</p><p class="act-l" data-nt>0m <i></i><i data-l="1"></i><i data-l="2"></i><i data-l="3"></i><i data-l="4"></i> ${fl(st*3)}+</p></div></section>`}
function stExams(){const td=today(),l=S.courses.filter(c=>c.exam&&c.exam>=td).sort((a,b)=>a.exam.localeCompare(b.exam)).slice(0,3);return l.length?`<section class="tl exm"><h2>Exams ahead</h2>${l.map(c=>{const d=daysBetween(td,c.exam),m=fSum(S.focus.filter(f=>fKey(f)===c.id&&f.date>=ymd(addD(new Date(),-28))));return `<button class="ex" data-act="focus-course" data-id="${c.id}" style="--c:${c.color}"><span class="ex-d" data-nt>${d}</span><span><b data-nt>${esc(c.name)}</b><small>${d===0?'Exam today':d===1?'Exam tomorrow':`Exam in ${d} days`}</small></span></button>`}).join('')}</section>`:''}
/* the desk: turns the chosen range into stacks of books and hands them to desk.js. If 3D is not available the flat chart stays */
function deskMount(){const ch=$('#stChart'),D=stShow.D;if(!ch||!window.Desk3D||!D.n)return;const goal=stC?0:D.wk?(+S.profile.weeklyHours||0)*60:stGoalD(),mo=stR==='month',rtl=document.documentElement.dir==='rtl',sg=rtl?-1:1,lead=di(D.a),rows=mo?Math.ceil((D.n+lead)/7):1,H=mo?.95:D.wk?2.9:2.75,mx=Math.max(mo?120:60,...D.cur.map(x=>x.m),mo?0:goal),blk=curBg()==='black';
 const ph=ch.clientWidth<620,Hh=ph&&!mo?H*(D.wk?2:1.6):H;const stacks=D.cur.map((x,i)=>{const p=mo?[(i+lead)%7-3,Math.floor((i+lead)/7)-(rows-1)/2]:[i-(D.n-1)/2,0],u=mo?[1.32,1.3,1,.72]:D.wk?[1.16,1,.98,.82]:[1.5,1,1.26,.9];return {x:sg*p[0]*u[0],z:p[1]*u[1],w:u[2],d:u[3],mark:goal&&x.m>=goal,books:Object.entries(x.by).sort((a,b)=>b[1]-a[1]).map(([k,m])=>{const c=C(k);return {t:m/mx*Hh,color:fCol(c),label:c?(ph?bCode(c):c.code&&c.code.length<=10?c.code:c.name.length<=12?c.name:bCode(c)):tGen()}})}});
 const cs=[...ch.querySelectorAll('.sc-c')],gl=ch.querySelector('.sc-goal');
 const ok=Desk3D.mount(ch,{stacks,rtl,row:!mo,small:mo||D.wk,tight:ph,lh:ph?.32:.2,goal:goal&&!mo?goal/mx*Hh:0,pop:'#ffb31f',wood:1,desk:blk?'#6b4a36':'#9a6238',lampc:'#f4f1ea',el:mo?.92:.3,on:stats().today>=10?1:0,still:rmo(),key:[stR,fsOff,D.cur.map(x=>Math.round(x.m)).join()].join('|'),padOf:(w,h)=>{const m=w<620;return {l:m?10:w*.04,r:m?8:w*.03,t:m?(mo?215:225):mo?172:172,b:m?46:mo?26:56}},
  place(R,g){R.forEach((r,i)=>{const e=cs[i].style;e.left=r.l+'px';e.width=r.r-r.l+'px';e.top=r.t+'px';e.height=Math.max(14,r.b-r.t)+'px';if(mo)cs[i].firstElementChild.nextElementSibling.style.cssText=`top:${r.c[1]-r.t}px;left:${r.c[0]-r.l}px`});if(gl&&g){gl.style.left=g[0]+'px';gl.style.top=g[1]+'px'}}});
 ch.closest('.st-m').classList.toggle('d3',ok);ch.classList.toggle('d3',ok);ch.classList.toggle('m3',ok&&mo);ch.classList.toggle('w3',!!D.wk)}
if(window.Desk3D)Desk3D.lost=()=>{if(route==='analytics')deskMount()};
/* the one main button: it names the course that needs you most, and says what you win when you point at it */
function stCta(){const keep=[stR,fsOff];stR='week';fsOff=0;const L=stCourse(stData());[stR,fsOff]=keep;const x=L.filter(x=>x.gap>=10).sort((a,b)=>b.gap-a.gap)[0],st=stats();
 return x?`<button class="pri cta" data-act="focus-course" data-id="${x.c.id}"><span>Focus on ${esc(x.c.name)}</span><span>${fl(x.gap)} to catch up</span></button>`:`<button class="pri cta" data-act="go-focus"><span>Start focusing</span><span>${st.streak?`Keep your ${st.streak} day streak`:'Start focusing'}</span></button>`}
/* less urgent things stay folded to one line that already gives the short answer */
const stOpen=new Set();document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.f;if(k)stOpen[e.target.open?'add':'delete'](k)},true);
const foldBox=(k,t,sum,body)=>`<details class="fold" data-f="${k}"${stOpen.has(k)?' open':''}><summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg><b>${t}</b>${sum}</summary><div class="fold-b">${body}</div></details>`;
/* when you study best: weekday by two-hour block, for the longer ranges */
function stRhythm(D){const G=[...Array(7)].map(()=>Array(9).fill(0));D.list.forEach(f=>{const r=di(pd(f.date));let s=tm(f.start),left=+f.actual;while(left>0&&s<1440){const b=Math.max(0,Math.min(8,Math.floor((s-360)/120))),e=s<360?360:360+120*(b+1),q=Math.min(left,Math.max(1,e-s));G[r][b]+=q;s+=q;left-=q}});const mx=Math.max(1,...G.flat()),hc=m=>is12()?ft12(m):ft(m);
 const wd=i=>addD(monday(),i).toLocaleDateString(GLOC(),{weekday:'short'});
 return `<section class="card"><h3>When you study best</h3><p class="cap" style="margin:3px 0 16px">Darker squares are the times you focus most.</p><div class="rh" data-nt>${G.map((r,i)=>`<span>${wd(i)}</span>${r.map((m,j)=>`<i class="${m?'':'z'}" style="--o:${(.18+.82*m/mx).toFixed(2)}" title="${wd(i)} ${hc(360+j*120)}–${hc(480+j*120)}: ${fl(m)}"></i>`).join('')}`).join('')}<span></span>${G[0].map((_,j)=>`<small>${j%2?'':hc(360+j*120)}</small>`).join('')}</div></section>`}
/* your week in hours: classes, studying, prayers and the rest, side by side. Only a planner that holds the whole week can show this */
function stWeekH(){const mon=monday(stR==='week'?fsOff:0),T={lecture:0,study:0,prayer:0,routine:0,leisure:0};for(let i=0;i<7;i++){dayBusy(addD(mon,i)).forEach(x=>{const m=Math.max(0,x.end-x.start);if(x.kind==='session'){if(x.leisure)T.leisure+=m}else if(x.kind in T)T[x.kind]+=m})}T.study=fSum(fIn(ymd(mon),ymd(addD(mon,6))));return T}
function stWeek(T){
 const L=[['lecture','Classes','var(--ink)'],['study','Studying','var(--acc)'],['prayer','Prayers','var(--acc2)'],['routine','Weekly activities','var(--mute)'],['leisure','Free time','var(--line)']].filter(x=>T[x[0]]>0),mx=Math.max(1,...L.map(x=>T[x[0]])),r=T.lecture?T.study/T.lecture*60:0;
 return `<section class="card"><h3>Your week in hours</h3>${r?`<p class="cap" style="margin:3px 0 0">For every hour of class, you studied ${fl(r)}.</p>`:''}<div class="wh">${L.map(([k,n,c])=>`<div><span>${n}</span><div><i data-k="wh${k}" data-w="${(T[k]/mx*100).toFixed(1)}" style="background:${c}"></i></div><b data-nt>${fl(T[k])}</b></div>`).join('')}</div></section>`}
function stSay(D){if(stR==='week'&&!fsOff&&!stC){const u=stUsual(1);if(u){const d=D.tot-u;return Math.abs(d)<15?'Right on your usual pace':`${fl(Math.abs(d))} ${d>0?'ahead of':'behind'} your usual week by now`}}
 return D.ptot&&Math.abs(D.tot-D.ptot)>=1?`${D.tot<D.ptot?'−':'+'}${fl(Math.abs(D.tot-D.ptot))} compared with the period before`:''}
V.analytics=()=>{if(stC&&stC!=='-'&&!C(stC))stC='';const D=stShow.D=stData(),o={day:'numeric',month:'short'},c=C(stC),st=stats(),td=today(),A=ymd(D.a),B=ymd(D.b),L=stCourse(D);
 const past=S.sessions.filter(s=>s.kind!=='leisure'&&(s.date<td||(s.date===td&&tm(s.end)<nowMin())));const done=past.filter(s=>s.status==='done').length,miss=past.filter(s=>s.status==='missed'||s.status==='planned').length;
 const ses=S.sessions.filter(s=>s.kind!=='leisure'&&(!stC||s.courseId===stC)&&s.date>=A&&s.date<=B&&(s.date<td||s.status==='done')),H={};D.list.forEach(f=>{const k=periodOf(tm(f.start));H[k]=(H[k]||0)+ +f.actual});const per=Object.keys(H).sort((a,b)=>H[b]-H[a])[0];
 const tdone=S.tasks.filter(t=>t.status==='done').length,tot=fSum(S.focus),say=stSay(D),W=stWeekH();
 return `<div class="st"><div class="st-top"><h1>Stats</h1><div class="row">${wrSlot()!==null?'<button data-act="wr-open" data-id="month">Monthly wrap</button>':''}${stCta()}</div></div>
 <section class="nite st-m"><div class="st-h"><div><h3${c?' data-nt':''}>${c?esc(c.name):'Focus time'}</h3><b class="st-big" data-nt data-n="${D.tot}">${flu(D.tot)}</b>${say?`<p>${say}</p>`:''}</div>
  <div class="st-ctl"><div class="seg">${[['week','Week'],['month','Month'],['weeks','12 weeks']].map(([k,n])=>`<button id="sr-${k}" data-act="st-range" data-k="${k}" class="${stR===k?'on':''}" aria-pressed="${stR===k}">${n}</button>`).join('')}</div>
  <div class="stepper"><button class="sm" id="st-p" data-act="fs-go" data-n="-1" aria-label="Previous">‹</button><b data-nt>${stR==='month'?D.a.toLocaleDateString(GLOC(),{month:'long',year:'numeric'}):D.a.toLocaleDateString(GLOC(),o)+' – '+D.b.toLocaleDateString(GLOC(),o)}</b><button class="sm" id="st-n" data-act="fs-go" data-n="1" aria-label="Next"${fsOff>=0?' disabled':''}>›</button></div></div></div>
  ${stChart(D)}
  </section>
 <div class="bento">${S.courses.length?stCourses(L):''}${stShape(D,L)}${stStreak(st)}${stKept(D,ses)}${stYear()}${stExams()}</div>
 <div class="folds">${foldBox('when','When you study best',per?`<span>${PERIODS.find(x=>x[0]===per)[1]}</span>`:'',stR==='week'?focusWeek():stRhythm(D))}
 ${foldBox('hours','Your week in hours',`<span>Classes</span><span data-nt>${fl(W.lecture)}</span><span>Studying</span><span data-nt>${fl(W.study)}</span>`,stWeek(W))}
 ${foldBox('habits','Your habits',(h=>h.best?`<span>${h.best.lab}</span><span data-nt>${h.best.d}/${h.best.n}</span>`:'')(habits()),habitCard())}
 ${foldBox('review','Weekly review',`<span>${done} done, ${miss} missed</span>`,`<p>${weekly()}</p><p class="muted">${miss?'Missed time goes back into the pool the next time you reschedule.':''} <b data-nt>${hrs(tot)}</b> <span>focused all time</span>${S.tasks.length?` · <b data-nt>${Math.round(tdone/S.tasks.length*100)}%</b> <span>of tasks completed</span>`:''}</p>${miss?'<button class="sm" data-act="review-missed">Review missed sessions</button>':''}`)}</div></div>`};
/* bars and numbers move from where they were to where they are now */
function stMount(){shapeFit();const rs=$('#view .rd');if(rs&&window.ResizeObserver){let w=rs.clientWidth;new ResizeObserver(()=>{if(rs.clientWidth!==w){w=rs.clientWidth;shapeFit()}}).observe(rs)}const rm=rmo(),E='cubic-bezier(.3,.9,.3,1)';document.querySelectorAll('#view [data-h],#view [data-w]').forEach(el=>{const p='h'in el.dataset?'height':'width',to=+(el.dataset.h||el.dataset.w||0),k=el.dataset.k,from=stPrev[k]||0;el.style[p]=to+'%';if(!rm&&from!==to)el.animate([{[p]:from+'%'},{[p]:to+'%'}],{duration:520,easing:E,delay:/^bar/.test(k)?Math.min(12,+k.slice(3))*14:0,fill:'backwards'});stPrev[k]=to});
 const big=$('.st-big');if(big){numTo(big,stPrev.big||0,+big.dataset.n,500);stPrev.big=+big.dataset.n}
 const ch=$('#stChart');if(ch){const at=e=>{const c=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('sc-c'));return c?+c.dataset.i:-1};stPin=-1;
  ch.onpointermove=e=>{if(e.pointerType==='mouse'&&stPin<0){const i=at(e);if(i>=0)stShow(i)}};ch.onpointerleave=e=>{if(e.pointerType==='mouse'&&stPin<0)stShow(-1)};ch.onclick=e=>{if(window.Desk3D&&Desk3D.moved())return;const i=at(e);stPin=i===stPin?-1:i;stShow(stPin)};
  ch.onkeydown=e=>{const r=document.documentElement.dir==='rtl'?-1:1,n=stShow.D.n,d=e.key==='ArrowRight'?r:e.key==='ArrowLeft'?-r:0;if(d){e.preventDefault();stPin=stPin<0?(d>0?0:n-1):Math.max(0,Math.min(n-1,stPin+d));stShow(stPin)}else if(e.key==='Escape'){stPin=-1;stShow(-1)}};ch.onblur=()=>{stPin=-1;stShow(-1)};deskMount()}
 const sh=$('#rdS');if(sh&&rdP){const o=stMount.r,N=rdP;stMount.r=N;if(!rm&&o&&o.k===N.k&&o.v.join()!==N.v.join()){const ds=[...sh.parentNode.querySelectorAll('.d')],t0=performance.now(),f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/380)),e=1-Math.pow(1-p,3),v=N.v.map((b,i)=>o.v[i]+(b-o.v[i])*e);sh.setAttribute('points',N.P(v));ds.forEach((d,i)=>{const q=N.at(i,v[i]);d.setAttribute('cx',q[0]);d.setAttribute('cy',q[1])});if(p<1&&sh.isConnected)requestAnimationFrame(f)};f(t0);requestAnimationFrame(f)}}
 const yr=$('#stYear'),dy=$('#stDay');if(yr){const t0=dy.textContent,say=e=>{const i=e.target.closest('[data-d]');dy.toggleAttribute('data-nt',!!i);dy.textContent=i&&!i.classList.contains('f')?`${fl(+i.dataset.v)} · ${pd(i.dataset.d).toLocaleDateString(GLOC(),{weekday:'short',day:'numeric',month:'short'})}`:t0};yr.onpointerover=say;yr.onclick=say;yr.onpointerleave=()=>{dy.removeAttribute('data-nt');dy.textContent=t0}}}
function numTo(el,a,b,ms){if(rmo()||a===b){el.innerHTML=flu(b);return}const t0=performance.now(),f=t=>{const p=Math.max(0,Math.min(1,(t-t0)/ms)),e=1-Math.pow(1-p,3);el.innerHTML=flu(a+(b-a)*e);if(p<1&&el.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---------- study city: each day is a plot, each day you studied is a building as tall as your focus time ---------- */
const hexRgb=h=>{h=String(h).replace('#','');if(h.length<6)h=h.slice(0,3).replace(/./g,'$&$&');const n=parseInt(h.slice(0,6),16)||0;return [n>>16,n>>8&255,n&255]},shade=(h,k)=>{const c=hexRgb(h);return `rgb(${c.map(v=>Math.round(k>1?v+(255-v)*(k-1):v*k)).join()})`};
function cityOf(w){const yr=wrView==='year',lead=di(w.a),mx=Math.max(1,...Object.values(w.sum)),cells=[...Array(w.len)].map((_,i)=>{const d=addD(w.a,i),ds=ymd(d),m=w.sum[ds]||0,k=i+lead;const M=d.getMonth(),q=i=>i+di(new Date(d.getFullYear(),M,1)),t=q(d.getDate()-1);return {x:yr?(M%4)*8+t%7:k%7,y:yr?Math.floor(M/4)*7+Math.floor(t/7):Math.floor(k/7),v:m/mx,ds,c:m?fCol(fBy(w.day[ds])[0].c):''}});
 /* a year is twelve blocks of streets, one for each month */
 return {cells,cols:yr?31:7,rows:yr?20:Math.ceil((w.len+lead)/7),tall:yr?8:3.4,yaw:.62,lim:9,win:!yr}}
function cityMount(cv,o){const x=cv.getContext('2d'),n=o.cells.length,still=rmo(),rise=1500;let yaw=o.yaw,t0=performance.now(),hov=-1,drag=null,raf=0,hit=[];const back=p=>{const c=1.4;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
 const dark=curBg()==='black'&&!o.night;
 function draw(now){raf=0;if(!cv.isConnected)return;const w=cv.clientWidth,h=cv.clientHeight,dp=Math.min(2.5,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(w*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,w,h);
  const el=now-t0,intro=still?1:Math.min(1,el/2300),Y=yaw-(1-(1-Math.pow(1-intro,3)))*.45,cs=Math.cos(Y),sn=Math.sin(Y),K=[[0,0],[o.cols,0],[o.cols,o.rows],[0,o.rows]].map(([a,b])=>[a*cs-b*sn,a*sn+b*cs]),x0=Math.min(...K.map(p=>p[0])),x1=Math.max(...K.map(p=>p[0])),y0=Math.min(...K.map(p=>p[1])),y1=Math.max(...K.map(p=>p[1])),s=Math.min((w-24)/(x1-x0),(h-30)/((y1-y0)*.52+o.tall*.8)),
   ox=w/2-(x0+x1)/2*s,oy=h-14-y1*s*.52-Math.max(0,(h-30-((y1-y0)*.52+o.tall*.8)*s)/2),P=(a,b,z)=>[ox+(a*cs-b*sn)*s,oy+(a*sn+b*cs)*s*.52-z*s*.8],poly=(p,f)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fillStyle=f;x.fill()};
  const ord=o.cells.map((c,i)=>[(c.x+.5)*sn+(c.y+.5)*cs,i]).sort((a,b)=>a[0]-b[0]);hit=[];let busy=intro<1;
  const tile=o.night?'rgba(255,255,255,.07)':dark?'#262626':getComputedStyle(cv).getPropertyValue('--soft').trim()||'#eef5f8',m=.1;
  for(const [,i] of ord){const c=o.cells[i],a=c.x+m,b=c.x+1-m,d=c.y+m,e=c.y+1-m,R=[[a,d],[b,d],[b,e],[a,e]];if(!c.v){poly(R.map(q=>P(q[0],q[1],0)),tile);continue}
   const p=still?1:Math.max(0,Math.min(1,(el-i/n*rise)/620));if(p<1)busy=true;const z=Math.max(.02,(.12+c.v*(o.tall-.12))*(p<1?back(p):1)),col=dark||o.night?shade(c.c,1.1):c.c,on=i===hov,lit=on?1.25:1,path=new Path2D(),add=q=>{q.forEach((v,j)=>j?path.lineTo(v[0],v[1]):path.moveTo(v[0],v[1]));path.closePath()};
   [[0,1,0,-1],[1,2,1,0],[2,3,0,1],[3,0,-1,0]].forEach(([u,v,nx,ny])=>{if(nx*sn+ny*cs<=.001)return;const q=[P(...R[u],0),P(...R[v],0),P(...R[v],z),P(...R[u],z)];poly(q,shade(col.startsWith('rgb')?'#'+col.match(/\d+/g).map(t=>pad2(+t)).join(''):col,(.74-.17*(nx*cs-ny*sn))*lit));add(q);
    if(o.win&&s>24&&z>.5){const rows=Math.floor((z-.14)/.34);for(let r=0;r<rows;r++)for(let g=0;g<2;g++){const u0=.18+g*.36,u1=u0+.24,z0=.16+r*.34,z1=z0+.18,L=(t,zz)=>P(R[u][0]+(R[v][0]-R[u][0])*t,R[u][1]+(R[v][1]-R[u][1])*t,zz);if(z1<z)poly([L(u0,z0),L(u1,z0),L(u1,z1),L(u0,z1)],(i*7+r*3+g*5+u)%5<3&&p===1?'rgba(255,236,186,.88)':'rgba(255,255,255,.2)')}}});
   const t=R.map(q=>P(q[0],q[1],z));poly(t,on?shade(c.c,1.55):dark||o.night?shade(c.c,1.3):shade(c.c,1.18));add(t);hit.push([i,path])}
  if(busy)raf=requestAnimationFrame(draw)}
 const go=()=>{if(!raf)raf=requestAnimationFrame(draw)},find=e=>{const b=cv.getBoundingClientRect(),dp=cv.width/b.width;x.setTransform(1,0,0,1,0,0);for(let j=hit.length-1;j>=0;j--)if(x.isPointInPath(hit[j][1],e.clientX-b.left,e.clientY-b.top))return hit[j][0];return -1},set=(i,e)=>{if(i!==hov){hov=i;go()}if(o.on)o.on(i<0?null:o.cells[i],e)};
 cv.onpointerdown=e=>{drag={x:e.clientX,y:yaw,mv:0};try{cv.setPointerCapture(e.pointerId)}catch(z){}};cv.onpointermove=e=>{if(drag){const d=e.clientX-drag.x;if(Math.abs(d)>4)drag.mv=1;if(drag.mv){yaw=Math.max(o.yaw-o.lim,Math.min(o.yaw+o.lim,drag.y-d*.008));set(-1,e);go()}}else if(e.pointerType==='mouse')set(find(e),e)};
 cv.onpointerup=e=>{const t=drag;drag=null;if(t&&!t.mv)set(find(e),e)};cv.onpointercancel=()=>{drag=null};cv.onpointerleave=e=>{if(!drag&&e.pointerType==='mouse')set(-1,e)};
 cv.onkeydown=e=>{const d=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;if(d){e.preventDefault();e.stopPropagation();yaw=Math.max(o.yaw-o.lim,Math.min(o.yaw+o.lim,yaw+d));go()}};
 if(window.ResizeObserver)new ResizeObserver(go).observe(cv);if(o.quiet)t0=-1e6;go()}
const pad2=n=>n.toString(16).padStart(2,'0');
function cityTip(w,box){return (c,e)=>{const t=box.querySelector('.tipc');if(!t)return;if(!c){t.hidden=true;return}const by={};w.day[c.ds].forEach(f=>{const k=fKey(f);by[k]=(by[k]||0)+ +f.actual});t.innerHTML=`<b>${pd(c.ds).toLocaleDateString(GLOC(),{weekday:'long',day:'numeric',month:'short'})}</b><strong>${fl(w.sum[c.ds])}</strong>${byRows(by)}`;t.hidden=false;const b=box.getBoundingClientRect(),W=t.offsetWidth,H=t.offsetHeight,mx=e.clientX-b.left,my=e.clientY-b.top;t.style.left=Math.max(0,Math.min(b.width-W,mx+W+18<b.width?mx+16:mx-W-16))+'px';t.style.top=Math.max(0,Math.min(b.height-H,my-H/2))+'px'}}
let wrMode='city',wrKey='';
/* a little party popper with a face: it crouches, pops, and throws confetti in your course colours */
const popper=()=>`<svg class="pp" viewBox="0 0 120 130" aria-hidden="true"><g class="pp-b"><path d="M26 44 52 116a9 9 0 0 0 16 0L94 44z" fill="#ffb31f"/><path d="M30 55 36.5 73 90 56 94 44z" fill="#e0417f"/><path d="M42 88 48.500 106 75 97 84 72z" fill="#e0417f"/><path d="M94 44 68 116a9 9 0 0 1-8 5c10-22 16-50 18-77z" fill="#7a2e00" opacity=".16"/><ellipse cx="60" cy="44" rx="34" ry="10" fill="#fff3d0"/><ellipse cx="60" cy="45" rx="27" ry="6.500" fill="#a85d00"/><g class="pp-e"><circle cx="49" cy="70" r="5" fill="#2b1a10"/><circle cx="71" cy="70" r="5" fill="#2b1a10"/><circle cx="50.800" cy="68" r="1.700" fill="#fff"/><circle cx="72.800" cy="68" r="1.700" fill="#fff"/></g><g class="pp-h" fill="none" stroke="#2b1a10" stroke-width="3.400" stroke-linecap="round"><path d="M44 72q5-7 10 0M66 72q5-7 10 0"/></g><ellipse cx="42" cy="79" rx="4.500" ry="2.600" fill="#ff7c6e"/><ellipse cx="78" cy="79" rx="4.500" ry="2.600" fill="#ff7c6e"/><path class="pp-m" d="M54 78q6 9 12 0z" fill="#7d1f2a" stroke="#2b1a10" stroke-width="2" stroke-linejoin="round"/></g></svg>`;
function popGo(box){const sv=box.querySelector('.pp');if(!sv||rmo())return;sv.classList.remove('go');void sv.getBoundingClientRect();sv.classList.add('go');const film=!!box.closest('.ws'),host=film?WS.el:document.body,old=host.querySelector(':scope>.conf');if(old)old.remove();
 const cv=document.createElement('canvas');cv.className='conf';cv.setAttribute('aria-hidden','true');host.appendChild(cv);const x=cv.getContext('2d'),dp=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight,cols=[...new Set([...S.courses.map(c=>c.color),'#ffb31f','#ffffff','#ffd678'])],k=film?1:.62;cv.width=W*dp;cv.height=H*dp;let P=null,t0=0,last=0;
 const step=t=>{if(!cv.isConnected)return;if(film&&WS&&WS.pause){last=t;return requestAnimationFrame(step)}if(!t0){t0=last=t}const dt=Math.min(.04,(t-last)/1000);last=t;const el=(step.e=(step.e||0)+dt);
  if(!P&&el>.72){const b=sv.getBoundingClientRect(),ox=b.left+b.width/2,oy=b.top+b.height*.34;P=[...Array(film?130:60)].map((_,i)=>{const a=-Math.PI/2+(Math.random()-.5)*1.5,v=(520+Math.random()*900)*k*Math.min(1,H/760+.15);return {x:ox+(Math.random()-.5)*b.width*.4,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*7,w:Math.random()*7,s:(7+Math.random()*8)*(film?1:.75),c:cols[i%cols.length],k:i%5,p:Math.random()*7}})}
  x.setTransform(dp,0,0,dp,0,0);x.clearRect(0,0,W,H);if(P){x.globalAlpha=Math.max(0,Math.min(1,(4.6-el)/.8));P.forEach(q=>{const dr=Math.pow(.14,dt);q.vx*=dr;q.vy=q.vy*dr+760*dt*k;q.p+=dt*9;q.r+=q.w*dt*.6;q.x+=(q.vx+Math.sin(q.p*.45)*46)*dt;q.y+=q.vy*dt;if(q.y>H+20)return;x.save();x.translate(q.x,q.y);x.rotate(q.r);const f=Math.cos(q.p);x.scale(1,Math.abs(f)*.9+.1);x.fillStyle=f<0?shade(q.c,.72):q.c;
   if(q.k===0){x.beginPath();x.arc(0,0,q.s*.5,0,7);x.fill()}else if(q.k===1){x.lineWidth=q.s*.32;x.lineCap='round';x.strokeStyle=x.fillStyle;x.beginPath();for(let i=0;i<=12;i++)x.lineTo((i-6)*q.s*.28,Math.sin(i*1.05+q.p)*q.s*.5);x.stroke()}else x.fillRect(-q.s/2,-q.s*.32,q.s,q.s*.64);x.restore()})}
  if(el<4.6)requestAnimationFrame(step);else cv.remove()};requestAnimationFrame(step)}
function wrMount(){const w=wrData(),k=wrView+wrOff,fresh=wrKey!==k+wrMode,cv=$('#city');if(cv){const o=cityOf(w);o.quiet=!fresh;o.on=cityTip(w,cv.parentNode);cityMount(cv,o)}
 if(fresh&&w.l.length&&!rmo()){document.querySelectorAll('.wr-rib i').forEach((r,i)=>r.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:500,delay:i*90,easing:'cubic-bezier(.3,.9,.3,1)',fill:'backwards'}));const d=$('.wr-side .led dd');if(d)numTo(d,0,w.tot,1400);if(wrMode==='cal')document.querySelectorAll('.wr-c i').forEach((m,i)=>m.animate([{scale:0},{scale:1}],{duration:420,delay:i*22,easing:'cubic-bezier(.3,1.5,.5,1)',fill:'backwards'}))}wrKey=k+wrMode}

/* ---------- the wrap as a short film: five scenes, tap to move on, space to pause ---------- */
let WS=null;
function storyOpen(){const w=wrData();if(!w.l.length||WS)return;const yr=wrView==='year',col=i=>shade(fCol((w.by[i]||w.by[0]).c),.72),top=w.by[0],ch=w.diff!==null?wrRows(w).slice(-1)[0]:null,d=w.top&&pd(w.top),R=i=>((i*9301+49297)%233280)/233280;
 const dots=yr?[...Array(12)].map((_,m)=>{const l=w.l.filter(f=>+f.date.slice(5,7)===m+1),t=fSum(l);return {t,c:t?fCol(fBy(l)[0].c):''}}):[...Array(di(w.a)).fill(null),...[...Array(w.len)].map((_,i)=>{const s=ymd(addD(w.a,i)),t=w.sum[s]||0;return {t,c:t?fCol(fBy(w.day[s])[0].c):''}})],dm=Math.max(1,...dots.map(x=>x?x.t:0));
 const A=[
  [getComputedStyle(document.documentElement).getPropertyValue('--night').trim()||'#12303f',3600,`${popper()}<h2 class="ws-big sm up" style="--d:1000ms">Congratulations!</h2><p class="up" style="--d:1200ms">${yr?'You finished another year of studying.':'You finished another month of studying.'}</p>`],
  [getComputedStyle(document.documentElement).getPropertyValue('--night').trim()||'#12303f',4600,`<div class="ws-dots${yr?' y':''}" aria-hidden="true">${dots.map((x,i)=>`<span>${x?`<i class="${x.t?'':'z'}" style="--z:${x.t?Math.round(34+60*Math.sqrt(x.t/dm)):12}%;--x:${Math.round(R(i)*700-350)}px;--y:${Math.round(R(i+99)*700-350)}px;--d:${i*(yr?70:28)}ms;${x.t?`background:${shade(x.c,1.25)}`:''}"></i>`:''}</span>`).join('')}</div><h2 class="ws-big up" style="--d:900ms" data-nt>${esc(w.title)}</h2><p class="up" style="--d:1150ms">${yr?'Your year of studying':'Your month of studying'}</p>`],
  [col(0),5200,`<svg class="ws-clock" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/>${[...Array(12)].map((_,i)=>`<path d="M100 16v${i%3?8:14}" transform="rotate(${i*30} 100 100)"/>`).join('')}<path class="hh" d="M100 100V56"/><path class="mh" d="M100 100V30"/></svg><p class="up">You focused for</p><h2 class="ws-big" id="wsNum" data-nt>${fl(w.tot)}</h2><dl class="ws-f up" style="--d:1700ms"><div><dt>Days studied</dt><dd data-nt>${w.n} / ${w.len}</dd></div>${ch?`<div><dt>${ch[0]}</dt><dd data-nt>${ch[1]}</dd></div>`:''}</dl>`],
  [getComputedStyle(document.documentElement).getPropertyValue('--night').trim()||'#12303f',5200,`<p class="up">Most of it went to</p><h2 class="ws-big sm up" style="--d:200ms"${top.c?' data-nt':''}>${fName(top.c)}</h2><div class="ws-race">${w.by.slice(0,6).map((x,i)=>`<div style="--d:${500+i*160}ms"><span${x.c?' data-nt':''}>${fName(x.c)}</span><i style="width:${x.m/top.m*100}%;background:${shade(fCol(x.c),1.2)}"></i><b data-nt>${fl(x.m)}</b></div>`).join('')}</div>`],
  [col(1),5000,`<p class="up">Best day</p><h2 class="ws-big sm up" style="--d:150ms" data-nt>${d?d.toLocaleDateString(GLOC(),{weekday:'long'})+'<br>'+d.toLocaleDateString(GLOC(),{day:'numeric',month:'long'}):''}<br>${fl(w.sum[w.top]||0)}</h2><p class="up" style="--d:1100ms">Longest run</p><div class="ws-run" aria-hidden="true">${[...Array(Math.min(31,w.run))].map((_,i)=>`<i style="--d:${1300+i*90}ms"></i>`).join('')}</div><h3 class="up" style="--d:1500ms">${w.run} ${w.run===1?'day':'days'}</h3>`],
  ['#0f2733',0,`<div class="ws-city"><canvas id="wsCity" tabindex="0" role="img" aria-label="City"></canvas><div class="tipc" hidden data-nt></div></div><p>Every day you studied is a building. The taller it is, the longer you focused. Drag to turn it.</p><div class="row"><button class="ws-b" data-act="ws-close">See the full wrap</button><button class="ws-b g" data-act="wr-save">Save as picture</button></div>`]];
 const el=document.createElement('div');el.className='ws';el.id='wstory';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',w.title);el.tabIndex=-1;
 el.innerHTML=`<div class="ws-bars" aria-hidden="true">${A.map(()=>'<span><i></i></span>').join('')}</div><div class="ws-ctl"><button data-act="ws-pause" id="wsP" aria-label="Pause"></button><button data-act="ws-close" aria-label="Close">×</button></div><button class="ws-z a" data-act="ws-go" data-n="-1" aria-label="Previous"></button><button class="ws-z b" data-act="ws-go" data-n="1" aria-label="Next"></button><div class="ws-s" id="wsS" aria-live="polite"></div>`;
 document.body.appendChild(el);document.body.style.overflow='hidden';WS={A,w,el,i:-1,t:0,last:0,pause:rmo(),back:document.activeElement};storyGo(0);WS.raf=requestAnimationFrame(storyTick);el.focus({preventScroll:true})}
function storyGo(i){if(!WS)return;if(i>=WS.A.length)return storyClose();WS.i=i=Math.max(0,i);WS.t=0;const [bg,,h]=WS.A[i],s=$('#wsS');WS.el.style.backgroundColor=bg;s.className='ws-s s'+(i?i-1:'p');s.innerHTML=h;storyBtn();
 WS.el.classList.toggle('last',i===WS.A.length-1);if(!i)popGo(s);if(i===2){const n=$('#wsNum');numTo(n,0,WS.w.tot,2200)}if(i===WS.A.length-1){const cv=$('#wsCity'),o=cityOf(WS.w);o.night=1;o.on=cityTip(WS.w,cv.parentNode);cityMount(cv,o)}}
function storyBtn(){const b=$('#wsP');if(!b||!WS)return;WS.el.classList.toggle('paused',WS.pause);b.setAttribute('aria-label',WS.pause?'Play':'Pause');b.innerHTML=WS.pause?'<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>':'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>'}
function storyTick(t){if(!WS)return;const dt=Math.min(100,t-(WS.last||t)),D=WS.A[WS.i][1];WS.last=t;if(!WS.pause&&D)WS.t+=dt;WS.el.querySelectorAll('.ws-bars i').forEach((b,j)=>{b.style.transform=`scaleX(${j<WS.i?1:j>WS.i?0:D?Math.min(1,WS.t/D):1})`});if(D&&WS.t>=D)storyGo(WS.i+1);if(WS)WS.raf=requestAnimationFrame(storyTick)}
function storyClose(){if(!WS)return;const s=WS;WS=null;cancelAnimationFrame(s.raf);s.el.remove();document.body.style.overflow='';wrKey='';if(route==='wrap')wrMount();const pb=$('#wrPop');if(pb)popGo(pb);const b=$('#wsPlay');if(b)b.focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(!WS)return;const r=document.documentElement.dir==='rtl'?-1:1;if(e.key==='Escape')storyClose();else if(e.key==='ArrowRight')storyGo(WS.i+r);else if(e.key==='ArrowLeft')storyGo(WS.i-r);else if(e.key===' '&&!e.target.closest('.ws-b,.ws-ctl')){e.preventDefault();WS.pause=!WS.pause;storyBtn()}
 else if(e.key==='Tab'){const f=[...WS.el.querySelectorAll('button,canvas')].filter(b=>b.offsetParent),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});

function weekly(){const mon=ymd(monday());const wk=S.focus.filter(f=>f.date>=mon);if(!wk.length)return 'No focus sessions logged yet this week. Start one from the Focus page and it will show up here.';
 const by={};wk.forEach(f=>by[f.courseId]=(by[f.courseId]||0)+f.actual);const al=allocation(+S.profile.weeklyHours);
 const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],tc=C(top[0]);const behind=al.filter(a=>(by[a.c.id]||0)/60<a.h*.5).map(a=>a.c.name);
 return `Most of your time went to ${tc?esc(tc.name):'general study'} (${hrs(top[1])}).${behind.length?' Behind on '+behind.slice(0,3).map(esc).join(', ')+'; regenerating the week will give them earlier slots.':' Every course is at least halfway to its target.'}`}

/* profile */
let profEdit=false;
V.profile=()=>{const p=S.profile,f=p.factors;if(!profEdit){const rows=[['Email',p.email],['Country',p.country],['University',p.uni],['Programme',p.programme],['Level and semester',p.semester]];
 const pref=[['Day','Up at '+clk(p.wake)+', asleep by '+clk(p.sleep)],['Study','About '+p.weeklyHours+' hours a week'+(+p.perDay?' ('+p.perDay+(+p.perDay===1?' session':' sessions')+' a day)':'')+', '+durText(p.sessionLen)+' sessions, '+durText(p.breakLen)+' breaks, '+periodsText(p)],['Study days',DAYS.filter((_,i)=>p.studyDays[i]).join(', ')||'none'],['Planning',{hybrid:'Plan it with me (hybrid)',auto:'Plan it for me (automatic)',manual:'I plan myself (manual)'}[p.mode]],['Prayer times',prays(p)?'On, '+(p.prayer.city||'custom location'):'Off'],['Courses',S.courses.length+' courses, '+S.lectures.length+' classes a week'],['Weekly activities',S.routines.map(r=>r.label+' ('+r.days.map(d=>DAYS[d]).join(', ')+')').join(', ')||'None']];
 const all=[...rows,pref[5],...pref.slice(0,5),pref[6]];
 return `<div class="top"><h1>Profile</h1><div class="row"><button data-act="prof-edit">Edit profile</button><button class="ghost" data-act="signout">Sign out</button></div></div>
 <section class="card"><div class="pvh">${avatar('lg')}<div><h2>${esc(p.name||'Your name')}</h2><p class="muted" style="margin:2px 0 0">${esc([p.programme,p.uni].filter(Boolean).join(' · ')||'Add your university and programme')}</p></div><div class="row"><button class="sm" data-act="redo-setup">Change your setup</button><button class="sm ghost" data-act="clear-plan">Clear planned study sessions</button></div></div>
 <dl class="dl2">${all.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||'—')}</dd></div>`).join('')}</dl></section>
 ${leisureCard()}
 <section class="card" style="margin-top:18px"><h3>Your data</h3><p class="muted">Saved under ${esc(p.email)}.</p>
 <div class="row"><button class="sm" data-act="backup">Copy a backup</button><button class="sm" data-act="import">Restore a backup</button><button class="sm ghost" data-act="reset" style="color:var(--warn)">Erase everything</button>${CLOUD&&!DEMO&&AU.user?'<button class="sm ghost" data-act="del-account" style="color:var(--warn)">Delete my account</button>':''}</div><p class="cap" style="margin:14px 0 0;font-weight:400">${legalLinks()}</p></section>`}
 return `
<div class="top"><h1>Edit profile</h1><button class="ghost" data-act="prof-done">Cancel</button></div>
<form id="profForm" class="pe"><div class="pe-c">
 <section class="card f"><h3>You</h3>
  <div class="row" style="gap:16px">${avatar('lg')}<div class="row"><label class="btnf" style="cursor:pointer">${p.photo?'Change photo':'Add a photo'}<input type="file" id="photoIn" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>${p.photo?'<button type="button" class="sm ghost" data-act="rm-photo">Remove</button>':''}<small class="muted" style="width:100%">Shrunk to a small square, about 5 KB.</small></div></div>
  <label>Name (optional)<input name="name" value="${esc(p.name)}"></label>
  <div class="two"><label>Country${cb('country','country',p.country)}</label><label>University${cb('uni','uni',p.uni)}</label></div>
  <label>Programme${cb('programme','prog',p.programme)}</label>${levelSem(p)}
  <div class="two"><label>Wake up<input type="time" name="wake" value="${p.wake}"></label><label>Sleep<input type="time" name="sleep" value="${p.sleep}"></label></div><label>Time format<select name="clock"><option value="12"${is12()?' selected':''}>12-hour (2:30 pm)</option><option value="24"${is12()?'':' selected'}>24-hour (14:30)</option></select></label>
  <label>Language${langSelect('applang')}</label>
  <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="meals"${p.meals?' checked':''}>Keep lunch (12:30) and dinner (19:00) free</label>
 </section>
 <section class="card f"><h3>Faith and weekly activities</h3>
  ${faithBlock(p,true)}
  ${prays(p)?`<p class="muted" style="margin:0;font-size:13.5px">Today: ${(()=>{const t=prayerTimes(new Date(),p.prayer);return PRAYERS.map(n=>n+' '+clk(t[n])).join(' · ')})()}</p>`:''}
  <div><div class="row" style="justify-content:space-between"><b>Weekly activities</b><button type="button" class="sm" data-act="add-routine">Add</button></div>${routineList()}</div>
 </section>
</div><div class="pe-c">
 <section class="card f"><h3>Study rhythm</h3>
  ${perDayPick(p)}<div class="two"><label>Hours per week<input type="number" name="weeklyHours" min="1" max="80" step="0.5" value="${p.weeklyHours}"${+p.perDay?' readonly':''}></label><label>Max hours a day<input type="number" name="dailyMax" min="1" max="12" value="${p.dailyMax}"></label></div>
  <div class="three"><label>Session length${cb('sessionLen','slen',durText(p.sessionLen),'e.g. 1 hour')}</label><label>Break after each${cb('breakLen','blen',durText(p.breakLen),'e.g. 15 min')}</label><label>Sessions in a row (max)<input type="number" name="maxConsec" min="1" max="5" value="${p.maxConsec}"></label></div>
  <div class="two"><label>Scheduling mode<select name="mode"><option value="hybrid"${p.mode==='hybrid'?' selected':''}>Hybrid (recommended)</option><option value="auto"${p.mode==='auto'?' selected':''}>Automatic</option><option value="manual"${p.mode==='manual'?' selected':''}>Manual</option></select></label></div>
  <div class="f"><span style="font-weight:600">Study times</span><span class="cap">Pick one, two or all three.</span>${periodPick(p,'per')}</div>
  <div class="row">${DAYS.map((d,i)=>'<label class="pill" style="cursor:pointer;color:var(--ink)"><input type="checkbox" name="sd'+i+'"'+(p.studyDays[i]?' checked':'')+'>'+d+'</label>').join('')}</div>
 </section>
 <section class="card f"><h3>What matters when planning</h3><p class="muted" style="margin:0;font-size:13.5px">How much each factor shifts hours between courses.</p>
  ${[['weight','Course weight'],['difficulty','Difficulty'],['confidence','Low confidence'],['deadline','Upcoming deadlines'],['exam','Exam proximity']].map(([k,n])=>`<label>${n} <output id="o-${k}">${f[k]}</output><input type="range" name="f-${k}" min="0" max="50" value="${f[k]}" data-out="o-${k}"></label>`).join('')}
 </section>
</div>
 <div class="row" style="grid-column:1/-1"><button class="pri" type="submit">Save preferences</button></div>
</form>
`};

function planAnim(){if(planAnim.on)return;planAnim.on=1;
 // Orbit loader: rings of coloured dots that ripple around the Dirasa mark, with small icons drifting in
 const el=document.createElement('div');el.className='planov';
 el.innerHTML='<div class="pbox orb" role="status" aria-live="polite"><canvas class="orbit" width="200" height="200" aria-hidden="true"></canvas><p class="pstep">Building your timetable…</p></div>';
 document.body.appendChild(el);
 const cv=el.querySelector('canvas'),still=matchMedia('(prefers-reduced-motion: reduce)').matches,t0=performance.now();
 const msg=el.querySelector('.pstep'),say=['Reading your classes…','Weighing your courses…','Building your timetable…'];
 const step=n=>{if(!el.isConnected)return;const t=(n-t0)/1000;orbitFrame(cv,still?.6:t);if(!still){const w=say[Math.min(2,Math.floor(t/.7))];if(msg.textContent!==w)msg.textContent=w;requestAnimationFrame(step)}};requestAnimationFrame(step);
 setTimeout(()=>{el.classList.add('out');setTimeout(()=>{el.remove();planAnim.on=0;if(planAnim.q){const q=planAnim.q;planAnim.q=null;toast(q)}},300)},2100)}
const ORB_COL=[[42,155,197],[79,193,221],[43,179,163],[244,162,97],[86,113,127],[18,48,63],[42,155,197]];
function orbCol(a){a=((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI);const f=a/(2*Math.PI)*6,i=Math.floor(f),k=f-i,c=ORB_COL[i],d=ORB_COL[i+1];return c.map((v,j)=>Math.round(v+(d[j]-v)*k))}
function orbGlyph(x,kind){x.lineWidth=1.6;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#fff';x.fillStyle='#fff';x.beginPath();
 if(kind===0){x.roundRect(-6,-5,12,11,2);x.moveTo(-6,-1.5);x.lineTo(6,-1.5);x.moveTo(-3,-7);x.lineTo(-3,-4);x.moveTo(3,-7);x.lineTo(3,-4)}
 else if(kind===1){x.moveTo(0,-4);x.quadraticCurveTo(-3,-6,-7,-5);x.lineTo(-7,5);x.quadraticCurveTo(-3,4,0,6);x.quadraticCurveTo(3,4,7,5);x.lineTo(7,-5);x.quadraticCurveTo(3,-6,0,-4);x.lineTo(0,6)}
 else if(kind===2){x.arc(0,0,6.2,0,7);x.moveTo(0,-3.6);x.lineTo(0,0);x.lineTo(2.8,1.8)}
 else{x.moveTo(-5,0.5);x.lineTo(-1.5,4);x.lineTo(5.5,-3.5)}
 x.stroke()}
function orbitFrame(cv,t){const dpr=Math.min(3,window.devicePixelRatio||1),S=200;
 if(cv.width!==S*dpr){cv.width=cv.height=S*dpr}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,S,S);const c=S/2;
 const rot=t*.35,rings=[[50,26,1.7],[61,32,2.2],[72,38,2.7],[83,44,3.2]];
 rings.forEach(([r,n,d],ri)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI+(ri%2?Math.PI/n:0)+rot*(ri%2?1:.8);
  const w=.5+.5*Math.sin(a*2-t*4.2+ri*.7),sz=d*(.55+.6*w),[R,G,B]=orbCol(a-rot*.5);
  x.fillStyle=`rgba(${R},${G},${B},${.45+.55*w})`;x.beginPath();x.arc(c+Math.cos(a)*r,c+Math.sin(a)*r,sz,0,7);x.fill()}});
 // centre mark
 const im=orbitFrame.im||(orbitFrame.im=(()=>{const i=new Image();i.src=($('link[rel=icon]')||{}).href||'';return i})());
 const b=1+.04*Math.sin(t*3),m=46*b;x.save();x.beginPath();x.roundRect(c-m/2,c-m/2,m,m,m*.24);x.clip();
 if(im.complete&&im.naturalWidth)x.drawImage(im,c-m/2,c-m/2,m,m);else{x.fillStyle='#12303f';x.fill()}x.restore();
 // icons drifting in from outside the ring
 for(let k=0;k<4;k++){const p=((t+k*.55)%2.2)/2.2;if(p>.92)continue;const e=1-Math.pow(1-p,2),a=-Math.PI/3+k*1.7+Math.floor((t+k*.55)/2.2)*.9;
  const r=90-44*e,sz=26*(1-.75*e),al=p<.12?p/.12:Math.max(0,1-(p-.55)/.37);if(al<=0)continue;const [R,G,B]=orbCol(a);
  x.save();x.globalAlpha=al;x.translate(c+Math.cos(a)*r,c+Math.sin(a)*r);x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=6;x.shadowOffsetY=2;
  const g=x.createLinearGradient(0,-sz/2,0,sz/2);g.addColorStop(0,`rgb(${Math.min(255,R+40)},${Math.min(255,G+40)},${Math.min(255,B+40)})`);g.addColorStop(1,`rgb(${R},${G},${B})`);
  x.fillStyle=g;x.beginPath();x.roundRect(-sz/2,-sz/2,sz,sz,sz*.26);x.fill();x.shadowColor='transparent';x.scale(sz/22,sz/22);orbGlyph(x,k);x.restore()}}
function keepNames(){document.querySelectorAll('.cname').forEach(i=>{const c=C(i.name.slice(2));if(c&&i.value.trim())c.name=i.value.trim()})}
function isOwner(){try{return localStorage.getItem('isp-owner')==='1'}catch(e){return false}}
function aboutPhoto(){if(!isOwner())return null;try{const v=localStorage.getItem('isp-about-photo');return v&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/]+=*$/.test(v)?v:null}catch(e){return null}}
function ownerCheck(){const m=location.hash.match(/owner=([^&]+)/);if(!m)return false;const k=decodeURIComponent(m[1]);history.replaceState(null,'',location.pathname+'#about');if(k==='off'){try{localStorage.removeItem('isp-owner')}catch(e){}setTimeout(()=>toast('Owner mode is off on this device'),300);return true}if(!(window.crypto&&crypto.subtle))return true;crypto.subtle.digest('SHA-256',new TextEncoder().encode(k)).then(b=>{const h=[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');if(h==='1ceee784e2b53f77bbc5888dffd5a9e3a4d9e5394c213a946d2e79ef91cac5fd'){try{localStorage.setItem('isp-owner','1')}catch(e){}render();toast('Owner mode is on for this device')}});return true}
ownerCheck();
V.about=()=>{const ic={
 mail:'<path d="M3 6h18v12H3z"/><path d="m3 7 9 6 9-6"/>',
 gh:'<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.8-.3 5.8-1.4 5.8-6.2a4.8 4.8 0 0 0-1.3-3.3 4.5 4.5 0 0 0-.1-3.3s-1-.3-3.4 1.3a11.7 11.7 0 0 0-6.2 0C6.6 2.2 5.6 2.5 5.6 2.5a4.5 4.5 0 0 0-.1 3.3A4.8 4.8 0 0 0 4.2 9c0 4.8 3 5.9 5.8 6.2a3 3 0 0 0-.8 2.3V21"/>',
 li:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
 ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',
 tt:'<path d="M14 3v11a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
 x:'<path d="M4 4l16 16M20 4 4 20"/>',
 pin:'<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
 code:'<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>'};
 const I=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
 const links=[['mail','Email','mailto:amanullahdev97@gmail.com'],['gh','GitHub','https://github.com/Heisamanullah'],['li','LinkedIn','https://www.linkedin.com/in/aman-mansoor-937570371'],['ig','Instagram','https://www.instagram.com/heisaman.dev']];
 return `
<style>.prof{display:grid;gap:16px;max-width:860px}
.pc{display:grid;grid-template-columns:128px minmax(0,1fr);gap:22px;align-items:start}.pc .ph{width:112px;height:112px;border-radius:50%;border:1px solid var(--line);background:var(--soft);object-fit:cover;display:block}
.pc h2{font-size:22px;margin:0;line-height:1.2}.pc .hd{color:var(--mute);font-size:15px;margin:2px 0 8px}
.pc .bio{font-size:15px;margin:0 0 10px}.pc .meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;color:var(--ink);margin:0 0 12px}
.pc .meta span{display:flex;gap:6px;align-items:center}.pc svg,.lk svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.lk{display:flex;flex-wrap:wrap;gap:8px}.lk a{display:inline-flex;gap:7px;align-items:center;padding:6px 12px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);text-decoration:none;font-size:13.5px;font-weight:600}
.lk a:hover{border-color:var(--acc);color:var(--acc)}
.phw{display:grid;gap:8px;justify-items:center;align-content:start}.phb{display:inline-flex;gap:5px;align-items:center;font-size:12px;font-weight:600;color:var(--mute);cursor:pointer;white-space:nowrap;padding:3px 9px;border-radius:999px;border:1px solid var(--line);background:var(--paper)}.phb:hover{color:var(--acc);border-color:var(--acc)}.phb svg{width:14px;height:14px}.phr{font-size:12px;min-height:0;padding:2px 6px;color:var(--mute)}
.plancard h2{font-size:18px;margin:0}.plancard p{margin:8px 0 0;font-size:15px}
@media(max-width:600px){.pc{grid-template-columns:1fr;gap:12px}.phw{justify-items:start}.pc .ph{width:96px;height:96px}}</style>
${S.onboarded?'':pubNav('about')}<div class="top" style="margin-top:${S.onboarded?0:20}px"><div><p class="cap">About</p><h1>The developer</h1></div></div>
<div class="prof">
 <section class="card pc"><div class="phw"><img class="ph" src="${aboutPhoto()||'https://avatars.githubusercontent.com/u/171711202?v=4'}" alt="Muhammad Amanullah Mansoor" data-hideerr="1">${isOwner()?`<label class="phb" title="Change photo"><input type="file" id="aboutPhotoIn" accept="image/*" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>Change photo</span></label>${aboutPhoto()?'<button class="ghost sm phr" data-act="about-photo-reset">Use original</button>':''}`:''}</div>
  <div><h2>Muhammad Amanullah Mansoor</h2><p class="hd">Heisamanullah</p>
  <p class="bio">Full-stack developer. I build clean, secure software, and I built Dirasa to help students keep a routine they can actually stick to.</p>
  <div class="meta"><span>${I('code')}Full-stack · Security</span><span>${I('pin')}Ghana</span><span>${I('mail')}<a href="mailto:amanullahdev97@gmail.com">amanullahdev97@gmail.com</a></span></div>
  <div class="lk">${links.map(([k,n,u])=>`<a href="${u}" target="_blank" rel="noopener">${I(k)}${n}</a>`).join('')}</div></div>
 </section>
 <section class="card plancard"><h2>How it plans</h2>
  <p>Lectures, meals, prayers and your own routines are fixed. In the time that's left, each course gets hours according to its weight, how hard it is, how confident you feel, upcoming deadlines and how close the exam is. You can change how much each of those counts on your profile.</p>
  <p>Sessions you lock or add yourself never move. When you miss one, rescheduling puts that time back into free slots later in the week.</p>
 </section>
 <p class="cap" style="font-weight:400">${legalLinks()}</p>
</div>`};
/* ---------- privacy policy, terms and account deletion. Keep the policy in step with what the app stores ---------- */
function legalLinks(){return [['privacy','Privacy policy'],['terms','Terms of use']].map(([k,n])=>`<button type="button" class="ghost sm" data-act="go" data-to="${k}" style="padding:0;min-height:0;text-decoration:underline">${n}</button>`).join(' · ')}
const LEGAL_DATE='1 January 2027',LEGAL_MAIL='<a href="mailto:amanullahdev97@gmail.com">amanullahdev97@gmail.com</a>';
function legalPage(k,title,secs){return `<style>.lg{max-width:720px;margin:0 auto}.lg h1{margin:22px 0 4px}.lg h2{font-size:19px;margin:28px 0 6px}.lg p,.lg li{font-size:15.5px;line-height:1.6}.lg p{margin:0 0 10px}.lg ul{margin:0 0 10px;padding-inline-start:22px}.lg li{margin:4px 0}</style>
${S.onboarded?'':pubNav(k)}<article class="lg"><h1>${title}</h1>${LANG==='en'?'':'<p class="cap">This page is in English.</p>'}<div data-nt lang="en" dir="ltr"><p class="cap">Last updated ${LEGAL_DATE}</p>${secs.map(([h,b])=>`<h2>${h}</h2>${b}`).join('')}</div></article>`}
V.privacy=()=>legalPage('privacy','Privacy policy',[
['In short','<p>Dirasa saves what it needs to build and sync your study plan. It has no ads and no tracking tools, and your information is never sold. You can delete your account at any time.</p>'],
['What Dirasa saves',`<ul><li><b>Your account:</b> your email address. Google Firebase handles sign-in, so Dirasa never sees or stores your password in readable form. If you sign in with Google, Google also shares your name and profile picture with the sign-in service.</li><li><b>Your profile:</b> anything you choose to add, such as your name, photo, country, university, programme and level.</li><li><b>Your planner:</b> classes, courses, exam dates, tasks, weekly activities, study sessions and focus history.</li><li><b>Your daily settings:</b> wake and sleep times, language, and prayer or worship settings with the city used to work out prayer times. These settings can suggest your religion. They are optional, and are used only to plan your week.</li></ul>`],
['Your timetable file','<p>When you add a timetable as a photo, PDF or spreadsheet, it is read inside your browser. The file is not sent to Dirasa. Only the classes you add are saved.</p>'],
['Where it is kept','<p>Your planner is stored online with Google Firebase once you confirm your email, and a copy is kept in your browser so Dirasa works offline. On a shared computer, sign out when you finish.</p>'],
['Who can see it',`<p>You, when you sign in. The developer, Muhammad Amanullah Mansoor, can access stored data when it is needed to run Dirasa, fix a problem or answer your request.</p>`],
['Other services','<p>These services help Dirasa work, and receive basic technical details such as your IP address when your browser contacts them:</p><ul><li>Google Firebase, for sign-in and storage</li><li>Vercel, which hosts the website</li><li>jsDelivr, cdnjs and SheetJS, which supply the tools that read timetable files</li><li>GitHub, which supplies the photo on the About page</li></ul>'],
['Cookies and browser storage','<p>Dirasa uses your browser\'s storage to keep you signed in and remember your planner, theme, language and this week\'s notifications, which are deleted every Monday. It sets no advertising cookies. Google may use its own cookies when you sign in with Google.</p>'],
['Your choices',`<ul><li><b>See or change it:</b> open Profile.</li><li><b>Take a copy:</b> Profile, then Copy a backup.</li><li><b>Delete it:</b> Profile, then Delete my account. This removes your sign-in, your online planner and the copy on that device. Copies on your other devices stay until you sign out there or clear the browser. Google may keep backup copies for a limited time.</li><li><b>Need help?</b> Email ${LEGAL_MAIL}.</li></ul>`],
['Changes','<p>If this policy changes, the new version will appear here with a new date.</p>']]);
V.terms=()=>legalPage('terms','Terms of use',[
['Using Dirasa','<p>Dirasa is a free study planner for university students. By creating an account, you agree to these terms. If you don\'t agree, please don\'t use it.</p>'],
['Your account','<p>Use an email address that belongs to you, keep your password private, and tell us if you think someone else has used your account.</p>'],
['Check what matters','<p>Dirasa is a planning aid and can make mistakes.</p><ul><li>Check every class it reads from your timetable.</li><li>Confirm class times, deadlines and exam dates with your university.</li><li>Prayer times are calculated, so follow your local mosque if they differ.</li><li>A study plan does not guarantee a grade.</li></ul>'],
['Fair use','<p>Don\'t try to break into Dirasa, open other people\'s planners, overload the service or use it for anything unlawful.</p>'],
['What belongs to you','<p>The information you add stays yours. Dirasa uses it only to provide the planner, as the privacy policy explains.</p>'],
['Availability','<p>Dirasa is provided as it is. It may change, stop working for a while or close. Copy a backup from your profile if you need your planner. As far as the law allows, the developer is not responsible for losses caused by relying on it.</p>'],
['Leaving','<p>You can delete your account from your profile at any time. An account that breaks these terms may be closed.</p>'],
['Changes and contact',`<p>If these terms change, the new version will appear here with a new date. Questions? Email ${LEGAL_MAIL}.</p>`]]);
function delSheet(){const pw=(AU.user.providerData||[]).some(p=>p.providerId==='password');sheet(`<h2>Delete my account</h2><p class="muted">This permanently deletes your account, your online planner and the copy on this device. It can't be undone.</p><p class="muted">Copy a backup first if you want to keep anything.</p>
 <form id="delForm" class="f" style="margin-top:14px">${pw?'<label>Enter your password to confirm<input type="password" name="pin" required autocomplete="current-password" maxlength="128"></label>':''}<div class="row"><button class="pri" type="submit" style="background:var(--warn);border-color:var(--warn)">${pw?'Yes, delete my account':'Confirm with Google and delete'}</button><button type="button" class="ghost" data-act="close">Keep it</button></div></form>`)}
/* asks for the password (or Google) again, then removes the online planner, the sign-in and this device's copy, in that order */
async function delAccount(pin,btn){const u=AU.user,em=(u.email||'').toLowerCase();if(AU.del)return;btn.disabled=true;let step=0;
 try{const {U}=fbAuth.v||await fbAuth();if(pin!==null)await U.reauthenticateWithCredential(u,U.EmailAuthProvider.credential(u.email,pin));else{const pr=new U.GoogleAuthProvider();pr.setCustomParameters({login_hint:u.email||''});await U.reauthenticateWithPopup(u,pr)}
  step=1;AU.del=true;clearTimeout(saveT);if(u.emailVerified)await cloudDel(u);
  step=2;await U.deleteUser(u);
  try{localStorage.removeItem(KEY2+em);localStorage.removeItem('isp-notes:'+em);localStorage.removeItem('isp2-current');localStorage.removeItem('isp2-known')}catch(x){}
  AU.user=null;AU.del=false;AU.synced=0;AU.mode='up';AU.lastEmail='';S=blank();closeSheet();location.hash='';render();toast('Your account has been deleted')}
 catch(e){const c=(e&&e.code)||'';AU.del=false;btn.disabled=false;
  if(step===2){toast('Your planner is gone, but the account couldn\'t be removed. Try again.');return}
  if(step===1){save();toast('Nothing was deleted. Check your connection and try again.');return}
  toast(/invalid-credential|wrong-password|user-mismatch/.test(c)?(pin!==null?'That password isn\'t right.':'Choose the Google account you use for Dirasa.'):pin===null?(gMsg(e)||'Nothing was deleted.'):authMsg(e))}}
const BGS=[['sky','#2a9bc5','Sky'],['white','#ffffff','White'],['black','#111111','Black'],['blue','#2456c4','Blue'],['green','#2d6a4f','Green'],['purple','#6b4fa3','Purple'],['beige','#d8c7a4','Beige']];
function curBg(){let b=S.profile.bg2;if(!b)try{b=localStorage.getItem('isp-bg2')}catch(e){}return BGS.some(x=>x[0]===b)?b:'sky'}
function drawBg(){const b=curBg();document.documentElement.dataset.bg=b;const cur=BGS.find(x=>x[0]===b);document.querySelectorAll('[data-themebtn]').forEach(el=>el.innerHTML=`<span class="sw2" style="background:${cur[1]}"></span>${cur[2]} <span aria-hidden="true">▾</span>`);const m=$('#tmenu');if(m)m.innerHTML=`<label class="tlang" style="display:grid;gap:4px;padding:6px 8px 8px;font-size:13px;border-bottom:1px solid var(--line);margin-bottom:4px">Language${langSelect('applang')}</label>`+BGS.map(([k,c,n])=>`<button data-act="setbg" data-k="${k}" class="${k===b?'on':''}"><span class="sw2" style="background:${c}"></span>${n}</button>`).join('')}
/* ---------- render + routing ---------- */
let forceRoute=null;
function countUp(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;document.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count,d=+(el.dataset.delay||0),dec=String(el.dataset.count).includes('.')?1:0,t0=performance.now();
 const step=now=>{let p=(now-t0-d)/1000;p=Math.max(0,Math.min(1,p));const e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec)+'h';if(p<1&&el.isConnected)requestAnimationFrame(step)};el.textContent=(0).toFixed(dec)+'h';requestAnimationFrame(step)})}
/* ---------- gentle check-ins: after a planned session ends, a small card asks how it went. Nothing waits on an answer; "Not now" hides it for a few hours ---------- */
function ckDue(){const now=new Date(),nd=ymd(now),nm=now.getHours()*60+now.getMinutes(),from=ymd(addD(now,-3)),t=Date.now();
 return S.sessions.filter(s=>s.status==='planned'&&s.kind!=='leisure'&&s.date>=from&&(s.date<nd||(s.date===nd&&tm(s.end)<=nm))&&!((+s.ckAt||0)>t)).sort((a,b)=>(b.date+b.end).localeCompare(a.date+a.end))}
function ckShow(){let box=$('#ck');const ok=!DEMO&&S.onboarded&&!['signin','setup','verify','how','about'].includes(route)&&!(F&&F.running)&&!document.querySelector('#sheet.open');
 const due=ok?ckDue():[];if(!due.length){if(box)box.remove();return}const s=due[0],c=C(s.courseId),tk=s.taskId&&S.tasks.find(x=>x.id===s.taskId),nm=c?cLab(c):tk?tk.title:'your study session',td=ymd(new Date());
 if(!box){box=document.createElement('div');box.id='ck';box.className='ck';box.setAttribute('role','status');document.body.appendChild(box)}
 if(box.dataset.id===s.id&&box.dataset.n==due.length)return;box.dataset.id=s.id;box.dataset.n=due.length;
 box.innerHTML=`<button class="ck-x" data-act="ck" data-v="later" data-id="${s.id}" aria-label="Not now" title="Not now">×</button><p class="ck-q"><b data-nt>${esc(nm)}</b><span>How did it go?</span></p><p class="ck-t">${s.date===td?'Today':s.date===ymd(addD(new Date(),-1))?'Yesterday':esc(s.date)} · <span data-nt>${clk(s.start)}–${clk(s.end)}</span></p>
 <div class="row"><button class="sm pri" data-act="ck" data-v="done" data-id="${s.id}">Done</button><button class="sm" data-act="ck" data-v="going" data-id="${s.id}">Still going</button><button class="sm" data-act="ck" data-v="missed" data-id="${s.id}">Missed it</button></div>${due.length>1?`<p class="ck-more">${due.length-1} more to check whenever you like</p>`:''}`}
function sessDone(s){s.status='done';if(s.kind!=='leisure'&&!S.focus.some(f=>f.sessionId===s.id)){const m=tm(s.end)-tm(s.start);S.focus.push({id:uid(),sessionId:s.id,date:s.date,start:s.start,courseId:s.courseId,taskId:s.taskId,mode:'logged',planned:m,actual:m,completed:true});const t=S.tasks.find(x=>x.id===s.taskId);if(t){t.spent=Math.round(((+t.spent||0)+m/60)*100)/100;if(t.status==='todo')t.status='doing'}}}
setInterval(()=>{try{ckShow();if(S.onboarded)drawNav(route)}catch(e){}},60000);
function render(){const prevR=route;_render();try{ckShow()}catch(e){}const same=prevR===route;document.body.classList.toggle('noanim',same);if(!same)countUp()}
function _render(){let h=(location.hash||'').slice(1);if(forceRoute!==null){h=forceRoute;forceRoute=null}
 if(h==='signup'||h==='signin')AU.mode=h==='signup'?'up':'in';
 if(h==='about'||h==='privacy'||h==='terms')route=h;else if(h==='how'&&!S.onboarded)route='how';else if(CLOUD&&!DEMO&&AU.user&&!AU.user.emailVerified&&!verifyLater())route='verify';else if(!S.profile.email)route='signin';else if(!S.onboarded)route='setup';else if(h.startsWith('course-')&&C(h.slice(7))){route='courses'}else route=VIEWS.some(v=>v[0]===h)||h==='wrap'||h==='notes'?h:'home';
 cId=route==='courses'&&h.startsWith('course-')?h.slice(7):'';if(h.startsWith('course-')&&!cId){history.replaceState(null,'','#courses');if(S.onboarded)route='courses'}if(route==='notes')noteOpen();else noteFresh.clear();
 document.body.classList.toggle('pub',!S.onboarded);drawNav(S.onboarded?route:'');drawBg();const me=$('#me');if(me)me.innerHTML=avatar()+'<span>'+esc(S.profile.name||'Your profile')+'<small>'+esc(S.profile.semester||'add a photo')+'</small></span>';const mp=$('#mphoto');if(mp)mp.innerHTML=avatar();
 document.querySelector('.side').style.display=S.onboarded?'':'none';document.querySelector('.app').style.gridTemplateColumns=S.onboarded?'':'1fr';$('#bnav').style.display=S.onboarded?'':'none';
 const fv=document.activeElement&&document.activeElement.id;
 $('#view').innerHTML=verifyBar()+(DEMO?`<div class="demob"><span><b>Demo.</b> A sample student's planner. Click around; nothing is saved.</span><span class="row"><button data-act="demo-exit" style="background:transparent;color:inherit;border-color:rgba(255,255,255,.35)">Exit demo</button><button data-act="demo-exit" data-go="1">Create my own</button></span></div>`:'')+V[route]();
 if(fv&&document.getElementById(fv)&&fv!=='view')document.getElementById(fv).focus();
 drawBg();if(route==='focus')updTimer();if(route==='analytics')stMount();if(route==='wrap')wrMount();else{wrKey='';if(WS)storyClose()}coursePop()}
window.addEventListener('hashchange',e=>{ownerCheck();const inC=u=>/#course(s$|-)/.test(u||''),keep=inC(e.oldURL)&&inC(e.newURL);cPush=keep&&/#courses$/.test(e.oldURL)&&/#course-/.test(e.newURL);render();if(!keep)scrollTo(0,0)});
let mq=matchMedia('(max-width:760px)');mq.addEventListener&&mq.addEventListener('change',()=>{if(route==='timetable')render()});
setInterval(()=>{if(route==='home'||route==='timetable')render()},60000);

/* ---------- forms in sheets ---------- */
function courseForm(c){c=c||{};const pick=c.color||freeCol();return `<h2>${c.id?'Edit':'Add a'} <em>course</em></h2><form id="courseForm" class="f" style="margin-top:14px"><input type="hidden" name="id" value="${c.id||''}">
 <div class="two"><label>Name<input name="name" required value="${esc(c.name||'')}" placeholder="Mathematics"></label><label>Code<input name="code" value="${esc(c.code||'')}" placeholder="MATH 201"></label></div>
 <div class="three"><label>Credits<input type="number" name="credits" min="0" max="12" value="${c.credits??3}"></label><label>Weight %<input type="number" name="weight" min="0" max="100" value="${c.weight??20}"></label><label>Exam date<input type="date" name="exam" value="${c.exam||''}"></label></div>
 <p class="cap" style="margin:-4px 0 0;line-height:1.45">Weight is this course's share of your weekly study time: 25% of 20 hours is about 5 hours. All your courses together should add up to about 100%.</p>
 <label>Difficulty: <output id="od">${DIFF[c.difficulty||3]}</output><input type="range" name="difficulty" min="1" max="5" value="${c.difficulty||3}" data-out="od" data-words="Easy,Fair,Medium,Hard,Very hard"></label>
 <label>How confident you feel: <output id="oc">${c.confidence||3}/5</output><input type="range" name="confidence" min="1" max="5" value="${c.confidence||3}" data-out="oc" data-suffix="/5"></label>
 <div class="row">${COLORS.map(col=>`<label style="cursor:pointer"><input type="radio" name="color" value="${col}" ${col===pick?'checked':''} style="position:absolute;opacity:0"><span class="sw" style="background:${col};outline:${col===pick?'2px solid var(--ink)':'0'};outline-offset:2px"></span></label>`).join('')}</div>
 <div class="row"><button class="pri" type="submit">Save course</button><button type="button" class="ghost" data-act="close">Cancel</button>${c.id?`<button type="button" class="ghost" data-act="del-course" data-id="${c.id}" style="color:var(--warn);margin-left:auto">Delete</button>`:''}</div></form>`}
function lectureForm(l){l=l||{};return `<h2>${l.id?'Edit':'Add a'} <em>lecture</em></h2><form id="lectureForm" class="f" style="margin-top:14px"><input type="hidden" name="id" value="${l.id||''}">
 <label>Course${cb('course','course',cLab(C(l.courseId))||l.title||'','Type a course or pick one')}</label>${C(l.courseId)&&cLab(C(l.courseId)).length>28?`<p class="cap" style="margin:-6px 0 0;line-height:1.4">${esc(cLab(C(l.courseId)))}</p>`:''}
 <div class="three"><label>Day<select name="day">${DAYL.map((d,i)=>`<option value="${i}"${l.day===i?' selected':''}>${d}</option>`).join('')}</select></label><label>Start<input type="time" name="start" required value="${l.start||'08:00'}"></label><label>End<input type="time" name="end" required value="${l.end||'10:00'}"></label></div>
 <div class="two"><label>Type<select name="type">${['Lecture','Lab','Tutorial','Seminar'].map(t=>`<option${l.type===t?' selected':''}>${t}</option>`).join('')}</select></label><label>Venue<input name="venue" value="${esc(l.venue||'')}"></label></div>
 <div class="two"><label>Lecturer<input name="lecturer" value="${esc(l.lecturer||'')}" placeholder="Optional"></label><label>Group<input name="group" value="${esc(l.group||'')}" placeholder="Optional, e.g. C"></label></div>
 <div class="row"><button class="pri" type="submit">Save</button><button type="button" class="ghost" data-act="close">Cancel</button>${l.id?`<button type="button" class="ghost" data-act="del-lecture" data-id="${l.id}" style="color:var(--warn);margin-left:auto">Delete</button>`:''}</div></form>`}
function taskForm(t){t=t||{priority:2,est:2,status:'todo',subtasks:[]};return `<h2>${t.id?'Edit':'New'} <em>task</em></h2><form id="taskForm" class="f" style="margin-top:14px"><input type="hidden" name="id" value="${t.id||''}">
 <label>Title<input name="title" required value="${esc(t.title||'')}" placeholder="Problem set 4"></label>
 <div class="two"><label>Course<select name="courseId">${courseOpts(t.courseId,'Personal / none')}</select></label><label>Category<select name="cat">${CATS.map(c=>`<option${t.cat===c?' selected':''}>${c}</option>`).join('')}</select></label></div>
 <div class="three"><label>Due<input type="date" name="due" value="${t.due||''}"></label><label>Hours needed<input type="number" name="est" min=".5" max="200" step=".5" value="${t.est}"></label><label>Priority<select name="priority"><option value="1"${t.priority==1?' selected':''}>Low</option><option value="2"${t.priority==2?' selected':''}>Medium</option><option value="3"${t.priority==3?' selected':''}>High</option></select></label></div>
 <div class="two"><label>Status<select name="status"><option value="todo"${t.status==='todo'?' selected':''}>To do</option><option value="doing"${t.status==='doing'?' selected':''}>In progress</option><option value="done"${t.status==='done'?' selected':''}>Completed</option></select></label><label>Hours spent<input type="number" name="spent" min="0" step=".25" value="${t.spent||0}"></label></div>
 <fieldset style="border:0;padding:0;margin:0"><legend style="font-size:13px;margin-bottom:6px">Only on these days <span class="cap">(optional)</span></legend><div class="row">${DAYS.map((dn,i)=>`<label class="pill"><input type="checkbox" name="td${i}"${(t.days||[]).includes(i)?' checked':''}>${dn}</label>`).join('')}</div><span class="cap">Tick days if this task can only happen then, like a weekly lab report on Tuesdays. Leave them all empty and Dirasa picks any of your study days.</span></fieldset>
 <label>Notes or links<textarea name="desc" rows="2">${esc(t.desc||'')}</textarea></label>
 <label>Subtasks, one per line<textarea name="subs" rows="3">${esc((t.subtasks||[]).map(s=>s.t).join('\n'))}</textarea></label>
 ${t.id?'':'<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="autoplan" checked>Plan sessions for it right away</label>'}
 <div class="row"><button class="pri" type="submit">Save task</button><button type="button" class="ghost" data-act="close">Cancel</button>${t.id?`<button type="button" class="ghost" data-act="del-task" data-id="${t.id}" style="color:var(--warn);margin-left:auto">Delete</button>`:''}</div></form>`}
function sessionSheet(s){if(s.kind==='leisure'){const x=LI(s.leisureId),d=pd(s.date);return `<p class="cap" style="margin:0">${d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})} · ${clk(s.start)}–${clk(s.end)}</p><h2 style="margin-top:4px">${esc(x?x.name:'Free time')}</h2><div class="info"><span class="lbl">Free time</span><p style="margin:6px 0 0">${x?`${esc(x.kind)} · weight ${x.weight} of 5 · ${LEIS_WHEN[x.when||'evening'].toLowerCase()}`:''}. Planned from your free-time settings on your profile, around classes, prayers and study.</p></div><div class="row" style="margin-top:14px"><button class="pri" data-act="s-done" data-id="${s.id}">Done</button><button data-act="s-del" data-id="${s.id}">Remove</button><button class="ghost" data-act="close">Close</button></div>`}
 const c=C(s.courseId),t=T(s.taskId),d=pd(s.date),len=tm(s.end)-tm(s.start);
 const st={planned:'Planned',done:'Done',missed:'Missed'}[s.status]||s.status;
 let info='';
 if(t){const dd=t.due?daysBetween(today(),t.due):null,left=Math.max(0,(+t.est||1)-(+t.spent||0));
  info=`<div class="info"><span class="lbl">The task</span><h3>${esc(t.title)}</h3>
  <p class="muted" style="margin:4px 0 0">${esc(t.cat||'Task')}${t.due?' · due '+pd(t.due).toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'})+(dd!==null?(dd<0?' (overdue)':dd===0?' (today)':dd===1?' (tomorrow)':' (in '+dd+' days)'):''):''} · ${['','Low','Medium','High'][t.priority]||'Medium'} priority</p>
  ${t.desc?`<p style="margin:10px 0 0">${esc(t.desc)}</p>`:''}
  <p style="margin:10px 0 2px;font-size:13px" class="muted">${Math.round((+t.spent||0)*10)/10} of ${t.est}h done · about ${Math.round(left*10)/10}h left · this session covers ${hrs(len)}</p>${hb(+t.spent||0,+t.est||1)}
  ${t.subtasks&&t.subtasks.length?`<div class="subs" style="margin-top:10px">${t.subtasks.map((x,i)=>`<label><input type="checkbox" data-act="sub" data-id="${t.id}" data-i="${i}"${x.done?' checked':''}>${esc(x.t)}</label>`).join('')}</div>`:''}</div>`}
 else if(c){const al=allocation(+S.profile.weeklyHours).find(a=>a.c.id===c.id),ex=c.exam?daysBetween(today(),c.exam):null,open=S.tasks.filter(x=>x.courseId===c.id&&x.status!=='done');
  info=`<div class="info"><span class="lbl">${s.kind==='revision'?'Revision block':'Study block'}</span><h3>Why ${esc(c.name)} is here</h3>
  <ul style="margin:8px 0 0;padding-left:18px">${[`It carries ${c.weight}% of your course weighting${c.credits?' ('+c.credits+' credits)':''}.`,`You rated it ${DIFF[c.difficulty].toLowerCase()} and your confidence ${c.confidence}/5.`,ex!==null&&ex>=0?`The exam is in ${ex} day${ex===1?'':'s'}${ex<=14?', so revision is stepped up':''}.`:'',al?`It gets about ${al.h}h of your ${S.profile.weeklyHours}h this week.`:''].filter(Boolean).map(x=>`<li>${x}</li>`).join('')}</ul>
  ${open.length?`<p style="margin:12px 0 4px;font-weight:600;font-size:14px">Open work for this course</p>${open.slice(0,4).map(x=>`<div class="row" style="justify-content:space-between;padding:6px 0;border-top:1px solid var(--line);font-size:14px"><span>${esc(x.title)}</span><button class="sm ghost" data-act="link-task" data-id="${s.id}" data-t="${x.id}">Use this session for it</button></div>`).join('')}`:''}</div>`}
 return `<p class="cap" style="margin:0">${d.toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})} · ${clk(s.start)}–${clk(s.end)} · ${st}${s.locked?' · locked':''}</p><h2 style="margin-top:4px">${esc(c?c.name:'Study session')}</h2>
 ${info}
 <div class="row" style="margin-top:16px"><button class="pri" data-act="s-focus" data-id="${s.id}">Start focusing</button><button data-act="s-done" data-id="${s.id}">I did this</button><button data-act="s-miss" data-id="${s.id}">I missed it</button><button data-act="s-lock" data-id="${s.id}">${s.locked?'Unlock':'Lock in place'}</button></div>
 <details><summary>Move or change this session</summary><form id="sessForm" class="f" style="margin-top:12px"><input type="hidden" name="id" value="${s.id}">
 <label>Date<input type="date" name="date" value="${s.date}"></label><div class="two"><label>Start<input type="time" name="start" value="${s.start}"></label><label>End<input type="time" name="end" value="${s.end}"></label></div>
 <label>Course<select name="courseId">${courseOpts(s.courseId)}</select></label>
 <div class="row"><button class="pri" type="submit">Save changes</button><button type="button" class="ghost" data-act="s-del" data-id="${s.id}" style="color:var(--warn);margin-left:auto">Delete session</button></div></form></details>`}
function addMenu(ds){const d=pd(ds);return `<h2 style="font-size:19px">${d.toLocaleDateString(LOC(),{weekday:'short',month:'short',day:'numeric'})}</h2><p class="muted" style="margin:2px 0 14px">Add to calendar</p>
 <div class="amenu">${[['add-session','Study session'],['add-hw','Homework'],['add-assign','Assignment'],['add-exam','Exam'],['add-lecture','Class'],['add-routine','Weekly activity (cooking, gym…)']].map(([k,n])=>`<button data-act="${k}" data-d="${ds}">${n}<span aria-hidden="true">+</span></button>`).join('')}</div>
 <div class="row" style="margin-top:14px;justify-content:space-between"><button class="ghost sm" data-act="openday" data-d="${ds}">Open this day</button><button class="ghost sm" data-act="generate">Let the planner fill free time</button></div>`}
function examForm(ds){return `<h2>Add an exam</h2><form id="examForm" class="f" style="margin-top:14px"><label>Course${cb('course','course','','Type a course or pick one')}</label><label>Date<input type="date" name="date" required value="${ds||today()}"></label><p class="cap" style="margin:0;font-weight:400">Revision for this course increases as the date gets closer.</p><div class="row"><button class="pri" type="submit">Add exam</button><button type="button" class="ghost" data-act="close">Cancel</button></div></form>`}
/* weekly activities (routines): things done on the same days every week, like cooking on Mondays. Dirasa keeps that time free */
function routineForm(r,ds){r=r||{};const pre=r.days||(ds?[di(pd(ds))]:[]);return `<h2>${r.id?'Edit':'Add a'} <em>weekly activity</em></h2><p class="muted" style="margin:4px 0 0">Something you do on the same days every week, like cooking on Mondays or the gym on Tuesdays and Thursdays. Dirasa keeps that time free and shows it on your calendar.</p><form id="routineForm" class="f" style="margin-top:14px"><input type="hidden" name="id" value="${r.id||''}"><label>What is it?<input name="label" required maxlength="60" value="${esc(r.label||'')}" placeholder="Cooking, gym, church, work shift"></label>
 <div class="two"><label>Start<input type="time" name="start" required value="${r.start||'17:00'}"></label><label>End<input type="time" name="end" required value="${r.end||'18:00'}"></label></div>
 <fieldset style="border:0;padding:0;margin:0"><legend style="font-size:13px;margin-bottom:6px">Which days? Pick one or more</legend><div class="row">${DAYS.map((d,i)=>`<label class="pill" style="cursor:pointer;color:var(--ink)"><input type="checkbox" name="d${i}"${pre.includes(i)?' checked':''}>${d}</label>`).join('')}</div></fieldset>
 <div class="row"><button class="pri" type="submit">Save</button><button type="button" class="ghost" data-act="close">Cancel</button>${r.id?`<button type="button" class="ghost" data-act="del-routine" data-id="${r.id}" style="color:var(--warn);margin-left:auto">Delete</button>`:''}</div></form>`}
function routineList(){return `${S.routines.map(r=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap"><span style="flex:1;min-width:0">${esc(r.label)}<br><small class="muted">${r.days.map(d=>DAYS[d]).join(', ')} · ${clk(r.start)}–${clk(r.end)}</small></span><button type="button" class="sm ghost" data-act="edit-routine" data-id="${r.id}">Edit</button></div>`).join('')||'<p class="muted" style="margin:6px 0;font-size:14px">None yet.</p>'}`}

function rebalance(){const n=S.courses.length;if(!n)return;if(S.courses.every(c=>!c.weight||c.auto)){const w=Math.floor(100/n);S.courses.forEach((c,i)=>{c.weight=w+(i<100-w*n?1:0);c.auto=1})}}
function fd(form){return Object.fromEntries(new FormData(form).entries())}
document.addEventListener('submit',e=>{const f=e.target;e.preventDefault();const d=fd(f);const fid=f.getAttribute('id');
 if(fid==='courseForm'){const o={name:d.name.trim(),code:d.code.trim(),credits:+d.credits||0,weight:+d.weight||0,exam:d.exam||'',difficulty:+d.difficulty,confidence:+d.confidence,color:d.color||COLORS[0]};
  if(d.id)Object.assign(C(d.id),o,{auto:0});else{S.courses.push({id:uid(),...o,auto:o.weight?0:1});rebalance()}save();closeSheet();render();toast('Course saved')}
 else if(fid==='lectureForm'){if(tm(d.end)<=tm(d.start))return toast('End must be after start');const nm=(d.course||'').trim();if(!nm)return toast('Add the course name');let cc=findCourse(nm);if(!cc){const sp=splitLabel(nm);cc={id:uid(),name:sp.name,code:sp.code,credits:3,weight:0,difficulty:3,confidence:3,exam:'',color:freeCol()};S.courses.push(cc);rebalance()}const o={courseId:cc.id,title:'',day:+d.day,start:d.start,end:d.end,type:d.type,venue:d.venue,lecturer:(d.lecturer||'').trim().slice(0,160),group:(d.group||'').trim().slice(0,12)};
  if(d.id)Object.assign(S.lectures.find(l=>l.id===d.id),o);else S.lectures.push({id:uid(),...o});save();closeSheet();render();toast('Lecture saved')}
 else if(fid==='taskForm'){const subs=(d.subs||'').split('\n').map(s=>s.trim()).filter(Boolean);let t;
  const o={title:d.title.trim(),courseId:d.courseId||'',cat:d.cat,due:d.due||'',est:+d.est||1,priority:+d.priority,status:d.status,spent:+d.spent||0,desc:d.desc,days:DAYS.map((_,i)=>i).filter(i=>d['td'+i])};
  if(d.id){t=T(d.id);const old=t.subtasks||[];Object.assign(t,o);t.subtasks=subs.map(s=>({t:s,done:(old.find(x=>x.t===s)||{}).done||false}))}else{t={id:uid(),created:today(),...o,subtasks:subs.map(s=>({t:s,done:false}))};S.tasks.push(t)}
  let n=0;if(d.autoplan&&t.status!=='done')n=planTask(t);save();closeSheet();render();toast(n?`Task saved, ${n} session${n>1?'s':''} planned`:'Task saved')}
 else if(fid==='sessForm'){const s=S.sessions.find(x=>x.id===d.id);if(tm(d.end)<=tm(d.start))return toast('End must be after start');Object.assign(s,{date:d.date,start:d.start,end:d.end,courseId:d.courseId,locked:true,manual:1});save();closeSheet();render();toast('Moved and locked')}
 else if(fid==='routineForm'){const days=DAYS.map((_,i)=>d['d'+i]?i:-1).filter(i=>i>=0);if(!days.length)return toast('Pick at least one day');if(tm(d.end)<=tm(d.start))return toast('End must be after start');const o={label:d.label.trim().slice(0,60),start:d.start,end:d.end,days};const ex=d.id&&S.routines.find(r=>r.id===d.id);if(ex)Object.assign(ex,o);else S.routines.push({id:uid(),...o});S.sessions=S.sessions.filter(x=>!(x.status==='planned'&&!x.locked&&!x.manual&&days.includes(di(pd(x.date)))&&tm(x.start)<tm(o.end)&&tm(o.start)<tm(x.end)));save();closeSheet();render();toast(`${o.label} saved for ${days.map(i=>DAYS[i]).join(', ')}`)}
 else if(fid==='rvSession'){const x=S.sessions.find(q=>q.id===d.id);if(!x)return closeSheet();if(tm(d.end)<=tm(d.start))return toast('End must be after start');const clash=S.lectures.some(l=>l.day===di(pd(d.date))&&tm(l.start)<tm(d.end)&&tm(d.start)<tm(l.end));Object.assign(x,{date:d.date,start:d.start,end:d.end,locked:true});if(d.courseId)x.courseId=d.courseId;if(d.leisureId)x.leisureId=d.leisureId;save();closeSheet();render();toast(clash?'Saved. Note: this overlaps one of your classes.':'Session updated')}
 else if(fid==='newSession'){if(!d.courseId)return toast('Add a course first');if(tm(d.end)<=tm(d.start))return toast('End must be after start');S.sessions.push({id:uid(),date:d.date,start:d.start,end:d.end,courseId:d.courseId,taskId:null,locked:true,status:'planned',kind:'study',manual:1});save();closeSheet();render();toast('Session added')}
 else if(fid==='leisureForm'){readLeisure();let n=0;if(S.courses.length||S.profile.leisure.items.length){S.sessions=S.sessions.filter(x=>!(x.kind==='leisure'&&x.status==='planned'&&!x.locked&&x.date>=today()));planAnim();n=generate(0).added||0;if(S.sessions.some(x=>x.date>=ymd(monday(1))&&x.date<ymd(monday(2)))||di(new Date())>=3)generate(1)}save();render();toast(S.profile.leisure.items.length?'Free time saved and added to your week':'Free time saved')}
 else if(fid==='delForm'){if(AU.user)delAccount('pin'in d?String(d.pin||''):null,e.target.querySelector('[type=submit]'))}
 else if(fid==='signinForm'&&CLOUD){const em=(d.email||'').trim().toLowerCase(),pin=String(d.pin||'');AU.lastEmail=em;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return toast('Check your email address');
  if(AU.mode==='up'){if(pin.length<8)return toast('Use at least 8 characters for your password');if(WEAKPW.test(pin)||/^(.)\1+$/.test(pin))return toast('That password is too easy to guess. Try a short phrase')}else if(pin.length<6)return toast('Enter your password or PIN');
  AU.busy=true;render();fbAuth().then(async({auth,U})=>{if(AU.mode==='up'){const c=await U.createUserWithEmailAndPassword(auth,em,pin);AU.sentAt=Date.now();AU.sendErr='';try{await U.sendEmailVerification(c.user,{url:location.origin+location.pathname})}catch(e){AU.sendErr=authMsg(e);AU.sentAt=0}toast(AU.sendErr?'We couldn\'t send the email. Tap Send the link again':'Link sent. Not in your inbox? Check Spam or Junk')}else await U.signInWithEmailAndPassword(auth,em,pin)}).catch(e=>{AU.busy=false;if(/email-already-in-use/.test((e&&e.code)||''))AU.mode='in';render();toast(authMsg(e))})}
 else if(fid==='signinForm'){const em=(d.email||'').trim().toLowerCase();DEMO=false;if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return toast('Check your email address');try{sessionStorage.removeItem('isp2-out')}catch(x){}loadFor(em);save();location.hash='';render();toast(S.onboarded?'Welcome back':'Signed in as '+em)}
 else if(fid==='wizForm'){const p=S.profile,st=S.setupStep||0;
  if(st===0){['name','country'].forEach(k=>p[k]=(d[k]||'').trim().slice(0,60))}
  if(st===2){S.courses=S.courses.filter(c=>!c.self||(d['n_'+c.id]||'').trim()||c.name);S.courses.forEach(c=>{if(d['w_'+c.id]!==undefined){const nn=(d['n_'+c.id]||'').trim();if(nn)c.name=nn;const w=+d['w_'+c.id]||0;if(w!==c.weight)c.auto=0;c.weight=w;c.difficulty=+d['d_'+c.id];c.confidence=+d['c_'+c.id];c.exam=d['e_'+c.id]||''}})}
  if(st===3){p.wake=d.wake;p.sleep=d.sleep;if(d.clock){p.clock=d.clock;p.clockV=1}p.meals=!!d.meals;applyFaith(p,d);Object.assign(p.prayer,{city:d.city||p.prayer.city,buffer:+d.buffer||20,lat:parseFloat(d.lat)||p.prayer.lat,lng:parseFloat(d.lng)||p.prayer.lng})}
  if(st===4){p.mode=d.mode||'hybrid';readStudyRhythm(p,d);p.energy=periodsFrom(d,'per');p.perV=2;readSetupLeisure(p,d);p.studyDays=DAYS.map((_,i)=>d['sd'+i]?1:0);applyPerDay(p);
   S.sessions=S.sessions.filter(x=>x.locked||x.manual||x.status!=='planned');if(p.mode!=='manual'){if(!S.courses.length){toast('Add at least one course first');S.setupStep=2;save();return render()}planAnim();const g=generate(0),g2=di(new Date())>=3?generate(1):null,sp=Math.max(g&&g.spill||0,g2&&g2.spill||0);const tips=[];if(!+p.perDay)tips.push(`You didn't pick sessions per day, so Dirasa spread your ${p.weeklyHours} weekly hours across your days`);if(!(p.leisure&&p.leisure.items&&p.leisure.items.length))tips.push('no free time was added, so the plan is study only');if(tips.length)planAnim.q=tips.join('; ').replace(/^./,c=>c.toUpperCase())+'. You can change this any time in Profile.';
   if(sp>=30){const h=Math.round(sp/30)/2;planAnim.q=`Not all your study hours fitted in the ${periodsOf(p).map(x=>x+'s').join(' and ')}, so ${h} ${h===1?'hour was':'hours were'} placed at other times of day. To keep everything in the ${periodsOf(p).map(x=>x+'s').join(' and ')}, lower your weekly study hours or add another time of day.`}}}
  if(st===5){S.onboarded=true;S.redo=false;S.setupStep=0;save();location.hash='home';render();toast('Your planner is ready');return}
  S.setupStep=st+1;save();render();scrollTo(0,0)}
 else if(fid==='examForm'){const nm=(d.course||'').trim();if(!nm)return toast('Add the course name');let c=S.courses.find(x=>x.name.toLowerCase()===nm.toLowerCase());if(!c){c={id:uid(),name:nm,code:'',credits:3,weight:0,difficulty:3,confidence:3,exam:'',color:freeCol()};S.courses.push(c);rebalance()}c.exam=d.date;save();closeSheet();render();toast('Exam added')}
 else if(fid==='exportForm'){doExport(d.range,d.fmt)}
 else if(fid==='photoForm'){}
 else if(fid==='importForm'){const rows=parseTT(d.txt);if(!rows.length)return toast('No rows found');sheet(reviewImport(rows))}
 else if(fid==='restoreForm'){try{const o=cleanState(JSON.parse(d.txt));if(!o||!Array.isArray(o.courses))throw 0;const em=S.profile.email;S=Object.assign(blank(),o);S.profile=Object.assign(blank().profile,o.profile);if(em)S.profile.email=em;save();closeSheet();render();toast('Backup restored')}catch(x){toast('That does not look like a planner backup')}}
 else if(fid==='setupForm'||fid==='profForm'){const p=S.profile;['name','uni','semester','country','programme','wake','sleep','energy','mode','clock'].forEach(k=>{if(d[k]!==undefined)p[k]=d[k].trim?d[k].trim():d[k]});applyFaith(p,d);applyLevel(p,d);
  ['weeklyHours','maxConsec','dailyMax'].forEach(k=>{if(d[k]!==undefined&&d[k]!=='')p[k]=+d[k]});if(d.sessionLen!==undefined)readStudyRhythm(p,d);p.studyDays=DAYS.map((_,i)=>d['sd'+i]?1:0);applyPerDay(p);
  if(fid==='profForm'){profEdit=false;p.meals=!!d.meals;if(d.clock)p.clockV=1;p.energy=periodsFrom(d,'per');p.perV=2;['weight','difficulty','confidence','deadline','exam'].forEach(k=>p.factors[k]=+d['f-'+k]);{const la=parseFloat(d.lat),lo=parseFloat(d.lng),cc=CITIES[(d.city||'').trim()];Object.assign(p.prayer,{city:(d.city||'').trim()||p.prayer.city,buffer:+d.buffer||20,lat:isNaN(la)?(cc?cc[0]:p.prayer.lat):la,lng:isNaN(lo)?(cc?cc[1]:p.prayer.lng):lo,method:d.method||p.prayer.method,asr:d.asr||p.prayer.asr})}
   let n=0;if(p.mode!=='manual'&&S.courses.length){planAnim();n=generate(0).added||0;if(S.sessions.some(x=>x.date>=ymd(monday(1))&&x.date<ymd(monday(2)))||di(new Date())>=3)n+=generate(1).added||0}
   save();toast(p.mode!=='manual'&&S.courses.length?'Saved. Your study plan now fits around '+(prays(p)?'prayers, ':'')+'classes and your day':'Preferences saved');render()}
  else{if(!S.courses.length)return toast('Add at least one course first');S.onboarded=true;planAnim();const r=generate(0);save();location.hash='home';render();toast(`Your week is ready: ${r.added} study sessions`)}}
});
function rangeDates(r){const s0=new Date();s0.setHours(0,0,0,0);let a,b;if(r==='week'){a=monday();b=addD(a,6)}else if(r==='month'){a=new Date(s0.getFullYear(),s0.getMonth(),1);b=new Date(s0.getFullYear(),s0.getMonth()+1,0)}else{a=monday();b=addD(a,16*7-1)}return[a,b]}
function exportRows(a,b){const rows=[];for(let d=new Date(a);d<=b;d=addD(d,1)){const ds=ymd(d),dI=di(d);
  S.lectures.filter(l=>l.day===dI).forEach(l=>{const c=C(l.courseId);rows.push({date:ds,start:l.start,end:l.end,type:l.type||'Lecture',title:c?cLab(c):l.title,course:c?cLab(c):'',details:l.venue||''})});
  S.sessions.filter(x=>x.date===ds).forEach(x=>{const c=C(x.courseId),t=T(x.taskId);rows.push({date:ds,start:x.start,end:x.end,type:x.kind==='revision'?'Revision':'Study session',title:(c?c.name:'Study')+(t?': '+t.title:''),course:c?c.name:'',details:x.status})});
  S.tasks.filter(t=>t.due===ds).forEach(t=>{const c=C(t.courseId);rows.push({date:ds,start:'',end:'',type:'Deadline',title:t.title,course:c?c.name:'',details:t.cat||''})});
  S.courses.filter(c=>c.exam===ds).forEach(c=>rows.push({date:ds,start:'',end:'',type:'Exam',title:c.name+' exam',course:c.name,details:''}))}
 return rows.sort((x,y)=>(x.date+x.start).localeCompare(y.date+y.start))}
function toICS(a,b){const e=x=>String(x||'').replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');const dt=(ds,t)=>ds.replace(/-/g,'')+'T'+t.replace(':','')+'00';const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dirasa//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:Dirasa'];const ev=(o)=>{L.push('BEGIN:VEVENT','UID:'+uid()+'@studyplanner','DTSTAMP:'+stamp);Object.entries(o).forEach(([k,v])=>v&&L.push(k+':'+v));L.push('END:VEVENT')};
 S.lectures.forEach(l=>{const c=C(l.courseId);let d=new Date(a);while(di(d)!==l.day)d=addD(d,1);if(d>b)return;ev({SUMMARY:e((c?cLab(c):l.title)+' ('+(l.type||'Lecture')+')'),LOCATION:e(l.venue),DTSTART:dt(ymd(d),l.start),DTEND:dt(ymd(d),l.end),RRULE:'FREQ=WEEKLY;UNTIL='+ymd(b).replace(/-/g,'')+'T235959'})});
 S.sessions.filter(x=>x.date>=ymd(a)&&x.date<=ymd(b)).forEach(x=>{const c=C(x.courseId),t=T(x.taskId);ev({SUMMARY:e('Study: '+(c?c.name:'')+(t?' - '+t.title:'')),DTSTART:dt(x.date,x.start),DTEND:dt(x.date,x.end),DESCRIPTION:e(t&&t.desc)})});
 S.tasks.filter(t=>t.due&&t.due>=ymd(a)&&t.due<=ymd(b)).forEach(t=>{const c=C(t.courseId);ev({SUMMARY:e('Due: '+t.title+(c?' ('+c.name+')':'')),'DTSTART;VALUE=DATE':t.due.replace(/-/g,''),DESCRIPTION:e(t.desc)})});
 S.courses.filter(c=>c.exam&&c.exam>=ymd(a)&&c.exam<=ymd(b)).forEach(c=>ev({SUMMARY:e('Exam: '+c.name),'DTSTART;VALUE=DATE':c.exam.replace(/-/g,'')}));
 L.push('END:VCALENDAR');return L.join('\r\n')}
async function saveFile(name,text,mime){let dl=null;try{if(window.claude&&claude.use)dl=await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),2500))])}catch(e){}
 if(dl){try{await dl.save({filename:name,data:text});toast('Saved '+name);return}catch(e){toast('Download was cancelled');return}}
 try{const u=URL.createObjectURL(new Blob([text],{type:mime}));const el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Downloading '+name)}catch(e){sheet(`<h2>Copy your export</h2><textarea rows="10" readonly style="font-size:12px">${esc(text)}</textarea><div class="row" style="margin-top:10px"><button class="ghost" data-act="close">Close</button></div>`)}}
function doExport(r,fmt){const[a,b]=rangeDates(r);closeSheet();const nm='study-timetable-'+ymd(a);
 if(fmt==='csv'){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const rows=exportRows(a,b);saveFile(nm+'.csv',['Date,Start,End,Type,Title,Course,Details'].concat(rows.map(x=>[x.date,x.start,x.end,x.type,x.title,x.course,x.details].map(q).join(','))).join('\r\n'),'text/csv')}
 else saveFile(nm+'.ics',toICS(a,b),'text/calendar')}
function parseTT(txt){const map={mon:0,tue:1,wed:2,thu:3,fri:4,sat:5,sun:6};return (txt||'').split(/\n/).map(l=>l.split(/[,\t;]/).map(x=>x.trim())).filter(r=>r.length>=4).map(r=>{const day=map[(r[1]||'').slice(0,3).toLowerCase()];const t=x=>{const m=(x||'').match(/(\d{1,2})[:.]?(\d{2})?\s*(am|pm)?/i);if(!m)return null;let h=+m[1];const mm=+(m[2]||0);if(m[3]){if(/pm/i.test(m[3])&&h<12)h+=12;if(/am/i.test(m[3])&&h===12)h=0}return pad(h)+':'+pad(mm)};return{name:r[0],day,start:t(r[2]),end:t(r[3]),venue:r[4]||'',type:r[5]||'Lecture'}}).filter(r=>r.day!==undefined&&r.start&&r.end&&r.name&&!/^course$/i.test(r.name))}
let pending=[];
/* each library is pinned to the exact file it was checked against: if a CDN ever serves something else, the browser refuses to run it */
const SRI={'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js':'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT',
 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js':'sha384-/1qUCSGwTur9vjf/z9lmu/eCUYbpOTgSjmpbMQZ1/CtX2v/WcAIKqRv+U1DUCG6e',
 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js':'sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F'};
const loadScript=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const el=document.createElement('script');if(SRI[src]){el.integrity=SRI[src];el.crossOrigin='anonymous'}el.src=src;el.onload=ok;el.onerror=()=>no(new Error('load'));document.head.appendChild(el)});
const DMAP={mon:0,tue:1,wed:2,thu:3,fri:4,sat:5,sun:6};

/* ---------- spreadsheets: a list with headers (Day, Time, Course, Title, Venue…) or a grid (days across, times down) ---------- */
function rangeTimes(x){const m=TRANGE.exec(String(x||''));if(!m)return['',''];const ap=v=>v?(/p/i.test(v)?'pm':'am'):'';let a=ap(m[3]),b=ap(m[6]);
 const h1=+m[1],h2=+m[4],t=(h,mm,p)=>{if(p==='pm'&&h<12)h+=12;if(p==='am'&&h===12)h=0;return h*60+(+(mm||0))};
 if(!a&&b){a=b;if(t(h1,m[2],a)>t(h2,m[5],b))a=b==='pm'?'am':'pm'}if(a&&!b){b=a;if(t(h2,m[5],b)<t(h1,m[2],a))b=a==='am'?'pm':'am'}
 if(!a&&!b){const s1=hm(h1,m[2]),s2=hm(h2,m[5]);return[s1||'',s2||'']}
 const f=(h,mm,p)=>{const v=t(h,mm,p);return pad(Math.floor(v/60)%24)+':'+pad(v%60)};return[f(h1,m[2],a),f(h2,m[5],b)]}
function listRows(A){const nv=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
 for(let h=0;h<Math.min(A.length,25);h++){const H=(A[h]||[]).map(x=>nv(x).toLowerCase());const f=re=>H.findIndex(x=>re.test(x));
  const fh=k=>H.findIndex(x=>hdrIs(x,k));const cDay=fh('day'),cCourse=fh('course');if(cDay<0||cCourse<0)continue;
  const cTitle=H.findIndex((x,i)=>i!==cCourse&&hdrIs(x,'title'));
  const cTime=fh('time'),cStart=fh('start'),cEnd=fh('end');if(cTime<0&&(cStart<0||cEnd<0))continue;
  const cVen=fh('venue'),cType=fh('type'),cGrp=fh('group'),cLec=fh('lecturer');const out=[];
  for(const r of A.slice(h+1)){const g=i=>i<0||!r?'':nv(r[i]);if(dayOf(g(cDay))===undefined||!g(cCourse))continue;let st,en;
   if(cStart>=0&&cEnd>=0){st=g(cStart);en=g(cEnd)}else[st,en]=rangeTimes(g(cTime));
   out.push({course:g(cCourse),title:g(cTitle),day:DAYS[dayOf(g(cDay))],start:st,end:en,venue:g(cVen),type:g(cType),group:g(cGrp),lecturer:g(cLec)})}
  return out}
 return byContent(A)}
/* no heading we know: find the day column and the time column from what is in them */
function byContent(A){const nv=v=>String(v==null?'':v).replace(/\s+/g,' ').trim(),R=A.filter(r=>r&&r.some(x=>nv(x)));if(R.length<2)return[];const nc=Math.max(...R.map(r=>r.length));
 const cnt=f=>{const c=[];for(let i=0;i<nc;i++)c.push(R.filter(r=>f(nv(r[i]))).length);return c},best=a=>{let b=-1;a.forEach((v,i)=>{if(v>=2&&(b<0||v>a[b]))b=i});return b};
 const cDay=best(cnt(x=>x&&dayOf(x)!==undefined));if(cDay<0)return[];const tr=cnt(x=>x&&TRANGE.test(x)),cTime=best(tr.map((v,i)=>i===cDay?0:v));let cS=-1,cE=-1;
 if(cTime<0){const one=cnt(x=>TONE.test(x));const idx=one.map((v,i)=>[v,i]).filter(([v,i])=>v>=2&&i!==cDay).map(x=>x[1]);if(idx.length<2)return[];cS=idx[0];cE=idx[1]}
 const used=new Set([cDay,cTime,cS,cE]),txt=cnt(x=>x.length>=2&&/\p{L}/u.test(x)&&dayOf(x)===undefined&&!TRANGE.test(x));let cC=-1;txt.forEach((v,i)=>{if(!used.has(i)&&v>=2&&(cC<0||v>txt[cC]))cC=i});if(cC<0)return[];used.add(cC);let cV=-1;txt.forEach((v,i)=>{if(!used.has(i)&&v>=2&&cV<0)cV=i});
 const out=[];for(const r of R){const g=i=>i<0?'':nv(r[i]);const d=dayOf(g(cDay));if(d===undefined||!g(cC))continue;let st,en;if(cTime>=0)[st,en]=rangeTimes(g(cTime));else{st=g(cS);en=g(cE)}out.push({course:g(cC),day:DAYS[d],start:st,end:en,venue:g(cV)})}return out}
/* cells laid out as positioned words, so the same grid reader used for photos and PDFs can read them */
function cellWords(A,merges){const words=[],skip=new Set();for(const m of merges||[])for(let r=m.s.r;r<=m.e.r;r++)for(let c=m.s.c;c<=m.e.c;c++)if(r!==m.s.r||c!==m.s.c)skip.add(r+','+c);
 A.forEach((row,r)=>(row||[]).forEach((v,c)=>{const t=String(v==null?'':v).replace(/\s+/g,' ').trim();if(!t||skip.has(r+','+c))return;const m=(merges||[]).find(m=>m.s.r===r&&m.s.c===c);const c1=m?m.e.c:c;
  words.push({t,x0:c*100+5,x1:(c1+1)*100-10,y0:r*30+5,y1:r*30+25})}));return words}
function mergeRows(rows){const o=[...rows].sort((a,b)=>a.day-b.day||tm(a.start)-tm(b.start)),res=[];
 for(const r of o){const l=res[res.length-1];if(l&&l.day===r.day&&nk(l.name)===nk(r.name)&&nk(l.venue)===nk(r.venue)&&nk(l.group)===nk(r.group)&&nk(l.lecturer)===nk(r.lecturer)&&tm(r.start)>=tm(l.end)&&tm(r.start)-tm(l.end)<=15){l.end=r.end;if(!l.title)l.title=r.title}else res.push({...r})}return res}
function tableRows(sheets){/* sheets: [{A,merges}] — prefer a list that carries titles, else the grid; titles fill in by code */
 let list=[],grid=[];const titles={};
 for(const sh of sheets){const L=mergeRows(cleanRows(listRows(sh.A)));if(L.length>list.length)list=L;let G=[];try{G=cleanRows(gridTable(cellWords(sh.A,sh.merges)))}catch(e){}if(G.length>grid.length)grid=G}
 list.forEach(r=>{if(r.title)titles[nk(r.name)]=r.title});
 const best=list.length&&list.length>=grid.length*0.6?list:grid;best.forEach(r=>{if(!r.title&&titles[nk(r.name)])r.title=titles[nk(r.name)]});return best}
function csvArr(tx){tx=normTxt(tx);const out=[];let row=[],cell='',q=false;for(let i=0;i<tx.length;i++){const ch=tx[i];
 if(q){if(ch==='"'){if(tx[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}
 else if(ch==='"')q=true;else if(ch===','||ch==='\t'||ch===';'){row.push(cell);cell=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&tx[i+1]==='\n')i++;row.push(cell);out.push(row);row=[];cell=''}else cell+=ch}
 if(cell||row.length){row.push(cell);out.push(row)}return out}
function bookSheets(wb){return wb.SheetNames.map(n=>{const ws=wb.Sheets[n];if(!ws||!ws['!ref'])return{A:[],merges:[]};const rg=XLSX.utils.decode_range(ws['!ref']),A=[];
 for(let r=0;r<=rg.e.r;r++){const row=[];for(let c=0;c<=rg.e.c;c++){const cell=ws[XLSX.utils.encode_cell({r,c})];row.push(cell?normTxt(XLSX.utils.format_cell(cell)):'')}A.push(row)}return{A,merges:ws['!merges']||[]}})}
function cleanRows(arr){const t=x=>{const m=normTxt(x).match(/(\d{1,2})[:.hHч]?(\d{2})?\s*(am|pm)?/i);if(!m)return null;let h=+m[1];const mm=+(m[2]||0);if(m[3]){if(/pm/i.test(m[3])&&h<12)h+=12;if(/am/i.test(m[3])&&h===12)h=0}return h<24&&mm<60?pad(h)+':'+pad(mm):null};
 return(Array.isArray(arr)?arr:[]).map(r=>({name:String(r.course||r.name||'').trim().slice(0,80),title:String(r.title||'').trim().slice(0,120),group:String(r.group||'').trim().replace(/^(group|grp)\s*/i,'').replace(/^[–—\-.]+$/,'').slice(0,12),lecturer:String(r.lecturer||'').replace(/\s+/g,' ').trim().slice(0,160),day:DMAP[String(r.day||'').trim().slice(0,3).toLowerCase()],start:t(r.start),end:t(r.end),venue:String(r.venue||'').trim().slice(0,60),type:/lab/i.test(r.type)?'Lab':/tut/i.test(r.type)?'Tutorial':/sem/i.test(r.type)?'Seminar':'Lecture'})).map(r=>{const k=codeSplit(r.name);if(k){r.name=k.code;if(k.title&&!r.title)r.title=k.title.slice(0,120);if(k.group&&!r.group)r.group=k.group;if(k.venue){if(!r.venue)r.venue=k.venue;else if(!r.group&&nk(k.venue)!==nk(r.venue))r.group=k.venue.slice(0,12)}if(k.type&&r.type==='Lecture')r.type=k.type}return r}).filter(r=>r.name&&r.day!==undefined&&r.start&&r.end&&tm(r.end)>tm(r.start))}
async function askClaude(text,img){let sm=null;try{if(window.claude&&claude.use)sm=await Promise.race([claude.use('sample'),new Promise(r=>setTimeout(()=>r(null),4000))])}catch(e){}
 if(!sm)throw{code:'no_ai'};
 const prompt='Extract every class from this university timetable'+(text?' (given below as text)':' (in the attached image)')+'. Return ONLY a JSON array, no prose. Each item: {"course": course name or code as written, "day": "Mon"|"Tue"|"Wed"|"Thu"|"Fri"|"Sat"|"Sun", "start": "HH:MM" 24-hour, "end": "HH:MM" 24-hour, "venue": room or "", "type": "Lecture"|"Lab"|"Tutorial"|"Seminar"}. One item per class meeting. If a class appears on two days, return two items.'+(text?'\n\nTIMETABLE:\n'+text.slice(0,12000):'');
 const opts={modelTier:'default'};if(img)opts.images=[img];
 let v;if(typeof sm.json==='function')v=await sm.json(prompt,opts);else{const r=await sm(prompt,opts);const m=(r.text||'').match(/\[[\s\S]*\]/);v=m?JSON.parse(m[0]):[]}
 return cleanRows(Array.isArray(v)?v:(v&&v.classes)||[])}
async function pdfToImage(file){await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 const doc=await L.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise,pg=await doc.getPage(1),vp=pg.getViewport({scale:2}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
 let text='';try{const tc=await pg.getTextContent();text=tc.items.map(i=>i.str).join(' ')}catch(e){}
 return{blob:await new Promise(r=>cv.toBlob(r,'image/png')),text}}
/* ---------- reading photos and PDFs in the browser ---------- */
const DAYRX=/^(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(day|nesday|rsday|urday|sday)?\.?$/i;
function dayOf(w){const m=DAYRX.exec(String(w).trim());if(m)return DMAP[m[1].slice(0,3).toLowerCase()];return dayAny(w)}
/* ---------- other languages: day names come from the browser (Intl) for ~90 languages; digits in any script become 0-9 ---------- */
const DZ=[0x660,0x6F0,0x7C0,0x966,0x9E6,0xA66,0xAE6,0xB66,0xBE6,0xC66,0xCE6,0xD66,0xDE6,0xE50,0xED0,0xF20,0x1040,0x1090,0x17E0,0x1810,0xFF10];
const normTxt=x=>String(x==null?'':x).replace(/\p{Nd}/gu,ch=>{const c=ch.codePointAt(0);for(const z of DZ)if(c>=z&&c<=z+9)return String(c-z);return ch}).replace(/[：꞉]/g,':').replace(/٫/g,'.').replace(/[−‐‑﹣－]/g,'-');
const dfold=x=>normTxt(x).normalize('NFD').replace(/[̀-ًͯ-ْٰ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').toLowerCase().replace(/^[\s(\[]+|[\s.,:;)\]]+$/g,'').trim();
/* weekday names in ~100 languages, generated from full Unicode CLDR data so it works even where the browser lacks a language */
const DAYT='monday|mon|lundi|lun|lunes|segunda-feira|segunda|seg|الاثنين|اثنين|понедельник|пн|дүисенбі|дс|dushanba|dush|pazartesi|pzt|montag|lunedi|maandag|poniedziałek|pon|понеділок|senin|isnin|isn|jumatatu|litinin|lit|aje|monde|umsombuluko|mso|mvulo|mvu|ሰኞ|isniin|星期一|周一|週一|月曜日|월요일|월|دوشنبه|پیر|सोमवार|सोम|সোমবার|সোম|திங்கள்|திங்|సోమవారం|సోమ|thu hai|thuhai|thu 2|thu2|วันจันทร์|จันทร์|luni|pondeli|pondelok|hetfo|δευτερα|δευ|יום שני|יוםשני|יום ב׳|יוםב׳|bazar ertəsi|bazarertəsi|b.e|дүишөмбү|дүи|душанбе|дшб|dusenbe|dus|даваа|да|ორშაბათი|ორშ|երկուշաբթի|երկ|e hene|ehene|hen|понедељак|пон|ponedjeljak|ponedeljek|понеделник|pirmadienis|pirmdiena|pirmd|esmaspaev|maanantai|mandag|man|manudagur|de luain|deluain|luan|dydd llun|dyddllun|llun|astelehena|dilluns|luns|it-tnejn|tne|सोमबार|සඳුදා|ចន្ទ|ວັນຈັນ|ຈັນ|တနင်္လာ|kuwa mbere|kuwambere|mbe|balaza|bal|wiixata|wix|ሰኑይ|ሰኑ|دونۍ|dusem|dsm|душанба|душ|ponedeljak|панядзелак|ਸੋਮਵਾਰ|ਸੋਮ|સોમવાર|સોમ|ಸೋಮವಾರ|ಸೋಮ|തിങ്കളാഴ്‌ച|തിങ്കൾ#tuesday|tue|mardi|mar|martes|terca-feira|terca|ter|الثلاثاء|ثلاثاء|вторник|вт|сеисенбі|сс|seshanba|sesh|salı|sal|dienstag|martedi|dinsdag|wtorek|вівторок|selasa|sel|jumanne|talata|tal|isegun|tiuzdee|tiu|ulwesibili|bil|lwesibini|bin|ማክሰኞ|ማክሰ|talaado|tldo|星期二|周二|週二|火曜日|화요일|화|سه‌شنبه|منگل|मंगलवार|मंगल|মঙ্গলবার|মঙ্গল|செவ்வாய்|செவ்|మంగళవారం|మంగళ|thu ba|thuba|thu 3|thu3|วันอังคาร|อังคาร|marti|utery|utorok|kedd|τριτη|τρι|יום שלישי|יוםשלישי|יום ג׳|יוםג׳|cərsənbə axsamı|cərsənbəaxsamı|шеишемби|шеиш|сешанбе|сшб|sisenbe|sis|мягмар|мя|სამშაბათი|სამ|երեքշաբթի|երք|e marte|emarte|уторак|уто|utorak|uto|torek|вто|antradienis|otrdiena|otrd|teisipaev|tiistai|tisdag|tis|tirsdag|tir|tirs|þriðjudagur|þri|de mairt|demairt|mairt|dydd mawrth|dyddmawrth|maw|asteartea|dimarts|it-tlieta|tli|मङ्गलबार|मङ्गल|අඟහරුවාදා|අඟහ|អង្គារ|ວັນອັງຄານ|ອັງຄານ|အင်္ဂါ|kuwa kabiri|kuwakabiri|kab|lwakubiri|lw2|kibxata|kib|ሰሉስ|ሰሉ|درېنۍ|sesem|ssm|сешанба|сеш|ауторак|ау|ਮੰਗਲਵਾਰ|ਮੰਗਲ|મંગળવાર|મંગળ|मंगळवार|मंगळ|ಮಂಗಳವಾರ|ಮಂಗಳ|ചൊവ്വാഴ്‌ച|ചൊവ്വ#wednesday|wed|mercredi|mer|miercoles|mie|quarta-feira|quarta|qua|الأربعاء|أربعاء|среда|ср|сәрсенбі|chorshanba|chor|carsamba|car|mittwoch|mercoledi|woensdag|sroda|середа|rabu|rab|jumatano|laraba|lar|ojoru|wenezdee|wen|ulwesithathu|tha|lwesithathu|ረቡዕ|arbaco|arbc|星期三|周三|週三|水曜日|수요일|수|چهارشنبه|بدھ|बुधवार|बुध|বুধবার|বুধ|புதன்|புத|బుధవారం|బుధ|thu tu|thutu|thu 4|thu4|วันพุธ|พุธ|miercuri|streda|szerda|sze|τεταρτη|τετ|יום רביעי|יוםרביעי|יום ד׳|יוםד׳|cərsənbə|шаршемби|шарш|чоршанбе|чшб|carsenbe|лхагва|лх|ოთხშაბათი|ოთხ|չորեքշաբթի|չրք|e merkure|emerkure|сре|srijeda|sri|sreda|sre|сряда|treciadienis|tresdiena|tresd|kolmapaev|keskiviikko|onsdag|ons|miðvikudagur|mið|de ceadaoin|deceadaoin|cead|dydd mercher|dyddmercher|asteazkena|dimecres|mercores|l-erbgħa|erb|बुधबार|බදාදා|ពុធ|ວັນພຸດ|ພຸດ|ဗုဒ္ဓဟူး|miyerkules|miy|kuwa gatatu|kuwagatatu|gtu|lwakusatu|lw3|roobii|rob|ረቡ|څلرنۍ|carsem|csm|чоршанба|чор|серада|ਬੁੱਧਵਾਰ|ਬੁੱਧ|બુધવાર|બુધ|ಬುಧವಾರ|ಬುಧ|ബുധനാഴ്‌ച|ബുധൻ#thursday|thu|jeudi|jeu|jueves|jue|quinta-feira|quinta|qui|الخميس|خميس|четверг|чт|беисенбі|бс|payshanba|pay|persembe|per|donnerstag|giovedi|gio|donderdag|czwartek|czw|четвер|kamis|kam|khamis|kha|alhamisi|alhamis|alh|ojobo|toozdee|too|ulwesine|sin|lwesine|ሐሙስ|khamiis|khms|星期四|周四|週四|木曜日|목요일|목|پنجشنبه|جمعرات|गुरुवार|गुरु|বৃহস্পতিবার|বৃহস্পতি|வியாழன்|வியா|గురువారం|గురు|thu nam|thunam|thu 5|thu5|วันพฤหัสบดี|พฤหัส|joi|ctvrtek|stvrtok|csutortok|πεμπτη|πεμ|יום חמישי|יוםחמישי|יום ה׳|יוםה׳|cumə axsamı|cuməaxsamı|беишемби|беиш|панҷшанбе|пшб|pensenbe|pen|пүрэв|пү|ხუთშაბათი|ხუთ|հինգշաբթի|հնգ|e enjte|eenjte|enj|четвртак|чет|cetvrtak|cet|cetrtek|четвъртък|четврток|ketvirtadienis|ceturtdiena|ceturtd|neljapaev|torstai|torsdag|tors|fimmtudagur|fim|deardaoin|dear|dydd iau|dyddiau|iau|osteguna|dijous|xoves|xov|il-ħamis|ħam|बिहिबार|बिहि|බ්‍රහස්පතින්දා|බ්‍රහස්|ព្រហស្បតិ៍|ព្រហ|ວັນພະຫັດ|ພະຫັດ|ကြာသပတေး|huwebes|huw|kuwa kane|kuwakane|kan|lwakuna|lw4|kamisa|ሓሙስ|ሓሙ|پينځنۍ|pencsem|psm|паишанба|паи|чацвер|чц|ਵੀਰਵਾਰ|ਵੀਰ|ગુરુવાર|ગુરુ|ಗುರುವಾರ|ಗುರು|വ്യാഴാഴ്‌ച|വ്യാഴം#friday|fri|vendredi|ven|viernes|vie|sexta-feira|sexta|sex|الجمعة|جمعة|пятница|пт|жұма|жм|juma|jum|cuma|cum|freitag|venerdi|vrijdag|piatek|пʼятниця|jumat|jumaat|ijumaa|jummaʼa|eti|fraidee|frai|ulwesihlanu|hla|lwesihlanu|vrydag|ዓርብ|jimco|jmc|星期五|周五|週五|金曜日|금요일|금|جمعه|جمعہ|शुक्रवार|शुक्र|শুক্রবার|শুক্র|வெள்ளி|வெள்|శుక్రవారం|శుక్ర|thu sau|thusau|thu 6|thu6|วันศุกร์|ศุกร์|vineri|vin|patek|piatok|pentek|παρασκευη|παρ|יום שישי|יוםשישי|יום ו׳|יוםו׳|cumə|жума|ҷумъа|ҷмъ|anna|ann|баасан|ба|პარასკევი|პარ|ուրբաթ|ուր|e premte|epremte|pre|петак|пет|petak|pet|petek|петък|петок|penktadienis|piektdiena|piektd|reede|perjantai|fredag|fre|fostudagur|fos|de haoine|dehaoine|aoine|dydd gwener|dyddgwener|gwe|ostirala|divendres|venres|il-gimgħa|gim|शुक्रबार|සිකුරාදා|සිකු|សុក្រ|ວັນສຸກ|ສຸກ|သောကြာ|biyernes|biy|kuwa gatanu|kuwagatanu|gnu|lwakutaano|lw5|jimaata|jim|ዓርቢ|ዓር|ini|жум|пятніца|ਸ਼ੁੱਕਰਵਾਰ|ਸ਼ੁੱਕਰ|શુક્રવાર|શુક્ર|ಶುಕ್ರವಾರ|ಶುಕ್ರ|വെള്ളിയാഴ്‌ച|വെള്ളി#saturday|sat|samedi|sam|sabado|السبت|سبت|суббота|сб|сенбі|shanba|shan|cumartesi|cmt|samstag|sabato|zaterdag|sobota|sob|субота|sabtu|jumamosi|asabar|asa|abameta|satodee|umgqibelo|mgq|mgqibelo|saterdag|ቅዳሜ|sabti|sbti|星期六|周六|週六|土曜日|토요일|토|شنبه|ہفتہ|शनिवार|शनि|শনিবার|শনি|சனி|శనివారం|శని|thu bay|thubay|thu 7|thu7|วันเสาร์|เสาร์|sambata|szombat|szo|σαββατο|σαβ|יום שבת|יוםשבת|שבת|sənbə|ишемби|ишм|шанбе|шнб|senbe|бямба|бя|შაბათი|შაბ|շաբաթ|շբթ|e shtune|eshtune|sht|суб|subota|sub|събота|сабота|саб|sestadienis|sestdiena|sestd|laupaev|lauantai|lordag|lor|lørdag|lør|laugardagur|lau|de sathairn|desathairn|sath|dydd sadwrn|dyddsadwrn|sad|larunbata|dissabte|is-sibt|sib|शनिबार|සෙනසුරාදා|සෙන|សៅរ៍|ວັນເສົາ|ເສົາ|စနေ|kuwa gatandatu|kuwagatandatu|gnd|lwamukaaga|lw6|sanbata|san|ቀዳም|ቀዳ|اونۍ|semi|sem|шанба|шан|ਸ਼ਨੀਵਾਰ|ਸ਼ਨੀ|શનિવાર|શનિ|ಶನಿವಾರ|ಶನಿ|ശനിയാഴ്‌ച|ശനി#sunday|sun|dimanche|dim|domingo|dom|الأحد|أحد|воскресенье|вс|жексенбі|жс|yakshanba|yak|pazar|paz|sonntag|domenica|zondag|niedziela|niedz|неділя|нд|minggu|min|ahad|ahd|jumapili|lahadi|lah|aiku|sondee|son|isonto|cawe|caw|sondag|እሑድ|axad|axd|星期日|周日|週日|日曜日|일요일|일|یکشنبه|اتوار|रविवार|रवि|রবিবার|রবি|ஞாயிறு|ஞாயி|ఆదివారం|ఆది|chu nhat|chunhat|วันอาทิตย์|อาทิตย์|duminica|dum|nedele|nedela|vasarnap|κυριακη|κυρ|יום ראשון|יוםראשון|יום א׳|יוםא׳|bazar|жекшемби|жек|якшанбе|яшб|yeksenbe|yek|ням|ня|კვირა|კვი|կիրակի|կիր|e diel|ediel|die|недеља|нед|nedjelja|ned|nedelja|неделя|недела|sekmadienis|svetdiena|svetd|puhapaev|sunnuntai|søndag|søn|sunnudagur|de domhnaigh|dedomhnaigh|domh|dydd sul|dyddsul|sul|igandea|diumenge|il-ħadd|ħad|आइतबार|आइत|ඉරිදා|អាទិត្យ|ວັນອາທິດ|ອາທິດ|တနင်္ဂနွေ|linggo|lin|ku cyumweru|kucyumweru|cyu|sabbiiti|dilbata|dil|ሰንበት|ሰን|يونۍ|yeksem|ysm|якшанба|якш|нядзеля|ਐਤਵਾਰ|ਐਤ|રવિવાર|રવિ|ಭಾನುವಾರ|ಭಾನು|ഞായറാഴ്‌ച|ഞായർ';
const DAYW=(()=>{const L='en fr es pt ar ru kk uz tr de it nl pl uk id ms sw ha yo ig zu xh af am so zh zh-Hant ja ko fa ur hi bn ta te vi th ro cs sk hu el he az ky tg tk mn ka hy sq sr hr bs sl bg mk lt lv et fi sv nb da is ga cy eu ca gl mt ne si km lo my fil rw lg om ti ps ku'.split(' ');
 const m=new Map(),bad=new Set(),lat=k=>/^[a-zÀ-ɏ'\-]+$/i.test(k);
 const add=(k,d)=>{if(!k)return;const n=[...k].length;if(n<2||(lat(k)&&n<3))return;if(m.has(k)&&m.get(k)!==d)bad.add(k);else m.set(k,d)};
 for(const l of L)for(const w of ['long','short']){let f;try{f=new Intl.DateTimeFormat(l,{weekday:w,timeZone:'UTC'})}catch(e){continue}
  for(let i=0;i<7;i++){const k=dfold(f.format(new Date(Date.UTC(2024,0,1+i))));add(k,i);if(/^ال/.test(k))add(k.slice(2),i);if(/\s/.test(k))add(k.replace(/\s+/g,''),i);const h=k.split('-')[0];if(h!==k&&h.length>=5)add(h,i)}}
 bad.forEach(k=>m.delete(k));DAYT.split('#').forEach((g,i)=>g.split('|').forEach(k=>{if(k&&!m.has(k))m.set(k,i)}));[['sab',5],['sáb',5],['thur',3],['thurs',3],['tues',1],['weds',2]].forEach(([k,d])=>m.set(dfold(k),d));return m})();
const dayAny=w=>{const k=dfold(w);if(!k)return undefined;const d=DAYW.get(k);if(d!==undefined)return d;const m=DAYRX.exec(k);return m?DMAP[m[1].slice(0,3).toLowerCase()]:undefined};
/* column headings in the languages students use most */
const HDRS={day:'day|days|weekday|day of week|jour|jours|dia|dias|dia da semana|dia de la semana|يوم|اليوم|الايام|день|дни|день недели|kun|кун|күн|апта күні|hafta kuni|gun|tag|wochentag|giorno|dag|dzien|hari|siku|星期|曜日|요일',
 time:'time|times|period|slot|hours|time slot|heure|heures|horaire|horaires|creneau|hora|horario|horas|الوقت|وقت|التوقيت|الساعة|الفترة|время|часы|пара|уақыт|сағат|vaqt|soat|saat|zaman|zeit|uhrzeit|ora|orario|tijd|czas|godzina|waktu|jam|muda|saa|时间|時間|시간',
 start:'start|starts|from|start time|begins|begin|debut|heure de debut|de|inicio|desde|hora de inicio|comienzo|hora inicio|بداية|البداية|من|начало|с|басталуы|boshlanishi|baslangic|beginn|von|inizio|dalle',
 end:'end|ends|to|end time|finish|finishes|fin|heure de fin|a|hasta|hora de fin|hora fin|termino|fim|ate|نهاية|النهاية|الى|конец|до|окончание|аяқталуы|tugashi|bitis|ende|bis|fine|alle',
 course:'course|course code|code|course no|subject|subject code|module|module code|class|unit|unit code|course code & title|course code and title|code & title|code and title|course & title|course and title|course code/title|cours|matiere|code du cours|ue|curso|asignatura|materia|disciplina|codigo|cadeira|unidade curricular|uc|المادة|المقرر|رمز المقرر|المساق|الرمز|المادة الدراسية|дисциплина|предмет|курс|код|пән|fan|kurs|ders|ders kodu|fach|modul|lehrveranstaltung|corso|insegnamento|vak|przedmiot|mata kuliah|kode|somo|kozi|科目|课程|課程|과목',
 title:'title|course title|course name|name|description|subject name|module name|module title|unit name|intitule|titre|nom du cours|libelle|titulo|nombre|nombre de la asignatura|descripcion|nome|nome da disciplina|اسم المقرر|اسم المادة|العنوان|название|наименование|атауы|nomi|ders adi|titel|bezeichnung|titolo|nama mata kuliah',
 venue:'venue|room|location|hall|place|where|classroom|salle|lieu|amphi|local|aula|sala|lugar|salon|القاعة|قاعة|المكان|المبنى|аудитория|ауд|кабинет|место|xona|auditoriya|derslik|sinif|yer|raum|ort|horsaal|zaal|lokaal|ruang|ruangan|ukumbi|chumba|教室|강의실',
 type:'type|kind|session type|class type|activity|nature|tipo|النوع|тип|вид занятия|вид|түрі|turi|tur|art|typ',
 group:'group|grp|section|stream|class group|lecture group|groupe|grupo|turma|المجموعة|الشعبة|شعبة|группа|подгруппа|топ|guruh|grup|sube|gruppe|gruppo|groep|grupa|kelas|kelompok|kundi',
 lecturer:'lecturer|lecturers|lecturer(s)|lecturer full name(s)|lecturer name|lecturers name|lecturers names|tutor|instructor|teacher|facilitator|lecturer initials|enseignant|enseignants|professeur|intervenant|profesor|docente|professor|المحاضر|الاستاذ|المدرس|الدكتور|преподаватель|лектор|оқытушы|o\'qituvchi|oqituvchi|ogretim uyesi|hoca|ogretmen|dozent|lehrende|professore|docent|prowadzacy|dosen|pengajar|mhadhiri'};
const HSET=Object.fromEntries(Object.entries(HDRS).map(([k,v])=>[k,new Set(v.split('|').map(dfold))]));
const hdrIs=(x,k)=>HSET[k].has(dfold(x).replace(/\s*\(s\)$/,''));
/* which OCR languages to load for a photo: English plus the languages taught in the student's country and their app language */
const OCRL={fra:'FR BE LU MC SN CI ML BF NE GN TG BJ CM GA CG CD CF TD MG DJ KM HT RW BI DZ MA TN MR',ara:'DZ MA TN LY EG SD SA AE QA KW BH OM YE JO SY LB IQ PS MR DJ KM',spa:'ES MX AR CO PE VE CL EC GT CU BO DO HN PY SV NI CR PA UY PR GQ',por:'PT BR AO MZ CV GW ST TL',rus:'RU BY KZ KG TJ',kaz:'KZ',uzb:'UZ',kir:'KG',tgk:'TJ',tur:'TR',aze:'AZ',deu:'DE AT CH LI',ita:'IT SM VA',nld:'NL SR',pol:'PL',ukr:'UA',ind:'ID',msa:'MY BN',swa:'TZ KE UG',chi_sim:'CN SG',chi_tra:'TW HK MO',jpn:'JP',kor:'KR',fas:'IR AF',urd:'PK',hin:'IN',ben:'BD',vie:'VN',tha:'TH',ron:'RO MD',ces:'CZ',hun:'HU',ell:'GR CY',heb:'IL',mon:'MN',amh:'ET'};
function ocrLangs(){const c=ccOf(S.profile.country||''),out=['eng'];for(const [l,cs] of Object.entries(OCRL))if(c&&cs.split(' ').includes(c)&&out.length<3)out.push(l);const ui={fr:'fra',ar:'ara',es:'spa',pt:'por',ru:'rus',zh:'chi_sim',hi:'hin',bn:'ben',ur:'urd',id:'ind',tr:'tur',de:'deu',it:'ita',sw:'swa',fa:'fas',ja:'jpn',ko:'kor',kk:'kaz',uz:'uzb',vi:'vie'}[LANG];if(ui&&!out.includes(ui)&&out.length<4)out.push(ui);return out}

function hm(h,m,ap){h=+h;m=+(m||0);if(ap){if(/p/i.test(ap)&&h<12)h+=12;if(/a/i.test(ap)&&h===12)h=0}else if(h>=1&&h<=6)h+=12;return h<24&&m<60?pad(h)+':'+pad(m):null}
const TRANGE=/(\d{1,2})(?:[:.hHч]\s?(\d{2})?)?\s*(am|pm|a\.m\.|p\.m\.)?\s*(?:-|–|—|~|〜|to|à|au|a|al|bis|до|até|ate|ila|إلى|الى|至)\s*(\d{1,2})(?:[:.hHч]\s?(\d{2})?)?\s*(am|pm|a\.m\.|p\.m\.)?/i;
const TONE=/^(\d{1,2})(?:[:.hHч](\d{2})?)?\s*(am|pm)?$/i;
function lineRows(lines){const out=[];let cur;
 for(const L of lines){const txt=L.map(w=>w.t).join(' ').replace(/\s+/g,' ').trim();if(!txt)continue;
  const ds=L.map(w=>dayOf(w.t)).filter(d=>d!==undefined);const tr=TRANGE.exec(txt);
  if(ds.length&&!tr&&txt.split(' ').length<=2){cur=ds[0];continue}
  if(!tr)continue;const day=ds.length?ds[0]:cur;if(day===undefined)continue;
  const ap2=tr[6]||'',ap1=tr[3]||(ap2&&+tr[1]<=+tr[4]?ap2:'');
  const start=hm(tr[1],tr[2],ap1),end=hm(tr[4],tr[5],ap2);
  const segs=[];let sg=[];L.forEach((w,i)=>{const h=(w.y1-w.y0)||12;if(i&&w.x0-L[i-1].x1>Math.max(14,h*1.1)){segs.push(sg);sg=[]}sg.push(w.t)});segs.push(sg);
  const keep=segs.map(x=>x.join(' ').trim()).filter(x=>x&&!TRANGE.test(x)&&!x.split(' ').every(w=>dayOf(w)!==undefined||TONE.test(w)||/^[-–—to]+$/i.test(w)));
  let rest,venue='';if(keep.length>=2){venue=keep.pop();rest=keep.join(' ')}else{rest=txt.replace(tr[0],' ').split(' ').filter(w=>dayOf(w)===undefined).join(' ');const vm=rest.match(/\s[-–|,]\s*([^,|–-]{2,30})$/);if(vm){venue=vm[1].trim();rest=rest.slice(0,vm.index)}}
  rest=rest.replace(/^[\s,;:|–-]+|[\s,;:|–-]+$/g,'').trim();
  if(rest.length>1)out.push({course:rest,day:DAYS[day],start,end,venue})}
 return out}
function gridRows(words){const days=words.filter(w=>dayOf(w.t)!==undefined),times=words.filter(w=>TONE.test(w.t)||TRANGE.test(w.t));
 if(days.length<2||times.length<2)return[];
 const spread=a=>Math.max(...a)-Math.min(...a);const cx=w=>(w.x0+w.x1)/2,cy=w=>(w.y0+w.y1)/2;
 const daysAcross=spread(days.map(cy))<spread(days.map(cx)); // day names form a header row
 const dPos=w=>daysAcross?cx(w):cy(w),tPos=w=>daysAcross?cy(w):cx(w);
 const tl=times.map(w=>{const m=TRANGE.exec(w.t)||TONE.exec(w.t);return{p:tPos(w),t:hm(m[1],m[2],m[3]||m[6])}}).filter(x=>x.t).sort((a,b)=>a.p-b.p);
 const dl=days.map(w=>({p:dPos(w),d:dayOf(w.t)})).sort((a,b)=>a.p-b.p);
 const label=new Set([...days,...times]);const cells={};
 for(const w of words){if(label.has(w)||w.t.length<2)continue;
  const d=dl.reduce((a,b)=>Math.abs(b.p-dPos(w))<Math.abs(a.p-dPos(w))?b:a);
  if(Math.abs(d.p-dPos(w))>(daysAcross?(w.x1-w.x0)+140:60))continue;
  let k=-1;for(let i=0;i<tl.length;i++)if(tl[i].p<=tPos(w)+12)k=i;if(k<0)continue;
  const key=d.d+'|'+k;(cells[key]=cells[key]||[]).push(w)}
 const out=[];for(const key in cells){const [d,k]=key.split('|').map(Number);const name=toLines(cells[key]).map(l=>l.map(w=>w.t).join(' ')).join(' ').trim();const start=tl[k].t;const nx=tl[k+1];const end=nx?nx.t:pad((+start.slice(0,2)+1)%24)+start.slice(2);
  out.push({course:name,day:DAYS[d],start,end,venue:''})}
 // join a class that runs over two neighbouring slots
 out.sort((a,b)=>DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.start.localeCompare(b.start));
 return out.filter((r,i)=>!(i&&out[i-1].day===r.day&&out[i-1].course===r.course&&out[i-1].end===r.start&&(out[i-1].end=r.end)))}
function gridTable(words){const cx=w=>(w.x0+w.x1)/2,cy=w=>(w.y0+w.y1)/2,hgt=w=>(w.y1-w.y0)||12;
 const days=words.filter(w=>dayOf(w.t)!==undefined);if(days.length<3)return[];
 // the header row: the line holding the most day names
 const hy=days.map(cy).sort((a,b)=>a-b);let best=[];for(const y of hy){const L=days.filter(w=>Math.abs(cy(w)-y)<hgt(w)*0.8);if(L.length>best.length)best=L}
 if(best.length<3)return[];const head=best.sort((a,b)=>cx(a)-cx(b)).filter((w,i,a)=>!i||dayOf(w.t)!==dayOf(a[i-1].t));
 const headY=Math.max(...head.map(w=>w.y1)),gap=(cx(head[head.length-1])-cx(head[0]))/Math.max(1,head.length-1);
 const cols=head.map((w,i)=>({d:dayOf(w.t),l:i?(cx(head[i-1])+cx(w))/2:cx(w)-gap/2,r:i<head.length-1?(cx(w)+cx(head[i+1]))/2:cx(w)+gap/2}));
 const left=cols[0].l,body=words.filter(w=>w.y0>headY-2);
 // time labels sit left of the first day column
 const tw=body.filter(w=>cx(w)<left&&(TONE.test(w.t.replace(/[^\d:.apm]/gi,''))||TRANGE.test(w.t)));if(tw.length<2)return[];
 const rows=[];for(const w of tw.sort((a,b)=>cy(a)-cy(b))){const R=rows.find(r=>Math.abs(r.y-cy(w))<hgt(w)*0.7);if(R)R.ws.push(w);else rows.push({y:cy(w),ws:[w]})}
 let prev=-1;const mins=t=>{const m=TONE.exec(t.replace(/[^\d:.apm]/gi,''));if(!m)return null;let h=+m[1];const mm=+(m[2]||0);if(m[3]){if(/p/i.test(m[3])&&h<12)h+=12;if(/a/i.test(m[3])&&h===12)h=0}return h<24&&mm<60?h*60+mm:null};
 for(const r of rows){const ts=r.ws.sort((a,b)=>cx(a)-cx(b)).flatMap(w=>{const m=TRANGE.exec(w.t);return m&&!TONE.test(w.t)?[mins(m[1]+':'+(m[2]||'00')),mins(m[4]+':'+(m[5]||'00'))]:[mins(w.t)]}).filter(v=>v!==null);if(!ts.length){r.bad=1;continue}
  let a=ts[0],b=ts.length>1?ts[ts.length-1]:null;while(a<prev-30&&a+720<1440)a+=720;if(b!==null)while(b<=a&&b+720<1440)b+=720;r.a=a;r.b=b;prev=a}
 const R=rows.filter(r=>!r.bad);if(R.length<2)return[];
 // most timetables have evenly spaced rows: use that to correct a single misread time
 if(R.length>=4){const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]};const step=med(R.slice(1).map((r,i)=>r.a-R[i].a).filter(d=>d>0&&d<=180)),dur=med(R.filter(r=>r.b!==null).map(r=>r.b-r.a).filter(d=>d>0&&d<=180));
  if(step){const ok=(r,i,base)=>((r.a-(base+i*step))%720+720)%720===0;let base=null,hit=0;R.forEach((r,j)=>{const b0=r.a-j*step;const h=R.filter((q,i)=>ok(q,i,b0)).length;if(h>hit){hit=h;base=b0}});
   while(base!==null&&base<300)base+=720;while(base!==null&&base>=720+300)base-=720;
   if(base!==null&&hit>=R.length*0.6&&base+(R.length-1)*step<1440)R.forEach((r,i)=>{r.a=base+i*step;r.b=r.a+(dur||step)})}}R.forEach((r,i)=>{if(r.b===null)r.b=i<R.length-1?R[i+1].a:r.a+60;r.top=i?(R[i-1].y+r.y)/2:r.y-(R[1].y-R[0].y)/2;r.bot=i<R.length-1?(r.y+R[i+1].y)/2:r.y+(r.y-R[i-1].y)/2});
 // sub-columns: a VENUE header inside a day column splits course from venue
 const vh=words.filter(w=>hdrIs(w.t,'venue')&&w.y0>=headY-2&&w.y0<R[0].top+4);const hdr=new Set(words.filter(w=>hdrIs(w.t,'course')||hdrIs(w.t,'venue')||hdrIs(w.t,'time')));
 const cells={};for(const w of body){if(hdr.has(w)||cx(w)<left||w.t.length<2)continue;const c=cols.find(c=>cx(w)>=c.l&&cx(w)<c.r);if(!c)continue;const r=R.find(r=>cy(w)>=r.top&&cy(w)<r.bot);if(!r)continue;
  const v=vh.find(h=>cx(h)>=c.l&&cx(h)<c.r);const isV=v&&w.x1>v.x0-6;const k=c.d+'|'+R.indexOf(r);(cells[k]=cells[k]||{c:[],v:[]})[isV?'v':'c'].push(w)}
 const txt=a=>toLines(a).map(l=>l.map(w=>w.t).join(' ')).join(' ').replace(/\s*\(\s*/g,' (').replace(/\s+\)/g,')').trim();
 const out=[];for(const k in cells){const [d,i]=k.split('|').map(Number),r=R[i],name=txt(cells[k].c),venue=txt(cells[k].v);if(!name||name.length<2)continue;out.push({course:name,day:DAYS[d],start:pad(Math.floor(r.a/60))+':'+pad(r.a%60),end:pad(Math.floor(r.b/60)%24)+':'+pad(r.b%60),venue,_a:r.a,_b:r.b})}
 const fix=t=>t.split(' ').map(x=>/[A-Z]{2}/.test(x)?x.replace(/^([A-Z]+)g$/,'$19').replace(/([A-Z])[il]+(\d)/g,'$1$2').replace(/(\d)[a-z]+$/,'$1'):x).join(' ');
 out.forEach(o=>{o.course=fix(o.course);o.venue=fix(o.venue).replace(/^([A-Z]{1,3})g$/,'$19')});
 const cnt={};out.forEach(o=>cnt[o.course]=(cnt[o.course]||0)+1);const near=(a,b)=>a.length===b.length&&[...a].filter((ch,i)=>ch!==b[i]).length===1;
 out.sort((x,y)=>DAYS.indexOf(x.day)-DAYS.indexOf(y.day)||x._a-y._a);
 for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i];if(a.day===b.day&&a.venue===b.venue&&b._a-a._b<=15&&b._a>=a._b&&a.course!==b.course&&near(a.course,b.course)){const w=(cnt[a.course]||0)>=(cnt[b.course]||0)?a.course:b.course;a.course=b.course=w}}
 // one class running over neighbouring slots (short break between) becomes one block
 const res=[];for(const o of out){const l=res[res.length-1];if(l&&l.day===o.day&&l.course===o.course&&o._a-l._b<=15&&o._a>=l._b){l._b=o._b;l.end=o.end;if(!l.venue)l.venue=o.venue}else res.push(o)}
 return res.map(({_a,_b,...o})=>o)}
function toLines(words){const ws=[...words].sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1));const lines=[];
 for(const w of ws){const h=(w.y1-w.y0)||10;const L=lines.find(l=>Math.abs(l.y-(w.y0+w.y1)/2)<h*0.55);if(L){L.ws.push(w)}else lines.push({y:(w.y0+w.y1)/2,ws:[w]})}
 return lines.sort((a,b)=>a.y-b.y).map(l=>l.ws.sort((a,b)=>a.x0-b.x0))}
/* list-style tables in photos and PDFs: one class per row (code & title, group, day, time, venue, lecturer) */
function listFromWords(words){const W=words.filter(w=>w&&w.t&&String(w.t).trim());if(!W.length)return[];
 const hs=W.filter(w=>/[\p{L}\p{N}]{2}/u.test(w.t)).map(w=>w.y1-w.y0).sort((a,b)=>a-b),lh=hs[hs.length>>1]||12;
 // lines by a common height, so small marks like "-" stay on their line
 const rowsOf=ws=>{const o=[];[...ws].sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1)).forEach(w=>{const c=(w.y0+w.y1)/2,L=o.find(l=>Math.abs(l.c-c)<lh*0.6);if(L){L.ws.push(w);L.c=(L.c*(L.ws.length-1)+c)/L.ws.length}else o.push({c,ws:[w]})});return o.sort((a,b)=>a.c-b.c).map(l=>l.ws.sort((a,b)=>a.x0-b.x0))};
 const lines=rowsOf(W);
 const TR2=/(\d{1,2}[:.]\d{2})\s*(am|pm|a\.m\.|p\.m\.)?\s+(\d{1,2}[:.]\d{2})\s*(am|pm|a\.m\.|p\.m\.)?/i;
 const dayFz=t=>{const d=dayOf(t);if(d!==undefined)return d;const m=String(t).match(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]{2,6}$/i);if(m)return DMAP[m[1].toLowerCase()];const k=dfold(t);if([...k].length<5)return undefined;for(const [w,i] of DAYW)if([...w].length>=6&&(w.startsWith(k)||k.startsWith(w)))return i;return undefined};
 const anc=[];for(const L of lines){const txt=L.map(w=>w.t).join(' ');let m=TRANGE.exec(txt);if(m&&!/[:.]/.test(m[0])&&!/am|pm/i.test(m[0]))m=null;if(!m){const q=TR2.exec(txt);if(q){m=[q[0]];m.index=q.index;m.txt=q[1]+(q[2]?' '+q[2]:'')+' - '+q[3]+(q[4]?' '+q[4]:'')}}if(!m)continue;let pos=0;const sp=[];L.forEach(w=>{sp.push([pos,pos+w.t.length,w]);pos+=w.t.length+1});
  const inM=sp.filter(([a,b])=>b>m.index&&a<m.index+m[0].length).map(x=>x[2]);if(!inM.length)continue;
  const y=(inM[0].y0+inM[0].y1)/2;let day=null,bd=1e9;for(const w of W){const d=dayFz(w.t);if(d===undefined)continue;const dy=Math.abs((w.y0+w.y1)/2-y);if(dy<lh*1.6&&dy<bd&&w.x1<inM[0].x0){bd=dy;day={d,w}}}
  if(day)anc.push({y,tx0:inM[0].x0,tx1:inM[inM.length-1].x1,txt:m.txt||m[0],day})}
 if(anc.length<2)return[];anc.sort((a,b)=>a.y-b.y);
 const gaps=anc.slice(1).map((a,i)=>a.y-anc[i].y).sort((a,b)=>a-b),gap=gaps[gaps.length>>1];
 const dayX=Math.min(...anc.map(a=>a.day.w.x0)),txMax=Math.max(...anc.map(a=>a.tx1));
 const HON=/^(dr|prof|mr|mrs|ms|miss|rev|engr|or|assoc)\.?,?$/i;const lxs=W.filter(w=>HON.test(w.t)&&w.x0>txMax).map(w=>w.x0).sort((a,b)=>a-b);
 let lx=null;if(lxs.length>=2){let best=0;for(const x of lxs){const n=lxs.filter(v=>Math.abs(v-x)<18).length;if(n>best){best=n;lx=x}}}
 const CODE=/^([A-Z]{2,6})(\d{3}[A-Z]?)$/,fixCode=t=>{t=String(t).replace(/[^\w]/g,'').toUpperCase();const m=t.match(/^([A-Z]{4})A(\d{3})$/);if(m)t=m[1]+m[2];return CODE.test(t)?t.replace(CODE,'$1 $2'):''};
 const out=[];anc.forEach((a,i)=>{const top=i?(anc[i-1].y+a.y)/2:a.y-gap/2,bot=i<anc.length-1?(a.y+anc[i+1].y)/2:a.y+gap/2;
  const B=W.filter(w=>{const c=(w.y0+w.y1)/2;return c>=top&&c<bot});
  const left=B.filter(w=>w.x1<=dayX-4);let code='',cx=null;
  for(const L of rowsOf(left)){for(let k=0;k<L.length&&!code;k++){const one=fixCode(L[k].t),two=k+1<L.length?fixCode(L[k].t+L[k+1].t):'';if(one){code=one;cx=L[k].x0}else if(two){code=two;cx=L[k].x0}}}
  const x0s=left.filter(w=>!/^\d{1,2}$/.test(w.t)).map(w=>w.x0),colX=cx!==null?cx:(x0s.length?Math.min(...x0s):0),mid=colX+(dayX-colX)*0.55;
  let group='';const tw=[];for(const L of rowsOf(left))for(const w of L){if(w.x0<colX-12&&/^\d{1,2}$/.test(w.t))continue;if(w.x0>mid){if(/^[A-Za-z]{1,2}$/.test(w.t)&&!group)group=w.t.toUpperCase();continue}if(fixCode(w.t))continue;tw.push(w.t)}
  const title=tw.join(' ').replace(/\s+/g,' ').replace(/^[^\w(]+/,'').trim();
  const right=B.filter(w=>w.x0>=a.tx1+4&&!(/^(a|p)\.?m\.?$/i.test(w.t)&&w.x0<a.tx1+60));const ven=[],lec=[];for(const L of rowsOf(right)){const v=[],l=[];for(const w of L)((lx!==null&&w.x0>=lx-8)?l:v).push(w.t);if(v.length)ven.push(v.join(' '));if(l.length)lec.push(l.join(' '))}
  const [st,en]=rangeTimes(a.txt);const lecturer=lec.join(' ').replace(/(^|\s)or\./gi,'$1Dr.').replace(/(^|\s)0\./g,'$1O.').replace(/\s*\/\s*/g,' / ').replace(/\s+/g,' ').replace(/\s(?=(Dr|Prof|Mr|Mrs|Ms|Rev|Engr)\.?\s)/g,' / ').replace(/(\s\/)+/g,' /').replace(/\s[a-z]$/,'').replace(/\s\/$/,'').replace(/[,;]$/,'').trim();
  out.push({course:code||title,title:code?title:'',day:DAYS[a.day.d],start:st,end:en,venue:ven.join(' ').replace(/^(old|ld)\s/i,'Old ').trim(),group,lecturer})});
 // groups the photo didn't show clearly: A, B, C… follow the order of the rows
 const anyG=out.some(r=>r.group),by={};out.forEach(r=>{const k=nk(r.course);(by[k]=by[k]||[]).push(r)});
 if(anyG)Object.values(by).forEach(rs=>{if(rs.length<2||rs.every(r=>r.group))return;const ok=rs.every((r,i)=>!r.group||r.group===String.fromCharCode(65+i));const diff=new Set(rs.map(r=>nk(r.lecturer))).size>1||rs.some(r=>r.group);if(ok&&diff)rs.forEach((r,i)=>{if(!r.group)r.group=String.fromCharCode(65+i)})});
 return out}
function wordsToRows(words){const t=cleanRows(gridTable(words));let L=[];try{L=cleanRows(listFromWords(words))}catch(e){}if(L.length>=2&&L.length>=t.length)return L;if(t.length>=2)return t;const a=cleanRows(lineRows(toLines(words))),b=cleanRows(gridRows(words));return a.length>=b.length?a:b}
async function pdfWords(file){await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
 const doc=await L.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;const words=[];let off=0;const pages=[];
 for(let n=1;n<=Math.min(doc.numPages,3);n++){const pg=await doc.getPage(n),vp=pg.getViewport({scale:2});pages.push(pg);const tc=await pg.getTextContent();
  for(const it of tc.items){const str=normTxt(it.str||'').trim();if(!str)continue;const [x,y]=vp.convertToViewportPoint(it.transform[4],it.transform[5]);const h=Math.abs(it.transform[3])*2||20,w=(it.width||str.length*5)*2;
   // split an item into words so cells and labels separate
   const parts=str.split(/\s{2,}/);let px=x;for(const part of parts){const pw=w*part.length/Math.max(1,str.length);words.push({t:part,x0:px,x1:px+pw,y0:off+y-h,y1:off+y});px+=pw+8}}
  off+=vp.height+40}
 return{words,doc}}
async function pdfCanvas(doc){const pg=await doc.getPage(1),vp=pg.getViewport({scale:2.5}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;return cv}
async function ocrPrep(src){let im=src;if(!(src instanceof HTMLCanvasElement)){im=new Image();const u=src instanceof Blob?URL.createObjectURL(src):src;im.src=u;await im.decode();if(src instanceof Blob)URL.revokeObjectURL(u)}
 const W0=im.width,H0=im.height,sc=Math.max(1,Math.min(2,4800/Math.max(W0,H0)));const cv=document.createElement('canvas');cv.width=W0*sc|0;cv.height=H0*sc|0;const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(im,0,0,cv.width,cv.height);
 const W=cv.width,H=cv.height,id=g.getImageData(0,0,W,H),p=id.data,hist=new Array(256).fill(0);for(let i=0;i<p.length;i+=4){const v=(p[i]*.299+p[i+1]*.587+p[i+2]*.114)|0;p[i]=v;hist[v]++}
 // Otsu threshold, kept low so tinted cells (blue, grey) turn white and only ink stays black
 const tot=W*H;let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];let sB=0,wB=0,best=0,th=128;for(let t=0;t<256;t++){wB+=hist[t];if(!wB)continue;const wF=tot-wB;if(!wF)break;sB+=t*hist[t];const v=wB*wF*(sB/wB-(sum-sB)/wF)**2;if(v>best){best=v;th=t}}
 th=Math.min(th,110);const bw=new Uint8Array(tot);for(let i=0;i<tot;i++)bw[i]=p[i*4]<=th?1:0;
 // wipe long ruled lines so table borders don't swallow the text
 const L=Math.max(80,Math.round(Math.min(W,H)*0.035)),kill=new Uint8Array(tot);
 for(let y=0;y<H;y++){let r=0;for(let x=0;x<=W;x++){if(x<W&&bw[y*W+x])r++;else{if(r>=L)for(let k=x-r;k<x;k++)kill[y*W+k]=1;r=0}}}
 for(let x=0;x<W;x++){let r=0;for(let y=0;y<=H;y++){if(y<H&&bw[y*W+x])r++;else{if(r>=L)for(let k=y-r;k<y;k++)kill[k*W+x]=1;r=0}}}
 for(let i=0;i<tot;i++){const v=bw[i]&&!kill[i]?0:255;p[i*4]=p[i*4+1]=p[i*4+2]=v;p[i*4+3]=255}g.putImageData(id,0,0);cv._sc=sc;return cv}
async function ocrWords(src,say){await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
 const w=await Tesseract.createWorker(ocrLangs(),1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',logger:m=>{if(m.status==='recognizing text'&&say)say(Math.round(m.progress*100))}});
 const conv=d=>(d.words||[]).filter(x=>(x.confidence>35&&/[\p{L}\p{N}:]/u.test(x.text))||(x.confidence>20&&/^[-–—]$/.test(x.text.trim()))).map(x=>({t:normTxt(x.text),x0:x.bbox.x0,x1:x.bbox.x1,y0:x.bbox.y0,y1:x.bbox.y1}));
 // read the photo as it is and a cleaned black-and-white copy; keep whichever gives more classes
 const raw=conv((await w.recognize(src)).data);let clean=[],sparse=[];try{clean=conv((await w.recognize(await ocrPrep(src))).data)}catch(e){}
 // a third pass that looks for scattered text, which reads table rows (code, title, lecturer) better
 try{await w.setParameters({tessedit_pageseg_mode:'11'});sparse=conv((await w.recognize(src)).data)}catch(e){}await w.terminate();
 const score=ws=>wordsToRows(ws).filter(r=>{const d=tm(r.end)-tm(r.start);return d>=20&&d<=240}).length;
 const all=[raw,clean,sparse];let best=raw,bs=score(raw);for(const ws of [clean,sparse]){const v=score(ws);if(v>bs){bs=v;best=ws}}
 // single letters (group A, B, C) are often only seen by one pass: borrow them when nothing else sits there
 const out=[...best];for(const ws of all){if(ws===best)continue;for(const x of ws){if(!/^[A-Za-z]$/.test(x.t))continue;const h=Math.max(8,x.y1-x.y0);if(!out.some(o=>o.y0<x.y1&&x.y0<o.y1&&o.x0<x.x1+h*3&&x.x0-h*3<o.x1))out.push(x)}}
 return out}
function readSay(p){const b=$('.sheet .wzbar i');if(b){b.classList.remove('busy');b.style.width=Math.max(8,p)+'%'}const t=$('.sheet .muted');if(t)t.textContent='Reading the text… '+p+'%'}
async function readTimetableFile(file){const n=file.name.toLowerCase();let rows=[];
  if(/\.(csv|txt|tsv)$/.test(n)){const tx=await file.text();rows=tableRows([{A:csvArr(tx),merges:[]}]);if(!rows.length)rows=parseTT(tx);if(!rows.length)rows=await askClaude(tx).catch(()=>[])}
  else if(/\.(xlsx|xlsm|xls|ods|numbers)$/.test(n)||/spreadsheet|excel/i.test(file.type)){await loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js');const wb=XLSX.read(await file.arrayBuffer());rows=tableRows(bookSheets(wb));if(!rows.length){const csv=wb.SheetNames.map(x=>XLSX.utils.sheet_to_csv(wb.Sheets[x])).join('\n');rows=parseTT(csv);if(!rows.length)rows=await askClaude(csv).catch(()=>[])}}
  else if(/\.pdf$/.test(n)||file.type==='application/pdf'){const {words,doc}=await pdfWords(file);if(words.length>8)rows=wordsToRows(words);
   if(!rows.length){try{const r=await pdfToImage(file);rows=await askClaude(null,r.blob)}catch(e){rows=wordsToRows(await ocrWords(await pdfCanvas(doc),readSay))}}}
  else if(/^image\//.test(file.type)||/\.(png|jpe?g|webp|gif|bmp)$/.test(n)){try{rows=await askClaude(null,file)}catch(e){rows=wordsToRows(await ocrWords(file,readSay))}}
  else throw{code:'type'};
  return rows.map(r=>Object.assign(r,{src:file.name}))}
/* ---------- timetable upload: drop zone + basketball hoop. Files are "shot" into the net, then read. Colours follow the theme ---------- */
const HU_ACCEPT=".csv,.txt,.tsv,.xlsx,.xlsm,.xls,.ods,.numbers,.pdf,image/*,text/csv,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
let huCount=0,huDrag=null,huMoved=false;
const huRM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function huBadge(n){const e=String(n||'').split('.').pop().toLowerCase();return e==='pdf'?'PDF':/^(xlsx?|xlsm|ods|numbers)$/.test(e)?'XLS':/^(csv|tsv|txt)$/.test(e)?'CSV':/^(png|jpe?g|webp|gif|heic|heif|bmp)$/.test(e)?'IMG':'FILE'}
const huDoc=b=>`<span class="hu-doc" aria-hidden="true"><i></i><i></i><i></i><em>${b}</em></span>`;
function hoopUp(){return `<div class="card hu" id="hoopUp">
 <div class="hu-h"><div><b>Upload your timetable</b><span class="muted">Drag and drop, or take the shot.</span></div><span class="hu-n" aria-live="polite">Uploaded <b>${huCount}</b></span></div>
 <label class="hu-drop" data-hudrop><input type="file" id="ttFile" multiple accept="${HU_ACCEPT}">
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3"/></svg>
  <b>Drop files here</b><span>or tap to choose · photo, PDF, Excel or CSV</span></label>
 <div class="hu-court">
  <svg class="hu-hoop" viewBox="0 0 120 132" aria-hidden="true"><rect class="bb" x="12" y="4" width="96" height="62" rx="8"/><rect class="bs" x="42" y="26" width="36" height="26" rx="3"/><path class="br" d="M60 66v6"/>
   <g class="hu-net"><path d="M32 76 L40 118 M44 77 L48 120 M60 78 L60 121 M76 77 L72 120 M88 76 L80 118 M34 86 Q60 94 86 86 M37 100 Q60 108 83 100 M40 113 Q60 119 80 113"/></g>
   <ellipse class="rim" cx="60" cy="75" rx="29" ry="5"/></svg>
  <button type="button" class="hu-ball" aria-label="Choose your timetable file">${huDoc('PDF')}</button>
  <svg class="hu-aim" aria-hidden="true"><path/></svg>
  <p class="hu-tip">Drag the file, aim, and let go to shoot</p>
 </div>
 <div class="hu-rows"></div>
 <p class="muted hu-note">A photo or screenshot, PDF, Excel or CSV file. You check every class before it's added.</p>
 <p class="muted hu-note">Your file stays on your device. From your timetable, Dirasa saves only the classes you add.</p></div>`}
function huGeo(court){const c=court.getBoundingClientRect(),h=court.querySelector('.hu-hoop').getBoundingClientRect();return{c,rim:{x:h.left-c.left+h.width/2,y:h.top-c.top+h.height*75/132},w:h.width}}
function huArc(p0,p2){const p1={x:(p0.x+p2.x)/2,y:Math.min(p0.y,p2.y)-Math.max(70,Math.abs(p0.x-p2.x)*.45)};return p1}
function huAimDraw(court,p0){const g=huGeo(court),p2={x:g.rim.x,y:g.rim.y-4},p1=huArc(p0,p2),sv=court.querySelector('.hu-aim');sv.setAttribute('viewBox',`0 0 ${g.c.width} ${g.c.height}`);sv.querySelector('path').setAttribute('d',`M${p0.x} ${p0.y} Q${p1.x} ${p1.y} ${p2.x} ${p2.y}`);sv.classList.add('on')}
/* fly one paper card from p0 (court coordinates) through the rim; resolves when it has dropped through the net */
function huShoot(court,p0,badge){return new Promise(res=>{if(huRM()||!court.isConnected){res();return}const g=huGeo(court),p2={x:g.rim.x,y:g.rim.y-2},p1=huArc(p0,p2);
 const el=document.createElement('div');el.className='hu-fly';el.innerHTML=huDoc(badge);court.appendChild(el);const T=720,F=300,t0=performance.now(),net=court.querySelector('.hu-net');let sw=false;
 const step=n=>{const t=Math.min(1,(n-t0)/T);let x,y,sc,op=1,rot;if(t<1){const u=1-t;x=u*u*p0.x+2*u*t*p1.x+t*t*p2.x;y=u*u*p0.y+2*u*t*p1.y+t*t*p2.y;sc=1-.42*t;rot=t*300}
  else{const k=Math.min(1,(n-t0-T)/F);x=p2.x;y=p2.y+k*g.w*.42;sc=.58-.12*k;op=1-k;rot=300+k*40;if(!sw){sw=true;net.classList.remove('swish');void net.getBBox();net.classList.add('swish')}
   if(k>=1){el.remove();res();return}}
  el.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc}) rotate(${rot}deg)`;el.style.opacity=op;requestAnimationFrame(step)};requestAnimationFrame(step)})}
const huSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
async function huFiles(fs,at){fs=sizeOk(fs);if(!fs.length)return;const box=$('#hoopUp');if(!box){handleUpload(fs);return}const court=box.querySelector('.hu-court'),rows=box.querySelector('.hu-rows');
 const g=huGeo(court),home=at?{x:Math.max(20,Math.min(g.c.width-20,at.x-g.c.left)),y:Math.max(20,Math.min(g.c.height-10,at.y-g.c.top))}:{x:44,y:g.c.height-40};
 const made=fs.map(f=>{const r=document.createElement('div');r.className='hu-row';r.innerHTML=`<span class="hu-b">${huBadge(f.name)}</span><span class="hu-nm" data-nt>${esc(f.name)}</span><span class="hu-pc">0%</span><span class="hu-bar"><i></i></span><span class="hu-st">Uploading file…</span><span class="hu-sz">${huSize(f.size||0)}</span>`;return r});
 await Promise.all(fs.map((f,k)=>new Promise(r=>setTimeout(r,k*160)).then(()=>huShoot(court,{x:home.x+k*6,y:home.y-k*4},huBadge(f.name))).then(()=>{rows.appendChild(made[k]);huProg(made[k],85,700)})));
 try{await handleUpload(fs)}finally{made.forEach(r=>{huProg(r,100,250);r.querySelector('.hu-st').textContent='Done';r.classList.add('done')});huCount+=fs.length;const n=box.querySelector('.hu-n b');if(n)n.textContent=huCount}}
function huProg(r,to,ms){const bar=r.querySelector('.hu-bar i'),pc=r.querySelector('.hu-pc'),from=parseFloat(bar.style.width)||0,t0=performance.now(),id=r.huId=(r.huId||0)+1;const st=n=>{if(r.huId!==id)return;const k=Math.min(1,(n-t0)/ms),v=Math.round(from+(to-from)*k);bar.style.width=v+'%';pc.textContent=v+'%';if(k<1&&r.isConnected)requestAnimationFrame(st)};requestAnimationFrame(st)}
/* the ball: drag it, aim, let go to shoot. It opens the file chooser as it scores. A tap or Enter just opens the chooser */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.hu-ball');if(!b||e.button>0)return;const court=b.closest('.hu-court'),c=court.getBoundingClientRect(),r=b.getBoundingClientRect();huDrag={b,court,sx:e.clientX,sy:e.clientY,ox:r.left+r.width/2-c.left,oy:r.top+r.height/2-c.top,x:0,y:0};huMoved=false;b.setPointerCapture(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!huDrag)return;const d=huDrag,dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!huMoved&&Math.hypot(dx,dy)<8)return;huMoved=true;d.x=dx;d.y=dy;d.b.classList.add('drag');d.b.style.transform=`translate(${dx}px,${dy}px) rotate(${Math.max(-18,Math.min(18,dx/8))}deg)`;huAimDraw(d.court,{x:d.ox+dx,y:d.oy+dy})});
const huEnd=e=>{if(!huDrag)return;const d=huDrag;huDrag=null;d.court.querySelector('.hu-aim').classList.remove('on');d.b.classList.remove('drag');if(!huMoved)return;const p={x:d.ox+d.x,y:d.oy+d.y};d.b.style.transform='';d.b.classList.add('gone');const inp=document.getElementById('ttFile');
 huShoot(d.court,p,'PDF').then(()=>{d.b.classList.remove('gone')});setTimeout(()=>{if(inp&&e.type==='pointerup')inp.click()},huRM()?0:560)};
document.addEventListener('pointerup',huEnd);document.addEventListener('pointercancel',huEnd);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.hu-ball');if(!b)return;if(huMoved){huMoved=false;return}const inp=document.getElementById('ttFile');if(inp)inp.click()});
document.addEventListener('dragover',e=>{const z=e.target.closest&&e.target.closest('#hoopUp');if(!z)return;e.preventDefault();z.classList.add('over')});
document.addEventListener('dragleave',e=>{const z=e.target.closest&&e.target.closest('#hoopUp');if(z&&!z.contains(e.relatedTarget))z.classList.remove('over')});
document.addEventListener('drop',e=>{const z=e.target.closest&&e.target.closest('#hoopUp');if(!z)return;e.preventDefault();z.classList.remove('over');const fs=e.dataTransfer&&e.dataTransfer.files?[...e.dataTransfer.files]:[];if(fs.length)huFiles(fs,{x:e.clientX,y:e.clientY})});
const MAXUP=25*1048576;
function sizeOk(files){const big=files.filter(f=>f&&f.size>MAXUP);if(big.length)toast(big.length===1?'That file is too big. Use a file under 25 MB, or a photo or screenshot instead':'Some files are too big and were skipped. Use files under 25 MB');return files.filter(f=>f&&f.size<=MAXUP)}
async function handleUpload(files){files=Array.isArray(files)?files:[files];files=sizeOk(files);if(!files.length)return;const many=files.length>1;let rows=[];const bad=[];
 for(let i=0;i<files.length;i++){sheet(`<h2>Reading your timetable${many?` (${i+1} of ${files.length})`:''}…</h2><p class="muted">${many?esc(files[i].name)+'. ':''}Photos can take up to a minute. Nothing leaves your device.</p><div class="wzbar" style="margin-top:14px"><i class="busy" style="width:35%"></i></div>`);
  try{const r=await readTimetableFile(files[i]);if(r.length)rows.push(...r);else bad.push([files[i].name,'no classes found'])}catch(e){bad.push([files[i].name,e&&e.code==='type'?'file type not supported':'could not be read'])}}
 const seen=new Set();rows=rows.filter(r=>{const k=[r.day,r.start,r.end,nk(r.name),nk(r.group)].join('|');if(seen.has(k))return false;seen.add(k);return true}).sort((a,b)=>a.day-b.day||tm(a.start)-tm(b.start));
 if(!rows.length)return sheet(`<h2>No classes found</h2><p class="muted">${files.length>1?'None of those files had classes Dirasa could read. ':''}For a spreadsheet, check it has day, time and course columns, or a grid with days across the top. For a photo, try a clearer one. Supported files: photos, PDF, Excel and CSV. You can also type your classes in.</p><div class="row" style="margin-top:12px"><button class="pri" data-act="add-lecture">Type them in</button><button class="ghost" data-act="close">Close</button></div>`);
 sheet(reviewImport(rows,bad))}
/* a course that appears more than once is either offered at several times (groups or different lecturers: pick one) or meets several times a week (keep all) */
function slotKeys(rows){const by={};rows.forEach((r,i)=>{const k=nk(r.name);(by[k]=by[k]||[]).push(i)});return Object.entries(by).filter(([k,v])=>v.length>1).map(([k,idx])=>{const rs=idx.map(i=>rows[i]);const alt=new Set(rs.map(r=>nk(r.group)).filter(Boolean)).size>1||new Set(rs.map(r=>nk(r.lecturer)).filter(Boolean)).size>1;return{k,idx,alt}})}
function slotWhy(r){return [r.venue,r.lecturer].filter(Boolean).map(esc).join(' · ')}
let impWarned=false;
function reviewImport(rows,bad){pending=rows;impWarned=false;const td='padding:4px 4px;vertical-align:middle';const multi=slotKeys(rows),altIdx=new Set(multi.filter(m=>m.alt).flatMap(m=>m.idx));
 const groups=[...new Set(multi.filter(m=>m.alt).flatMap(m=>m.idx.map(i=>rows[i].group)).filter(Boolean))].sort();
 const choose=multi.length?`<section class="choose"><h3>Choose your times</h3><p class="muted">Some courses appear more than once. If a course is <b>offered at several times</b> (different groups or lecturers), tick only the one you attend. If it <b>meets several times a week</b>, keep them all. Courses that appear once are fixed and are added as they are.</p>
  ${groups.length?`<div class="row grp" style="gap:6px;margin:10px 0"><span class="cap" style="margin-right:4px">Your group</span>${groups.map(g=>`<button type="button" class="sm ghost" data-act="imp-group" data-g="${esc(g)}">Group ${esc(g)}</button>`).join('')}</div>`:''}
  ${multi.map(m=>{const r0=rows[m.idx[0]];return `<div class="chc${m.alt?' alt':''}" data-ck="${esc(m.k)}"><div><b>${esc(r0.name)}${r0.title?' · '+esc(r0.title):''}</b><span class="cap">${m.alt?`Offered at ${m.idx.length} times. Tick the one you attend.`:`Meets ${m.idx.length} times a week. Keep all that apply.`}</span></div><div class="slots">${m.idx.map(i=>{const r=rows[i];return `<label class="slot"><input type="checkbox" class="sq" data-slot="${i}"${m.alt?'':' checked'}><span><b>${r.group?'Group '+esc(r.group)+' · ':''}${DAYS[r.day]} ${clk(r.start)}–${clk(r.end)}</b>${slotWhy(r)?`<small>${slotWhy(r)}</small>`:''}</span></label>`}).join('')}</div></div>`}).join('')}
  </section>`:'';
 return `<style>.choose{margin:14px 0 6px;padding:16px;border:1px solid var(--line);border-radius:16px;background:rgba(42,155,197,.06)}.choose h3{margin:0 0 4px}.chc{padding:12px 0;border-top:1px solid var(--line);display:grid;gap:8px}.chc>div:first-child{display:flex;flex-direction:column;gap:2px}.slots{display:grid;gap:6px}.slot{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--card,#fff);cursor:pointer;font-weight:400}.slot span{display:flex;flex-direction:column;gap:2px}.slot small{color:var(--mute)}.slot:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}.grp .on{background:var(--acc);color:#fff;border-color:var(--acc)}.warnbox{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:rgba(214,120,60,.12);color:var(--ink);font-size:14px}</style>
 <h2>Check before adding</h2><p class="muted">${rows.length} ${rows.length===1?'class':'classes'} found. Fix anything that was read wrong, untick what you don't want, then add.</p>${bad&&bad.length?`<p class="warnbox">Skipped: ${bad.map(([n,w])=>esc(n)+' ('+w+')').join(', ')}</p>`:''}${choose}
 <div class="scroll"><table class="rv" style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr>${['','Course','Title','Day','Starts','Ends','Venue','Group','Lecturer'].map(h=>`<th style="text-align:left;padding:6px 4px;border-bottom:1px solid var(--line);font-weight:600">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr data-row="${i}"><td style="${td}"><input type="checkbox" class="sq" data-pi="${i}"${altIdx.has(i)?'':' checked'} aria-label="Keep"></td><td style="${td}"><input data-f="name" value="${esc(r.name)}" style="min-width:110px" aria-label="Course code or name"></td><td style="${td}"><textarea data-f="title" rows="2" style="min-width:220px;resize:vertical" placeholder="Full course title" aria-label="Course title">${esc(r.title||'')}</textarea></td><td style="${td}"><select data-f="day">${DAYS.map((d,k)=>`<option value="${k}"${k===r.day?' selected':''}>${d}</option>`).join('')}</select></td><td style="${td}"><input type="time" data-f="start" value="${r.start}"></td><td style="${td}"><input type="time" data-f="end" value="${r.end}"></td><td style="${td}"><input data-f="venue" value="${esc(r.venue)}" style="min-width:80px"></td><td style="${td}"><input data-f="group" value="${esc(r.group||'')}" style="min-width:50px;max-width:70px" placeholder="—" aria-label="Group"></td><td style="${td}"><input data-f="lecturer" value="${esc(r.lecturer||'')}" style="min-width:150px" aria-label="Lecturer"></td></tr>`).join('')}</tbody></table></div><p id="impWarn" class="warnbox" hidden></p>${S.lectures.length?`<label class="row" style="gap:8px;margin-top:12px;align-items:flex-start"><input type="checkbox" class="sq" id="impReplace"${rows.some(r=>S.courses.some(c=>{const a=nk(r.name),b=nk(c.code||c.name);return b.length>=4&&(a===b||a.startsWith(b)||b.startsWith(a))}))?' checked':''}><span>Replace the ${S.lectures.length} ${S.lectures.length===1?'class':'classes'} already added<br><small class="muted">Use this when you're uploading your timetable again. Your tasks and finished study sessions are kept.</small></span></label>`:''}<div class="row" style="margin-top:14px"><button class="pri" data-act="import-ok">Add these classes</button><button class="ghost" data-act="close">Cancel</button></div>`}

/* ---------- sample ---------- */
let DEMO_PRAY=false;
function loadSample(){S=blank();S.sample=true;S.onboarded=true;Object.assign(S.profile,{email:'demo',gender:'female',name:'Nuur (demo)',country:'Ghana',uni:'University of Ghana',programme:'Economics',level:'200',sem:'First semester',semester:'Level 200 · First semester',religion:DEMO_PRAY?'muslim':'none',prayers:'on'});
 const ex=n=>ymd(addD(new Date(),n));
 const cs=[['Microeconomics','ECON 201',25,4,3,ex(18)],['Statistics','STAT 211',22,5,2,ex(12)],['Cell Biology','BIOL 203',20,3,3,ex(24)],['African Literature','ENGL 205',18,2,4,ex(30)],['Intro to Programming','CSC 105',15,3,3,'']];
 cs.forEach((c,i)=>S.courses.push({id:'c'+i,name:c[0],code:c[1],credits:3,weight:c[2],difficulty:c[3],confidence:c[4],exam:c[5],color:COLORS[i]}));
 [['c0',0,'08:00','10:00','JQB 23'],['c0',3,'10:00','12:00','JQB 23'],['c1',1,'08:00','10:00','N Block 4'],['c1',3,'14:00','16:00','N Block 4','Tutorial'],['c2',2,'10:00','12:00','Bio Lab 2','Lab'],['c3',4,'08:00','10:00','Great Hall'],['c4',1,'15:00','16:30','CS Lab 1','Lab']].forEach(l=>S.lectures.push({id:uid(),courseId:l[0],day:l[1],start:l[2],end:l[3],venue:l[4],type:l[5]||'Lecture'}));
 S.routines.push({id:uid(),label:'Gym',start:'17:30',end:'18:30',days:[0,2,4]});
 [['Elasticity problem set','c0',4,5,3,'Assignment','Eight questions on price elasticity and consumer surplus. Show full working; submit one PDF on the course page.'],['Regression lab report','c1',6,3,2,'Practical','Run a simple linear regression on the class dataset in Excel. Report the slope, R² and a short interpretation.'],['Read chapter 5: mitosis','c2',2,2,2,'Reading','The cell cycle and mitosis, pages 210-248. Make notes on the checkpoints for the quiz.'],['Essay outline: Things Fall Apart','c3',8,4,2,'Essay','1,500-word essay on tradition and change. Agree the thesis with your tutor by Thursday.'],['Loops and lists exercises','c4',9,1.5,1,'Practical','Ten short Python exercises on loops and lists. Submit the notebook on the course page.']].forEach(t=>S.tasks.push({id:uid(),title:t[0],courseId:t[1],due:ex(t[2]),est:t[3],priority:t[4],cat:t[5],desc:t[6],status:'todo',spent:0,subtasks:[],created:today()}));
 S.tasks[0].subtasks=[{t:'Questions 1–4',done:true},{t:'Questions 5–8',done:false},{t:'Check answers with study group',done:false}];S.tasks[0].status='doing';S.tasks[0].spent=1.5;

 const wh=S.profile.weeklyHours;S.profile.weeklyHours=Math.round(wh*Math.min(.8,di(new Date())/7));freeSlots.all=1;if(S.profile.weeklyHours>0)generate(0,{all:1});freeSlots.all=0;const tdy=today(),nm=nowMin();S.sessions.forEach((x,i)=>{if(x.date<tdy||(x.date===tdy&&tm(x.end)<nm)){x.status=i%5===3?'missed':'done';if(x.status==='done')S.focus.push({id:uid(),sessionId:x.id,date:x.date,start:x.start,courseId:x.courseId,taskId:x.taskId,mode:'logged',planned:tm(x.end)-tm(x.start),actual:tm(x.end)-tm(x.start)-(i%3)*5,completed:true})}});S.profile.weeklyHours=wh;S.profile.studyDays[6]=1;generate(0);
 /* some earlier weeks, so the demo's stats and wraps have something to show */
 noteDemo=null;const m0=monday();for(let n=1;n<=120;n++){const d=addD(m0,-n),r=(n*7919)%17;if(r<4||(di(d)===6&&r<10))continue;for(let j=0;j<1+r%3;j++){const q=[25,50,90,45][(n+j)%4],full=(n+j)%5!==0;S.focus.push({id:uid(),date:ymd(d),start:ft([540,960,1170][(j+n%2)%3]+(r*5)%40),courseId:'c'+((n*3+j*j+(r>9?1:0))%5),taskId:null,mode:q===90?'deep':q===50?'extended':'pomodoro',planned:q,actual:full?q:Math.round(q*.6),completed:full})}}
 save()}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const tmn=$('#tmenu');if(tmn&&!tmn.hidden&&!e.target.closest('#tmenu,[data-act=themes]'))tmn.hidden=true;const a=e.target.closest('[data-act]');if(!a)return;const id=a.dataset.id,k=a.dataset.act;
 const R=()=>{save();render()};
 switch(k){
 case'setup':location.hash='setup';break;
 case'addmenu':if(!S.courses.length&&!DEMO){}sheet(addMenu(a.dataset.d||today()));break;
 case'add-hw':case'add-assign':sheet(taskForm({priority:2,est:2,status:'todo',subtasks:[],due:a.dataset.d||'',cat:k==='add-assign'?'Assignment':'Homework'}));break;
 case'add-exam':sheet(examForm(a.dataset.d));break;
 case'go':{const to=a.dataset.to||'';if(location.hash.slice(1)!==to)try{history.replaceState(null,'',to?'#'+to:location.pathname+location.search)}catch(x){}route=to;forceRoute=to;render();scrollTo(0,0);if(!to){const em=document.querySelector('#signinForm [name=email]');em&&em.focus()}break}
 case'demo-pray':if(!DEMO)break;DEMO_PRAY=!DEMO_PRAY;planAnim();loadSample();render();toast(DEMO_PRAY?'Prayer times added: study now fits around the five daily prayers':'Prayer times removed from the demo');break;
 case'demo':DEMO=true;DEMO_PRAY=false;loadSample();location.hash='home';render();scrollTo(0,0);break;
 case'demo-exit':{DEMO=false;S=blank();let c=null;try{c=localStorage.getItem('isp2-current')}catch(x){}if(CLOUD){if(cloudOn()||(AU.user&&AU.user.emailVerified))loadFor((AU.user.email||'').toLowerCase())}else if(c)loadFor(c);if(a.dataset.go&&!c){}}location.hash='';render();scrollTo(0,0);break;
 case'prof-edit':profEdit=true;render();scrollTo(0,0);break;
 case'prof-done':profEdit=false;render();break;
 case'goto-setup':e.preventDefault();location.hash='profile';render();setTimeout(()=>{const b=document.querySelector('[data-act=redo-setup]');if(b)b.click()},60);break;
 case'imp-group':{const g=a.dataset.g;document.querySelectorAll('.grp [data-act=imp-group]').forEach(b=>b.classList.toggle('on',b===a));slotKeys(pending).filter(m=>m.alt&&m.idx.some(i=>pending[i].group===g)).forEach(m=>m.idx.forEach(i=>{const on=pending[i].group===g;const x=document.querySelector(`[data-slot="${i}"]`),y=document.querySelector(`[data-pi="${i}"]`);if(x)x.checked=on;if(y)y.checked=on}));impWarned=false;const w=document.getElementById('impWarn');if(w)w.hidden=true;break}
 case'redo-setup':sheet(`<h2>Change your setup</h2><p class="muted">Go back through the setup steps. Your classes, courses, tasks and finished sessions stay unless you change them, and you can come back to your planner at any time.</p><div class="redo">${[[1,'Re-upload or edit my timetable','Upload a new photo, PDF or Excel file, or fix your classes.'],[2,'Re-rate my courses','Change weights, difficulty and exam dates, or add personal learning.'],[4,'Change how Dirasa plans','Switch between Plan it for me, Plan it with me and I plan myself.'],[0,'Start setup from the beginning','Walk through every step again.']].map(([n,t,d])=>`<button class="redoopt" data-act="redo-go" data-step="${n}"><b>${t}</b><span class="muted">${d}</span></button>`).join('')}</div><style>.redo{display:grid;gap:10px;margin-top:14px}.redoopt{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:14px 16px;border-radius:14px;height:auto;white-space:normal}</style>`);break;
 case'redo-go':S.redo=true;S.onboarded=false;S.setupStep=+a.dataset.step||0;closeSheet();save();location.hash='';render();scrollTo(0,0);break;
 case'wz-go':S.setupStep=+a.dataset.step||0;save();render();scrollTo(0,0);break;
 case'toast-x':{const e=$('#toast');if(e)e.classList.remove('on');clearTimeout(toast.t);break}
 case'rv-edit':{const x=S.sessions.find(q=>q.id===id);if(!x)break;const wd=[...Array(7)].map((_,i)=>ymd(addD(new Date(),i)));const lz=x.kind==='leisure';
  sheet(`<h2>Edit this <em>${lz?'free time':'session'}</em></h2><form id="rvSession" class="f" style="margin-top:14px"><input type="hidden" name="id" value="${x.id}">
   ${lz?`<label>Activity<select name="leisureId">${((S.profile.leisure||{}).items||[]).map(it=>`<option value="${it.id}"${it.id===x.leisureId?' selected':''}>${esc(it.name)}</option>`).join('')}</select></label>`:`<label>Course<select name="courseId">${courseOpts(x.courseId)}</select></label>`}
   <label>Day<select name="date">${[...new Set([x.date,...wd])].sort().map(d=>`<option value="${d}"${d===x.date?' selected':''}>${pd(d).toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'})}</option>`).join('')}</select></label>
   <div class="two"><label>Start<input type="time" name="start" value="${x.start}" required></label><label>End<input type="time" name="end" value="${x.end}" required></label></div>
   <p class="cap" style="margin:0">Sessions you change are kept in place, so "Try a different arrangement" won't move them.</p>
   <div class="row"><button class="pri" type="submit">Save</button><button type="button" class="ghost" data-act="close">Cancel</button><button type="button" class="ghost" data-act="rv-del" data-id="${x.id}" style="color:var(--warn);margin-left:auto">Remove</button></div></form>`);break}
 case'rv-del':{S.sessions=S.sessions.filter(q=>q.id!==id);save();closeSheet();render();toast('Session removed');break}
 case'redo-cancel':S.onboarded=true;S.redo=false;S.setupStep=0;save();location.hash='home';render();break;
 case'clear-plan':sheet(`<h2>Clear planned study sessions?</h2><p class="muted">This removes the study sessions Dirasa planned that you haven't done yet. Your classes, tasks, finished sessions and any sessions you added or locked yourself stay. You can plan again later from the calendar or with Change your setup.</p><div class="row" style="margin-top:14px"><button class="pri" data-act="clear-plan-ok">Clear them</button><button class="ghost" data-act="close">Cancel</button></div>`);break;
 case'clear-plan-ok':{const n=S.sessions.length;S.sessions=S.sessions.filter(x=>x.locked||x.manual||x.status!=='planned');const k=n-S.sessions.length;save();closeSheet();R();toast(k?`Cleared ${k} planned ${k===1?'session':'sessions'}`:'Nothing to clear');break}
 case'wzback':S.setupStep=Math.max(0,(S.setupStep||0)-1);save();render();scrollTo(0,0);break;
 case'wzregen':S.sessions=S.sessions.filter(x=>x.locked||x.manual||x.status!=='planned');generate(0,{jitter:1});if(di(new Date())>=3)generate(1,{jitter:1});render();toast('Here is another arrangement');break;
 case'auth-mode':case'auth-tab':{const m=a.dataset.m||(AU.mode==='up'?'in':'up');const e=$('#signinForm [name=email]');if(e)AU.lastEmail=e.value.trim();if(AU.mode===m)break;AU.mode=m;if(/^#sign(up|in)$/.test(location.hash))try{history.replaceState(null,'','#'+(m==='up'?'signup':'signin'))}catch(x){}render();const f=$('#signinForm [name='+(AU.lastEmail?'pin':'email')+']');f&&f.focus({preventScroll:true});break}
 case'auth-go':{AU.mode=a.dataset.m==='up'?'up':'in';const to=AU.mode==='up'?'signup':'signin';try{history.replaceState(null,'','#'+to)}catch(x){}forceRoute=to;render();const box=$('.sgc');if(box&&innerWidth<=860)box.scrollIntoView({behavior:'smooth',block:'start'});else scrollTo(0,0);const em=$('#signinForm [name=email]');em&&em.focus({preventScroll:true});break}
 case'forgot-pin':{const e=$('#signinForm [name=email]'),em=e?e.value.trim().toLowerCase():'';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast('Type your email first, then tap Forgot password');break}
  fbAuth().then(({auth,U})=>U.sendPasswordResetEmail(auth,em,{url:location.origin+location.pathname})).then(()=>toast('If that email has a planner, a reset link is on its way. Choose a new password there.')).catch(e=>toast(/too-many/.test(e&&e.code)?authMsg(e):'If that email has a planner, a reset link is on its way.'));break}
 case'verify-check':{const u=AU.user;if(!u)break;a.disabled=true;u.reload().then(async()=>{if(u.emailVerified){await u.getIdToken(true);try{sessionStorage.removeItem('isp2-later')}catch(e){}closeSheet&&closeSheet();await openPlanner(u);render();toast('Email confirmed. Your planner is ready')}else{a.disabled=false;toast('Not confirmed yet. Open the link in the email first. Check Spam or Junk if you can\'t see it')}}).catch(e=>{a.disabled=false;toast(authMsg(e))});break}
 case'verify-resend':{const u=AU.user;if(!u)break;const w=60-Math.floor((Date.now()-(AU.sentAt||0))/1000);if(AU.sentAt&&w>0){toast('Wait '+w+' seconds, then send it again');break}a.disabled=true;fbAuth().then(({U})=>U.sendEmailVerification(u,{url:location.origin+location.pathname})).then(()=>{AU.sentAt=Date.now();AU.sendErr='';render();toast('Sent again. Check Spam or Junk too')}).catch(e=>{a.disabled=false;AU.sendErr=authMsg(e);render();toast(AU.sendErr)});break}
 case'verify-later':{try{sessionStorage.setItem('isp2-later','1')}catch(e){}location.hash='';render();scrollTo(0,0);break}
 case'verify-tips':{sheet(verifyTips());break}
 case'signout':if(CLOUD&&!DEMO){const u=AU.user,em=S.profile.email,st=S;S=blank();AU.mode='in';AU.lastEmail='';try{localStorage.removeItem('isp2-current')}catch(x){}location.hash='';render();
  (async()=>{let kept=true;try{if(u&&u.emailVerified&&em&&(st.updatedAt||0)>AU.synced)await cloudPut(u,st)}catch(x){kept=false}
   try{if(u&&u.emailVerified&&em&&kept&&AU.synced>=(st.updatedAt||0)){localStorage.removeItem(KEY2+em);localStorage.removeItem('isp-notes:'+em)}}catch(x){}
   AU.synced=0;try{const {auth,U}=await fbAuth();await U.signOut(auth)}catch(x){}AU.user=null;render();toast('Signed out')})();break}
  if(DEMO){DEMO=false;S=blank();location.hash='';render();break}try{localStorage.removeItem('isp2-current');sessionStorage.setItem('isp2-out','1')}catch(x){}S=blank();location.hash='';render();break;
 case'cbopen':{const i=a.parentNode.querySelector('input');const box=a.parentNode.querySelector('.cbl');if(box.hidden){i.focus();cbShow(i,true)}else cbHide(i);break}
 case'cbpick':cbSet(a.closest('.cb').querySelector('input'),a.textContent);break;
 case'rm-photo':S.profile.photo='';save();render();break;
 case'setbg':S.profile.bg2=a.dataset.k;try{localStorage.setItem('isp-bg2',a.dataset.k)}catch(x){}if(S.profile.email)save();drawBg();$('#tmenu').hidden=true;break;
 case'themes':{const m=$('#tmenu');m.hidden=!m.hidden;if(!m.hidden){const r=a.getBoundingClientRect();m.style.top=(r.bottom+6)+'px';m.style.right=Math.max(8,innerWidth-r.right)+'px'}break}
 case'bgmenu':sheet('<h2>Page colour</h2><p class="muted">Pick the paper you like studying on.</p><div class="bgpick" data-bgpick style="margin:14px 0"></div><button class="ghost" data-act="close">Done</button>');drawBg();break;
 case'sample':loadSample();location.hash='home';render();toast('Sample week loaded');break;
 case'close':closeSheet();break;
 case'add-course':keepNames();sheet(courseForm());break;
 case'add-own':{keepNames();const c={id:uid(),name:'',code:'',self:true,credits:0,weight:0,difficulty:3,confidence:3,exam:'',auto:1,color:freeCol()};S.courses.push(c);if(S.courses.every(x=>!x.weight||x.auto))rebalance();save();R();setTimeout(()=>{const i=document.querySelector(`[name="n_${c.id}"]`);if(i){i.focus();i.scrollIntoView({block:'center'})}},50);break}
 case'edit-course':sheet(courseForm(C(id)));break;
 case'del-course':keepNames();S.courses=S.courses.filter(c=>c.id!==id);S.sessions=S.sessions.filter(s=>s.courseId!==id);S.lectures=S.lectures.filter(l=>l.courseId!==id);closeSheet();R();toast('Course deleted');break;
 case'add-lecture':sheet(lectureForm(a.dataset.d?{day:di(pd(a.dataset.d))}:undefined));break;
 case'edit-lecture':sheet(lectureForm(S.lectures.find(l=>l.id===id)));break;
 case'del-lecture':S.lectures=S.lectures.filter(l=>l.id!==id);closeSheet();R();break;
 case'add-routine':sheet(routineForm(null,a.dataset.d));break;
 case'ck':{const s=S.sessions.find(x=>x.id===a.dataset.id),v=a.dataset.v;if(!s)break;if(v==='done'){sessDone(s);toast('Logged. Nice work')}else if(v==='missed'){s.status='missed';toast('No problem. Replan and the time goes back into your week')}else if(v==='going'){s.ckAt=Date.now()+30*60000;toast('Great. I\'ll check back in 30 minutes')}else{s.ckAt=Date.now()+3*3600000}save();const b=$('#ck');if(b){b.dataset.id='';b.classList.add('out');setTimeout(()=>{b.remove();ckShow()},250)}if(v!=='later'&&v!=='going')render();break}
 case'habit-len':{S.profile.sessionLen=Math.max(30,Math.min(120,+a.dataset.to||60));save();render();toast('Done. New sessions will be '+S.profile.sessionLen+' minutes');break}
 case'habit-learn':{S.profile.learn=a.checked?'on':'off';save();toast(a.checked?'The planner will learn from your habits':'Habits are ignored when planning');break}
 case'pw-show':{const i=a.parentElement.querySelector('input');const sh=i.type==='password';i.type=sh?'text':'password';a.textContent=sh?'Hide':'Show';a.setAttribute('aria-label',sh?'Hide password':'Show password');break}
 case'auth-google':{if(!CLOUD)break;const go=({auth,U})=>{const pr=new U.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});return U.signInWithPopup(auth,pr)};const fail=e=>{const m=gMsg(e);if(m)toast(m)};(()=>{try{return fbAuth.v?go(fbAuth.v):fbAuth().then(go)}catch(e){return Promise.reject(e)}})().catch(fail);break}
 case'walker':{S.profile.gender=GEN(a.dataset.g);save();render();break}
 case'add-church':{sheet(routineForm({label:'Weekly service',days:[6],start:'08:00',end:'12:00'}));break}
 case'edit-routine':sheet(routineForm(S.routines.find(r=>r.id===id)));break;
 case'del-routine':S.routines=S.routines.filter(r=>r.id!==id);closeSheet();R();toast('Weekly activity removed');break;
 case'quick-task':if(!S.onboarded&&(S.setupStep||0)<5)return;sheet(taskForm(a.dataset.c?{priority:2,est:2,status:'todo',subtasks:[],courseId:a.dataset.c}:undefined));break;
 case'edit-task':sheet(taskForm(T(id)));break;
 case'del-task':S.tasks=S.tasks.filter(t=>t.id!==id);S.sessions=S.sessions.filter(s=>!(s.taskId===id&&s.status==='planned'));closeSheet();R();toast('Task deleted');break;
 case'tdone':{const t=T(id);t.status=t.status==='done'?'todo':'done';if(t.status==='done')S.sessions=S.sessions.filter(s=>!(s.taskId===id&&s.status==='planned'&&s.date>=today()));R();break}
 case'sub':{const t=T(id);t.subtasks[+a.dataset.i].done=a.checked;if(t.status==='todo')t.status='doing';save();break}
 case'plan-task':{const n=planTask(T(id));render();toast(n?`${n} session${n>1?'s':''} added before the deadline`:'No free time left before the deadline');break}
 case'tfilter':taskFilter=a.dataset.k;render();break;
 case'generate':case'reschedule':{closeSheet();if(S.profile.mode==='manual'){toast('Manual mode is on. Switch to hybrid on your profile to generate.');break}
  S.sessions.forEach(s=>{if(s.status==='planned'&&!s.locked&&(s.date<today()||(s.date===today()&&tm(s.end)<nowMin())))s.status='missed'});
  planAnim();const r=generate(route==='timetable'?weekOff:0);render();toast(r.added?`${r.added} study sessions planned`:'No free time found this week');break}
 case'review-missed':{const ms=S.sessions.filter(s=>s.status==='planned'&&(s.date<today()||(s.date===today()&&tm(s.end)<nowMin()-30))).slice(0,12);
  sheet(`<h2>What <em>happened?</em></h2><p class="muted">Mark each past session. Missed time is planned again when you reschedule.</p>${ms.map(s=>{const c=C(s.courseId);return `<div class="row" style="padding:8px 0;border-top:1px solid var(--line)"><span class="dot" style="--c:${c?c.color:'var(--mute)'}"></span><span style="flex:1">${esc(c?c.name:'Study')}<br><small class="muted">${pd(s.date).toLocaleDateString(LOC(),{weekday:'short'})} ${clk(s.start)}–${clk(s.end)}</small></span><button class="sm grn" data-act="s-done" data-id="${s.id}" data-keep="1">Did it</button><button class="sm" data-act="s-miss" data-id="${s.id}" data-keep="1">Missed</button></div>`}).join('')||'<p>All caught up.</p>'}<div class="row" style="margin-top:12px"><button class="pri" data-act="reschedule">Reschedule missed time</button><button class="ghost" data-act="close">Close</button></div>`);break}
 case'sess':sheet(sessionSheet(S.sessions.find(s=>s.id===id)));break;
 case's-lock':{const s=S.sessions.find(x=>x.id===id);s.locked=!s.locked;save();sheet(sessionSheet(s));render();break}
 case's-done':case's-miss':{const s=S.sessions.find(x=>x.id===id);s.status=k==='s-done'?'done':'missed';
  if(k==='s-done'&&s.kind!=='leisure'&&!S.focus.some(f=>f.sessionId===id)){const m=tm(s.end)-tm(s.start);S.focus.push({id:uid(),sessionId:id,date:s.date,start:s.start,courseId:s.courseId,taskId:s.taskId,mode:'logged',planned:m,actual:m,completed:true});const t=T(s.taskId);if(t){t.spent=Math.round(((+t.spent||0)+m/60)*100)/100;if(t.status==='todo')t.status='doing'}}
  save();render();if(a.dataset.keep){a.closest('.row').remove()}else closeSheet();break}
 case'leis-add':{const L=readLeisure();L.items.push({id:uid(),kind:'Movies',name:'Movies',weight:3,when:'evening'});if(!L.hours){L.daily=1;L.hours=7};save();render();break}
 case'leis-del':{const L=readLeisure();L.items.splice(+a.dataset.i,1);save();render();break}
 case'import-yes':case'import-no':{let p=null;try{p=JSON.parse(sessionStorage.getItem('isp-import')||'null');sessionStorage.removeItem('isp-import')}catch(e){}closeSheet();if(k==='import-no'||!p)break;let n=0,first=null;
  for(const key in p){try{if(key.indexOf('isp2:')===0){const cur=localStorage.getItem(key);let empty=!cur;if(cur){try{const c=JSON.parse(cur);empty=!(c.courses||[]).length&&!(c.tasks||[]).length}catch(e){empty=true}}if(empty){localStorage.setItem(key,JSON.stringify(cleanState(JSON.parse(p[key]))));n++;first=first||key.slice(5)}}else if(!localStorage.getItem(key))localStorage.setItem(key,p[key])}catch(e){}}
  if(first&&!S.profile.email&&!CLOUD){loadFor(first);try{localStorage.setItem('isp2-current',first)}catch(e){}}render();toast(n?'Your saved planner is here':'Nothing new to bring in: this browser already has that planner');break}
 case'about-photo-reset':{if(!isOwner())break;try{localStorage.removeItem('isp-about-photo')}catch(e){}render();toast('Original photo back');break}
 case's-del':S.sessions=S.sessions.filter(s=>s.id!==id);closeSheet();R();break;
 case'sess-focus':{const s=S.sessions.find(x=>x.id===id);F.courseId=s.courseId;F.taskId=s.taskId||'';location.hash='focus';break}
 case'link-task':{const x=S.sessions.find(q=>q.id===id);x.taskId=a.dataset.t;x.kind='task';save();sheet(sessionSheet(x));render();toast('Session linked to the task');break}
 case's-focus':{const s=S.sessions.find(x=>x.id===id);F.courseId=s.courseId;F.taskId=s.taskId||'';closeSheet();location.hash='focus';break}
 case'add-session':{if(!S.courses.length)return toast('Add a course first');const d=a.dataset.d||ymd(addD(monday(weekOff),Math.max(0,weekOff===0?di(new Date()):0)));
  sheet(`<h2>Add a <em>study session</em></h2><form id="newSession" class="f" style="margin-top:14px"><label>Course<select name="courseId">${courseOpts()}</select></label><div class="three"><label>Date<input type="date" name="date" value="${d}"></label><label>Start<input type="time" name="start" value="16:00"></label><label>End<input type="time" name="end" value="17:00"></label></div><p class="cap" style="margin:0">Sessions you add yourself are locked, so regenerating never moves them.</p><div class="row"><button class="pri" type="submit">Add</button><button type="button" class="ghost" data-act="close">Cancel</button></div></form>`);break}
 case'ttview':ttView=a.dataset.k;if(ttView==='day'&&!dayDate)dayDate=today();render();break;
 case'ttprev':case'ttnext':{const n=k==='ttnext'?1:-1;if(ttView==='month')monthOff+=n;else if(ttView==='week')weekOff+=n;else dayDate=ymd(addD(pd(dayDate),n));render();break}
 case'openday':dayDate=a.dataset.d;ttView='day';closeSheet();if(route!=='timetable')location.hash='timetable';else render();break;
 case'export':sheet(`<h2>Export your timetable</h2><p class="muted" style="margin:6px 0 14px">Take your lectures, study sessions, deadlines and exams into Google Calendar, Apple Calendar, Outlook or Excel.</p>
  <form id="exportForm" class="f"><label>What to include<select name="range"><option value="week">This week</option><option value="month">This month</option><option value="sem" selected>The next 16 weeks (whole semester)</option></select></label>
  <fieldset style="border:0;padding:0;margin:0;display:grid;gap:8px"><legend class="muted" style="font-size:13px;margin-bottom:4px">Format</legend>
  <label class="opt"><input type="radio" name="fmt" value="ics" checked><span><b>Calendar file (.ics)</b><br><small class="muted">Import into Google Calendar, Apple Calendar or Outlook. Lectures repeat every week.</small></span></label>
  <label class="opt"><input type="radio" name="fmt" value="csv"><span><b>Spreadsheet (.csv)</b><br><small class="muted">Opens in Excel or Google Sheets, one row per class or session.</small></span></label></fieldset>
  <div class="row"><button class="pri" type="submit">Download</button><button type="button" class="ghost" data-act="close">Cancel</button></div></form>`);break;
 case'wk':weekOff=+a.dataset.n===0?0:weekOff+(+a.dataset.n);render();break;
 case'selday':selDay=+a.dataset.n;render();break;
 case'go-focus':location.hash='focus';break;
 case'fs-go':fsOff=Math.min(0,fsOff+ +a.dataset.n);render();break;
 case'wr-open':{wrStart(id==='year'?'year':'month');const o=noteLoad();o.items.forEach(x=>{if(x.kind===(id==='year'?'year':'wrap'))x.used=x.read=true});noteStore(o);location.hash='wrap';setTimeout(()=>{if(route==='wrap'&&!rmo()&&wrSlot()!==null)storyOpen()},350);break}
 case'wr-view':wrStart(a.dataset.k);render();break;
 case'wr-pop':popGo(a);break;
 case'wr-day':wrDay=wrDay===a.dataset.d?'':a.dataset.d;render();break;
 case'wr-month':{const n=new Date();wrOff=(wrRange('year',wrOff)[0].getFullYear()-n.getFullYear())*12+ +a.dataset.m-n.getMonth();wrView='month';wrDay='';render();scrollTo(0,0);break}
 case'wr-save':wrPicture();break;
 case'wr-mode':wrMode=a.dataset.k;render();break;
 case'ws-play':storyOpen();break;
 case'ws-close':storyClose();break;
 case'ws-go':if(WS)storyGo(WS.i+ +a.dataset.n);break;
 case'ws-pause':if(WS){WS.pause=!WS.pause;storyBtn()}break;
 case'ck-open':ckOpen();break;
 case'ck-run':ckRun(+a.dataset.i);break;
 case'st-range':stR=a.dataset.k;fsOff=stR==='month'&&new Date().getDate()<=7&&!wrHas('month',0)&&wrHas('month',-1)?-1:0;render();break;
 case'st-course':stC=stC===id?'':id;render();break;
 case'focus-task':{const t=T(id);F.taskId=id;F.courseId=t.courseId||'';location.hash='focus';break}
 case'cp-close':courseClose();break;
 case'focus-course':F.courseId=id;F.taskId='';location.hash='focus';break;
 case'f-mode':{const m=MODES[a.dataset.k];F.mode=a.dataset.k;F.f=m.f;F.b=m.b;F.phase='focus';F.left=F.f*60;render();break}
 case'f-start':{const cf=$('#cf'),cb=$('#cb');if(F.mode==='custom'&&!F.startedAt&&cf){F.f=Math.max(1,+cf.value||40);F.b=Math.max(1,+cb.value||8);F.left=F.f*60}
  if(!F.startedAt)F.startedAt=new Date();F.running=true;F.end=Date.now()+F.left*1000;runTick();chime.ac||chime();render();break}
 case'f-pause':F.running=false;render();break;
 case'f-end':endFocus();render();break;
 case'f-reset':F.running=false;F.startedAt=null;F.focused=0;F.cycles=0;F.phase='focus';F.left=F.f*60;clearInterval(tick);document.title='Dirasa · Free Study Planner for University Students';render();break;
 case'f-full':F.full=!F.full;try{if(F.full)document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});else document.fullscreenElement&&document.exitFullscreen()}catch(x){}render();break;
 case'import-lectures':sheet(`<h2>Paste <em>your timetable</em></h2><p class="muted">One line per class: course, day, start, end, venue (optional), type (optional). Copy straight from Excel, Google Sheets or a CSV file.</p><form id="importForm" class="f"><textarea name="txt" rows="7" placeholder="Mathematics, Mon, 08:00, 10:00, JQB 23&#10;Programming, Tue, 8am, 10am, CS Lab 1, Lab"></textarea><div class="row"><button class="pri" type="submit">Read it</button><button type="button" class="ghost" data-act="close">Cancel</button></div></form>`);break;
 case'import-ok':{document.querySelectorAll('tr[data-row]').forEach(tr=>{const r=pending[+tr.dataset.row];if(!r)return;tr.querySelectorAll('[data-f]').forEach(inp=>{const f=inp.dataset.f;r[f]=f==='day'?+inp.value:inp.value.trim()})});pending.forEach(r=>{if(!r.name||!r.start||!r.end||tm(r.end)<=tm(r.start))r.bad=1});const keep=[...document.querySelectorAll('[data-pi]')].filter(x=>x.checked&&pending[+x.dataset.pi]&&!pending[+x.dataset.pi].bad).map(x=>+x.dataset.pi);const miss=slotKeys(pending).filter(m=>m.alt&&!m.idx.some(i=>keep.includes(i)));if(miss.length&&!impWarned){impWarned=true;const w=document.getElementById('impWarn');if(w){w.hidden=false;w.innerHTML=`Pick a time for: <b>${miss.map(m=>esc(pending[m.idx[0]].name)).join(', ')}</b>. Or press <b>Add these classes</b> again to leave ${miss.length===1?'it':'them'} out.`;w.scrollIntoView({block:'center',behavior:'smooth'})}break}
  pending=pending.filter((_,i)=>!document.querySelector('[data-pi]')||keep.includes(i));const rep=document.getElementById('impReplace'),replace=!!(rep&&rep.checked),before=new Set(S.lectures.map(l=>l.id));
  pending.forEach(r=>{const sp=splitLabel(r.name),title=(r.title||'').trim()||(sp.name!==sp.code?sp.name:''),code=sp.code;
   let c=S.courses.find(x=>(code&&(nk(x.code)===nk(code)||nk(x.name)===nk(code)))||(title&&nk(x.name)===nk(title))||nk(cLab(x))===nk(r.name)||nk(x.name)===nk(r.name));
   if(c){if(code&&!c.code)c.code=code;if(title&&(!c.name||nk(c.name)===nk(code)||nk(c.name)===nk(c.code)))c.name=title}
   else{c={id:uid(),name:title||sp.name||r.name,code,credits:3,weight:0,difficulty:3,confidence:3,exam:'',color:freeCol()};S.courses.push(c)}
   S.lectures.push({id:uid(),courseId:c.id,day:r.day,start:r.start,end:r.end,venue:r.venue,type:r.type,group:r.group||'',lecturer:r.lecturer||''})});
  if(replace){S.lectures=S.lectures.filter(l=>!before.has(l.id));S.courses=S.courses.filter(c=>{const keep=S.lectures.some(l=>l.courseId===c.id)||S.tasks.some(t=>t.courseId===c.id)||S.sessions.some(x=>x.courseId===c.id&&x.status!=='planned');if(!keep)S.sessions=S.sessions.filter(x=>x.courseId!==c.id);return keep})}
  rebalance();pending=[];closeSheet();R();toast('Timetable added');break}
 case'backup':{const txt=JSON.stringify(S);(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Backup copied. Paste it somewhere safe.')).catch(()=>sheet(`<h2>Your <em>backup</em></h2><p class="muted">Select all and copy.</p><textarea rows="8" readonly style="font-size:12px">${esc(txt)}</textarea><div class="row" style="margin-top:10px"><button class="ghost" data-act="close">Close</button></div>`));break}
 case'import':sheet(`<h2>Restore <em>a backup</em></h2><p class="muted">This replaces everything currently in your planner.</p><form id="restoreForm" class="f"><textarea name="txt" rows="7"></textarea><div class="row"><button class="pri" type="submit">Restore</button><button type="button" class="ghost" data-act="close">Cancel</button></div></form>`);break;
 case'clear-sample':case'reset':sheet(`<h2>${k==='reset'?'Erase <em>everything?</em>':'Start <em>fresh?</em>'}</h2><p class="muted">Your courses, lectures, tasks, sessions and focus history will be removed. This can't be undone.</p><div class="row"><button class="pri" data-act="really-reset" style="background:var(--warn);border-color:var(--warn)">Yes, erase it</button><button class="ghost" data-act="close">Keep it</button></div>`);break;
 case'del-account':if(CLOUD&&!DEMO&&AU.user)delSheet();break;
 case'really-reset':{const em=S.profile.email;try{localStorage.removeItem('isp-notes:'+em)}catch(x){}noteDemo=null;S=blank();S.profile.email=em;save();closeSheet();location.hash='';render();toast('Planner cleared');break}
 }});
document.addEventListener('input',e=>{const n=e.target.name;if(e.target.dataset&&e.target.dataset.cb&&e.isTrusted)cbShow(e.target);if(n==='city'){const k=Object.keys(CITIES).find(c=>c.toLowerCase()===e.target.value.trim().toLowerCase());if(k){const f=e.target.form;f.lat.value=CITIES[k][0];f.lng.value=CITIES[k][1];toast('Location set to '+k)}}});
document.addEventListener('input',e=>{const t=e.target,o=t.dataset&&t.dataset.out&&document.getElementById(t.dataset.out);if(!o)return;const w=t.dataset.words;o.textContent=w?w.split(',')[+t.value-1]||'':t.value+(t.dataset.suffix||'')});
document.addEventListener('error',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.hideerr)t.style.visibility='hidden'},true);
document.addEventListener('input',e=>{if(e.target&&/^(perDay|sessionLen)$/.test(e.target.name))syncPerDay(e.target.form)});
document.addEventListener('change',e=>{if(e.target&&/^(perDay|sessionLen|sd\d)$/.test(e.target.name))syncPerDay(e.target.form)});
document.addEventListener('change',e=>{if(e.target.name==='applang')setLang(e.target.value)});

document.addEventListener('change',e=>{if(e.target.name==='worship'){const f=e.target.form;if(f){const w=e.target.value,x=f.querySelector('.prayx'),ch=f.querySelector('.relchr');if(x)x.hidden=w!=='prayers';if(ch)ch.hidden=w!=='service'}}if(e.target.dataset&&e.target.dataset.slot!==undefined){const y=document.querySelector(`[data-pi="${e.target.dataset.slot}"]`);if(y)y.checked=e.target.checked}if(e.target.dataset&&e.target.dataset.pi!==undefined){const x=document.querySelector(`[data-slot="${e.target.dataset.pi}"]`);if(x)x.checked=e.target.checked}if(e.target.id==='ttFile'){const fs=e.target.files?[...e.target.files]:[];e.target.value='';if(fs.length)huFiles(fs);return}if(e.target.id==='aboutPhotoIn'){if(!isOwner())return;const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;if(!/^image\//.test(f.type))return toast('Pick an image file');const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=320,cv=document.createElement('canvas');cv.width=cv.height=z;const m=Math.min(im.width,im.height);cv.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);URL.revokeObjectURL(u);const out=cv.toDataURL('image/jpeg',.85);try{localStorage.setItem('isp-about-photo',out);toast('Photo changed in this browser')}catch(err){toast('That photo is too big to save here')}render()};im.onerror=()=>toast('Could not read that image');im.src=u;return}if(e.target.id==='photoIn'){const f=e.target.files&&e.target.files[0];if(!f)return;if(!/^image\//.test(f.type))return toast('Pick an image file');const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const z=128,cv=document.createElement('canvas');cv.width=cv.height=z;const m=Math.min(im.width,im.height);cv.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);URL.revokeObjectURL(u);let q=.82,out=cv.toDataURL('image/jpeg',q);while(out.length>12000&&q>.4){q-=.1;out=cv.toDataURL('image/jpeg',q)}S.profile.photo=out;save();render();toast('Photo saved ('+Math.round(out.length*.75/1024)+' KB)')};im.onerror=()=>toast('Could not read that image');im.src=u;return}if(e.target.id==='fcourse'){F.courseId=e.target.value;F.taskId='';render()}else if(e.target.id==='ftask'){F.taskId=e.target.value;const t=T(F.taskId);if(t&&t.courseId)F.courseId=t.courseId;render()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-act]')){e.preventDefault();e.target.click()}});

render();
(function(){let p=null;try{p=JSON.parse(sessionStorage.getItem('isp-import')||'null')}catch(e){}if(!p)return;const ems=Object.keys(p).filter(k=>k.indexOf('isp2:')===0).map(k=>k.slice(5));if(!ems.length){sessionStorage.removeItem('isp-import');return}
 setTimeout(()=>sheet(`<h2>Bring in your saved planner?</h2><p class="muted">This link carries planner data for <b>${ems.map(esc).join(', ')}</b> from an older Dirasa address. Only accept if you opened it yourself. A planner already saved in this browser is never replaced.</p><div class="row" style="margin-top:14px"><button class="pri" data-act="import-yes">Bring it in</button><button class="ghost" data-act="import-no">No thanks</button></div>`),300)})();

/* ---------- account storage ---------- */
(async()=>{try{if(!window.claude||!claude.use)return;db=await claude.use('db');const user=await claude.use('user');if(!db||!user)return;const id=await user.id();if(!id)return;
 dbDoc=db.doc('data/users/'+id+'/planner2');let out=false;try{out=!!sessionStorage.getItem('isp2-out')}catch(e){}const snap=await dbDoc.get();if(out&&!S.profile.email)return;
 if(snap.exists){const r=cleanState(JSON.parse(JSON.stringify(snap.data()||{})));const re=r.profile&&r.profile.email;
  if(re&&(!S.profile.email||(S.profile.email===re&&(r.updatedAt||0)>(S.updatedAt||0)))){S=Object.assign(blank(),r);S.profile=Object.assign(blank().profile,r.profile);try{localStorage.setItem(KEY2+re,JSON.stringify(S));localStorage.setItem('isp2-current',re)}catch(e){}render()}
  else if(S.profile.email&&(S.updatedAt||0)>(r.updatedAt||0))dbDoc.set(JSON.parse(JSON.stringify(S))).catch(()=>{})}
 else if(!(snap.metadata&&snap.metadata.fromCache)&&S.profile.email)dbDoc.set(JSON.parse(JSON.stringify(S))).catch(()=>{})}catch(e){}})();
}
