import test, { after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { pool } from "../apps/api/src/db/pool.js";
import { libraryModules, youtubeId } from "../apps/api/src/services/library-catalog.js";
import { moduleNotes, topicOf } from "../apps/api/src/services/notes/index.js";
import { parseNotes } from "../apps/api/src/services/notes/parse.js";
import { grammarLessons, grammarModules } from "../apps/api/src/services/grammar/index.js";
import { parseLessons } from "../apps/api/src/services/grammar/parse.js";
import { dictationWords, isCorrect, testWords } from "../apps/web/lib/dictation-words.js";
after(()=>pool.end());
const base=process.env.E2E_BASE_URL??"http://localhost:4000";
test("all library modules have unique valid YouTube lessons and original notes",()=>{
  assert.equal(libraryModules.length,11);assert.equal(new Set(libraryModules.map(m=>m.slug)).size,11);
  for(const module of libraryModules){assert.ok(module.notes.length>=4);assert.ok(module.videos.length>=5);assert.equal(new Set(module.videos.map(v=>v.id)).size,module.videos.length);for(const video of module.videos){assert.equal(youtubeId(`https://www.youtube.com/watch?v=${video.id}`),video.id);assert.ok(video.title&&video.channel&&video.topic);}}
});
test("no lesson or earlier note is lost, and every lesson sits under a real note topic",()=>{
  const counts=[30,38,50,66,37,39,27,28,28,20,16];
  libraryModules.forEach((module,i)=>{
    assert.ok(module.videos.length>=counts[i],`${module.slug} lost lessons`);
    assert.ok(module.notesBengali!.length>=4&&module.noteSections!.length>=3,module.slug);
    const numbers=moduleNotes[module.slug].topics.map(t=>t.number);
    for(const video of module.videos)assert.ok(numbers.includes(topicOf(module.slug,video.id)),`${module.slug} ${video.id} has no topic`);
  });
});
test("every note topic has both languages, mistakes, practice with matching answers and a key point",()=>{
  const topics=Object.values(moduleNotes).flatMap(m=>m.topics);assert.equal(topics.length,103);
  for(const topic of topics){
    const items=(type:string)=>topic.blocks.flatMap(b=>b.type===type&&"items" in b?b.items:[]);
    assert.ok(items("mistakes").length>0,topic.title.en);assert.ok(items("questions").length>0,topic.title.en);
    assert.equal(items("questions").length,items("answers").length,topic.title.en);
    assert.equal(topic.blocks.at(-1)!.type,"key",topic.title.en);
    for(const block of topic.blocks)if(block.type==="text"||block.type==="key"){assert.match(block.text.bn,/[\u0980-\u09FF]/,block.text.en);assert.doesNotMatch(block.text.en,/[\u0980-\u09FF]/);}
  }
  assert.throws(()=>parseNotes("= One || এক\n| a | b\n| c",1,"Beginner"),/cells/);
});
test("YouTube parser rejects misleading domains and unsupported URLs",()=>{
  assert.equal(youtubeId("https://youtu.be/j16s7ay3Bsw?t=20"),"j16s7ay3Bsw");assert.equal(youtubeId("https://www.youtube-nocookie.com/embed/j16s7ay3Bsw"),"j16s7ay3Bsw");
  for(const url of ["https://youtube.com.evil.test/watch?v=j16s7ay3Bsw","https://evil.test/youtube.com?v=j16s7ay3Bsw","http://www.youtube.com/watch?v=j16s7ay3Bsw","https://youtube.com/watch?v=example","not-a-url"])assert.equal(youtubeId(url),null);
});
test("library progress, private notes, leaderboard and typing persist with authentication",async()=>{
  const users:string[]=[];
  const call=(path:string,cookie="",method="GET",body?:unknown)=>fetch(`${base}${path}`,{method,headers:{"Content-Type":"application/json",...(cookie?{Cookie:cookie}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  async function account(){const response=await call("/api/auth/register","","POST",{name:"Disposable Library QA",email:`library-qa-${randomUUID()}@example.test`,password:randomUUID()});assert.equal(response.status,201);const data=await response.json() as {user:{id:string}};users.push(data.user.id);return response.headers.get("set-cookie")!.split(";")[0];}
  try{
    assert.equal((await call("/api/library")).status,401);
    const a=await account(),b=await account();const initial=await (await call("/api/library",a)).json() as {modules:typeof libraryModules;progress:unknown[];notes:unknown[]};assert.equal(initial.modules.length,11);assert.equal(initial.progress.length,0);
    const topics=await (await call("/api/library/01-listening/topics",a)).json() as {topics:{number:string}[]};assert.equal(topics.topics.length,12);assert.equal(topics.topics[0].number,"1.1");
    assert.equal((await call("/api/library/toString/topics",a)).status,404);assert.equal((await call("/api/library/01-listening/topics")).status,401);
    assert.equal((await call("/api/library/00-introduction/progress/j16s7ay3Bsw",a,"PUT",{completed:true})).status,200);
    assert.equal((await call("/api/library/00-introduction/progress/j16s7ay3Bsw",a,"PUT",{completed:true})).status,200);
    const after=await (await call("/api/library",a)).json() as {progress:{completed:boolean}[]};assert.equal(after.progress.length,1);assert.equal(after.progress[0].completed,true);
    assert.equal((await call("/api/library/00-introduction/progress/invalid",a,"PUT",{completed:true})).status,404);
    assert.equal((await call("/api/library/00-introduction/progress/j16s7ay3Bsw",a,"PUT",{completed:"true"})).status,400);
    assert.equal((await call("/api/library/00-introduction/notes",a,"PUT",{note:"Private QA note"})).status,200);
    const isolated=await (await call("/api/library",b)).json() as {progress:unknown[];notes:unknown[]};assert.equal(isolated.progress.length,0);assert.equal(isolated.notes.length,0);
    const own=await (await call("/api/library",a)).json() as {notes:{note:string}[]};assert.equal(own.notes[0].note,"Private QA note");
    const activity=await (await call("/api/library/activity",a)).json() as {activity:{date:string}[]};assert.equal(activity.activity.length,1);
    const board=await (await call("/api/tools/leaderboard",a)).json() as {settings:{visible:boolean}};assert.equal(board.settings.visible,false);
    assert.equal((await call("/api/tools/leaderboard",a,"PUT",{displayName:"Disposable QA alias",visible:true})).status,200);
    const joined=await (await call("/api/tools/leaderboard",b)).json() as {entries:{displayName:string;points:number}[]};assert.equal(joined.entries.find(x=>x.displayName==="Disposable QA alias")?.points,10);
    assert.equal((await call("/api/tools/typing",a,"POST",{wpm:40,accuracy:97.5})).status,201);
    const typing=await (await call("/api/tools/typing",a)).json() as {results:{wpm:number}[]};assert.equal(typing.results[0].wpm,40);
    assert.equal((await call("/api/tools/typing",a,"POST",{wpm:-1,accuracy:110})).status,400);
    assert.equal((await call("/api/library/00-introduction/progress/j16s7ay3Bsw",a,"PUT",{completed:false})).status,200);
    assert.equal((await call("/api/tools/leaderboard",a,"PUT",{displayName:"Disposable QA alias",visible:false})).status,200);
  }finally{for(const id of users)await pool.query("DELETE FROM users WHERE id=$1 AND email LIKE 'library-qa-%@example.test'",[id]);}
});
test("dictation words are complete, unique and split into three levels, and results stay private",async()=>{
  assert.equal(new Set(dictationWords.map(w=>w.word)).size,dictationWords.length);
  for(const level of ["easy","medium","hard"])assert.ok(dictationWords.filter(w=>w.level===level).length>=40,level);
  for(const w of dictationWords){assert.match(w.bangla,/[\u0980-\u09FF]/,w.word);assert.ok(w.meaning&&w.example.toLowerCase().includes(w.word.toLowerCase()),w.word);}
  assert.equal(testWords().length,20);
  const centre=dictationWords.find(w=>w.word==="centre")!;assert.ok(isCorrect(centre," Center "));assert.ok(!isCorrect(centre,"centr"));assert.ok(!isCorrect(centre,""));
  const users:string[]=[];
  const call=(cookie:string,body?:unknown)=>fetch(`${base}/api/tools/dictation`,{method:body?"POST":"GET",headers:{"Content-Type":"application/json",...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
  async function account(){const r=await fetch(`${base}/api/auth/register`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Dictation QA",email:`dictation-${randomUUID()}@example.test`,password:randomUUID()})});users.push((await r.json() as {user:{id:string}}).user.id);return r.headers.get("set-cookie")!.split(";")[0];}
  try{
    assert.equal((await call("")).status,401);const a=await account(),b=await account();
    assert.equal((await call(a,{mode:"test",level:"mixed",score:17,total:20})).status,201);
    assert.equal((await call(a,{mode:"test",level:"mixed",score:21,total:20})).status,400);
    const mine=await (await call(a)).json() as {results:{score:number}[]},theirs=await (await call(b)).json() as {results:unknown[]};
    assert.deepEqual(mine.results.map(r=>r.score),[17]);assert.equal(theirs.results.length,0);
  }finally{await pool.query("DELETE FROM users WHERE id=ANY($1::uuid[])",[users]);}
});
test("the grammar course has 52 complete lessons in both languages and saves private progress",async()=>{
  // A short formula such as "make + object + adjective।" has Bangla punctuation only.
  const bangla=/[\u0980-\u09FF\u0964]/;
  assert.equal(grammarModules.length,13);for(const m of grammarModules)assert.equal(m.lessons.length,4,m.title.en);
  assert.equal(new Set(grammarLessons.map(l=>l.slug)).size,52);
  for(const lesson of grammarLessons){
    assert.equal(lesson.outcomes.length,3,lesson.slug);assert.equal(lesson.corrections.length,3,lesson.slug);assert.equal(lesson.practice.length,4,lesson.slug);assert.ok(lesson.uses.length>=2,lesson.slug);
    assert.equal(lesson.blocks.at(-1)!.type,"key",lesson.slug);
    const texts=[lesson.description,lesson.guidance,lesson.examiner,lesson.writing,...lesson.outcomes,...lesson.uses,...lesson.corrections.map(c=>c.why),...lesson.practice.map(q=>q.why)];
    for(const text of texts){assert.match(text.bn,bangla,`${lesson.slug}: ${text.en}`);if(text!==lesson.guidance)assert.doesNotMatch(text.en,bangla,lesson.slug);}
  }
  const [parsed]=parseLessons("= a || A || ক || Core || 10\nD d || ঘ\nG g || ঘ\nF f || ঘ\nW w || ঘ\nP Pick ____ | yes | no | maybe || why || কেন\nK k || ঘ");
  assert.equal(parsed.practice[0].options[parsed.practice[0].correct],"yes");
  assert.throws(()=>parseLessons("= a || A || ক || Core || 10\nP Pick | yes | yes | no || why || কেন"),/different answers/);
  const places=grammarLessons.flatMap(l=>l.practice.map(q=>q.correct));for(const place of [0,1,2])assert.ok(places.filter(p=>p===place).length>40,`answers sit in place ${place} too rarely`);
  const users:string[]=[];
  const call=(path:string,cookie:string,body?:unknown)=>fetch(`${base}/api/grammar${path}`,{method:body?"PUT":"GET",headers:{"Content-Type":"application/json",...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});
  async function account(){const r=await fetch(`${base}/api/auth/register`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Grammar QA",email:`grammar-${randomUUID()}@example.test`,password:randomUUID()})});users.push((await r.json() as {user:{id:string}}).user.id);return r.headers.get("set-cookie")!.split(";")[0];}
  try{
    assert.equal((await call("","")).status,401);const a=await account(),b=await account(),slug=grammarLessons[0].slug;
    assert.equal((await call(`/${slug}`,a)).status,200);assert.equal((await call("/nothing-here",a)).status,404);
    assert.equal((await call(`/${slug}/progress`,a,{score:3})).status,200);assert.equal((await call(`/${slug}/progress`,a,{completed:true})).status,200);assert.equal((await call(`/${slug}/progress`,a,{score:1})).status,200);
    for(const bad of [{score:5},{score:-1},{completed:"yes"},{}])assert.equal((await call(`/${slug}/progress`,a,bad)).status,400);
    assert.equal((await call("/nothing-here/progress",a,{completed:true})).status,404);
    const mine=await (await call("",a)).json() as {modules:unknown[];progress:unknown[]},theirs=await (await call("",b)).json() as {progress:unknown[]};
    assert.equal(mine.modules.length,13);assert.deepEqual(mine.progress,[{slug,completed:true,bestScore:3}]);assert.equal(theirs.progress.length,0);
  }finally{await pool.query("DELETE FROM users WHERE id=ANY($1::uuid[])",[users]);}
});
