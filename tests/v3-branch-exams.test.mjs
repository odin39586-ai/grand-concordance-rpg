import test from "node:test";
import assert from "node:assert/strict";
import { getV3BranchExam,gradeV3BranchExam,getV3BranchExamPublic,getV3SpecialistExam,getV3SpecialistExamPublic,gradeV3SpecialistExam,getV3BranchPromotionReward } from "../worker/src/v3-branch-exams.js";

const branches=["Terrafort Legion","Naval Defence","Aerial Defence","Dreadmarch Covenant","Abyssal Dominion","Ebonwing Host"];
test("each ordinary Light and Dark branch has a distinct five-question promotion exam",()=>{
 for(const branch of branches){
  const privateQuestions=getV3BranchExam(branch),publicQuestions=getV3BranchExamPublic(branch);
  assert.equal(privateQuestions.length,5);
  assert.equal(publicQuestions.length,5);
  assert.ok(publicQuestions.every(question=>!Object.hasOwn(question,"correct")));
  assert.equal(new Set(privateQuestions.map(question=>question.id)).size,5);
 }
});
test("branch examination requires four of five answers and grades server-side",()=>{
 const branch="Terrafort Legion",questions=getV3BranchExam(branch);
 const perfect=Object.fromEntries(questions.map(question=>[question.id,question.correct]));
 assert.deepEqual(gradeV3BranchExam(branch,perfect),{ok:true,correct:5,total:5,passed:true});
 const four={...perfect,[questions[0].id]:(questions[0].correct+1)%3};
 assert.equal(gradeV3BranchExam(branch,four).passed,true);
 const three={...four,[questions[1].id]:(questions[1].correct+1)%3};
 assert.equal(gradeV3BranchExam(branch,three).passed,false);
 assert.equal(gradeV3BranchExam(branch,{}).ok,false);
});
test("the six branch exams use varied answer positions",()=>{
 for(const branch of branches){
  const positions=getV3BranchExam(branch).map(question=>question.correct);
  assert.ok(new Set(positions).size>=2);
 }
});

test("each branch promotion rank receives a rank-bound examination layout",()=>{
 const rankTwo=getV3BranchExam("Terrafort Legion",2);
 const rankThree=getV3BranchExam("Terrafort Legion",3);
 assert.notDeepEqual(rankTwo.map(question=>question.correct),rankThree.map(question=>question.correct));
 const rankTwoAnswers=Object.fromEntries(rankTwo.map(question=>[question.id,question.correct]));
 assert.equal(gradeV3BranchExam("Terrafort Legion",rankTwoAnswers,2).passed,true);
 assert.equal(gradeV3BranchExam("Terrafort Legion",rankTwoAnswers,3).passed,false);
});

test("both specialist commissions have distinct five-question server-graded exams",()=>{
 const vanguard=getV3SpecialistExam("Concordant Vanguard Corps");
 const eclipse=getV3SpecialistExam("Eclipse Directorate");
 assert.equal(vanguard.length,5);assert.equal(eclipse.length,5);
 assert.notDeepEqual(vanguard.map(q=>q.id),eclipse.map(q=>q.id));
 for(const branch of ["Concordant Vanguard Corps","Eclipse Directorate"]){
  const questions=getV3SpecialistExam(branch),publicQuestions=getV3SpecialistExamPublic(branch);
  assert.equal(publicQuestions.length,5);
  assert.ok(publicQuestions.every(q=>!Object.hasOwn(q,"correct")));
  const answers=Object.fromEntries(questions.map(q=>[q.id,q.correct]));
  assert.equal(gradeV3SpecialistExam(answers,branch).passed,true);
  answers[questions[0].id]=(questions[0].correct+1)%3;
  answers[questions[1].id]=(questions[1].correct+1)%3;
  assert.equal(gradeV3SpecialistExam(answers,branch).passed,false);
 }
 assert.equal(getV3SpecialistExamPublic("Unknown branch").length,0);
});

test("both specialist commissions have defined rank-promotion supplies",()=>{
 const vanguard=getV3BranchPromotionReward("Concordant Vanguard Corps",2);
 const eclipse=getV3BranchPromotionReward("Eclipse Directorate",2);
 assert.deepEqual(vanguard,{wood:6,stone:6,essence:6});
 assert.deepEqual(eclipse,{wood:4,stone:4,essence:9});
 assert.deepEqual(getV3BranchPromotionReward("Concordant Vanguard Corps",7),{wood:12,stone:12,essence:12});
 assert.equal(getV3BranchPromotionReward("Unknown commission",2),null);
});

test("all eight campaign and specialist branches have rank-2 promotion rewards",()=>{
 for(const branch of [...branches,"Concordant Vanguard Corps","Eclipse Directorate"]){
  const reward=getV3BranchPromotionReward(branch,2);
  assert.ok(reward,branch+" must have a promotion reward");
  assert.ok(reward.wood>0&&reward.stone>0&&reward.essence>0,branch+" must reward all three supply types");
 }
});
