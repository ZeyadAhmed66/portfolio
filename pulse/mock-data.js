// Independently authored fictional records. No production data is included.
var snapshotDate='8 November 2026 · fictional data';
var sheetUrl='#projects';
var cases=[],nonFinalCases=[],reportData={},reportRich={};
window.pulsesDemo=true;
window.pulsesAuth={role:'admin',pmName:'Demo reviewer',email:'reviewer@example.test',csrf:'unused-local-demo'};
const demoPMs=['Alex Morgan','Sam Taylor','Jordan Lee'];
const demoClients=['Northstar Studio','Cedar Works','Orbit Labs','Solstice Learning'];
const demoServices=['Translation','DTP','Transcreation','Localization QA'];
const demoProjectNames=['Website launch','Training handbook','Product campaign','Accessibility guide','Learning module','Brand adaptation'];
function demoScoreScenario(index){const cc=56/3,rc=28/3;const k=index%6;return {client:cc*(k===4?.8:1),resource:rc,deadline:k===1?22.4:k===3?21:28,quality:k===2?29.25:k===5?19.5:39,plunet:k===4?40/9:5};}
function createDemoCase(index,options={}){
 const month=options.month||[8,9,10][Math.floor(index/8)%3],day=options.day||((index%8)*3+2),date=`2026-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`,part=options.parts||demoScoreScenario(index);
 const scores={communication:part.client+part.resource,deadline:part.deadline,quality:part.quality,plunet:part.plunet};const total=Object.values(scores).reduce((a,b)=>a+b,0),id=options.id||`DEMO-${String(index+1).padStart(4,'0')}`;
 const delivery=part.deadline===14?'The fictional delivery occurred at 15:40 against the accepted 15:00 deadline. The 16–60-minute tier earns 14 of 28 points.':part.deadline===22.4?'The fictional delivery occurred at 15:08 against the accepted 15:00 deadline. The up-to-15-minute tier earns 22.4 of 28 points.':part.deadline===21?'Four fictional client deliverables share 28 points equally. Three on-time files earn 3 × 7 = 21; one late file earns no share.':'The fictional client delivery at 14:50 met the accepted 15:00 commitment, earning 28 of 28 points.';
 const quality=part.quality===29.25?'One limited minor correction was confirmed by the fictional client. The demo tier awards 29.25 of 39 quality points.':part.quality===19.5?'Meaningful rework was confirmed in the fictional external feedback. This demo tier awards 19.5 of 39 points.':'The complete fictional evidence set contains no verified adverse external client outcome. The demo awards 39 of 39 quality points.';
 const clientNote=part.client<56/3?'A fictional Priority 1 request at 09:00 received acknowledgment at 09:20 and a complete reply at 09:26. Timing earns 75% and content 100%; their 80/20 weighting yields 80% of the client communication share.':'The fictional client request was acknowledged at 09:06 and completed at 09:18 after a 09:00 request. Timing and content pass in this demo.';
 const resourceNote='A fictional resource confirmation completed the requested action with no unresolved question. The resource communication contribution is full.';
 const plunetNote=part.plunet<5?'The fictional order record has a currency mismatch. Only that check’s share is deducted; deadline and PO number checks pass.':'The fictional amount, currency, PO authorization, client deadline and PO number match the sample order record.';
 const findings=[['Client communication',`${Number(part.client.toFixed(4))} / ${Number((56/3).toFixed(4))}`,clientNote],['Resource communication',`${Number(part.resource.toFixed(4))} / ${Number((28/3).toFixed(4))}`,resourceNote],['Deadline compliance',`${part.deadline} / 28`,delivery],['Quality assessment',`${part.quality} / 39`,quality],['Plunet review',`${Number(part.plunet.toFixed(4))} / 5`,plunetNote]];
 const record={id,name:options.name||`${demoProjectNames[index%6]} / ${index+1}`,client:demoClients[index%4],pm:demoPMs[index%3],section:demoServices[index%4],date,month:new Date(date+'T12:00:00Z').toLocaleString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}),score:total,scores,findings,scope:'Fictional client-facing project, created only to demonstrate the portal.',price:`${250+index*65} USD`,ownership:'Fictional order owner; no real employee assessment.',version:'DEMO V02.00 / 1',evaluated:'2026-11-08',sheetRow:index+3,hasAudit:true,reportUrl:new URL(`portal.html#evidence/${id}`,location.href).href,conclusion:total>94?'Fictional case: the verified sample timeline supports a strong result. Read the findings for each component.':'Fictional case: the sample audit explains the communication, delivery or external-quality findings behind the deductions.',demoTimeline:[['09:00','Client request received','Fictional email / actionable request'],['09:06','Request acknowledged','Fictional email / response'],['09:18','Complete response delivered','Fictional email / resolution'],['15:00','Accepted delivery deadline','Fictional client portal / commitment'],[part.deadline===22.4?'15:08':'14:50','Client-facing files delivered','Fictional portal delivery receipt'],['Next day','External feedback reviewed','Fictional client feedback / '+(part.quality<39?'correction evidence':'no adverse outcome')]]};
 // Financial fields are stored in USD, independently of the published score.
 const revenue = 330 + index * 83 + (index % 5) * 110;
 const margin = [0.24, 0.42, 0.17, 0.33, 0.51, 0.28][index % 6];
 const { revenueUsd = revenue, grossProfitUsd = Math.round(revenue * margin * 100) / 100 } = options.finance || {};
 record.revenueUsd = revenueUsd;
 record.grossProfitUsd = grossProfitUsd;
 if (revenueUsd != null) record.price = `${revenueUsd} USD`;
 record.demoTimeline[1][0]=part.client<56/3?'09:20':'09:06';record.demoTimeline[2][0]=part.client<56/3?'09:26':'09:18';record.demoTimeline[4][0]=part.deadline===14?'15:40':part.deadline===22.4?'15:08':'14:50';if(part.deadline===21){record.demoTimeline.splice(4,1,['14:40','Files 1–3 delivered on time','Fictional portal receipts'],['15:08','File 4 delivered late','Fictional portal receipt']);}
 if(options.status){record.status=options.status;record.score=null;record.hasAudit=false;}
 const paragraphs=[{text:`${id} — ${record.name}`,style:'TITLE'},{text:'FICTIONAL DEMO AUDIT — no real employee, client, source or evaluation.',style:'NORMAL_TEXT'},{text:`Responsible PM: ${record.pm}. Client: ${record.client}. Service: ${record.section}.`,style:'NORMAL_TEXT'},{text:'Rule model: V.02.00 demo inspection rubric.',style:'NORMAL_TEXT'},{text:`Pulse Score: ${Number(total.toFixed(2))}%`,style:'NORMAL_TEXT'},{text:'Evaluation Category',style:'NORMAL_TEXT'},{text:'Score',style:'NORMAL_TEXT'},{text:'Findings and sample evidence',style:'NORMAL_TEXT'}];
 findings.forEach(([label,score,note])=>paragraphs.push({text:label,style:'HEADING_2'},{text:score,style:'NORMAL_TEXT'},{text:note,style:'NORMAL_TEXT'},{text:`Evidence: ${id} sample chronology; all sources are fictional.`,style:'NORMAL_TEXT'}));
 paragraphs.push({text:'Unscored Operational Notes & Plunet Flags',style:'HEADING_2'},{text:'No real account or portal was opened. PM attribution is fictional. Technical source gaps and conflicts must remain visible, and a human reviewer handles disputed conclusions.',style:'NORMAL_TEXT'},{text:'Conclusion',style:'HEADING_2'},{text:record.conclusion,style:'NORMAL_TEXT'});
 reportData[id]={paragraphs};reportRich[id]=paragraphs.map(p=>[{t:p.text}]);return record;
}
for (let i = 0; i < 24; i++) {
  const finance = i === 21 ? { revenueUsd: 410, grossProfitUsd: 0 } :
    i === 23 ? { revenueUsd: 1820, grossProfitUsd: null } : undefined;
  cases.push(createDemoCase(i, { finance }));
}
nonFinalCases.push(createDemoCase(24,{id:'DEMO-HOLD',status:'Technical Hold',name:'Sample required-source outage',month:11,day:6,finance:{revenueUsd:null,grossProfitUsd:null}}));
nonFinalCases.push(createDemoCase(25,{id:'DEMO-REVIEW',status:'Pending Review',name:'Sample conflicting delivery evidence',month:11,day:7,finance:{revenueUsd:2480,grossProfitUsd:765.5}}));
window.addPulseDemoCase=function(options){const r=createDemoCase(26+cases.length+nonFinalCases.length,{...options,id:'DEMO-NEW-'+String(cases.length+nonFinalCases.length+1),month:11,day:8,finance:options.finance || {revenueUsd:null,grossProfitUsd:null}});(r.status?nonFinalCases:cases).push(r);window.dispatchEvent(new Event('pulses:data-updated'));return r;};
