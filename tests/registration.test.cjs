// Run from the project root with node --test tests/registration.test.cjs
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const vm = require("node:vm");
const server = readFileSync("apps-script/Registration.gs", "utf8");
const browser = readFileSync("func.js", "utf8");
const sample = {name:" TEST ", phone:"+84 300 000 000", email:"", address:"TEST", level:"Đại học"};

function fixture() {
  const state = {
    headers:["FullName","Phone","Email","Address","SubmitDate","TrainingSystem"],
    props:{SHEET_ID:"test", SHEET_NAME:"DataSheet1", NOTIFY_TO:"staff@example.invalid"},
    rows:[], messages:[], events:[], now:1800000000000, locked:false
  };
  const sheet = {
    getLastRow: () => state.rows.length + 1,
    getSheetId: () => 17,
    getMaxRows: () => 1000,
    getRange(row, col, height, width) {
      return {
        getDisplayValues() { return [state.headers]; },
        setNumberFormat(format) { state.format = [row,col,format]; },
        setValues([values]) {
          state.events.push("write");
          state.range = [row,col,height,width];
          state.rows.push(Array.from(values));
        }
      };
    }
  };
  const services = {
    Date:class extends Date { static now() { return state.now; } },
    console:{info(){},warn(){}},
    ContentService:{MimeType:{JSON:"json"}, createTextOutput:json=>({setMimeType:()=>JSON.parse(json)})},
    SpreadsheetApp:{
      openById:()=>({getSheetByName:name=>name==="DataSheet1" ? sheet : null}),
      flush(){state.events.push("flush"); if(state.flushFails) throw Error("mock");}
    },
    PropertiesService:{getScriptProperties:()=>({
      getProperties:()=>({...state.props}),
      setProperty(k,v){state.props[k]=v;}
    })},
    LockService:{getScriptLock:()=>({
      tryLock:()=>!state.locked, releaseLock:()=>state.events.push("unlock")
    })},
    Utilities:{
      formatDate:(date,zone,pattern)=>{
        state.formatted={date,zone,pattern};
        return "08:15:10 ngày 26/12/2026";
      },
      Charset:{UTF_8:"UTF-8"}, DigestAlgorithm:{SHA_256:"sha256"},
      computeDigest:(algorithm,value)=>createHash(algorithm).update(value).digest(),
      base64EncodeWebSafe:bytes=>bytes.toString("base64url")
    },
    MailApp:{
      getRemainingDailyQuota:()=>50,
      sendEmail(message){
        state.events.push("mail");
        if(state.mailFails) throw Error("mock");
        state.messages.push(message);
      }
    }
  };
  vm.createContext(services);
  vm.runInContext(server,services);
  state.restart = () => vm.runInNewContext(server + "\ndoPost", {...services});
  state.check = services.checkRegistrationSetup;
  state.raw = body=>services.doPost({postData:{contents:body}});
  state.send = (edit={})=>state.raw(JSON.stringify({...sample,...edit}));
  return state;
}

test("setup reads headers only, no mail or writes",()=>{
  const f=fixture();
  f.check();
  f.headers[5]="";
  assert.throws(f.check);
  assert.equal(f.send().status,"error");
  f.headers[5]="TrainingSystem";
  f.headers[0]="Họ tên";
  assert.equal(f.send().status,"error");
  f.props.SHEET_NAME="unknown";
  assert.equal(f.send().status,"error");
  assert.equal(f.rows.length+f.messages.length,0);
});

test("invalid requests never write or send",()=>{
  const f=fixture();
  for(const raw of [null,"","{","null","x".repeat(4097)]) assert.equal(f.raw(raw).status,"error");
  for(const edit of [{name:" "},{address:" "},{level:"invalid"},{phone:300000000},
    {name:"x".repeat(101)},{phone:"0123"},{extra:1},{email:"a@b..c"},{address:"=\n1"}]){
    assert.equal(f.send(edit).status,"error");
  }
  assert.equal(f.rows.length+f.messages.length,0);
});

test("frontend and server agree on email syntax",()=>{
  const check = code=>vm.runInNewContext(code.slice(code.indexOf("function validEmail"),code.indexOf("\n}",code.indexOf("function validEmail"))+2)
    + (code===server ? "\nvalidEmail_" : "\nvalidEmail"));
  for(const validate of [check(browser),check(server)]){
    for(const value of ["a@b..c","a@b","a..b@test.invalid","a@-b.c","a @b.c","a@b-.c"]) assert.equal(validate(value),false);
    assert.equal(validate("test.user+1@example.invalid"),true);
  }
});

test("A-F, leading zero, timestamp, formula protection, summary mail after flush",()=>{
  const f=fixture();
  const result=f.send({name:"=TEST",address:"<b>TEST</b>",level:"Liên thông"});
  assert.equal(result.saved,true);
  assert.equal(result.notificationSent,true);
  assert.deepEqual(f.format,[2,2,"@"]);
  assert.deepEqual(f.range,[2,1,1,6]);
  assert.deepEqual(f.rows[0].slice(0,4),["'=TEST","0300000000","","<b>TEST</b>"]);
  assert.ok(f.rows[0][4] instanceof Date);
  assert.equal(f.rows[0][5],"Liên thông");
  assert.deepEqual(f.events,["write","flush","unlock","mail"]);
  assert.equal(f.messages[0].to,f.props.NOTIFY_TO);
  assert.doesNotMatch(JSON.stringify(f.messages[0]),/TEST|0300000000/);
  assert.doesNotMatch(JSON.stringify(f.props),/TEST|0300000000/);
});

test("duplicate across executions, then expires after five minutes",()=>{
  const f=fixture();
  assert.equal(f.send().saved,true);
  f.now+=299999;
  const post=f.restart();
  assert.equal(post({postData:{contents:JSON.stringify({...sample,phone:"0300000000"})}}).saved,true);
  assert.equal(f.rows.length,1);
  assert.equal(f.messages.length,1);
  f.now+=1;
  assert.equal(f.send().saved,true);
  assert.equal(f.rows.length,2);
});

test("uncertain flush blocks blind retry and mail",()=>{
  const f=fixture();
  f.flushFails=true;
  assert.equal(f.send().status,"unknown");
  f.flushFails=false;
  assert.equal(f.send().status,"unknown");
  assert.equal(f.rows.length,1);
  assert.equal(f.messages.length,0);
});

test("lock contention and email failure are distinct from failed writes",()=>{
  const f=fixture();
  f.locked=true;
  assert.equal(f.send().status,"unknown");
  assert.equal(f.rows.length,0);
  f.locked=false;
  f.mailFails=true;
  const result=f.send({level:"Từ xa"});
  assert.equal(result.saved,true);
  assert.equal(result.notificationSent,false);
  assert.equal(f.rows.length,1);
});

test("30 per minute, previous saved response remains available",()=>{
  const f=fixture();
  for(let i=0;i<30;i++) assert.equal(f.send({name:"test"+i}).saved,true);
  assert.equal(f.send().status,"error");
  assert.equal(f.send({name:"test0"}).saved,true);
  assert.equal(f.rows.length,30);
  f.now+=60000;
  assert.equal(f.send().saved,true);
});

test("summary mail links to the saved row and uses the saved time",()=>{
  const f=fixture();
  f.props.DETAILS_TO="previous@example.invalid";
  assert.throws(f.check);
  f.send({email:"candidate@example.invalid",level:"Từ xa"});
  const m=f.messages[0];
  assert.equal(m.to,f.props.NOTIFY_TO);
  assert.equal(m.subject,"TDU – Đăng ký tư vấn mới");
  assert.equal(f.formatted.date,f.rows[0][4]);
  assert.equal(f.formatted.zone,"Asia/Ho_Chi_Minh");
  for (const content of [m.body,m.htmlBody]){
    assert.match(content,/Từ xa/);
    assert.match(content,/08:15:10/);
    assert.match(content,/gid=17&(amp;)?range=A2:F2/);
    assert.doesNotMatch(content,/candidate@|0300000000|TEST/);
  }
});

test("approved detail mail escapes HTML and handles absent email for all levels",()=>{
  const f=fixture();
  f.props.DETAILS_TO=f.props.NOTIFY_TO;
  f.check();
  for (const level of ["Đại học","Liên thông","Từ xa"]){
    const email=level==="Đại học"?"test+1@example.invalid":"";
    assert.equal(f.send({level,name:"T & <b>TEST</b>",address:"Hải Phòng",email}).notificationSent,true);
    const m=f.messages.at(-1);
    assert.match(m.htmlBody,/T &amp; &lt;b&gt;TEST&lt;\/b&gt;/);
    assert.doesNotMatch(m.htmlBody,/<b>TEST/);
    assert.doesNotMatch(m.subject,/TEST|0300000000/);
    for(const value of [level,"Hải Phòng","0300000000",email||"Không cung cấp"]){
      assert.ok(m.body.includes(value) && m.htmlBody.includes(value));
    }
    assert.ok(m.body.includes("range=A"+(f.rows.length+1)+":F"+(f.rows.length+1)));
  }
});
