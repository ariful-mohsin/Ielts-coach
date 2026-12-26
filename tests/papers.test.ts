import test from "node:test";
import assert from "node:assert/strict";
import {estimatedBand,groupsFor,mark,matches,optionLabel,papers,sectionMinutes} from "../apps/api/src/services/mock-paper.js";
import {assignedPart,buildRoadmapDay} from "../apps/api/src/services/roadmap.js";
import {countStudyDays,goalCheck,overallBand} from "../apps/api/src/services/plan-insight.js";
const verdicts={tfng:["TRUE","FALSE","NOT GIVEN"],ynng:["YES","NO","NOT GIVEN"]};
test("every paper has 40 answerable listening and reading questions with real evidence",()=>{
  assert.equal(new Set(papers.map(p=>p.id)).size,papers.length);
  for(const paper of papers){
    for(const parts of [paper.listening,paper.reading]){
      assert.equal(parts.flatMap(p=>p.blocks.flatMap(b=>b.questions)).length,40,paper.id);
      for(const part of parts)for(const block of part.blocks)for(const q of block.questions){
        const where=`${paper.id} / ${part.title} / ${q.q}`;
        assert.ok(q.ev&&part.text.includes(q.ev),"evidence is not in the text: "+where);
        const options=q.options??block.options;
        if(block.type==="gap"){
          assert.ok(q.key.split("|").every(k=>k.trim()&&k===k.trim()),where);
          assert.ok(q.key.split("|").some(k=>part.text.toLowerCase().includes(k.toLowerCase())),"no accepted answer is in the text: "+where);
        }else if(block.type==="tfng"||block.type==="ynng")assert.ok(verdicts[block.type].includes(q.key),where);
        else assert.ok(options?.some((_,i)=>optionLabel(block.type,i)===q.key),"key is not an option: "+where);
      }
    }
    assert.equal(paper.listening.length,4);assert.equal(paper.reading.length,3);assert.equal(paper.speaking.length,3);
    for(const s of [paper.writing.academic,paper.writing.general].map(t=>t.visual))if(s)assert.ok(s.series.every(x=>x.values.length===s.columns.length));
  }
});
test("learners never receive keys, and a perfect script scores 40",()=>{
  for(const paper of papers)for(const stage of [0,1]){
    const exam={edition:paper.id,module:"academic",kind:"skill",options:{skill:stage}},groups=groupsFor(stage,exam);
    assert.doesNotMatch(JSON.stringify(groups),/"(key|ev)":/);
    const parts=stage?paper.reading:paper.listening,keys=parts.flatMap(p=>p.blocks.flatMap(b=>b.questions.map(q=>q.key.split("|").at(-1)!)));
    const ids=groups.flatMap(g=>g.blocks.flatMap(b=>b.questions.map(q=>q.id)));
    assert.equal(new Set(ids).size,40);
    assert.equal(mark(stage,Object.fromEntries(ids.map((id,i)=>[id,keys[i]])),exam).filter(x=>x.correct).length,40);
    assert.equal(mark(stage,{},exam).filter(x=>x.correct).length,0);
  }
});
test("marking ignores case and spacing but not spelling",()=>{
  assert.ok(matches("car park|parking lot"," Parking  Lot "));assert.ok(!matches("library","libary"));assert.ok(!matches("library"," "));
});
test("bands are estimated only for complete sections",()=>{
  assert.equal(estimatedBand(1,30,40),7);assert.equal(estimatedBand(0,23,40),6);assert.equal(estimatedBand(1,40,40),9);
  assert.equal(estimatedBand(1,2,40),null);assert.equal(estimatedBand(1,13,13),null);
  assert.equal(overallBand([6.5,6.5,5,7]),6.5);assert.equal(overallBand([6,6,6,7]),6.5);assert.equal(overallBand([6,6,6,6.5]),6);
});
test("plan tasks open one exact exercise that fits the planned time",()=>{
  for(const [stage,skill] of ["listening","reading","writing","speaking"].entries())for(const duration of [10,20,30,60])for(let turn=0;turn<40;turn++){
    const task=assignedPart(skill,turn,duration);if(!task)continue;
    const q=new URL(task.href,"https://x.test").searchParams,exam={edition:q.get("paper")!,module:"academic",kind:q.get("mode")!,options:{skill:stage,part:Number(q.get("part")),type:q.get("type")??undefined}};
    assert.equal(Number(q.get("skill")),stage);assert.ok(groupsFor(stage,exam).length,task.href);
    assert.ok(sectionMinutes(stage,exam)<=duration+2,task.href);
  }
  assert.ok(new Set(Array.from({length:7},(_,i)=>assignedPart("reading",i,30)!.href)).size>=6);
  assert.equal(assignedPart("grammar",0,30),null);
});
test("goal check counts real study days and offers changes that work",()=>{
  assert.equal(countStudyDays("2026-12-27","2027-01-03",[0,1,2,3,4]),5);
  const input={current:5.5,target:7,today:"2026-12-27",examDate:"2027-03-27",minutes:60,weekdays:[0,1,2,3,4,5,6]};
  const goal=goalCheck(input);
  assert.equal(goal.studyDays,90);assert.equal(goal.available,90);assert.equal(goal.needed,300);assert.equal(goal.achievable,false);
  assert.ok(goalCheck({...input,minutes:goal.options!.minutesPerDay!}).achievable);
  assert.ok(goalCheck({...input,examDate:goal.options!.examDate!}).achievable);
  assert.equal(goal.options!.target,null);
  assert.ok(goalCheck({...input,examDate:"2027-06-27",target:goalCheck({...input,examDate:"2027-06-27"}).options!.target!}).achievable);
  assert.ok(goalCheck({...input,target:5}).achievable);assert.equal(goalCheck({...input,target:5}).projected,5.5);
});
test("a study week is mostly exam skills, without tiny leftovers",()=>{
  for(const minutes of [30,45,60,90,120]){
    const week=Array.from({length:7},(_,i)=>buildRoadmapDay(minutes,["reading"],i,70)).flat();
    assert.ok(week.every(t=>t.duration>=10),String(minutes));
    const spent=(types:string[])=>week.filter(t=>types.includes(t.type)).reduce((n,t)=>n+t.duration,0);
    for(const s of ["listening","reading","writing","speaking"])assert.ok(spent([s])>0);
    if(minutes>=60)assert.ok(spent(["grammar","vocabulary"])<=spent(["listening","reading","writing","speaking"]),String(minutes));
  }
});
