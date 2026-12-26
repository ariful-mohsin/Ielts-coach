import type {Paper} from "./types.js";
const gap="Complete the form. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.";
const oneWord="Complete the notes. Write ONE WORD ONLY for each answer.";
export const paper3:Paper={id:"coach-3",collection:"IELTS Coach Practice Tests 1",number:3,title:"Practice Test 3",summary:"A language course, a theatre tour, urban bees and working hours",
listening:[
{title:"Evening course registration",text:`Officer: Hello, Ashdown College. This is the evening course office.
Student: Hi. I'm calling about the Spanish classes. Are there still places?
Officer: There are. The beginners' class is full, but there's room in the improvers' class. Have you studied before?
Student: Yes, for two years at school.
Officer: Then improvers should suit you. It's on a Wednesday evening.
Student: Oh, good. I work late on Tuesdays, so that's a relief. What time does it start?
Officer: It used to be seven o'clock, but from this term it starts at a quarter to seven.
Student: All right. Six forty-five. And how many weeks is it?
Officer: Twelve weeks, with a one-week break in the middle.
Student: How much does it cost?
Officer: The full fee is a hundred and forty pounds. Are you a student, or over sixty?
Student: No, but I do live in the town. My friend said that made a difference.
Officer: It does. Residents pay a hundred and fifteen. You'll need to bring something that shows your address, such as a bank statement.
Student: I can do that. Do I need to buy a book?
Officer: No, the teacher gives out copies. But please bring a dictionary. A small one is fine.
Student: OK. And which building is it in?
Officer: It's in the Garden Building, on the second floor. The main entrance is locked in the evening, so use the side door, next to the library.
Student: Is there somewhere to park?
Officer: There is a car park, but it fills up early. Most of our students leave their cars at the station. It's five minutes away on foot.
Student: Thanks. Can I give you my details now?
Officer: Please do. What's your name?
Student: Daniel Forsyth. The surname is F-O-R-S-Y-T-H.
Officer: Thank you, Daniel. And why are you learning Spanish? We like to tell the teacher.
Student: I'm hoping to work in Chile next year, as a nurse.
Officer: How exciting. I'll pass that on.`,
blocks:[{type:"gap",instruction:gap,questions:[
{q:"Level of class: ____",key:"improvers|improver|improvers'",ev:"there's room in the improvers' class"},
{q:"Day of class: ____",key:"Wednesday|Wednesdays",ev:"It's on a Wednesday evening."},
{q:"Starting time: ____ pm",key:"6.45|6:45|quarter to seven|a quarter to seven|six forty-five",ev:"it starts at a quarter to seven"},
{q:"Length of course: ____ weeks",key:"12|twelve",ev:"Twelve weeks, with a one-week break in the middle."},
{q:"Fee for town residents: £ ____",key:"115|£115|a hundred and fifteen|one hundred and fifteen",ev:"Residents pay a hundred and fifteen."},
{q:"Proof of address, for example a ____",key:"bank statement",ev:"such as a bank statement"},
{q:"Students should bring a ____",key:"dictionary|small dictionary",ev:"please bring a dictionary"},
{q:"Side door is next to the ____",key:"library",ev:"use the side door, next to the library"},
{q:"Most students park at the ____",key:"station",ev:"Most of our students leave their cars at the station."},
{q:"Student hopes to work abroad as a ____",key:"nurse",ev:"I'm hoping to work in Chile next year, as a nurse."}]}]},
{title:"Backstage tour of the Alma Theatre",text:`Host: Welcome to the Alma Theatre. Before we go backstage, let me tell you a little about the building.
Host: It opened in 1911, though not as a theatre. The owner was a businessman who had made his money from soap, and he wanted a hall where his workers could hold dances. Plays came later, after the war.
Host: You may have heard that the building was badly damaged by fire. That's a popular story, but in fact it was a flood that closed us for two years. The river rose in the night and the whole stage was under water. You can still see the mark on the wall downstairs.
Host: When the theatre was rebuilt, the seats were made wider, so we lost about a hundred of them. People sometimes ask why we didn't add a second balcony to make up for it. There was enough money. The trouble was that the old walls wouldn't have carried the weight.
Host: These days we put on about thirty productions a year. You might expect the musicals to sell best, but it's the comedies that fill the house. Serious drama does better than it used to, I'm glad to say.
Host: Our newest project is for people who find a normal performance uncomfortable, perhaps because of loud noises or bright light. Once a month we hold a relaxed performance. The lights stay on low, the sound is turned down, and nobody minds if you walk about.
Host: Now, on the tour we'll visit five areas, so let me tell you what to look out for in each.
Host: First, the costume store. We have more than four thousand pieces, and the oldest is a coat that was made in the year we opened. Please don't touch, because the oil on your fingers damages the cloth.
Host: Then the workshop, where the scenery is built. They're in the middle of a job today, so you'll all be given ear protection. Do keep it on.
Host: After that, the lighting box. It's tiny, so we'll split into two groups and go in one after the other.
Host: Next, the space under the stage. The ceiling is very low. If you're tall, do mind your head.
Host: And we finish in the green room, where the actors wait. It isn't green, by the way. That's where you'll have tea, and you may get the chance to meet one or two members of the cast.
Host: Right. If you'd like to follow me.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B or C.",questions:[
{q:"The building was first used for",options:["dances.","plays.","making soap."],key:"A",ev:"he wanted a hall where his workers could hold dances"},
{q:"Why did the theatre close for two years?",options:["There was a fire.","There was a flood.","There was a war."],key:"B",ev:"in fact it was a flood that closed us for two years"},
{q:"Why was a second balcony not built?",options:["It would have cost too much.","The public were against it.","The walls were not strong enough."],key:"C",ev:"the old walls wouldn't have carried the weight"},
{q:"Which productions sell the most tickets?",options:["musicals","comedies","serious dramas"],key:"B",ev:"it's the comedies that fill the house"},
{q:"What is different about a relaxed performance?",options:["It is shorter than usual.","The audience may move around.","The tickets are cheaper."],key:"B",ev:"nobody minds if you walk about"}]},
{type:"matching",instruction:"What does the host say about each area? Choose the correct letter, A–G.",options:["Visitors must wear something to protect their hearing.","Visitors can take photographs.","Visitors will go in at different times.","Visitors should be careful of the low ceiling.","Visitors must not touch anything.","Visitors may talk to actors.","Visitors must leave their bags outside."],questions:[
{q:"costume store",key:"E",ev:"Please don't touch, because the oil on your fingers damages the cloth."},
{q:"workshop",key:"A",ev:"you'll all be given ear protection"},
{q:"lighting box",key:"C",ev:"we'll split into two groups and go in one after the other"},
{q:"space under the stage",key:"D",ev:"The ceiling is very low."},
{q:"green room",key:"F",ev:"you may get the chance to meet one or two members of the cast"}]}]},
{title:"Planning a study of urban bees",text:`Dr Osei: So, Hana and Tom, how is the plan for your bee project coming along?
Hana: Quite well, Dr Osei. We want to compare the number of wild bees in different parts of the city.
Dr Osei: Wild bees, not honeybees?
Tom: That's right. Everybody talks about honeybees, but they're looked after by people. It's the wild species that nobody has counted here.
Dr Osei: A good reason. What did you find in the earlier studies?
Hana: Most of them were done in parks. The trouble is that they were all carried out in a single month, usually July, so they tell us nothing about how things change through the year.
Dr Osei: And you'll avoid that?
Hana: We'll count once a month from April to September.
Dr Osei: How will you count them? Traps are the usual method.
Tom: We thought about traps, but they kill the bees, and neither of us was happy with that. We're going to walk along a fixed line and record what we see within two metres.
Dr Osei: Fine, but be careful. Two people don't always see the same thing. I'd like you to do the first few walks together and compare your notes, before you start working separately.
Hana: That makes sense.
Dr Osei: And what worries you most about the project?
Tom: I was nervous about identifying the species, but the museum has offered to check our photographs. No, for me it's the weather. Bees don't fly in the rain, and we've only got one day a month at each site.
Hana: Yes, I agree. We ought to have some spare days.
Dr Osei: Definitely. Put them in the timetable now. Let's talk about your sites.
Tom: The first is the cemetery. It's never sprayed with chemicals, so we expect high numbers.
Dr Osei: You'll need permission for that one.
Hana: We've already got it. The second is the railway bank. There are plenty of flowers, but for safety we can only watch from the platform.
Tom: Then there's the hospital roof. They've planted a garden up there, eight floors above the street. We want to know whether bees will fly that high.
Dr Osei: Interesting. And the fourth?
Hana: The allotments, where people grow vegetables. Something is in flower there from spring right through to autumn.
Dr Osei: And the last one is the shopping street?
Tom: Yes. There's hardly anything there for bees. It's for comparison, really. We need one site where we expect to find almost none.
Dr Osei: Excellent. Send me the timetable by Friday.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B or C.",questions:[
{q:"Why did the students choose wild bees rather than honeybees?",options:["Wild bees are easier to find.","There is no local information about wild bees.","Honeybees are dangerous."],key:"B",ev:"It's the wild species that nobody has counted here."},
{q:"What problem did Hana notice in the earlier studies?",options:["They covered too short a period.","They looked at too few parks.","They were done too long ago."],key:"A",ev:"they were all carried out in a single month"},
{q:"Why have the students decided not to use traps?",options:["They are expensive.","They harm the bees.","They are not accurate."],key:"B",ev:"they kill the bees, and neither of us was happy with that"},
{q:"What does Dr Osei advise the students to do at first?",options:["work together","use a camera","visit the museum"],key:"A",ev:"I'd like you to do the first few walks together and compare your notes"},
{q:"What are both students most worried about?",options:["naming the species","the weather","getting permission"],key:"B",ev:"No, for me it's the weather."}]},
{type:"matching",instruction:"What do the speakers say about each site? Choose the correct letter, A–G.",options:["It has flowers for most of the year.","It can only be watched from a distance.","It is not treated with chemicals.","It is a long way from the college.","It is expected to have very few bees.","It will show whether height affects bees.","It is closed at weekends."],questions:[
{q:"cemetery",key:"C",ev:"It's never sprayed with chemicals"},
{q:"railway bank",key:"B",ev:"for safety we can only watch from the platform"},
{q:"hospital roof",key:"F",ev:"We want to know whether bees will fly that high."},
{q:"allotments",key:"A",ev:"Something is in flower there from spring right through to autumn."},
{q:"shopping street",key:"E",ev:"We need one site where we expect to find almost none."}]}]},
{title:"Lecture: how maps shape journeys",text:`Lecturer: Good afternoon. This week's topic is the design of maps for public transport, and what those maps do to the people who use them.
Lecturer: The earliest railway maps were simply ordinary maps with the lines drawn on top. They were accurate, but they were hard to read. In the centre of a city the stations were crowded together, while in the suburbs there was a great deal of empty space.
Lecturer: The breakthrough came when designers realised that a passenger under the ground doesn't need to know about distance. What matters is the order of the stations and where to change. So the new maps used only straight lines, and the angles were kept to a small number. The idea was borrowed from drawings of electrical circuits. One feature of the landscape was usually kept, and that was the river, because it helped people to see roughly where they were.
Lecturer: Now, a map like this is a great success if you judge it by how quickly people can plan a route. But it has side effects. Researchers have found that passengers trust the map more than their own experience. If two stations look far apart on the map, people will take the train between them, even when it would be faster to walk. In one study, regular passengers chose a slower route about a third of the time, simply because it looked shorter on paper.
Lecturer: Colour has an influence as well. Each line normally has its own colour, and passengers use the colours as names. They'll say, take the red line. This works well until a city has more than about twelve lines. After that, the colours become too similar, and designers have to add numbers. And of course, colour alone is no help to a passenger who is colour blind, so patterns or labels are needed too.
Lecturer: What about maps on a phone? You might think that these would solve the problem, since the phone can work out the best route for you. They do save time. But there's a cost. People who follow instructions step by step learn much less about the city. When their battery is flat, they are lost. Some designers now suggest that an app should show landmarks along the way, such as a tower or a market, so that users build up a picture in their memory.
Lecturer: Finally, some cities have started to put walking maps outside their stations. These show how many minutes it takes to reach places nearby. The effect has been impressive. In one city, short train journeys fell by five per cent in the first year, which reduced crowding at the busiest times. A simple sign turned out to be cheaper than a new train.
Lecturer: For next week, please bring a map that you find confusing, and be ready to explain why.`,
blocks:[{type:"gap",instruction:oneWord,questions:[
{q:"On early maps there was too much empty space in the ____",key:"suburbs",ev:"in the suburbs there was a great deal of empty space"},
{q:"Designers saw that passengers do not need to know the ____ between stations",key:"distance",ev:"doesn't need to know about distance"},
{q:"The new style was based on drawings of electrical ____",key:"circuits",ev:"The idea was borrowed from drawings of electrical circuits."},
{q:"The one natural feature that was kept was the ____",key:"river",ev:"that was the river"},
{q:"Because of the map, some people take a train when it is quicker to ____",key:"walk",ev:"even when it would be faster to walk"},
{q:"When there are more than about twelve lines, maps also need ____",key:"numbers",ev:"designers have to add numbers"},
{q:"People who are colour blind need labels or ____",key:"patterns",ev:"patterns or labels are needed too"},
{q:"Phone maps could help users to remember by showing ____",key:"landmarks",ev:"an app should show landmarks along the way"},
{q:"Walking maps outside stations show the number of ____ to nearby places",key:"minutes",ev:"These show how many minutes it takes to reach places nearby."},
{q:"In one city the maps reduced ____ at busy times",key:"crowding",ev:"which reduced crowding at the busiest times"}]}]}],
reading:[
{title:"The bicycle library",text:`In the winter of 2014 a retired engineer named Ines Duarte noticed that the flats in her building in the town of Calder were full of children's bicycles that nobody rode. Children grow quickly, and a bicycle that fits a six-year-old is useless two years later. At the same time, she knew that several families in the next street could not afford one at all. She asked her neighbours for the bicycles they no longer needed, repaired eleven of them in her garage and began to lend them out. She kept the records in a school notebook.

The scheme was soon known as the bicycle library, although it had nothing to do with books. The rules were simple. A family could borrow a bicycle for as long as the child could ride it. When it became too small, they brought it back and took a larger one. There was no charge, but every family was asked to give two hours of help a year. Some people cleaned chains, others collected bicycles in their cars, and one father who worked as an accountant looked after the money.

Within a year there were 140 bicycles and the garage was too small. The town council offered a former fire station at a low rent. The building had wide doors and a solid floor, but no heating, and volunteers remember repairing brakes in gloves. Duarte considered a grant that would have paid for heating, but it required the library to charge a fee, and she refused it. In the end a local bakery let the volunteers have the warm air from its ovens, which was carried through a pipe in the wall between the two buildings.

The first serious difficulty was not money but safety. A borrowed bicycle that fails can injure a child, and the library's insurance company wanted proof that every machine had been checked. Duarte designed a card with twenty-two points, from the tyres to the bell. Two different volunteers had to sign it before a bicycle could leave the building. The card was later adopted by the regional cycling association, and it is now used by commercial repair shops as well.

Adults began to ask whether they could borrow too. At first the answer was no. Then, in 2017, the town's main employer, a furniture factory, moved to a site six kilometres away that was not served by any bus. The library lent bicycles to forty workers for three months while they decided whether cycling suited them. Twenty-six of them went on to buy a bicycle of their own. The factory paid for a covered place to keep them, and it has since asked the library to repeat the offer each spring.

A study by the local university followed 300 children who had joined the library. It found that they cycled to school more than twice as often as other children in the town. Teachers reported that they arrived on time more regularly. The researchers were careful not to claim too much. Families who join such a scheme may be more active to begin with, and the study did not look at health. Even so, the results attracted attention, and visitors came from other towns to see how it worked.

There are now nineteen bicycle libraries in the region, each run independently. They share the safety card and a website, but not their money. Duarte, who is in her eighties, no longer repairs bicycles, because her hands are not strong enough. She still comes in on Saturdays to welcome new families. When she is asked for the secret of the scheme, she usually answers that there isn't one. The bicycles were already there, she says. All that was missing was somebody to write down who had them.`,
blocks:[{type:"tfng",instruction:"Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.",questions:[
{q:"Ines Duarte bought the first bicycles with her own money.",key:"FALSE",ev:"She asked her neighbours for the bicycles they no longer needed"},
{q:"Families paid a small amount each year to borrow a bicycle.",key:"FALSE",ev:"There was no charge, but every family was asked to give two hours of help a year."},
{q:"Duarte turned down a grant because of a condition attached to it.",key:"TRUE",ev:"it required the library to charge a fee, and she refused it"},
{q:"The bakery received free bicycles in return for its help.",key:"NOT GIVEN",ev:"a local bakery let the volunteers have the warm air from its ovens"},
{q:"The safety card is used by businesses as well as by the library.",key:"TRUE",ev:"it is now used by commercial repair shops as well"},
{q:"More than half of the factory workers later bought a bicycle.",key:"TRUE",ev:"Twenty-six of them went on to buy a bicycle of their own."},
{q:"The university study measured changes in the children's health.",key:"FALSE",ev:"the study did not look at health"}]},
{type:"gap",instruction:"Complete the notes. Choose ONE WORD ONLY from the passage for each answer.",questions:[
{q:"Duarte's job before she retired: ____",key:"engineer",ev:"a retired engineer named Ines Duarte"},
{q:"First records were kept in a ____",key:"notebook",ev:"She kept the records in a school notebook."},
{q:"Second home of the library: an old fire ____",key:"station",ev:"The town council offered a former fire station"},
{q:"Each safety card is signed by two ____",key:"volunteers",ev:"Two different volunteers had to sign it"},
{q:"The factory's new site had no ____ service",key:"bus",ev:"a site six kilometres away that was not served by any bus"},
{q:"The nineteen libraries share a safety card and a ____",key:"website",ev:"They share the safety card and a website"}]}]},
{title:"Teaching the hands to see",text:`A  Medical students have learned to draw since at least the sixteenth century, when the study of the body depended on artists. By the late twentieth century, however, photographs and scanners had made the skill seem unnecessary, and most medical schools quietly dropped it. It is therefore surprising that a growing number of them have brought it back. Their aim is not to produce artists. It is to deal with a problem that teachers have complained about for years: students look, but they do not notice.

B  The problem is easy to demonstrate. Show a group of first-year students a picture of a patient's hand for ten seconds and ask what they saw. Most will offer a diagnosis. Very few will mention that a ring has been moved to a different finger, or that the skin under it is paler. Experienced doctors make the same mistake. Once the mind has found an explanation, it stops collecting evidence. Psychologists have a name for this habit, but knowing the name does little to cure it.

C  Drawing slows the process down. It is impossible to draw a hand without deciding how long each finger is, where the shadow falls and which lines continue around the edge. A student who draws for twenty minutes has asked and answered hundreds of small questions. The quality of the result is beside the point. Teachers on these courses often ask students to tear up their drawings at the end of a class, to make it clear that what counts is the looking.

D  Does it work? One of the more careful trials was run by a school that divided its students at random into two groups. One group took a ten-week drawing course at a local gallery, and the other spent the same time on additional lectures about diagnosis. Both groups were then tested on photographs of patients that they had not seen before. The drawing group recorded about a quarter more relevant details. They were no faster, and they were not better at naming the disease, but they missed less.

E  Not everyone is convinced. Critics note that the trials have been small and that few have checked whether the benefit lasts. Time is a more practical objection. The medical timetable is already overcrowded, and every hour in a gallery is an hour taken from something else. Some teachers also suspect that students who choose such courses are those who notice things already, although this cannot explain the results of trials in which nobody was given a choice.

F  An unexpected benefit has emerged from the comments that students write at the end of the courses. Many say that drawing was the only part of their week in which they were allowed to be bad at something. Medical students are used to success, and they can be badly shaken by their first mistakes with real patients. In a drawing class everyone fails, in public, every week, and nothing terrible happens. Several schools now regard this as reason enough to continue.

G  The idea has begun to spread to other professions. Police officers in some cities are taken to galleries to practise describing a scene before they explain it, and engineers have been taught to sketch a damaged bridge rather than simply photograph it. In each case the lesson is the same. A camera records everything and notices nothing. To draw a thing, however badly, one has to decide what is there.`,
blocks:[{type:"headings",instruction:"The passage has seven paragraphs, A–G. Choose the correct heading for paragraphs A–F from the list below.",options:["A reason to value failure","Doubts about the evidence and the cost","The high price of medical equipment","An old skill makes a comeback","Why the process matters more than the product","How to become a professional artist","Seeing what we expect instead of what is there","Testing the method fairly"],questions:[
{q:"Paragraph A",key:"iv",ev:"a growing number of them have brought it back"},
{q:"Paragraph B",key:"vii",ev:"Once the mind has found an explanation, it stops collecting evidence."},
{q:"Paragraph C",key:"v",ev:"The quality of the result is beside the point."},
{q:"Paragraph D",key:"viii",ev:"divided its students at random into two groups"},
{q:"Paragraph E",key:"ii",ev:"Critics note that the trials have been small and that few have checked whether the benefit lasts."},
{q:"Paragraph F",key:"i",ev:"In a drawing class everyone fails, in public, every week, and nothing terrible happens."}]},
{type:"gap",instruction:"Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer.",questions:[
{q:"Drawing seemed unnecessary after the arrival of photographs and ____",key:"scanners",ev:"photographs and scanners had made the skill seem unnecessary"},
{q:"Few students notice that a ____ is on a different finger",key:"ring",ev:"a ring has been moved to a different finger"},
{q:"At the end of a class, students may be asked to ____ their drawings",key:"tear up",ev:"Teachers on these courses often ask students to tear up their drawings"},
{q:"In the trial, the second group attended extra ____",key:"lectures",ev:"the other spent the same time on additional lectures about diagnosis"},
{q:"The drawing group noticed more relevant ____",key:"details",ev:"The drawing group recorded about a quarter more relevant details."},
{q:"A practical problem is that the medical ____ is too full",key:"timetable",ev:"The medical timetable is already overcrowded"},
{q:"Engineers have been asked to sketch a damaged ____",key:"bridge",ev:"engineers have been taught to sketch a damaged bridge"}]}]},
{title:"The four-day week: what the trials do and do not tell us",text:`Few proposals about work have moved so quickly from the margins to the mainstream as the four-day week. A decade ago it was discussed mainly by campaigners. Since then, companies in many countries have taken part in organised trials, in which staff work four days for the same pay on condition that they produce as much as before. The reports are remarkably cheerful. Staff are less tired, fewer of them resign, and most of the companies choose to continue. It is tempting to conclude that the matter is settled.

I do not think it is, although I have no wish to spoil the party. The first thing to notice is who takes part. Companies join these trials because their managers already like the idea. A firm whose managers were hostile would hardly volunteer, and one that began the trial and quickly regretted it may not appear in the final figures at all. This does not make the results false. It does mean that they describe what happens when willing people try something, which is not the same as what would happen if everyone were made to.

The second question is where the lost hours go. In office work, a good part of the saving seems to come from meetings. Companies that take part typically cut them, shorten them or make them optional, and it is reasonable to ask why this could not have been done without a shorter week. The supporters' answer is, I think, a good one. Everybody has always known that there were too many meetings, but nobody had a reason to act. The promise of a free day supplies the reason. The shorter week, on this view, is less a reward for efficiency than a way of forcing it.

The argument is harder to apply elsewhere. A nurse cannot care for five days' worth of patients in four, and a bus driver who finishes early has simply driven fewer buses. In jobs that require someone to be present, a shorter week means employing more people, and somebody must pay for them. Trials in hospitals and care homes have in fact produced encouraging results: staff were ill less often, and patients were better looked after. But the wage bill went up, and the savings appeared elsewhere, in other people's budgets. That is an argument for public support rather than evidence that the change pays for itself.

There is also a danger that is seldom mentioned. If the four-day week spreads through offices and stops there, it will become one more advantage enjoyed by people who already have several. Those who work with their hands, or with other people's children and parents, would find that the gap between their conditions and those of office staff had widened. A reform intended to make working life fairer could easily do the opposite.

None of this is a reason to stop. The five-day week was itself once an experiment, and it was opposed with arguments that now sound absurd. Some employers in the 1920s were certain that a free Saturday would ruin both industry and the character of the worker. What changed minds was not theory but the example of large firms that tried it and did well. The present trials may turn out to play the same part. But we should be clear about what they have shown so far. They have shown that many offices can do in four days what they used to do in five. They have not shown that a society can, and the difference is worth keeping in mind.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B, C or D.",questions:[
{q:"What does the writer suggest about the companies in the trials?",options:["They were chosen by the government.","They were already in favour of the idea.","They reported false results.","They were mostly very large."],key:"B",ev:"Companies join these trials because their managers already like the idea."},
{q:"According to the writer, why might the final figures be misleading?",options:["Unsuccessful companies may be missing from them.","They were collected over too long a period.","They cover only one country.","Staff were afraid to give honest answers."],key:"A",ev:"one that began the trial and quickly regretted it may not appear in the final figures at all"},
{q:"What does the writer say about meetings?",options:["They are essential in most offices.","Cutting them is only possible with a shorter week.","The free day gives people a motive to reduce them.","Staff miss them when they are cut."],key:"C",ev:"The promise of a free day supplies the reason."},
{q:"What happened in the trials in hospitals and care homes?",options:["Patients complained about the change.","Costs rose, but there were benefits.","Staff preferred to work five days.","The results were impossible to measure."],key:"B",ev:"But the wage bill went up, and the savings appeared elsewhere"},
{q:"Why does the writer mention the 1920s?",options:["to show that people worked harder in the past","to argue that experiments are unnecessary","to show that a similar change was once opposed","to criticise large firms"],key:"C",ev:"The five-day week was itself once an experiment, and it was opposed with arguments that now sound absurd."}]},
{type:"ynng",instruction:"Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN.",questions:[
{q:"The trials have settled the question of the four-day week.",key:"NO",ev:"I do not think it is, although I have no wish to spoil the party."},
{q:"The supporters' explanation about meetings is convincing.",key:"YES",ev:"The supporters' answer is, I think, a good one."},
{q:"Bus drivers would welcome a four-day week more than nurses.",key:"NOT GIVEN",ev:"a bus driver who finishes early has simply driven fewer buses"},
{q:"The four-day week could make working life less fair.",key:"YES",ev:"A reform intended to make working life fairer could easily do the opposite."},
{q:"The trials should be stopped until more is known.",key:"NO",ev:"None of this is a reason to stop."}]},
{type:"gap",instruction:"Complete the summary. Choose ONE WORD ONLY from the passage for each answer.",questions:[
{q:"In the trials, staff work four days for the same ____.",key:"pay",ev:"staff work four days for the same pay"},
{q:"In jobs where someone must be ____, more people have to be employed.",key:"present",ev:"In jobs that require someone to be present"},
{q:"The writer sees the hospital results as an argument for public ____.",key:"support",ev:"That is an argument for public support"},
{q:"Some employers once thought that a free ____ would ruin industry.",key:"Saturday",ev:"a free Saturday would ruin both industry and the character of the worker"}]}]}],
writing:{
academic:{title:"Task 1",text:"The table shows the average number of hours a week that adults in four age groups spent on different leisure activities in one country in 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",visual:{kind:"table",title:"Weekly leisure time by age group, 2025",unit:"hours a week",columns:["18–29","30–44","45–64","65 and over"],series:[{name:"Watching TV and video",values:[11,9,14,22]},{name:"Social media",values:[16,9,5,3]},{name:"Sport and exercise",values:[6,3,3,4]},{name:"Reading",values:[2,2,4,8]}]}},
general:{title:"Task 1",text:"You have seen an advertisement for an evening course at a local college. Write a letter to the college. In your letter: say which course you are interested in and why, describe your experience of the subject, and ask for the information you need. Write at least 150 words. Begin your letter: Dear Sir or Madam,"},
essay:{title:"Task 2",text:"Some people believe that everyone should work four days a week for the same pay. Others think that this would damage the economy. Discuss both these views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."}},
speaking:[
{title:"Part 1 · Introduction and interview",text:"Let's talk about your daily routine. Do you work or are you a student? Which part of the day do you like best? Would you like to change anything about your routine? Let's talk about maps. Do you often use a map? Do you prefer paper maps or maps on a phone?"},
{title:"Part 2 · Long turn",text:"Describe a skill that took you a long time to learn. You should say: what the skill is, when you started to learn it, what was difficult about it, and explain how you feel about it now. You have one minute to prepare. Then speak for one to two minutes."},
{title:"Part 3 · Discussion",text:"Why do some people give up when they are learning something new? Is it easier for children than for adults to learn practical skills? How has technology changed the way people learn? Should employers give staff time to learn new skills?"}]};
