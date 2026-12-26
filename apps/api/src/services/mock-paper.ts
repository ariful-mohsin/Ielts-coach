// Keep published editions immutable so returning learners see their original paper.
type Item = [prompt: string, answer: string];
type Group = { title: string; text: string; items: Item[] };
const listening: Group[] = [
  { title: "Workshop booking", text: "Hello, this is Willow Studio. Our Saturday class has moved to Sunday. It starts at ten in the morning and finishes at noon. You will be making a bowl from clay. The fee is eighteen pounds per person. Please bring an apron. Enter through the courtyard. Your tutor is Mira. We accept a maximum of twelve students. You can collect the finished work on Friday.", items: [
    ["New class day","Sunday"],["Starting hour, in words","ten"],["Finishing time","noon"],["Object students will make","bowl"],["Material supplied","clay"],["Fee in pounds, in words","eighteen"],["Clothing to bring","apron"],["Entrance location","courtyard"],["Tutor's first name","Mira"],["Collection day","Friday"]] },
  { title: "Station orientation", text: "Welcome to Brookfield station. The lockers are beside the bakery. Use a token for each locker. You can collect one from reception. The morning tour departs from platform three. During repairs, bicycles must be left near the fountain. There is a ramp beyond the cafe. The quiet room is painted blue. Children can pick up a free map. The last bus leaves at nine. Lost property is kept for thirty days.", items: [
    ["Landmark beside the lockers","bakery"],["Item that operates a locker","token"],["Place to collect the item","reception"],["Tour platform, in words","three"],["Landmark by bicycle parking","fountain"],["Accessible feature beyond the cafe","ramp"],["Quiet room colour","blue"],["Free item for children","map"],["Last bus hour, in words","nine"],["Retention period in days, in words","thirty"]] },
  { title: "Fieldwork discussion", text: "For our stream project let's compare two bridges. We should visit in autumn because the summer flow was unusually low. Collect water in glass bottles. Mark each sample with a pencil because ink runs. We'll measure temperature first. Ben will draw the diagrams and Noor will compile the tables. Use the library for our meetings. The draft is due on Thursday. Finish the report with a map rather than a photograph.", items: [
    ["Structures to compare","bridges"],["Fieldwork season","autumn"],["Bottle material","glass"],["Tool for marking samples","pencil"],["First measurement","temperature"],["Person drawing diagrams","Ben"],["Person compiling tables","Noor"],["Meeting place","library"],["Draft deadline day","Thursday"],["Final illustration","map"]] },
  { title: "Seed archive briefing", text: "Our seed archive began in a cellar. Volunteers used paper packets because plastic trapped moisture. Each packet carried a village name. Deliveries arrived by bicycle. In winter staff inspected the shelves weekly. Mice were the main problem. Metal cabinets solved it. A grant paid for a freezer. Today the oldest sample is barley. Researchers must return a short summary after their trial.", items: [
    ["Original storage room","cellar"],["Packet material","paper"],["What plastic trapped","moisture"],["Type of place named on packets","village"],["Delivery vehicle","bicycle"],["Winter inspection frequency","weekly"],["Main pest","mice"],["Cabinet material","metal"],["Equipment purchased with a grant","freezer"],["Oldest crop sample","barley"]] },
];
const reading: Group[] = [
  { title: "The night bus trial", text: "Harbour Council introduced a night bus in April. The pilot lasted twelve weeks. Nurses had requested the route after the hospital moved its staff entrance. Two electric vehicles connected the hospital with the ferry. Riders paid a flat fare using a card. The first survey was circulated on paper and missed occasional passengers. Interviewers later waited at the terminal on Fridays. Rain pushed up demand. The route lost time at the market. Moving one stop beside the library shortened the trip. The council kept the service but postponed a proposed extension to the airport.", items: [
    ["Launch month","April"],["Trial length in weeks, in words","twelve"],["Occupation that requested the service","nurses"],["Vehicle power source","electric"],["Connection at the other end","ferry"],["Payment item","card"],["First survey format","paper"],["Later interview site","terminal"],["Interview day","Fridays"],["Weather that increased demand","rain"],["Location causing delays","market"],["New stop landmark","library"],["Deferred destination","airport"]] },
  { title: "A roof that stores rain", text: "Engineers installed a test roof on a workshop in Linden. Instead of deep soil they used crushed brick. Sedum survived the first summer best. Sensors below the surface measured moisture every hour. A second roof covered in gravel served as a comparison. Both roofs faced east. A broken cable interrupted the readings in July. A caretaker recorded rainfall by hand during the gap. The planted roof delayed runoff most during short showers. Long storms filled the shallow storage layer. The team recommended deeper trays for schools and lighter trays for sheds. Their next trial will measure noise.", items: [
    ["Building used for the test","workshop"],["Town","Linden"],["Crushed material under the plants","brick"],["Most successful plant","sedum"],["Quantity measured by sensors","moisture"],["Measurement interval, one ___","hour"],["Comparison roof covering","gravel"],["Direction the roofs faced","east"],["Damaged component","cable"],["Month of data loss","July"],["Person who took manual readings","caretaker"],["Buildings assigned deeper trays","schools"],["Next quantity to investigate","noise"]] },
  { title: "Keeping the town clock", text: "The clock above Fern Hall was built by a cooper named Ellis. Its original dial was wood. A storm cracked it, so the replacement was enamel. The weight descended through a shaft behind the kitchen. Every Tuesday a porter wound the mechanism. Grease thickened during frost and the clock ran slowly. A lighter oil solved the problem. In 1982 the bell fell silent because its bracket loosened. Local pupils raised money through a concert. Repairs took six weeks. During restoration workers discovered a letter under the floorboards. It is now displayed in the museum. The town still sets the clock using radio signals.", items: [
    ["Builder's trade","cooper"],["Builder's surname","Ellis"],["Original dial material","wood"],["Replacement dial material","enamel"],["Room in front of the shaft","kitchen"],["Winding day","Tuesday"],["Worker who wound the clock","porter"],["Weather that thickened grease","frost"],["Replacement lubricant","oil"],["Loose bell component","bracket"],["Fundraising event","concert"],["Repair length in weeks, in words","six"],["Document discovered during restoration","letter"],["Present home of the document","museum"]] },
];
const writing = [
  { title: "Task 1", text: "Academic: Annual visits to two libraries (thousands) were North 22, 28 and 41 and South 35, 33 and 30 in 2015, 2020 and 2025 respectively. Summarise the main features and compare the trends. Write at least 150 words." },
  { title: "Task 2", text: "Some towns fund evening classes for adults while others invest in facilities for children. Discuss both approaches and give your own view. Write at least 250 words." }
];
const speaking = [
  {title:"Part 1 · Familiar topics",text:"Describe your usual journey to study or work. What do you enjoy about it? How has it changed?"},
  {title:"Part 2 · Long turn",text:"Prepare for one minute, then speak for up to two minutes about a place where you learned something. Describe the place, the people, what happened and why you remember it."},
  {title:"Part 3 · Discussion",text:"How can towns make learning easier for adults? Should employers pay for staff education? How might public libraries change in the future?"}
];
export const stages = ["Listening","Reading","Writing","Speaking"];
export const minutes = [40,60,60,15];
export type ExamOptions={part?:number;prompt?:string;focus?:string};
export function groupsFor(stage:number,module:string,kind="full",options:ExamOptions={}){
  let groups=paperGroups(stage,module);
  if(kind==="diagnostic")groups=groups.slice(0,1).map(g=>({...g,prompts:g.prompts.slice(0,5)}));
  if(kind==="part")groups=groups.slice(options.part??0,(options.part??0)+1);
  if(kind==="custom")groups=[{title:stage===2?"Custom writing prompt":"Custom speaking cue card",text:options.prompt??"",prompts:[]}];
  return groups;
}
export function sectionMinutes(stage:number,kind:string){
  if(kind==="diagnostic")return [5,5,10,3][stage];
  if(kind==="part"||kind==="custom")return [10,20,30,5][stage];
  return minutes[stage];
}
function paperGroups(stage:number,module:string){
  if(stage<2)return (stage===0?listening:reading).map(g=>({title:g.title,text:g.text,prompts:g.items.map(([q])=>q)}));
  return (stage===2?writing:speaking).map((g,i)=>({...g,text:stage===2&&i===0&&module==="general"?"Your local library plans to reduce evening hours. Write to the manager explaining how you use the library, how the change affects you and a possible alternative. Write at least 150 words.":g.text,prompts:[] as string[]}));
}
export function mark(stage:number,answers:Record<string,string>,kind="full",options:ExamOptions={}){
  let groups=stage===0?listening:reading;
  if(kind==="part")groups=groups.slice(options.part??0,(options.part??0)+1);
  if(kind==="diagnostic")groups=groups.slice(0,1).map(g=>({...g,items:g.items.slice(0,5)}));
  return groups.flatMap((group,i)=>group.items.map(([prompt,key],j)=>{
    const answer=answers[i+"."+j]??"";
    const normal=(s:string)=>s.trim().toLowerCase().replace(/[.!?]+$/,"");
    return {group:group.title,evidence:group.text.split(/(?<=[.!?])\s+/).find(line=>line.toLowerCase().includes(key.toLowerCase()))??group.text,prompt,key,answer,correct:normal(key)===normal(answer)};
  }));
}
