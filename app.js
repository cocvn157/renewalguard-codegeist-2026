import{e as oe}from"./chunk-65QTY233.js";var Ne=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function M(e,t){return e>>>t|e<<32-t}function z(e){let t=new TextEncoder().encode(e),n=t.length*8,a=Math.ceil((t.length+9)/64)*64,i=new Uint8Array(a);i.set(t),i[t.length]=128;let d=new DataView(i.buffer);d.setUint32(a-8,Math.floor(n/4294967296),!1),d.setUint32(a-4,n>>>0,!1);let s=new Uint32Array([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]),o=new Uint32Array(64);for(let c=0;c<a;c+=64){for(let u=0;u<16;u++)o[u]=d.getUint32(c+u*4,!1);for(let u=16;u<64;u++){let x=M(o[u-15],7)^M(o[u-15],18)^o[u-15]>>>3,R=M(o[u-2],17)^M(o[u-2],19)^o[u-2]>>>10;o[u]=o[u-16]+x+o[u-7]+R>>>0}let[g,l,v,h,b,m,I,w]=s;for(let u=0;u<64;u++){let x=M(b,6)^M(b,11)^M(b,25),R=b&m^~b&I,D=w+x+R+Ne[u]+o[u]>>>0,f=M(g,2)^M(g,13)^M(g,22),U=g&l^g&v^l&v,C=f+U>>>0;w=I,I=m,m=b,b=h+D>>>0,h=v,v=l,l=g,g=D+C>>>0}s[0]=s[0]+g>>>0,s[1]=s[1]+l>>>0,s[2]=s[2]+v>>>0,s[3]=s[3]+h>>>0,s[4]=s[4]+b>>>0,s[5]=s[5]+m>>>0,s[6]=s[6]+I>>>0,s[7]=s[7]+w>>>0}return Array.from(s).map(c=>c.toString(16).padStart(8,"0")).join("")}var _="0000000000000000000000000000000000000000000000000000000000000000";function J(e){return JSON.stringify({seq:e.seq,contractId:e.contractId,jiraIssueKey:e.jiraIssueKey,vendorName:e.vendorName,decisionCommand:e.decisionCommand,verdict:e.verdict,readinessScore:e.readinessScore,annualSpendUsd:e.annualSpendUsd,recoverableWasteUsd:e.recoverableWasteUsd,actorId:e.actorId,actorName:e.actorName,actorRole:e.actorRole,rationale:e.rationale,recordedAtUtc:e.recordedAtUtc,prevHash:e.prevHash})}function pe(e){let t={};for(let n of e)if(n.contractId==="RNW-2026-SEC-03"){let a={seq:1,contractId:n.contractId,jiraIssueKey:n.jiraIssueKey,vendorName:n.vendorName,decisionCommand:"approve_renewal",verdict:"READY_TO_RENEW",readinessScore:100,annualSpendUsd:n.annualSpendUsd,recoverableWasteUsd:4200,actorId:n.financeApprover.accountId,actorName:n.financeApprover.displayName,actorRole:n.financeApprover.role,rationale:"95.0% active Okta seat utilization, SOC2 valid 240d, zero duplicate SSO tools, and 2/2 Finance/Procurement quorum verified.",recordedAtUtc:"2026-12-02T08:20:00Z",prevHash:_};t[n.contractId]=[{...a,hash:z(J(a))}]}else if(n.contractId==="RNW-2026-CRM-01"){let a={seq:1,contractId:n.contractId,jiraIssueKey:n.jiraIssueKey,vendorName:n.vendorName,decisionCommand:"reclaim_idle_seats",verdict:"BLOCKED_HOLD_OPTOUT",readinessScore:13,annualSpendUsd:n.annualSpendUsd,recoverableWasteUsd:175800,actorId:n.procurementLead.accountId,actorName:n.procurementLead.displayName,actorRole:n.procurementLead.role,rationale:"Flagged 182 idle Salesforce seats ($109,200/yr) and $66,600/yr HubSpot/Outreach overlap; escalated opt-out hold pending legal SOC2 refresh.",recordedAtUtc:"2026-12-03T09:10:00Z",prevHash:_};t[n.contractId]=[{...a,hash:z(J(a))}]}else t[n.contractId]=[];return t}function $(e){if(e.length===0)return{valid:!0,entryCount:0,brokenAtSeq:null,reason:"No renewal decision receipts recorded yet.",latestHash:_};let t=_;for(let n=0;n<e.length;n++){let a=e[n];if(a.seq!==n+1)return{valid:!1,entryCount:e.length,brokenAtSeq:a.seq,reason:`Sequence gap detected at seq ${a.seq} (expected ${n+1}).`,latestHash:a.hash};if(a.prevHash!==t)return{valid:!1,entryCount:e.length,brokenAtSeq:a.seq,reason:`prevHash mismatch at seq ${a.seq}.`,latestHash:a.hash};if(z(J({seq:a.seq,contractId:a.contractId,jiraIssueKey:a.jiraIssueKey,vendorName:a.vendorName,decisionCommand:a.decisionCommand,verdict:a.verdict,readinessScore:a.readinessScore,annualSpendUsd:a.annualSpendUsd,recoverableWasteUsd:a.recoverableWasteUsd,actorId:a.actorId,actorName:a.actorName,actorRole:a.actorRole,rationale:a.rationale,recordedAtUtc:a.recordedAtUtc,prevHash:a.prevHash}))!==a.hash)return{valid:!1,entryCount:e.length,brokenAtSeq:a.seq,reason:`SHA-256 digest tampered at seq ${a.seq}.`,latestHash:a.hash};t=a.hash}return{valid:!0,entryCount:e.length,brokenAtSeq:null,reason:`All ${e.length} receipt(s) verified against FIPS 180-4 SHA-256 chain.`,latestHash:e[e.length-1].hash}}function me(e,t,n,a){let i=a.rationale.trim(),d=a.actorId.trim(),s=a.actorName.trim();if(!d||!s)return{ok:!1,error:"actorId and actorName are required to seal a decision receipt.",ledger:n,verification:$(n)};if(i.length<10)return{ok:!1,error:"Decision rationale must be at least 10 characters.",ledger:n,verification:$(n)};if(a.decisionCommand==="approve_renewal"){if(d===e.requester.accountId)return{ok:!1,error:`Separation of duties: contract requester ${e.requester.displayName} cannot execute approve_renewal.`,ledger:n,verification:$(n)};if(t.verdict==="BLOCKED_HOLD_OPTOUT")return{ok:!1,error:`Cannot execute approve_renewal while ${e.contractId} has hard blockers (${t.hardBlockers[0]??"gate failure"}).`,ledger:n,verification:$(n)};if(t.independentApproverCount<t.requiredQuorum){let b=e.quorumSpec.approvals.some(m=>m.accountId===d)?t.independentApproverCount:t.independentApproverCount+1;if(b<t.requiredQuorum)return{ok:!1,error:`Spend-tier quorum requires ${t.requiredQuorum} independent approvers (${b}/${t.requiredQuorum} after this action).`,ledger:n,verification:$(n)}}}let o=$(n);if(!o.valid)return{ok:!1,error:`Existing ledger integrity failure: ${o.reason}`,ledger:n,verification:o};let c=n.length>0?n[n.length-1].hash:_,g={seq:n.length+1,contractId:e.contractId,jiraIssueKey:e.jiraIssueKey,vendorName:e.vendorName,decisionCommand:a.decisionCommand,verdict:t.verdict,readinessScore:t.readinessScore,annualSpendUsd:e.annualSpendUsd,recoverableWasteUsd:t.totalRecoverableWasteUsd,actorId:d,actorName:s,actorRole:a.actorRole?.trim()||"Procurement Lead",rationale:i,recordedAtUtc:a.recordedAtUtc??new Date().toISOString(),prevHash:c},l={...g,hash:z(J(g))},v=[...n,l];return{ok:!0,ledger:v,verification:$(v)}}function ue(e){if(e.length===0)return e;let t=e.map(n=>({...n}));return t[0].rationale=`${t[0].rationale} [TAMPERED_AUDIT_CHECK]`,t}function fe(e,t,n,a){let i=t.gates.map(s=>`- **${s.title}** [${s.status} ${s.score}/${s.weight}]: ${s.summary}`).join(`
`),d=a.length>0?`Latest Receipt #${a[a.length-1].seq} (${a[a.length-1].decisionCommand}) \xB7 SHA-256 \`${a[a.length-1].hash.slice(0,16)}...\``:"No SHA-256 decision receipt recorded yet.";return[`# RenewalGuard Forge Brief \u2014 ${e.contractId} (${e.jiraIssueKey})`,"",`- **Vendor:** ${e.vendorName} (\`${e.vendorGraphNodeId}\`)`,`- **Annual Spend:** $${e.annualSpendUsd.toLocaleString("en-US")}/yr \xB7 **Recoverable Waste:** $${t.totalRecoverableWasteUsd.toLocaleString("en-US")}/yr`,`- **Verdict:** \`${t.verdict}\` \xB7 Readiness \`${t.readinessScore}/100\` \xB7 Recommended MCP Command \`${t.recommendedCommand}\``,`- **Opt-Out Deadline:** ${e.noticeSpec.noticeDeadlineUtc.slice(0,10)} (${t.daysUntilOptOutDeadline}d delta, ${e.noticeSpec.noticeWindowDays}d notice)`,`- **Affected Teamwork Graph Departments (${n.affectedDepartments.length}):** ${n.affectedDepartments.join(", ")}`,"","## Hard Business Gates",i,"","## SHA-256 Governance Ledger",d].join(`
`)}function ge(e,t,n,a){let i=t.gates.map(s=>({type:"listItem",content:[{type:"paragraph",content:[{type:"text",text:`${s.title} [${s.status} ${s.score}/${s.weight}]: `,marks:[{type:"strong"}]},{type:"text",text:s.summary}]}]})),d=a[a.length-1];return{version:1,type:"doc",content:[{type:"heading",attrs:{level:3},content:[{type:"text",text:`RenewalGuard Forge \u2014 ${e.vendorName} (${e.contractId} / ${e.jiraIssueKey})`}]},{type:"paragraph",content:[{type:"text",text:`Verdict: ${t.verdict} | Readiness: ${t.readinessScore}/100 | Annual Spend: $${e.annualSpendUsd.toLocaleString("en-US")} | Recoverable Waste: $${t.totalRecoverableWasteUsd.toLocaleString("en-US")}/yr | Recommended: ${t.recommendedCommand}`}]},{type:"bulletList",content:i},{type:"paragraph",content:[{type:"text",text:`Departments (${n.affectedDepartments.join(", ")}) | Quorum ${t.independentApproverCount}/${t.requiredQuorum} | ${d?`Receipt #${d.seq} SHA-256 ${d.hash.slice(0,16)}...`:"No receipt yet"}`}]}]}}function O(e,t,n=2){let a=[],i=[],d=t.verdict==="READY_TO_RENEW"?"PASS":t.verdict==="REVIEW_RECLAIM_SEATS"?"WARN":"FAIL",s=`contract:${e.contractId}`;a.push({id:s,label:`${e.contractId}`,kind:"contract",status:d,x:42,y:124,meta:`${e.jiraIssueKey} \xB7 $${e.annualSpendUsd.toLocaleString("en-US")}/yr \xB7 ${e.noticeSpec.noticeWindowDays}d notice`,annualUsd:e.annualSpendUsd});let o=e.vendorGraphNodeId,g=t.gates.find(m=>m.id==="LICENSE_WASTE_OVERLAP")?.status??"WARN";a.push({id:o,label:e.vendorName,kind:"vendor",status:g,x:274,y:124,meta:`${o} \xB7 ${t.utilizationPct}% seat util ($${t.seatWasteUsd.toLocaleString("en-US")} idle waste)`,annualUsd:e.annualSpendUsd}),i.push({from:s,to:o,label:`${e.licenseSpec.activeSeats30d}/${e.licenseSpec.paidSeats} seats`,status:g});let l=e.teamGraphNodeId;a.push({id:l,label:e.ownerTeamName,kind:"team",status:"PASS",x:528,y:46,meta:`${l} \xB7 Requester ${e.requester.displayName} (${e.requester.graphNodeId})`}),i.push({from:o,to:l,label:"Primary owner",status:"PASS"});let v=e.overlappingVendors,h=Array.from(new Set([e.ownerTeamName,...v.map(m=>m.department)]));if(v.length===0){let m="overlap:none";a.push({id:m,label:"Zero duplicate SaaS",kind:"overlap",status:"PASS",x:528,y:204,meta:"Teamwork Graph cross-department scan found 0 overlapping subscriptions"}),i.push({from:o,to:m,label:"$0 overlap",status:"PASS"})}else v.forEach((m,I)=>{let w=v.length===1?206:162+I*78,u=m.consolidated?"PASS":"FAIL";a.push({id:m.graphNodeId,label:m.vendorName,kind:"overlap",status:u,x:528,y:w,meta:`${m.graphNodeId} \xB7 ${m.department} \xB7 $${m.annualSpendUsd.toLocaleString("en-US")}/yr (${m.activeUsers} users) \xB7 ${m.consolidated?"CONSOLIDATED":"DUPLICATE"}`,annualUsd:m.annualSpendUsd}),i.push({from:o,to:m.graphNodeId,label:m.consolidated?"Consolidated":`-$${Math.round(m.annualSpendUsd/1e3)}k overlap`,status:u}),n===2&&(a.push({id:m.teamGraphNodeId,label:m.department,kind:"team",status:u,x:756,y:w,meta:`${m.teamGraphNodeId} \xB7 Owner ${m.ownerName} \xB7 ${m.overlapReason}`}),i.push({from:m.graphNodeId,to:m.teamGraphNodeId,label:m.ownerName,status:u}))});if(n===2){let I=t.gates.find(w=>w.id==="QUORUM_AUDIT_LEDGER")?.status??"WARN";a.push({id:e.financeApprover.graphNodeId,label:`${e.financeApprover.displayName}`,kind:"approver",status:I,x:756,y:46,meta:`${e.financeApprover.graphNodeId} \xB7 ${e.financeApprover.role} \xB7 Quorum ${t.independentApproverCount}/${t.requiredQuorum}`}),i.push({from:l,to:e.financeApprover.graphNodeId,label:`Quorum ${t.independentApproverCount}/${t.requiredQuorum}`,status:I})}let b=v.filter(m=>!m.consolidated).reduce((m,I)=>m+I.annualSpendUsd,0);return{contractId:e.contractId,rootVendorGraphId:e.vendorGraphNodeId,overlapCount:v.filter(m=>!m.consolidated).length,duplicateSpendUsd:b,seatWasteUsd:t.seatWasteUsd,totalRecoverableUsd:t.seatWasteUsd+b,affectedDepartments:h,nodes:a,edges:i}}var De=[{contractId:"RNW-2026-CRM-01",jiraIssueKey:"PROC-412",projectKey:"PROC",vendorId:"salesforce-ent",vendorName:"Salesforce Enterprise CRM",category:"Revenue Operations & CRM",vendorGraphNodeId:"tg:vendor:salesforce-ent",ownerTeamName:"Revenue Operations",teamGraphNodeId:"tg:team:revops",annualSpendUsd:264e3,requester:{accountId:"usr-req-daniel",displayName:"Daniel Cho",role:"Director of Revenue Ops",department:"Revenue Operations",graphNodeId:"tg:user:daniel-cho"},procurementLead:{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",department:"Strategic Sourcing",graphNodeId:"tg:user:claire-bennett"},financeApprover:{accountId:"usr-cfo-marcus",displayName:"Marcus Vance",role:"VP Finance & FP&A",department:"Finance",graphNodeId:"tg:user:marcus-vance"},legalCounsel:{accountId:"usr-leg-priya",displayName:"Priya Nair",role:"Commercial Legal Counsel",department:"Legal & Compliance",graphNodeId:"tg:user:priya-nair"},noticeSpec:{evaluatedAtUtc:"2026-12-03T12:00:00Z",renewalDateUtc:"2027-02-27T00:00:00Z",noticeWindowDays:90,noticeDeadlineUtc:"2026-11-29T23:59:59Z",autoRenewTermMonths:24,optOutNoticeSent:!1,optOutNoticeRef:null},licenseSpec:{paidSeats:440,activeSeats30d:258,annualCostPerSeatUsd:600,ssoProvisionedSeats:412},overlappingVendors:[{vendorId:"hubspot-ent",vendorName:"HubSpot Marketing & CRM",department:"Growth Marketing",ownerName:"Hannah Park",graphNodeId:"tg:vendor:hubspot-ent",teamGraphNodeId:"tg:team:growth-marketing",annualSpendUsd:48e3,activeUsers:42,overlapReason:"Duplicate CRM pipeline & contact scoring seats across Growth and RevOps",consolidated:!1},{vendorId:"gong-seat-addon",vendorName:"Outreach Call Intelligence",department:"Enterprise Sales",ownerName:"Devon Brooks",graphNodeId:"tg:vendor:outreach-intel",teamGraphNodeId:"tg:team:enterprise-sales",annualSpendUsd:18600,activeUsers:19,overlapReason:"Overlapping call transcript indexing already bundled in Salesforce Einstein tier",consolidated:!1}],legalSpec:{dpaSigned:!0,dpaReference:"DPA-SFDC-2025-09",soc2Type2ValidUntilUtc:"2026-11-14T00:00:00Z",soc2DaysRemaining:-19,liabilityCapMultiple:.75,requiredLiabilityCapMultiple:2,liabilityCapVariancePct:28,subprocessorLockVerified:!1},quorumSpec:{spendTierLabel:"TIER_1_EXEC_100K",requiredApprovals:3,approvals:[{accountId:"usr-req-daniel",displayName:"Daniel Cho",role:"Director of Revenue Ops (Requester)",graphNodeId:"tg:user:daniel-cho",approvedAtUtc:"2026-12-01T14:15:00Z"}]},confluenceContractPageId:"CONF-MSA-8841",confluenceDpaPageId:"CONF-DPA-8842"},{contractId:"RNW-2026-OBS-02",jiraIssueKey:"PROC-418",projectKey:"PROC",vendorId:"datadog-apm",vendorName:"Datadog Observability Suite",category:"Infrastructure & Telemetry",vendorGraphNodeId:"tg:vendor:datadog-apm",ownerTeamName:"Cloud Platform SRE",teamGraphNodeId:"tg:team:cloud-platform",annualSpendUsd:138e3,requester:{accountId:"usr-req-tomas",displayName:"Tomas Rivera",role:"Staff SRE Manager",department:"Cloud Platform",graphNodeId:"tg:user:tomas-rivera"},procurementLead:{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",department:"Strategic Sourcing",graphNodeId:"tg:user:claire-bennett"},financeApprover:{accountId:"usr-cfo-marcus",displayName:"Marcus Vance",role:"VP Finance & FP&A",department:"Finance",graphNodeId:"tg:user:marcus-vance"},legalCounsel:{accountId:"usr-leg-priya",displayName:"Priya Nair",role:"Commercial Legal Counsel",department:"Legal & Compliance",graphNodeId:"tg:user:priya-nair"},noticeSpec:{evaluatedAtUtc:"2026-12-03T12:00:00Z",renewalDateUtc:"2027-02-12T00:00:00Z",noticeWindowDays:60,noticeDeadlineUtc:"2026-12-14T23:59:59Z",autoRenewTermMonths:12,optOutNoticeSent:!1,optOutNoticeRef:null},licenseSpec:{paidSeats:230,activeSeats30d:186,annualCostPerSeatUsd:600,ssoProvisionedSeats:224},overlappingVendors:[{vendorId:"newrelic-apm",vendorName:"New Relic APM Legacy",department:"Checkout Engineering",ownerName:"Nina Patel",graphNodeId:"tg:vendor:newrelic-apm",teamGraphNodeId:"tg:team:checkout-eng",annualSpendUsd:22e3,activeUsers:14,overlapReason:"Duplicate APM host agents on checkout-api already covered by Datadog enterprise hosts",consolidated:!1}],legalSpec:{dpaSigned:!0,dpaReference:"DPA-DDOG-2026-02",soc2Type2ValidUntilUtc:"2027-04-24T00:00:00Z",soc2DaysRemaining:142,liabilityCapMultiple:1.85,requiredLiabilityCapMultiple:2,liabilityCapVariancePct:6,subprocessorLockVerified:!0},quorumSpec:{spendTierLabel:"TIER_1_EXEC_100K",requiredApprovals:3,approvals:[{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",graphNodeId:"tg:user:claire-bennett",approvedAtUtc:"2026-12-02T09:30:00Z"},{accountId:"usr-leg-priya",displayName:"Priya Nair",role:"Commercial Legal Counsel",graphNodeId:"tg:user:priya-nair",approvedAtUtc:"2026-12-02T16:40:00Z"}]},confluenceContractPageId:"CONF-MSA-8910",confluenceDpaPageId:"CONF-DPA-8911"},{contractId:"RNW-2026-SEC-03",jiraIssueKey:"PROC-425",projectKey:"PROC",vendorId:"okta-workforce",vendorName:"Okta Workforce Identity",category:"Identity & Zero-Trust SSO",vendorGraphNodeId:"tg:vendor:okta-workforce",ownerTeamName:"Corporate InfoSec",teamGraphNodeId:"tg:team:infosec",annualSpendUsd:84e3,requester:{accountId:"usr-req-kevin",displayName:"Kevin Sato",role:"IAM Engineering Lead",department:"Corporate InfoSec",graphNodeId:"tg:user:kevin-sato"},procurementLead:{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",department:"Strategic Sourcing",graphNodeId:"tg:user:claire-bennett"},financeApprover:{accountId:"usr-cfo-marcus",displayName:"Marcus Vance",role:"VP Finance & FP&A",department:"Finance",graphNodeId:"tg:user:marcus-vance"},legalCounsel:{accountId:"usr-leg-priya",displayName:"Priya Nair",role:"Commercial Legal Counsel",department:"Legal & Compliance",graphNodeId:"tg:user:priya-nair"},noticeSpec:{evaluatedAtUtc:"2026-12-03T12:00:00Z",renewalDateUtc:"2027-03-12T00:00:00Z",noticeWindowDays:60,noticeDeadlineUtc:"2027-01-10T23:59:59Z",autoRenewTermMonths:12,optOutNoticeSent:!1,optOutNoticeRef:null},licenseSpec:{paidSeats:700,activeSeats30d:665,annualCostPerSeatUsd:120,ssoProvisionedSeats:694},overlappingVendors:[],legalSpec:{dpaSigned:!0,dpaReference:"DPA-OKTA-2026-01",soc2Type2ValidUntilUtc:"2027-07-31T00:00:00Z",soc2DaysRemaining:240,liabilityCapMultiple:2,requiredLiabilityCapMultiple:2,liabilityCapVariancePct:0,subprocessorLockVerified:!0},quorumSpec:{spendTierLabel:"TIER_2_STANDARD",requiredApprovals:2,approvals:[{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",graphNodeId:"tg:user:claire-bennett",approvedAtUtc:"2026-12-01T11:20:00Z"},{accountId:"usr-cfo-marcus",displayName:"Marcus Vance",role:"VP Finance & FP&A",graphNodeId:"tg:user:marcus-vance",approvedAtUtc:"2026-12-02T08:15:00Z"}]},confluenceContractPageId:"CONF-MSA-8940",confluenceDpaPageId:"CONF-DPA-8941"},{contractId:"RNW-2026-DES-04",jiraIssueKey:"PROC-431",projectKey:"PROC",vendorId:"figma-org",vendorName:"Figma Organization + Dev Mode",category:"Product Design & Prototyping",vendorGraphNodeId:"tg:vendor:figma-org",ownerTeamName:"Design Systems",teamGraphNodeId:"tg:team:design-systems",annualSpendUsd:57600,requester:{accountId:"usr-req-sofia",displayName:"Sofia Lindqvist",role:"Head of Product Design",department:"Design Systems",graphNodeId:"tg:user:sofia-lindqvist"},procurementLead:{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",department:"Strategic Sourcing",graphNodeId:"tg:user:claire-bennett"},financeApprover:{accountId:"usr-cfo-marcus",displayName:"Marcus Vance",role:"VP Finance & FP&A",department:"Finance",graphNodeId:"tg:user:marcus-vance"},legalCounsel:{accountId:"usr-leg-priya",displayName:"Priya Nair",role:"Commercial Legal Counsel",department:"Legal & Compliance",graphNodeId:"tg:user:priya-nair"},noticeSpec:{evaluatedAtUtc:"2026-12-03T12:00:00Z",renewalDateUtc:"2027-01-11T00:00:00Z",noticeWindowDays:30,noticeDeadlineUtc:"2026-12-12T23:59:59Z",autoRenewTermMonths:12,optOutNoticeSent:!1,optOutNoticeRef:null},licenseSpec:{paidSeats:160,activeSeats30d:94,annualCostPerSeatUsd:360,ssoProvisionedSeats:148},overlappingVendors:[{vendorId:"miro-ent",vendorName:"Miro Enterprise Whiteboard",department:"Product Management",ownerName:"Owen Gallagher",graphNodeId:"tg:vendor:miro-ent",teamGraphNodeId:"tg:team:product-mgmt",annualSpendUsd:14400,activeUsers:31,overlapReason:"Overlapping FigJam diagramming workshops paid separately in Miro Enterprise",consolidated:!1}],legalSpec:{dpaSigned:!0,dpaReference:"DPA-FIG-2026-04",soc2Type2ValidUntilUtc:"2027-06-11T00:00:00Z",soc2DaysRemaining:190,liabilityCapMultiple:1.5,requiredLiabilityCapMultiple:2,liabilityCapVariancePct:14,subprocessorLockVerified:!0},quorumSpec:{spendTierLabel:"TIER_2_STANDARD",requiredApprovals:2,approvals:[{accountId:"usr-proc-claire",displayName:"Claire Bennett",role:"Senior Procurement Lead",graphNodeId:"tg:user:claire-bennett",approvedAtUtc:"2026-12-02T17:05:00Z"}]},confluenceContractPageId:"CONF-MSA-8977",confluenceDpaPageId:"CONF-DPA-8978"}];function ve(){return JSON.parse(JSON.stringify(De))}function P(e,t){let n=(t??"").trim().toUpperCase();return n?e.find(i=>i.contractId.toUpperCase()===n||i.jiraIssueKey.toUpperCase()===n||i.vendorId.toUpperCase()===n||i.vendorName.toUpperCase().includes(n))??e[0]:e[0]}function ye(e,t,n){return Math.max(t,Math.min(n,e))}function Ee(e,t){let n=Date.parse(e),a=Date.parse(t);return Number.isNaN(n)||Number.isNaN(a)?0:Math.floor((a-n)/(1e3*60*60*24))}function T(e,t,n){let a=[],i=Ee(e.noticeSpec.evaluatedAtUtc,e.noticeSpec.noticeDeadlineUtc),d=t.some(S=>S.decisionCommand==="trigger_opt_out"),s=e.noticeSpec.optOutNoticeSent||d,o=i<=0&&!s,c=25,g="PASS",l=[`Notice window: ${e.noticeSpec.noticeWindowDays} days before ${e.noticeSpec.renewalDateUtc.slice(0,10)} (deadline ${e.noticeSpec.noticeDeadlineUtc.slice(0,10)}).`,`Auto-renewal term risk: ${e.noticeSpec.autoRenewTermMonths} months ($${(e.annualSpendUsd*e.noticeSpec.autoRenewTermMonths/12).toLocaleString("en-US")} commitment).`];o?(c=0,g="FAIL",l.push(`Opt-out deadline passed ${Math.abs(i)} day(s) ago with no written cancellation notice; auto-renewal lock triggered.`),a.push(`Notice window missed (${Math.abs(i)}d past ${e.noticeSpec.noticeWindowDays}-day opt-out deadline)`)):s?(c=25,g="PASS",l.push("Protective non-renewal / opt-out notice recorded; auto-renewal rollover disarmed.")):i<=14?(c=13,g="WARN",l.push(`Urgent: ${i} day(s) remaining before ${e.noticeSpec.noticeWindowDays}-day opt-out lock.`)):l.push(`${i} day(s) remaining before cancellation opt-out deadline.`);let v={id:"NOTICE_OPTOUT_CLOCK",title:"Notice-Window & Opt-Out Clock",weight:25,score:c,status:g,summary:o?`Locked (${Math.abs(i)}d overdue) \u2014 ${e.noticeSpec.autoRenewTermMonths}mo rollover risk`:s?`Opt-out notice filed \u2014 ${e.noticeSpec.noticeWindowDays}d window protected`:`${i}d until ${e.noticeSpec.noticeWindowDays}d opt-out deadline`,findings:l,remediation:o||g==="WARN"?"Dispatch trigger_opt_out immediately to preserve renegotiation leverage before rollover lock.":"Notice deadline is protected; track renewal milestone in Jira."},h=t.filter(S=>S.decisionCommand==="reclaim_idle_seats").length,b=e.licenseSpec.paidSeats,m=ye(e.licenseSpec.activeSeats30d,0,b),I=Math.max(0,b-m),w=b>0?Math.round(m/b*1e3)/10:100,u=I*e.licenseSpec.annualCostPerSeatUsd,x=e.overlappingVendors.filter(S=>!S.consolidated),R=x.reduce((S,ne)=>S+ne.annualSpendUsd,0),D=u+R,f=25,U="PASS",C=[`Active utilization: ${m}/${b} paid seats (${w}%), ${I} idle seats ($${u.toLocaleString("en-US")}/yr waste).`,`SSO provisioned seats: ${e.licenseSpec.ssoProvisionedSeats}.`];if(x.length>0)for(let S of x)C.push(`Teamwork Graph overlap: ${S.vendorName} (${S.department}, $${S.annualSpendUsd.toLocaleString("en-US")}/yr, ${S.activeUsers} users) \u2014 ${S.overlapReason}.`);else C.push("No unconsolidated duplicate SaaS vendors found in Teamwork Graph.");w<65||R>=25e3?(f=w<60&&R>=25e3?4:8,U="FAIL",a.push(`High license/overlap waste ($${D.toLocaleString("en-US")}/yr recoverable; ${w}% seat utilization)`)):(w<85||R>0)&&(f=h>0?19:16,U="WARN");let y={id:"LICENSE_WASTE_OVERLAP",title:"License Utilization & Shadow-IT Waste",weight:25,score:f,status:U,summary:`${w}% utilized \xB7 $${D.toLocaleString("en-US")}/yr recoverable waste (${x.length} overlap${x.length===1?"":"s"})`,findings:C,remediation:U==="PASS"?"Seat utilization and vendor consolidation meet corporate spend targets.":`Reclaim ${I} idle seats ($${u.toLocaleString("en-US")}) and consolidate ${x.length} overlapping department subscription(s).`},k=25,A="PASS",V=[`DPA ${e.legalSpec.dpaReference}: ${e.legalSpec.dpaSigned?"Signed":"Missing"} \xB7 Subprocessor lock: ${e.legalSpec.subprocessorLockVerified?"Verified":"Unverified"}.`,`SOC2 Type II validity: ${e.legalSpec.soc2DaysRemaining} day(s) remaining (expires ${e.legalSpec.soc2Type2ValidUntilUtc.slice(0,10)}).`,`Liability cap multiple: ${e.legalSpec.liabilityCapMultiple}x vs ${e.legalSpec.requiredLiabilityCapMultiple}x policy (${e.legalSpec.liabilityCapVariancePct}% variance).`];!e.legalSpec.dpaSigned||e.legalSpec.soc2DaysRemaining<=0||e.legalSpec.liabilityCapVariancePct>20?(k=!e.legalSpec.dpaSigned||e.legalSpec.soc2DaysRemaining<=0?4:9,A="FAIL",e.legalSpec.soc2DaysRemaining<=0&&a.push(`SOC2 Type II attestation expired ${Math.abs(e.legalSpec.soc2DaysRemaining)} day(s) ago`),e.legalSpec.dpaSigned||a.push("Signed DPA addendum missing"),e.legalSpec.liabilityCapVariancePct>20&&a.push(`Liability cap variance ${e.legalSpec.liabilityCapVariancePct}% exceeds 20% legal SLA limit`)):(e.legalSpec.soc2DaysRemaining<=30||e.legalSpec.liabilityCapVariancePct>10||!e.legalSpec.subprocessorLockVerified)&&(k=16,A="WARN");let $e={id:"LEGAL_SECURITY_SLA",title:"Legal Redline & Security SLA",weight:25,score:k,status:A,summary:e.legalSpec.soc2DaysRemaining<=0?`SOC2 expired (${Math.abs(e.legalSpec.soc2DaysRemaining)}d ago) \xB7 ${e.legalSpec.liabilityCapVariancePct}% cap variance`:`SOC2 ${e.legalSpec.soc2DaysRemaining}d valid \xB7 ${e.legalSpec.liabilityCapVariancePct}% cap variance`,findings:V,remediation:A==="PASS"?"DPA, SOC2 Type II attestation, and liability cap comply with InfoSec & Legal policy.":"Obtain refreshed SOC2 Type II bridge letter and cap liability-cap variance <= 10% before signature."},B=e.annualSpendUsd>=1e5?3:2,H=new Set,de=e.quorumSpec.approvals.filter(S=>S.accountId===e.requester.accountId||H.has(S.accountId)?!1:(H.add(S.accountId),!0));for(let S of t)S.decisionCommand==="approve_renewal"&&S.actorId!==e.requester.accountId&&!H.has(S.actorId)&&(H.add(S.actorId),de.push({accountId:S.actorId,displayName:S.actorName,role:S.actorRole,graphNodeId:`tg:user:${S.actorId}`,approvedAtUtc:S.recordedAtUtc}));let L=de.length,Re=e.quorumSpec.approvals.some(S=>S.accountId===e.requester.accountId)&&L===0,Z=25,Q="PASS",Ce=[`Spend tier: ${e.quorumSpec.spendTierLabel} ($${e.annualSpendUsd.toLocaleString("en-US")}/yr) requires ${B} independent approver(s).`,`Independent approvals recorded: ${L}/${B} (requester ${e.requester.displayName} excluded from self-approval).`,`SHA-256 ledger status: ${n.valid?"VERIFIED":"TAMPERED"} (${n.entryCount} receipt(s)).`];n.valid?L===0?(Z=5,Q="FAIL",a.push(`0/${B} independent quorum sign-offs (requester solo approval blocked)`)):L<B&&(Z=15,Q="WARN"):(Z=0,Q="FAIL",a.push(`SHA-256 audit ledger integrity failure: ${n.reason}`));let Ae={id:"QUORUM_AUDIT_LEDGER",title:"CFO/Procurement Quorum & Ledger",weight:25,score:Z,status:Q,summary:n.valid?`${L}/${B} independent quorum \xB7 ${n.entryCount} SHA-256 receipt(s)`:`Ledger integrity alert at seq #${n.brokenAtSeq??"?"}`,findings:Ce,remediation:n.valid?L<B?`Collect ${B-L} additional independent Finance/Legal/Procurement sign-off(s).`:"Spend-tier quorum and SHA-256 audit chain verified.":"Restore untampered SHA-256 ledger before executing any procurement command."},X=[v,y,$e,Ae],ee=ye(X.reduce((S,ne)=>S+ne.score,0),0,100),te="READY_TO_RENEW",ae="approve_renewal";return a.length>0||ee<55?(te="BLOCKED_HOLD_OPTOUT",ae="trigger_opt_out"):(ee<85||X.some(S=>S.status!=="PASS"))&&(te="REVIEW_RECLAIM_SEATS",ae=U!=="PASS"?"reclaim_idle_seats":"trigger_opt_out"),{contractId:e.contractId,jiraIssueKey:e.jiraIssueKey,readinessScore:ee,verdict:te,recommendedCommand:ae,daysUntilOptOutDeadline:i,autoRenewLocked:o,utilizationPct:w,idleSeats:I,seatWasteUsd:u,overlapWasteUsd:R,totalRecoverableWasteUsd:D,requiredQuorum:B,independentApproverCount:L,requesterSoloApprovalBlocked:Re||!0,hardBlockers:a,gates:X}}function Y(e,t,n,a){let i=T(e,n,a),d=JSON.parse(JSON.stringify(e)),s=[];if(typeof t.reclaimIdleSeats=="number"&&t.reclaimIdleSeats>0){let l=Math.max(0,d.licenseSpec.paidSeats-d.licenseSpec.activeSeats30d),v=Math.min(Math.floor(t.reclaimIdleSeats),l);v>0&&(d.licenseSpec.paidSeats-=v,d.annualSpendUsd=Math.max(0,d.annualSpendUsd-v*d.licenseSpec.annualCostPerSeatUsd),s.push(`Reclaimed ${v} idle seat(s) ($${(v*d.licenseSpec.annualCostPerSeatUsd).toLocaleString("en-US")}/yr saved)`))}if(t.consolidateOverlapVendor){let l=0,v=0;d.overlappingVendors=d.overlappingVendors.map(h=>h.consolidated?h:(l+=1,v+=h.annualSpendUsd,{...h,consolidated:!0})),l>0&&s.push(`Consolidated ${l} overlapping vendor(s) ($${v.toLocaleString("en-US")}/yr duplicate spend eliminated)`)}if(t.submitOptOutNotice&&(d.noticeSpec.optOutNoticeSent=!0,d.noticeSpec.optOutNoticeRef="OPTOUT-SIM-2026-12",s.push("Filed written auto-renewal opt-out notice to disarm rollover lock")),typeof t.updateSoc2ExpiryDays=="number"&&t.updateSoc2ExpiryDays>0&&(d.legalSpec.soc2DaysRemaining=Math.floor(t.updateSoc2ExpiryDays),d.legalSpec.subprocessorLockVerified=!0,s.push(`Refreshed SOC2 Type II attestation (${d.legalSpec.soc2DaysRemaining}d valid)`)),typeof t.capLiabilityVariancePct=="number"&&t.capLiabilityVariancePct>=0&&(d.legalSpec.liabilityCapVariancePct=t.capLiabilityVariancePct,s.push(`Negotiated liability cap variance down to ${t.capLiabilityVariancePct}%`)),t.addIndependentQuorumSignoff){let l=[d.procurementLead,d.legalCounsel,d.financeApprover],v=new Set(d.quorumSpec.approvals.map(b=>b.accountId)),h=l.find(b=>b.accountId!==d.requester.accountId&&!v.has(b.accountId));h&&(d.quorumSpec.approvals.push({accountId:h.accountId,displayName:h.displayName,role:h.role,graphNodeId:h.graphNodeId,approvedAtUtc:"2026-12-03T12:15:00Z"}),s.push(`Added independent quorum sign-off (${h.displayName})`))}let o=T(d,n,a),c=Math.max(0,i.totalRecoverableWasteUsd-o.totalRecoverableWasteUsd),g=[];if(o.verdict==="READY_TO_RENEW")g.push(`All 4 gates pass (${o.readinessScore}/100). Safe to execute approve_renewal with CFO/Procurement quorum.`);else for(let l of o.gates)l.status!=="PASS"&&g.push(`${l.title}: ${l.remediation}`);return{contractId:e.contractId,appliedActions:s,before:i,after:o,scoreDelta:o.readinessScore-i.readinessScore,wasteSavedUsd:c,recommendations:g}}var Fe=["approve_renewal","trigger_opt_out","reclaim_idle_seats"];function re(e,t,n){let{contracts:a,receipts:i,nowIso:d}=n;if(e==="evaluate-renewal-gate"){let D=typeof t.contractOrIssueKey=="string"?t.contractOrIssueKey:"RNW-2026-CRM-01",f=P(a,D),U=i[f.contractId]??[],C=$(U),y=T(f,U,C),k=O(f,y,2);return{ok:!0,tool:e,summary:`${f.contractId} (${f.vendorName}) scored ${y.readinessScore}/100 \u2014 ${y.verdict}. Recoverable waste: $${y.totalRecoverableWasteUsd.toLocaleString("en-US")}/yr, recommended MCP command: ${y.recommendedCommand}.`,reasoningTrace:[`1. Resolved contract ${f.contractId} (${f.jiraIssueKey}) on ${f.vendorGraphNodeId}.`,`2. Checked Notice-Window Opt-Out Clock (${f.noticeSpec.noticeWindowDays}d notice, ${y.daysUntilOptOutDeadline}d to deadline, locked=${y.autoRenewLocked}).`,`3. Audited ${f.licenseSpec.activeSeats30d}/${f.licenseSpec.paidSeats} seats (${y.utilizationPct}% util, $${y.seatWasteUsd.toLocaleString("en-US")} idle) + $${y.overlapWasteUsd.toLocaleString("en-US")} Teamwork Graph overlap.`,`4. Verified Legal/Security SLA (SOC2 ${f.legalSpec.soc2DaysRemaining}d, ${f.legalSpec.liabilityCapVariancePct}% liability cap variance) and ${y.independentApproverCount}/${y.requiredQuorum} quorum.`,`5. Verified SHA-256 decision ledger (${C.entryCount} entries, valid=${C.valid}) and recommended ${y.recommendedCommand}.`],citations:{jiraKeys:[f.jiraIssueKey],confluenceIds:[f.confluenceContractPageId,f.confluenceDpaPageId],teamworkGraphNodes:[f.vendorGraphNodeId,f.teamGraphNodeId,...f.overlappingVendors.map(A=>A.graphNodeId)]},data:{contract:f,evaluation:y,overlap:k,verification:C}}}if(e==="simulate-seat-reclaim"){let D=typeof t.contractOrIssueKey=="string"?t.contractOrIssueKey:"RNW-2026-CRM-01",f=P(a,D),U=i[f.contractId]??[],C=$(U),y=Y(f,{reclaimIdleSeats:typeof t.reclaimIdleSeats=="number"?t.reclaimIdleSeats:void 0,consolidateOverlapVendor:!!t.consolidateOverlapVendor,submitOptOutNotice:!!t.submitOptOutNotice,updateSoc2ExpiryDays:typeof t.updateSoc2ExpiryDays=="number"?t.updateSoc2ExpiryDays:void 0,capLiabilityVariancePct:typeof t.capLiabilityVariancePct=="number"?t.capLiabilityVariancePct:void 0,addIndependentQuorumSignoff:!!t.addIndependentQuorumSignoff},U,C);return{ok:!0,tool:e,summary:`What-If simulation for ${f.contractId}: readiness ${y.before.readinessScore} -> ${y.after.readinessScore}/100 (${y.before.verdict} -> ${y.after.verdict}), waste reduced by $${y.wasteSavedUsd.toLocaleString("en-US")}/yr.`,reasoningTrace:[`1. Snapshotted baseline gates for ${f.contractId} (${y.before.readinessScore}/100, $${y.before.totalRecoverableWasteUsd.toLocaleString("en-US")}/yr waste).`,`2. Applied ${y.appliedActions.length} isolated What-If override(s): ${y.appliedActions.join("; ")||"none"}.`,"3. Re-evaluated Notice Clock, License/Shadow-IT Waste, Legal/SOC2 SLA, and CFO/Procurement Quorum.",`4. Computed readiness delta (${y.scoreDelta>=0?`+${y.scoreDelta}`:y.scoreDelta}) and annual savings ($${y.wasteSavedUsd.toLocaleString("en-US")}/yr).`,`5. Recommended next decision: ${y.after.recommendedCommand}.`],citations:{jiraKeys:[f.jiraIssueKey],confluenceIds:[f.confluenceContractPageId,f.confluenceDpaPageId],teamworkGraphNodes:[f.vendorGraphNodeId,f.teamGraphNodeId]},data:{simulation:y}}}if(e==="inspect-vendor-overlap"){let D=typeof t.contractOrIssueKey=="string"?t.contractOrIssueKey:"RNW-2026-CRM-01",f=typeof t.maxDepth=="number"&&t.maxDepth===1?1:2,U=P(a,D),C=i[U.contractId]??[],y=$(C),k=T(U,C,y),A=O(U,k,f);return{ok:!0,tool:e,summary:`Teamwork Graph SaaS overlap for ${U.vendorName} (${U.contractId}): ${A.overlapCount} duplicate tool(s), $${A.totalRecoverableUsd.toLocaleString("en-US")}/yr total recoverable across ${A.affectedDepartments.length} department(s).`,reasoningTrace:[`1. Anchored graph traversal at ${U.vendorGraphNodeId} (${U.ownerTeamName}) at depth ${f}.`,`2. Inspected ${U.overlappingVendors.length} overlapping Teamwork Graph SaaS subscription(s) ($${A.duplicateSpendUsd.toLocaleString("en-US")}/yr duplicate spend).`,`3. Quantified ${k.idleSeats} idle paid seats ($${k.seatWasteUsd.toLocaleString("en-US")}/yr direct license waste).`,`4. Aggregated department owners: ${A.affectedDepartments.join(", ")}.`,`5. Built ${A.nodes.length}-node, ${A.edges.length}-edge governance topology.`],citations:{jiraKeys:[U.jiraIssueKey],confluenceIds:[U.confluenceContractPageId],teamworkGraphNodes:[U.vendorGraphNodeId,...U.overlappingVendors.map(V=>V.graphNodeId),...U.overlappingVendors.map(V=>V.teamGraphNodeId)]},data:{overlap:A,evaluation:k}}}let s=typeof t.contractOrIssueKey=="string"?t.contractOrIssueKey:"RNW-2026-CRM-01",o=P(a,s),c=typeof t.decisionCommand=="string"?t.decisionCommand.trim():"trigger_opt_out",g=Fe.includes(c)?c:"trigger_opt_out",l=i[o.contractId]??[],v=$(l),h=T(o,l,v),b=typeof t.actorId=="string"?t.actorId:"",m=typeof t.actorName=="string"?t.actorName:"",I=typeof t.actorRole=="string"?t.actorRole:"Procurement Lead",w=typeof t.rationale=="string"?t.rationale:"",u=me(o,h,l,{decisionCommand:g,actorId:b,actorName:m,actorRole:I,rationale:w,recordedAtUtc:d});if(!u.ok)return{ok:!1,tool:e,summary:u.error??"Decision dispatch rejected.",error:u.error,reasoningTrace:[`1. Evaluated ${o.contractId} (${o.jiraIssueKey}) before executing ${g}.`,`2. Checked requester separation of duties against ${o.requester.graphNodeId} and spend-tier quorum (${h.requiredQuorum}).`,`3. Rejected decision dispatch: ${u.error}`],citations:{jiraKeys:[o.jiraIssueKey],confluenceIds:[o.confluenceContractPageId],teamworkGraphNodes:[o.vendorGraphNodeId,o.requester.graphNodeId]},data:{evaluation:h,verification:u.verification}};i[o.contractId]=u.ledger;let x=u.ledger[u.ledger.length-1],R=T(o,u.ledger,u.verification);return{ok:!0,tool:e,summary:`Executed ${g} on ${o.contractId} (${o.jiraIssueKey}); sealed SHA-256 receipt #${x.seq} (${x.hash.slice(0,14)}...).`,reasoningTrace:[`1. Loaded ${o.contractId} (${o.jiraIssueKey}) and verified pre-conditions for ${g}.`,`2. Confirmed independent approver ${m} (${b}) distinct from requester ${o.requester.accountId}.`,`3. Bound spend governance metrics ($${o.annualSpendUsd.toLocaleString("en-US")}/yr, $${h.totalRecoverableWasteUsd.toLocaleString("en-US")}/yr waste).`,`4. Minted FIPS 180-4 SHA-256 receipt #${x.seq}: ${x.hash.slice(0,16)}...`,`5. Updated contract readiness score: ${R.readinessScore}/100 (${R.verdict}).`],citations:{jiraKeys:[o.jiraIssueKey],confluenceIds:[o.confluenceContractPageId,o.confluenceDpaPageId],teamworkGraphNodes:[o.vendorGraphNodeId,o.financeApprover.graphNodeId]},data:{receipt:x,ledger:u.ledger,verification:u.verification,evaluation:R}}}var se=class{constructor(){oe(this,"contracts",ve());oe(this,"receipts",pe(this.contracts))}getWorkspaceState(t){let n=P(this.contracts,t??"RNW-2026-CRM-01"),a={},i={},d={};for(let s of this.contracts){let o=this.receipts[s.contractId]??[],c=$(o),g=T(s,o,c);a[s.contractId]=g,i[s.contractId]=O(s,g,2),d[s.contractId]=c}return{mode:"standalone-demo",activeContractId:n.contractId,activeIssueKey:null,activeProjectKey:null,contracts:this.contracts,evaluations:a,overlapGraphs:i,receipts:this.receipts,ledgerVerifications:d}}},ie=null;function ke(){let e=globalThis;return!!(e.__bridge&&e.__bridge.callBridge)}async function be(){return ie||(ie=import("./out-FIMHHOLS.js")),ie}var F=new se,W=null;async function G(){if(W!==null)return W;try{if(!ke())return W=!1,!1;let e=await be(),t=await Promise.race([e.view.getContext(),new Promise(n=>setTimeout(()=>n(null),650))]);W=!!(t&&typeof t=="object")}catch{W=!1}return W}async function j(e,t){let a=await(await be()).invoke(e,t);return a&&typeof a=="object"&&"body"in a?a.body:a}async function K(e){if(await G())try{return await j("getWorkspaceState",{contractOrIssueKey:e})}catch{}return F.getWorkspaceState(e)}async function Se(e,t){if(await G())try{return await j("simulateSeatReclaim",{contractOrIssueKey:e,simulation:t})}catch{}let a=P(F.contracts,e),i=F.receipts[a.contractId]??[];return Y(a,t,i,$(i))}async function he(e,t){if(await G())try{return await j("runMcpTool",{tool:e,args:t})}catch{}return re(e,t,{contracts:F.contracts,receipts:F.receipts,nowIso:new Date().toISOString()})}async function Ue(e){if(await G())try{return await j("dispatchRenewalDecision",e)}catch{}let n=P(F.contracts,e.contractOrIssueKey),a=re("dispatch-renewal-decision",{contractOrIssueKey:n.contractId,decisionCommand:e.decisionCommand,actorId:e.actorId,actorName:e.actorName,actorRole:e.actorRole??"Procurement Lead",rationale:e.rationale},{contracts:F.contracts,receipts:F.receipts,nowIso:new Date().toISOString()}),i=F.receipts[n.contractId]??[];return{ok:a.ok,error:a.error,ledger:i,verification:$(i)}}async function le(e){if(await G())try{return await j("exportRenewalBrief",{contractOrIssueKey:e})}catch{}let n=P(F.contracts,e),a=F.receipts[n.contractId]??[],i=$(a),d=T(n,a,i),s=O(n,d,2);return{contractId:n.contractId,markdown:fe(n,d,s,a),adf:ge(n,d,s,a)}}var r={workspace:null,activeTab:"gates",selectedContractId:"RNW-2026-CRM-01",whatIfInput:{},whatIfResult:null,overlapDepth:2,selectedNodeId:null,mcpTool:"evaluate-renewal-gate",mcpResult:null,decisionCommand:"trigger_opt_out",actorId:"usr-proc-claire",rationale:"Verified 30/60/90-day opt-out window, idle seat reclamation, and independent Finance/Procurement quorum.",postJiraComment:!1,decisionFeedback:null,tamperDrillActive:!1,tamperedLedger:null,exportFormat:null,exportText:""};function p(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function E(e){return`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${{shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',layers:'<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',scale:'<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',sliders:'<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',network:'<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>',terminal:'<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',check:'<path d="M20 6 9 17l-5-5"/>',alert:'<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/>',rotate:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'}[e]}</svg>`}function q(e){return`$${Math.round(e).toLocaleString("en-US")}`}function Ie(e){return e==="PASS"?"badge-pass":e==="WARN"?"badge-warn":"badge-fail"}function Me(e){return e==="PASS"?"pass":e==="WARN"?"warn":"fail"}function ce(e){return e==="READY_TO_RENEW"?"badge-pass":e==="REVIEW_RECLAIM_SEATS"?"badge-warn":"badge-fail"}function xe(e){return e==="READY_TO_RENEW"?"Ready to renew":e==="REVIEW_RECLAIM_SEATS"?"Reclaim seats before sign-off":"Blocked \u2014 hold / opt out"}function Pe(){let e=r.workspace,t=e.contracts.find(i=>i.contractId===r.selectedContractId)??e.contracts[0],n=e.evaluations[t.contractId],a=e.receipts[t.contractId]??[];return{contract:t,evaluation:n,ledger:a}}function Te(e){let t=r.workspace,n=t.contracts.map(a=>`<option value="${p(a.contractId)}" ${a.contractId===e.contractId?"selected":""}>${p(a.jiraIssueKey)} \xB7 ${p(a.vendorName)} (${q(a.annualSpendUsd)})</option>`).join("");return`
    <header class="topbar">
      <div class="brand-group">
        <div class="brand-mark">${E("shield")}</div>
        <div>
          <div class="brand-title-row">
            <h1 class="brand-title">RenewalGuard Forge</h1>
            <span class="badge ${t.mode==="forge-live"?"badge-accent":"badge-neutral"}">
              ${t.mode==="forge-live"?"Forge Jira runtime":"Standalone governance desk"}
            </span>
          </div>
          <p class="brand-subtitle">SaaS renewal opt-out clock, license waste audit, and CFO quorum ledger</p>
        </div>
      </div>
      <div class="header-controls">
        <label class="field-label" for="contractSelect">Active renewal</label>
        <select id="contractSelect" class="contract-select tabular">${n}</select>
      </div>
    </header>
  `}function Be(){return`
    <nav class="tab-bar" aria-label="RenewalGuard sections">
      ${[{key:"gates",label:"Renewal gates & What-If",icon:"sliders"},{key:"overlap",label:"Teamwork Graph & overlap",icon:"network"},{key:"rovo",label:"Rovo MCP & SHA-256 ledger",icon:"terminal"}].map(t=>`<button type="button" class="tab-btn ${r.activeTab===t.key?"active":""}" data-tab="${t.key}">
              ${E(t.icon)}
              <span>${p(t.label)}</span>
            </button>`).join("")}
    </nav>
  `}function Le(e,t){let n=t.daysUntilOptOutDeadline<=0?`${Math.abs(t.daysUntilOptOutDeadline)}d overdue`:`${t.daysUntilOptOutDeadline}d left`,a=t.hardBlockers.length>0?`
      <div class="blocker-banner" role="alert">
        <div class="blocker-heading">
          ${E("alert")}
          <span>${t.hardBlockers.length} hard governance blocker${t.hardBlockers.length===1?"":"s"} active</span>
        </div>
        <ul class="blocker-list">
          ${t.hardBlockers.map(i=>`<li>${p(i)}</li>`).join("")}
        </ul>
      </div>
    `:"";return`
    <section class="overview-grid">
      <div class="card card-compact">
        <div class="brand-title-row">
          <span class="badge ${ce(t.verdict)}">${p(xe(t.verdict))}</span>
          <span class="badge badge-neutral mono">${p(e.jiraIssueKey)}</span>
          <span class="badge badge-neutral mono">${p(e.contractId)}</span>
        </div>
        <h2 class="dossier-title">${p(e.vendorName)}</h2>
        <div class="dossier-meta">
          <span>Owner: <strong>${p(e.ownerTeamName)}</strong></span>
          <span>Requester: <strong>${p(e.requester.displayName)}</strong></span>
          <span>Renewal: <strong class="tabular">${p(e.noticeSpec.renewalDateUtc.slice(0,10))}</strong></span>
          <span>Readiness: <strong class="tabular">${t.readinessScore}/100</strong></span>
        </div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Annual contract spend</div>
        <div class="stat-value tabular">${q(e.annualSpendUsd)}</div>
        <div class="stat-sub tabular">${e.noticeSpec.autoRenewTermMonths}-mo term \xB7 ${e.quorumSpec.spendTierLabel==="TIER_1_EXEC_100K"?"Tier-1 CFO":"Tier-2"}</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Recoverable annual waste</div>
        <div class="stat-value tabular ${t.totalRecoverableWasteUsd>25e3?"fail":t.totalRecoverableWasteUsd>0?"warn":"pass"}">${q(t.totalRecoverableWasteUsd)}</div>
        <div class="stat-sub tabular">${t.idleSeats} idle seats + ${e.overlappingVendors.filter(i=>!i.consolidated).length} overlap</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Opt-out notice clock</div>
        <div class="stat-value tabular ${t.autoRenewLocked?"fail":t.daysUntilOptOutDeadline<=14?"warn":"pass"}">${p(n)}</div>
        <div class="stat-sub tabular">${e.noticeSpec.noticeWindowDays}d notice \xB7 due ${e.noticeSpec.noticeDeadlineUtc.slice(0,10)}</div>
      </div>

      <div class="card card-compact">
        <div class="stat-label">Independent quorum</div>
        <div class="stat-value tabular ${t.independentApproverCount>=t.requiredQuorum?"pass":"accent"}">${t.independentApproverCount}/${t.requiredQuorum}</div>
        <div class="stat-sub">Solo requester blocked</div>
      </div>
    </section>
    ${a}
  `}function Oe(e){return e==="NOTICE_OPTOUT_CLOCK"?"clock":e==="LICENSE_WASTE_OVERLAP"?"layers":e==="LEGAL_SECURITY_SLA"?"scale":"lock"}function qe(e,t){let n=t.gates.map(s=>{let o=Math.round(s.score/s.weight*100);return`
        <article class="card gate-card">
          <div class="gate-top">
            <div class="gate-name">
              ${E(Oe(s.id))}
              <span>${p(s.title)}</span>
            </div>
            <span class="badge ${Ie(s.status)} tabular">${s.status} \xB7 ${s.score}/${s.weight}</span>
          </div>
          <div class="gate-score-row">
            <div class="progress-track">
              <div class="progress-fill ${Me(s.status)}" style="width: ${o}%"></div>
            </div>
          </div>
          <div class="gate-summary">${p(s.summary)}</div>
          <ul class="findings-list">
            ${s.findings.map(c=>`<li>${p(c)}</li>`).join("")}
          </ul>
          <div class="remediation-box">
            <strong>Next step:</strong> ${p(s.remediation)}
          </div>
        </article>
      `}).join(""),a=Math.max(0,e.licenseSpec.paidSeats-e.licenseSpec.activeSeats30d),i=r.whatIfResult,d=r.whatIfInput.reclaimIdleSeats??0;return`
    <div class="section-grid-2">
      ${n}
    </div>

    <section class="card" style="margin-top: 16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${E("sliders")}<span>Non-destructive seat reclamation &amp; contract What-If simulator</span></h3>
          <p class="section-desc">Test seat rightsizing, overlapping SaaS consolidation, opt-out filing, and quorum sign-offs before sealing a decision.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="runSimBtn" class="btn btn-primary btn-sm">Run What-If evaluation</button>
          <button type="button" id="resetSimBtn" class="btn btn-sm">${E("rotate")}<span>Reset</span></button>
        </div>
      </div>

      <div class="sim-grid">
        <div class="field-group">
          <label class="field-label" for="simReclaimSeats">Reclaim idle paid seats (0 to ${a} available)</label>
          <input id="simReclaimSeats" class="input-field tabular" type="number" min="0" max="${a}" value="${d}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="simSoc2Days">Refresh SOC2 Type II validity (days remaining)</label>
          <input id="simSoc2Days" class="input-field tabular" type="number" min="0" max="365" placeholder="e.g. 180" value="${r.whatIfInput.updateSoc2ExpiryDays??""}" />
        </div>
        <div class="field-group">
          <label class="field-label" for="simLiabilityPct">Negotiated liability-cap variance (%)</label>
          <input id="simLiabilityPct" class="input-field tabular" type="number" min="0" max="50" placeholder="e.g. 8" value="${r.whatIfInput.capLiabilityVariancePct??""}" />
        </div>
        <div class="field-group" style="justify-content: flex-end;">
          <label class="checkbox-row">
            <input type="checkbox" id="simOptOut" ${r.whatIfInput.submitOptOutNotice?"checked":""} />
            <span>File written auto-renewal opt-out notice</span>
          </label>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" id="simConsolidate" ${r.whatIfInput.consolidateOverlapVendor?"checked":""} />
          <span>Consolidate Teamwork Graph overlapping vendors</span>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" id="simAddQuorum" ${r.whatIfInput.addIndependentQuorumSignoff?"checked":""} />
          <span>Add independent Finance / Procurement quorum sign-off</span>
        </label>
      </div>

      ${i?`
        <div class="sim-compare">
          <div>
            <div class="stat-label">Readiness score delta</div>
            <div class="stat-value tabular ${i.scoreDelta>0?"pass":"accent"}">${i.before.readinessScore} -> ${i.after.readinessScore}/100</div>
            <div class="stat-sub tabular">${i.scoreDelta>=0?`+${i.scoreDelta}`:i.scoreDelta} points</div>
          </div>
          <div>
            <div class="stat-label">Projected verdict</div>
            <div style="margin-top: 8px;"><span class="badge ${ce(i.after.verdict)}">${p(xe(i.after.verdict))}</span></div>
            <div class="stat-sub mono" style="margin-top: 6px;">Recommended: ${p(i.after.recommendedCommand)}</div>
          </div>
          <div>
            <div class="stat-label">Annual spend recovered</div>
            <div class="stat-value tabular pass">${q(i.wasteSavedUsd)}/yr</div>
            <div class="stat-sub">${i.appliedActions.length} remediation(s) applied</div>
          </div>
        </div>
      `:""}
    </section>
  `}function We(e){return e==="PASS"?{fill:"#ECFDF5",stroke:"#15803D",badge:"#15803D"}:e==="WARN"?{fill:"#FFFBEB",stroke:"#B45309",badge:"#B45309"}:{fill:"#FEF2F2",stroke:"#B91C1C",badge:"#B91C1C"}}function Ve(e,t){let n=O(e,t,r.overlapDepth),a=n.nodes.find(l=>l.id===r.selectedNodeId)??n.nodes[1]??n.nodes[0],i=new Map(n.nodes.map(l=>[l.id,l])),d=164,s=52,o=n.edges.map(l=>{let v=i.get(l.from),h=i.get(l.to);if(!v||!h)return"";let b=v.x+d,m=v.y+s/2,I=h.x,w=h.y+s/2,u=Math.round((b+I)/2),x=Math.round((m+w)/2)-6,R=l.status==="PASS"?"#15803D":l.status==="WARN"?"#B45309":"#B91C1C";return`
        <g>
          <path d="M ${b} ${m} C ${u} ${m}, ${u} ${w}, ${I} ${w}" fill="none" stroke="${R}" stroke-width="1.5" stroke-opacity="0.7" />
          <rect x="${u-42}" y="${x-9}" width="84" height="16" rx="4" fill="#FFFFFF" stroke="#E5E2DA" />
          <text x="${u}" y="${x+2}" text-anchor="middle" font-size="10" font-family="IBM Plex Mono, monospace" fill="#57534E">${p(l.label)}</text>
        </g>
      `}).join(""),c=n.nodes.map(l=>{let v=We(l.status),h=a&&l.id===a.id,b=l.label.length>20?`${l.label.slice(0,18)}..`:l.label;return`
        <g class="graph-node" data-node-id="${p(l.id)}">
          <rect x="${l.x}" y="${l.y}" width="${d}" height="${s}" rx="8" fill="${v.fill}" stroke="${h?"#1D4ED8":v.stroke}" stroke-width="${h?"2.25":"1.25"}" />
          <text x="${l.x+10}" y="${l.y+20}" font-size="11" font-weight="600" font-family="IBM Plex Sans, sans-serif" fill="#1C1917">${p(b)}</text>
          <text x="${l.x+10}" y="${l.y+38}" font-size="10" font-family="IBM Plex Mono, monospace" fill="${v.badge}">${p(l.kind)} \xB7 ${l.status}</text>
        </g>
      `}).join(""),g=e.overlappingVendors.length===0?`<tr><td colspan="5" style="color:var(--ink-muted);">No duplicate SaaS subscriptions mapped in Teamwork Graph for ${p(e.vendorName)}.</td></tr>`:e.overlappingVendors.map(l=>`
          <tr>
            <td><strong>${p(l.vendorName)}</strong><div class="mono" style="color:var(--ink-muted);">${p(l.graphNodeId)}</div></td>
            <td>${p(l.department)}<div style="font-size:12px;color:var(--ink-muted);">Owner: ${p(l.ownerName)}</div></td>
            <td class="tabular">${l.activeUsers} users</td>
            <td class="tabular">${q(l.annualSpendUsd)}/yr</td>
            <td><span class="badge ${l.consolidated?"badge-pass":"badge-fail"}">${l.consolidated?"Consolidated":"Duplicate spend"}</span></td>
          </tr>
        `).join("");return`
    <div class="split-wide-left">
      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${E("network")}<span>Teamwork Graph SaaS ownership &amp; shadow-IT overlap</span></h3>
            <p class="section-desc">Click any node to inspect its Teamwork Graph URN, owning department, and recoverable spend.</p>
          </div>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-sm ${r.overlapDepth===1?"btn-primary":""}" data-depth="1">Depth 1</button>
            <button type="button" class="btn btn-sm ${r.overlapDepth===2?"btn-primary":""}" data-depth="2">Depth 2</button>
          </div>
        </div>
        <div class="svg-frame">
          <svg class="svg-canvas" viewBox="0 0 940 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Teamwork Graph SaaS overlap topology">
            ${o}
            ${c}
          </svg>
        </div>
      </section>

      <aside class="card">
        <div class="section-header">
          <h3 class="section-title">${E("file")}<span>Teamwork Graph node inspector</span></h3>
          <span class="badge ${Ie(a.status)}">${a.status}</span>
        </div>
        <div class="field-group">
          <div class="stat-label">Selected node</div>
          <div style="font-size:16px;font-weight:600;">${p(a.label)}</div>
          <div class="mono" style="color:var(--accent);">${p(a.id)}</div>
        </div>
        <div class="remediation-box" style="margin-top:12px;">
          ${p(a.meta)}
        </div>
        <div style="margin-top:16px; display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <div>
            <div class="stat-label">Idle seat waste</div>
            <div class="stat-value tabular" style="font-size:18px;">${q(n.seatWasteUsd)}/yr</div>
          </div>
          <div>
            <div class="stat-label">Duplicate SaaS</div>
            <div class="stat-value tabular" style="font-size:18px;">${q(n.duplicateSpendUsd)}/yr</div>
          </div>
        </div>
        <div style="margin-top:12px;">
          <div class="stat-label">Affected departments (${n.affectedDepartments.length})</div>
          <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
            ${n.affectedDepartments.map(l=>`<span class="badge badge-neutral">${p(l)}</span>`).join("")}
          </div>
        </div>
      </aside>
    </div>

    <section class="card" style="margin-top:16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${E("layers")}<span>Department SaaS overlap register</span></h3>
          <p class="section-desc">Cross-team subscriptions flagged by Teamwork Graph ownership edges.</p>
        </div>
        <span class="badge badge-neutral tabular">Total recoverable: ${q(n.totalRecoverableUsd)}/yr</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Overlapping vendor</th>
              <th>Department &amp; owner</th>
              <th>Active users</th>
              <th>Annual spend</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${g}
          </tbody>
        </table>
      </div>
    </section>
  `}function _e(e,t,n){let a=r.tamperDrillActive&&r.tamperedLedger?r.tamperedLedger:n,i=$(a),d=[{id:e.procurementLead.accountId,label:`${e.procurementLead.displayName} (${e.procurementLead.role})`},{id:e.financeApprover.accountId,label:`${e.financeApprover.displayName} (${e.financeApprover.role})`},{id:e.legalCounsel.accountId,label:`${e.legalCounsel.displayName} (${e.legalCounsel.role})`},{id:e.requester.accountId,label:`${e.requester.displayName} (Requester \u2014 blocked from solo approval)`}],s=[{value:"evaluate-renewal-gate",label:"evaluate-renewal-gate"},{value:"simulate-seat-reclaim",label:"simulate-seat-reclaim"},{value:"inspect-vendor-overlap",label:"inspect-vendor-overlap"},{value:"dispatch-renewal-decision",label:"dispatch-renewal-decision"}],o=a.length===0?`<div style="font-size:13px; color:var(--ink-muted);">No SHA-256 decision receipts sealed yet for ${p(e.contractId)}.</div>`:a.slice().reverse().map(c=>`
          <div class="receipt-item">
            <div class="receipt-head">
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                <span class="badge badge-neutral mono">#${c.seq}</span>
                <strong>${p(c.decisionCommand)}</strong>
                <span class="badge ${ce(c.verdict)}">${p(c.verdict)}</span>
              </div>
              <span class="mono" style="color:var(--ink-muted);">${p(c.recordedAtUtc)}</span>
            </div>
            <div style="font-size:13px; color:var(--ink-secondary);">${p(c.rationale)}</div>
            <div class="mono" style="color:var(--ink-muted); font-size:11px;">
              Actor: ${p(c.actorName)} (${p(c.actorRole)}) \xB7 SHA-256: ${p(c.hash.slice(0,28))}...
            </div>
          </div>
        `).join("");return`
    <div class="split-wide-left">
      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${E("terminal")}<span>Rovo Procurement Co-Pilot &amp; MCP server inspector</span></h3>
            <p class="section-desc">Execute Forge Rovo MCP tools with 5-step grounded reasoning traces and Jira/Confluence/Teamwork Graph citations.</p>
          </div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <select id="mcpToolSelect" class="select-field mono">
            ${s.map(c=>`<option value="${c.value}" ${r.mcpTool===c.value?"selected":""}>${c.label}</option>`).join("")}
          </select>
          <button type="button" id="runMcpBtn" class="btn btn-primary btn-sm">Invoke Rovo MCP tool</button>
        </div>

        ${r.mcpResult?`
          <div style="margin-top:14px;">
            <div class="feedback-bar ${r.mcpResult.ok?"ok":"err"}">
              ${p(r.mcpResult.summary)}
            </div>
            <div style="margin-top:12px;">
              <div class="stat-label">Grounded reasoning trace</div>
              <ol class="trace-list">
                ${r.mcpResult.reasoningTrace.map(c=>`<li>${p(c)}</li>`).join("")}
              </ol>
            </div>
            <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:6px;">
              ${r.mcpResult.citations.jiraKeys.map(c=>`<span class="badge badge-accent mono">${p(c)}</span>`).join("")}
              ${r.mcpResult.citations.confluenceIds.map(c=>`<span class="badge badge-neutral mono">${p(c)}</span>`).join("")}
              ${r.mcpResult.citations.teamworkGraphNodes.slice(0,4).map(c=>`<span class="badge badge-neutral mono">${p(c)}</span>`).join("")}
            </div>
            <pre class="code-block">${p(JSON.stringify(r.mcpResult.data,null,2).slice(0,2e3))}</pre>
          </div>
        `:'<div class="remediation-box" style="margin-top:12px;">Select any MCP tool above and click <strong>Invoke Rovo MCP tool</strong> to inspect live Forge output.</div>'}
      </section>

      <section class="card">
        <div class="section-header">
          <div>
            <h3 class="section-title">${E("lock")}<span>Seal governance decision (SHA-256)</span></h3>
            <p class="section-desc">Enforces spend-tier quorum (${t.independentApproverCount}/${t.requiredQuorum}) and blocks solo requester self-approval.</p>
          </div>
        </div>

        <div class="field-group">
          <label class="field-label" for="decisionCmdSelect">MCP decision command</label>
          <select id="decisionCmdSelect" class="select-field mono">
            <option value="trigger_opt_out" ${r.decisionCommand==="trigger_opt_out"?"selected":""}>trigger_opt_out</option>
            <option value="reclaim_idle_seats" ${r.decisionCommand==="reclaim_idle_seats"?"selected":""}>reclaim_idle_seats</option>
            <option value="approve_renewal" ${r.decisionCommand==="approve_renewal"?"selected":""}>approve_renewal</option>
          </select>
        </div>

        <div class="field-group" style="margin-top:10px;">
          <label class="field-label" for="actorSelect">Approver / operator</label>
          <select id="actorSelect" class="select-field">
            ${d.map(c=>`<option value="${p(c.id)}" ${r.actorId===c.id?"selected":""}>${p(c.label)}</option>`).join("")}
          </select>
        </div>

        <div class="field-group" style="margin-top:10px;">
          <label class="field-label" for="rationaleInput">Audit rationale</label>
          <textarea id="rationaleInput" class="textarea-field">${p(r.rationale)}</textarea>
        </div>

        <label class="checkbox-row" style="margin-top:10px;">
          <input type="checkbox" id="postJiraCheck" ${r.postJiraComment?"checked":""} />
          <span>Post Jira ADF v1 summary comment on ${p(e.jiraIssueKey)}</span>
        </label>

        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" id="dispatchDecisionBtn" class="btn btn-primary btn-sm">Seal SHA-256 receipt</button>
          <button type="button" id="exportMdBtn" class="btn btn-sm">Export Markdown</button>
          <button type="button" id="exportAdfBtn" class="btn btn-sm">Export Jira ADF v1</button>
        </div>

        ${r.decisionFeedback?`<div class="feedback-bar ${r.decisionFeedback.ok?"ok":"err"}">${p(r.decisionFeedback.text)}</div>`:""}

        ${r.exportFormat?`<pre class="code-block">${p(r.exportText)}</pre>`:""}
      </section>
    </div>

    <section class="card" style="margin-top:16px;">
      <div class="section-header">
        <div>
          <h3 class="section-title">${E("check")}<span>FIPS 180-4 SHA-256 decision receipt ledger</span></h3>
          <p class="section-desc">${p(i.reason)}</p>
        </div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span class="badge ${i.valid?"badge-pass":"badge-fail"}">
            ${i.valid?"Chain verified":`Tamper detected at #${i.brokenAtSeq??"?"}`}
          </span>
          ${r.tamperDrillActive?'<button type="button" id="restoreLedgerBtn" class="btn btn-sm">Restore untampered ledger</button>':'<button type="button" id="tamperDrillBtn" class="btn btn-danger btn-sm">Run tamper detection drill</button>'}
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:8px;">
        ${o}
      </div>
    </section>
  `}function N(){let e=document.getElementById("app");if(!e||!r.workspace)return;let{contract:t,evaluation:n,ledger:a}=Pe(),i="";r.activeTab==="gates"?i=qe(t,n):r.activeTab==="overlap"?i=Ve(t,n):i=_e(t,n,a),e.innerHTML=`
    <div class="app-shell">
      ${Te(t)}
      ${Be()}
      ${Le(t,n)}
      ${i}
      <footer class="app-footer">
        <span>RenewalGuard Forge \xB7 Atlassian Forge Custom UI + Rovo Agent + MCP Server + Teamwork Graph</span>
        <span class="mono">Contract ${p(t.contractId)} \xB7 ${p(t.confluenceContractPageId)}</span>
      </footer>
    </div>
  `,Ge(t)}function we(e,t){let a=[e.procurementLead,e.financeApprover,e.legalCounsel,e.requester].find(i=>i.accountId===t)??e.procurementLead;return{actorName:a.displayName,actorRole:a.role}}function Ge(e){let t=document.getElementById("contractSelect");t?.addEventListener("change",async()=>{r.selectedContractId=t.value,r.whatIfInput={},r.whatIfResult=null,r.selectedNodeId=null,r.mcpResult=null,r.decisionFeedback=null,r.tamperDrillActive=!1,r.tamperedLedger=null,r.exportFormat=null,r.workspace=await K(r.selectedContractId),N()}),document.querySelectorAll("[data-tab]").forEach(o=>{o.addEventListener("click",()=>{r.activeTab=o.dataset.tab,N()})}),document.getElementById("runSimBtn")?.addEventListener("click",async()=>{let o=document.getElementById("simReclaimSeats")?.value,c=document.getElementById("simSoc2Days")?.value,g=document.getElementById("simLiabilityPct")?.value,l={reclaimIdleSeats:o&&Number(o)>0?Number(o):void 0,updateSoc2ExpiryDays:c&&Number(c)>0?Number(c):void 0,capLiabilityVariancePct:g!==void 0&&g!==""?Number(g):void 0,submitOptOutNotice:!!document.getElementById("simOptOut")?.checked,consolidateOverlapVendor:!!document.getElementById("simConsolidate")?.checked,addIndependentQuorumSignoff:!!document.getElementById("simAddQuorum")?.checked};r.whatIfInput=l,r.whatIfResult=await Se(e.contractId,l),N()}),document.getElementById("resetSimBtn")?.addEventListener("click",()=>{r.whatIfInput={},r.whatIfResult=null,N()}),document.querySelectorAll("[data-depth]").forEach(o=>{o.addEventListener("click",()=>{r.overlapDepth=o.dataset.depth==="1"?1:2,N()})}),document.querySelectorAll("[data-node-id]").forEach(o=>{o.addEventListener("click",()=>{r.selectedNodeId=o.dataset.nodeId??null,N()})});let n=document.getElementById("mcpToolSelect");n?.addEventListener("change",()=>{r.mcpTool=n.value}),document.getElementById("runMcpBtn")?.addEventListener("click",async()=>{let o={contractOrIssueKey:e.contractId};if(r.mcpTool==="simulate-seat-reclaim")o.reclaimIdleSeats=Math.max(0,e.licenseSpec.paidSeats-e.licenseSpec.activeSeats30d),o.consolidateOverlapVendor=!0,o.submitOptOutNotice=!0;else if(r.mcpTool==="inspect-vendor-overlap")o.maxDepth=r.overlapDepth;else if(r.mcpTool==="dispatch-renewal-decision"){let c=we(e,r.actorId);o.decisionCommand=r.decisionCommand,o.actorId=r.actorId,o.actorName=c.actorName,o.actorRole=c.actorRole,o.rationale=r.rationale}r.mcpResult=await he(r.mcpTool,o),r.workspace=await K(e.contractId),N()});let a=document.getElementById("decisionCmdSelect");a?.addEventListener("change",()=>{r.decisionCommand=a.value});let i=document.getElementById("actorSelect");i?.addEventListener("change",()=>{r.actorId=i.value});let d=document.getElementById("rationaleInput");d?.addEventListener("input",()=>{r.rationale=d.value});let s=document.getElementById("postJiraCheck");s?.addEventListener("change",()=>{r.postJiraComment=s.checked}),document.getElementById("dispatchDecisionBtn")?.addEventListener("click",async()=>{let o=we(e,r.actorId),c=await Ue({contractOrIssueKey:e.contractId,decisionCommand:r.decisionCommand,actorId:r.actorId,actorName:o.actorName,actorRole:o.actorRole,rationale:r.rationale,postJiraComment:r.postJiraComment});c.ok?(r.decisionFeedback={ok:!0,text:`Sealed receipt #${c.ledger.length} (${r.decisionCommand}) \u2014 SHA-256 ${c.verification.latestHash.slice(0,16)}...`},r.tamperDrillActive=!1,r.tamperedLedger=null,r.workspace=await K(e.contractId)):r.decisionFeedback={ok:!1,text:c.error??"Decision dispatch rejected by governance policy."},N()}),document.getElementById("exportMdBtn")?.addEventListener("click",async()=>{let o=await le(e.contractId);r.exportFormat="markdown",r.exportText=o.markdown,N()}),document.getElementById("exportAdfBtn")?.addEventListener("click",async()=>{let o=await le(e.contractId);r.exportFormat="adf",r.exportText=JSON.stringify(o.adf,null,2),N()}),document.getElementById("tamperDrillBtn")?.addEventListener("click",()=>{let o=r.workspace?.receipts[e.contractId]??[];o.length===0?r.decisionFeedback={ok:!1,text:"Seal at least 1 receipt before running the tamper detection drill."}:(r.tamperDrillActive=!0,r.tamperedLedger=ue(o)),N()}),document.getElementById("restoreLedgerBtn")?.addEventListener("click",()=>{r.tamperDrillActive=!1,r.tamperedLedger=null,N()})}async function je(){r.workspace=await K(r.selectedContractId),r.selectedContractId=r.workspace.activeContractId,N()}je();
