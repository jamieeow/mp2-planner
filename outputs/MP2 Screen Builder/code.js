(async()=>{try {
const C={bg:'#f3f7f2',ink:'#18382f',dark:'#153b31',green:'#176b52',muted:'#647970',border:'#dce7de',white:'#ffffff',soft:'#e5eee6',lime:'#b6d955',pale:'#eaf3eb'};
const rgb=h=>({r:parseInt(h.slice(1,3),16)/255,g:parseInt(h.slice(3,5),16)/255,b:parseInt(h.slice(5,7),16)/255});
const paint=h=>[{type:'SOLID',color:rgb(h)}];
const made=[];
function track(n){made.push(n.id);return n}
function box(parent,name,x,y,w,h,color,rad=0,border=null,type='FRAME'){
 const n=track(type==='COMPONENT'?figma.createComponent():figma.createFrame());
 if(parent)parent.appendChild(n);
 n.name=name;n.resize(w,h);n.x=x;n.y=y;n.fills=color?paint(color):[];n.cornerRadius=rad;n.clipsContent=false;
 if(border){n.strokes=paint(border);n.strokeWeight=1}return n
}
function rect(p,name,x,y,w,h,col,rad=0){
 const n=track(figma.createRectangle());p.appendChild(n);n.name=name;n.resize(w,h);n.x=x;n.y=y;n.fills=paint(col);n.cornerRadius=rad;return n
}
function txt(p,name,str,x,y,w,size=15,weight='Regular',color=C.ink){
 const n=track(figma.createText());p.appendChild(n);n.name=name;n.fontName={family:'Inter',style:weight};n.fontSize=size;n.fills=paint(color);n.characters=str;n.textAutoResize='HEIGHT';n.resize(w,Math.max(1,n.height));n.x=x;n.y=y;return n
}
async function fonts(){await Promise.all(['Regular','Semi Bold','Bold'].map(style=>figma.loadFontAsync({family:'Inter',style})))}
function inst(p,master,x,y,name,overrides={}){
 const n=track(master.createInstance());p.appendChild(n);n.x=x;n.y=y;if(name)n.name=name;
 for(const [key,value] of Object.entries(overrides)){const t=n.findOne(q=>q.type==='TEXT'&&q.name===key);if(t)t.characters=value}
 return n
}

const MASTER_IDS={"nav": "4:2", "active": "4:4", "field": "4:6", "metric": "4:13", "hero": "4:16"};
await fonts();
const page=figma.currentPage;
const masters={};for(const [k,id] of Object.entries(MASTER_IDS))masters[k]=await figma.getNodeByIdAsync(id);
function shell(title,index,height){
 const f=box(page,'0'+(index+1)+' / '+title,index*1500,0,1380,height,C.bg);
 box(f,'Header',0,0,1380,68,C.dark);
 txt(f,'Brand','MP2 • Planner',90,22,360,20,'Bold',C.white);
 txt(f,'Page title','Your savings, mapped out.',90,95,950,36,'Bold');
 txt(f,'Subtitle','Explore savings estimates and when your accounts may mature.',90,145,1050,17,'Regular',C.muted);
 const labels=['Single account','Ladder','Compare plans','Guide & FAQ'];
 labels.forEach((l,i)=>inst(f,i===index?masters.active:masters.nav,90+i*157,191,'Tab / '+l,{Label:l}));
 return f
}
function card(p,name,x,y,w,h){return box(p,name,x,y,w,h,C.white,14,C.border)}
function field(p,y,label,value,help,kind='number'){
 txt(p,label,label,18,y,264,15,'Semi Bold');
 const ht=txt(p,label+' / help',help,18,y+24,264,13,'Regular',C.muted);
 const yy=y+24+ht.height+8;
 if(kind==='number'){
  const n=inst(p,masters.field,18,yy,label+' control',{'Label':'','Value':value});
  // The component includes a label slot; move the control up to align its input.
  n.y=yy-25;
  return yy+76
 }
 box(p,label+' input',18,yy,264,42,C.white,7,C.border);
 txt(p,label+' value',value,29,yy+11,242,15);
 return yy+57
}
function assumptions(f,ladder){
 const p=card(f,'Assumptions',90,254,300,ladder?790:650);
 txt(p,'Heading','Assumptions',18,18,264,22,'Bold');
 let y=54;
 const h=txt(p,'Mode explanation',ladder?'Open separate five-year accounts over time; monthly contributions are split across accounts that are active.':'A single MP2 account matures after five years. You can add monthly contributions if you wish.',18,y,264,14,'Regular',C.muted);y+=h.height+12;
 if(ladder){const t=txt(p,'Learn more link','Learn more about ladder',18,y,264,13,'Semi Bold',C.green);y+=t.height+12}
 y=field(p,y,'Initial deposit','₱50,000',ladder?'Funds account #1 only. Later accounts get no new initial deposit.':'The amount first placed in this account.');
 y=field(p,y,'Monthly contribution (optional)','₱5,000',ladder?'This total is split across open, unmatured accounts.':'Leave blank or enter 0 for no monthly deposits.');
 y=field(p,y,'Assumed annual dividend rate (%)','7.12','Default rate is a reference. Future dividends may change.');
 if(ladder){y=field(p,y,'Ladder end month','December 2031','Open accounts and contribute through this month.','text');y=field(p,y,'New account frequency','Every 1 year (12 months)','How often another five-year account opens.','text')}
 y=field(p,y,'Start date','Dec 27, 2026','When the first account opens, used to map dates.','text');
 p.resize(300,y+14);return p
}
function chart(p,x,y,w,ladder){
 const c=card(p,'Projected balance',x,y,w,345);
 txt(c,'Heading','Projected balance',18,17,280,20,'Bold');
 rect(c,'Contributions swatch',w-360,25,11,11,C.lime,2);
 txt(c,'Contributions legend','Total contributions',w-343,20,145,13,'Regular',C.muted);
 rect(c,'Dividends swatch',w-191,25,11,11,C.green,2);
 txt(c,'Dividends legend','Est. dividends',w-174,20,155,13,'Regular',C.muted);
 txt(c,'Chart context',ladder?'Years since each account opened. Values are grouped by account age.':'Estimated balance at the end of each account year.',18,52,w-36,13,'Regular',C.muted);
 const left=90,top=90,ph=207,pw=w-left-30,max=ladder?500000:450000;
 for(let i=0;i<=4;i++){
  const yy=top+ph*(1-i/4);
  rect(c,'Grid '+i,left,yy,pw,1,C.border);
  txt(c,'Axis '+i,'₱'+Math.round(max*i/4/1000)+'k',16,yy-8,65,12,'Regular',C.muted)
 }
 const vals=ladder?[50000,182000,259000,306000,333000,345000]:[50000,105000,165000,225000,285000,345000];
 const totals=ladder?[50000,190488,284020,353055,406234,447620]:[50000,110518,180701,255881,336413,422680];
 vals.forEach((v,i)=>{
  const xx=left+pw*(i+.5)/6-17,bottom=top+ph,base=ph*v/max,div=ph*(totals[i]-v)/max;
  rect(c,'Contributions year '+i,xx,bottom-base,34,base,C.lime);
  if(div>0)rect(c,'Dividends year '+i,xx,bottom-base-div,34,div,C.green);
  txt(c,'Year '+i,i?'Year '+i:'Start',xx-24,bottom+9,82,12,'Regular',C.muted)
 });
 return c
}
function results(f,x,y,ladder,compareMode=false){
 const w=880,p=box(f,'Calculator results',x,y,w,1300,null);
 const ctx=box(p,'Result explanation',0,0,w,48,C.pale,9);
 txt(ctx,'Context',ladder?'New accounts open over time. Each account matures five years after opening.':'The single account is followed through its five-year term.',12,13,w-24,14,'Regular',C.muted);
 const metrics=[['Projected value',ladder?'₱447,620':'₱422,680'],['Total contributions','₱345,000'],['Est. dividends',ladder?'₱102,620':'₱77,680'],['MP2 accounts',ladder?'5':'1']];
 metrics.forEach(([label,value],i)=>inst(p,i===0?masters.hero:masters.metric,i*224,60,label,{'Label':label,'Value':value}));
 if(!compareMode){
 const save=card(p,'Save plan',0,164,w,72);
 box(save,'Save button',15,15,110,40,C.green,8);
 txt(save,'Save label','Save plan',29,25,90,15,'Bold',C.white);
 txt(save,'Save help','Save this setup, then open Compare plans to view your saved plans.',140,25,w-158,14,'Regular',C.muted);
 }
 const offset=compareMode?-84:0;
 chart(p,0,250+offset,w,ladder);
 const s=card(p,'Dividend periods',0,609+offset,w,320);
 txt(s,'Heading','Dividend periods',18,16,400,21,'Bold');
 txt(s,'Help','Each shaded group is one account; green figures are estimated dividends.',18,47,w-36,14,'Regular',C.muted);
 const cols=[18,245,403,560,711], heads=['Account & period','Opening balance','Contributions','Est. dividends','Closing balance'];
 heads.forEach((v,i)=>txt(s,'Column '+i,v,cols[i],84,i===0?220:145,13,'Semi Bold'));
 const rows=ladder?[['MP2 #1 · Year 1','₱50,000','₱55,000','₱5,518','₱110,518'],['MP2 #1 · Year 2','₱110,518','₱30,000','₱9,026','₱149,544'],['MP2 #1 · Year 3','₱149,544','₱20,000','₱11,419','₱180,963']]:[['MP2 #1 · Year 1','₱50,000','₱55,000','₱5,518','₱110,518'],['MP2 #1 · Year 2','₱110,518','₱60,000','₱10,183','₱180,701'],['MP2 #1 · Year 3','₱180,701','₱60,000','₱15,180','₱255,881']];
 rows.forEach((row,j)=>{const yy=113+j*49;box(s,'Row '+j,10,yy,w-20,47,j%2?C.white:C.pale,3);row.forEach((v,i)=>txt(s,'Cell '+j+' / '+i,v,cols[i],yy+13,i===0?220:145,13,i===3?'Semi Bold':'Regular',i===3?C.green:C.ink))});
 if(ladder){
  const t=card(p,'Monthly contribution timeline',0,943+offset,w,185);
  txt(t,'Heading','Monthly contribution timeline',18,16,600,20,'Bold');
  txt(t,'Explanation','The monthly total is split evenly among active accounts.',18,47,w-36,14,'Regular',C.muted);
  ['1 active account  ·  ₱5,000 each','2 active accounts  ·  ₱2,500 each','3 active accounts  ·  ₱1,667 each'].forEach((v,i)=>txt(t,'Allocation '+i,v,18,76+i*28,w-36,14,'Regular',C.ink));
  const m=card(p,'Account maturity dates',0,1142+offset,w,130);
  txt(m,'Heading','Account maturity dates',18,16,600,20,'Bold');
  txt(m,'Dates','MP2 #1  ·  Opens Dec 27, 2026  ·  Matures Dec 27, 2031',18,50,w-36,14,'Regular',C.muted);
  txt(m,'Dates 2','MP2 #2  ·  Opens Dec 27, 2027  ·  Matures Dec 27, 2032',18,78,w-36,14,'Regular',C.muted);
 }
 return p
}

function compare(f){
 const p=card(f,'Saved plans',90,254,300,440);
 txt(p,'Heading','Saved plans',18,18,264,22,'Bold');
 txt(p,'Help','Select a plan to view its results.',18,51,264,14,'Regular',C.muted);
 [['Plan 1','Single account','₱50,000','₱5,000','7.12%'],['Plan 2','Ladder','₱50,000','₱5,000','7.12%']].forEach((a,i)=>{
  const b=box(p,a[0],18,86+i*165,264,151,i===1?C.pale:C.white,10,i===1?C.green:C.border);
  txt(b,'Name',a[0],12,10,180,17,'Bold');
  txt(b,'Details',a[1]+'\nInitial deposit: '+a[2]+'\nMonthly contribution: '+a[3]+'\nAnnual dividend rate: '+a[4],12,37,238,13,'Regular',C.muted);
  txt(b,'Delete','Delete',202,11,52,12,'Semi Bold',C.green);
 });
}
function guide(f){
 const top=card(f,'Guide introduction',90,254,1200,145);
 txt(top,'Heading','Guide & FAQ',18,14,900,24,'Bold');
 txt(top,'Introduction','Explore how MP2 savings estimates work, how accounts mature, and how to compare different assumptions.',18,51,1140,16,'Regular',C.muted);
 box(top,'Estimate notice',18,86,1164,42,C.pale,8);
 txt(top,'Notice','Estimates only. Actual dividend rates and crediting dates may differ.',30,97,1120,15,'Semi Bold',C.green);
 const items=[
 ['Why plan your savings?','Saving sets money aside for future needs. Investing can help money grow, with different risks and access rules. This planner helps you explore possible outcomes.'],
 ['What is compounding?','When earnings stay in an account, future earnings may be based on both contributions and earlier credited earnings. This planner assumes annual crediting.'],
 ['What is MP2?','Modified Pag-IBIG II is a voluntary savings program with a five-year term. Dividends are declared annually and can change. A high-yield savings account is another way to save, with bank-specific rates and access rules.'],
 ['How to use the calculator','Choose Single account or Ladder, enter your assumptions, and review the summary, chart and dividend schedule. Save plans to compare them later.'],
 ['What is a ladder?','A ladder opens separate five-year accounts at different times to spread their maturity dates. With ₱6,000 monthly, one active account gets ₱6,000, two get ₱3,000 each, and three get ₱2,000 each.'],
 ['How the estimate is calculated','Monthly dividend estimate = balance after contribution × annual rate ÷ 12. Monthly estimates are added and credited at each account-year end. Projected value = contributions + estimated dividends.'],
 ['When is money available?','Each account matures five years after opening. Later accounts may mature after the selected opening period. The projected value sums estimated maturity values and is not necessarily available at the end month.'],
 ['What the estimate excludes','The model assumes a constant rate and simplified monthly balances. It does not model official daily balances, posting delays, withdrawals or future rate changes. Check Pag-IBIG for current rules.']
 ];
 items.forEach(([title,body],i)=>{
  const p=card(f,title,90+(i%2)*609,415+Math.floor(i/2)*225,591,209);
  txt(p,'Heading',title,18,16,550,21,'Bold');
  txt(p,'Body',body,18,54,550,16,'Regular',C.muted);
 });
 const faq=card(f,'Frequently asked questions',90,1330,1200,210);
 txt(faq,'Heading','Frequently asked questions',18,16,1000,21,'Bold');
 ['Where does the initial deposit go?','Does each account receive the full monthly contribution?','Is the assumed dividend rate guaranteed?'].forEach((v,i)=>{
  box(faq,'Question row '+i,18,53+i*46,1164,43,i%2?C.white:C.pale,5);
  txt(faq,'Question '+i,v,30,64+i*46,1100,15,'Semi Bold');
 });
}

if(figma.currentPage.children.some(n=>n.name==='01 / Single account')) {figma.notify('MP2 screens already exist on this page');figma.closePlugin();return;}
const f1=shell('Single account',0,1600);assumptions(f1,false);results(f1,410,254,false);
const f2=shell('Ladder',1,1650);assumptions(f2,true);results(f2,410,254,true);
const f3=shell('Compare plans',2,1600);compare(f3);results(f3,410,254,true,true);
const f4=shell('Guide & FAQ',3,1600);guide(f4);
figma.currentPage.selection=[f1];figma.viewport.scrollAndZoomIntoView([f1,f2,f3,f4]);figma.notify('MP2 editable screens created');figma.closePlugin();
}catch(e){figma.notify('Could not finish: '+e.message,{error:true});console.error(e);figma.closePlugin();}})();
