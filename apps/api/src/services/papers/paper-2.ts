import type {Paper} from "./types.js";
const gap="Complete the notes. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.";
const oneWord="Complete the notes. Write ONE WORD ONLY for each answer.";
export const paper2:Paper={id:"coach-2",collection:"IELTS Coach Practice Tests 1",number:2,title:"Practice Test 2",summary:"Boat hire, a wetland visit, salt marshes and quiet cities",
listening:[
{title:"Boat hire enquiry",text:`Clerk: Good morning, Kingsmere Boat Hire. How can I help?
Customer: Hello. I'd like to book a boat for a family day out next month, please.
Clerk: Of course. Can I take your surname first?
Customer: It's Hartley. That's H-A-R-T-L-E-Y.
Clerk: Thank you. And a contact number?
Customer: It's 0 7 7 0 0, 9 0 0 3 1 6.
Clerk: Lovely. What date were you thinking of?
Customer: We were hoping for the fourteenth of June, but my sister can't get here until the day after. So let's say the fifteenth of June.
Clerk: The fifteenth is free. How many people will there be?
Customer: There'll be six of us. Four adults and two children.
Clerk: In that case the rowing boats are too small, because they only take four. I'd suggest a motor boat. It has a roof as well, in case the weather turns.
Customer: That sounds ideal. How much is it?
Clerk: It's normally ninety-five pounds for the day, but in June we have an early summer rate, so it would be eighty pounds.
Customer: Great. Do we pay all of that now?
Clerk: No, just a deposit of twenty-five pounds. You pay the rest when you arrive.
Customer: Fine. Is there anything we have to bring?
Clerk: We provide life jackets for everyone, so don't worry about those. The person who drives the boat must show a driving licence, though. A photograph of it isn't enough, I'm afraid.
Customer: I'll make a note of that. Where do we collect the boat?
Clerk: We used to be beside the bridge, but we've moved. Come to the old mill and you'll see our blue sign.
Customer: And where's a good place to stop for lunch?
Clerk: Most people go to the island. There are picnic tables and it's very quiet. The café in the village is closed on weekdays.
Customer: The island, then. Can we bring our dog?
Clerk: Yes, dogs are welcome, as long as you bring a towel for the seats.
Customer: No problem. What time do we need to be back?
Clerk: The boats have to be returned by half past five. After that the lock gates close.
Customer: Perfect. Thank you very much.`,
blocks:[{type:"gap",instruction:gap,questions:[
{q:"Customer's surname: ____",key:"Hartley",ev:"It's Hartley."},
{q:"Date of hire: ____ June",key:"15|15th|fifteenth|the fifteenth",ev:"So let's say the fifteenth of June."},
{q:"Number of people in the group: ____",key:"6|six",ev:"There'll be six of us."},
{q:"Type of boat recommended: a ____ boat",key:"motor",ev:"I'd suggest a motor boat."},
{q:"Cost for the day in June: £ ____",key:"80|eighty|£80",ev:"so it would be eighty pounds"},
{q:"Deposit to pay now: £ ____",key:"25|twenty-five|twenty five|£25",ev:"just a deposit of twenty-five pounds"},
{q:"The driver must show a ____",key:"driving licence|driving license|licence|license",ev:"The person who drives the boat must show a driving licence"},
{q:"Collect the boat from the old ____",key:"mill",ev:"Come to the old mill"},
{q:"Suggested place for lunch: the ____",key:"island",ev:"Most people go to the island."},
{q:"If you bring a dog, also bring a ____",key:"towel",ev:"as long as you bring a towel for the seats"}]}]},
{title:"Welcome to Fenwick Wetland Centre",text:`Guide: Good morning, everyone, and welcome to Fenwick Wetland Centre. I'm Priya, and I'll say a few words before you set off.
Guide: Many visitors assume this has always been a nature reserve. In fact, until thirty years ago it was a quarry, where gravel was dug for building roads. When the digging stopped, the holes filled with water, and the birds arrived by themselves. The farmland around us came into our care much later.
Guide: The centre is run by a charity. We do get a small grant from the council, and we sell a few things in the shop, but more than half of our income comes from people who pay for membership. So if you enjoy today, do think about joining.
Guide: Now, a change to today's programme. The boat trip at eleven has been cancelled. It isn't the wind, as some of you guessed. The water level is simply too low after the dry spring. Instead, there'll be an extra talk about bats in the main hall.
Guide: If you're here with children, I'd recommend the pond-dipping session. It's free, but places are limited, so please sign up at the desk in the entrance hall before you do anything else. Nets are provided, and you don't need special boots.
Guide: One request. Please don't feed the ducks. Bread isn't actually poisonous to them, but what is left sinks and rots, and that spoils the water for everything else that lives here.
Guide: Let me explain where things are, using the map on your leaflet. From the entrance hall, the first building you come to is the Heron Hide. That's the best place for photographs, because the light is behind you all morning.
Guide: Further along is the Reed Walk, a wooden path over the water. Part of it is being repaired, so it's one-way only today. Please follow the arrows.
Guide: The Old Pump House, with the tall chimney, is where you'll find our exhibition about the workers who dug the quarry. There are some wonderful recordings of their voices.
Guide: Beyond that is the Willow Garden. It's the only place where you may eat your own food, so save your sandwiches until you get there.
Guide: Finally, there's the North Tower. You'll get a view over the whole reserve, but there are ninety steps and no lift, and children must be with an adult at all times.
Guide: That's all from me. Have a wonderful day.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B or C.",questions:[
{q:"What was the site used for before it became a wetland?",options:["farming","digging gravel","storing water"],key:"B",ev:"it was a quarry, where gravel was dug for building roads"},
{q:"Where does most of the centre's money come from?",options:["the council","sales in the shop","members"],key:"C",ev:"more than half of our income comes from people who pay for membership"},
{q:"Why has the boat trip been cancelled?",options:["The water is not deep enough.","The wind is too strong.","The boat is being repaired."],key:"A",ev:"The water level is simply too low after the dry spring."},
{q:"What must families do to join the pond-dipping session?",options:["buy a ticket","bring suitable boots","put their names down"],key:"C",ev:"please sign up at the desk in the entrance hall"},
{q:"Visitors are asked not to feed the ducks because the bread",options:["is poisonous to birds.","makes the water dirty.","attracts other animals."],key:"B",ev:"what is left sinks and rots, and that spoils the water"}]},
{type:"matching",instruction:"What does the guide say about each place? Choose the correct letter, A–G.",options:["It has a one-way system today.","It is good for taking pictures.","It is closed in the morning.","Visitors can have a picnic there.","It has a display about local history.","Children cannot go there alone.","There is an extra charge to enter."],questions:[
{q:"Heron Hide",key:"B",ev:"That's the best place for photographs"},
{q:"Reed Walk",key:"A",ev:"it's one-way only today"},
{q:"Old Pump House",key:"E",ev:"our exhibition about the workers who dug the quarry"},
{q:"Willow Garden",key:"D",ev:"It's the only place where you may eat your own food"},
{q:"North Tower",key:"F",ev:"children must be with an adult at all times"}]}]},
{title:"Seminar presentation on repair cafés",text:`Tutor: Come in, Leila. Come in, Marcus. You wanted to talk about your presentation on repair cafés.
Leila: Yes. Those are the events where volunteers help people mend broken things for free. We visited three of them.
Tutor: Good. Why did you choose that topic?
Marcus: Well, Leila's aunt helps to run one, but that isn't really the reason. We'd read an article claiming that hardly anyone goes back a second time, and we wanted to find out whether that was true.
Tutor: And was it?
Leila: Not at all. About two thirds of the people we met had been before.
Tutor: How did you collect your information?
Leila: We planned to use an online questionnaire, but only four people replied. So in the end we sat with visitors while they waited and simply talked to them.
Marcus: It took longer, but people told us far more than they would have written down.
Tutor: What surprised you most?
Marcus: I expected everyone to say they came to save money. Some did. But what people mentioned again and again was the company. They liked having someone to talk to.
Leila: Yes, that surprised me as well. A few of them had brought things that weren't even broken.
Tutor: That's a lovely detail. Do include it. Now, I've looked at your draft slides. The content is strong, but there's far too much writing on each one. Your audience will read instead of listening.
Marcus: So we should cut the words and use more pictures?
Tutor: Cut the words, certainly. You don't necessarily need more pictures.
Leila: How long should we speak for? The handbook says twenty minutes.
Tutor: It does, but that includes questions. Aim for fifteen, and leave five at the end.
Marcus: Right. Can we go through who's doing which part?
Leila: I'd like to do the introduction, since I know the background. Is that all right?
Marcus: Fine. I'll explain how we did the interviews, because I kept the notes.
Leila: And the results? There are a lot of figures.
Marcus: Let's do that section together. You take the first café and I'll take the others.
Tutor: That would work well. What about the comparison with other countries?
Leila: To be honest, we don't have enough reliable information. I think we should leave it out.
Marcus: I agree. We'd only be guessing.
Tutor: A sensible decision. And the conclusion?
Marcus: Leila writes better endings than I do.
Leila: Oh, all right. I'll do it, as long as you deal with the questions.
Marcus: It's a deal.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B or C.",questions:[
{q:"Why did the students choose to study repair cafés?",options:["A relative asked them to.","They wanted to check a claim they had read.","They often use one themselves."],key:"B",ev:"we wanted to find out whether that was true"},
{q:"How did the students collect most of their information?",options:["by interviewing visitors","by sending out a questionnaire","by watching volunteers at work"],key:"A",ev:"we sat with visitors while they waited and simply talked to them"},
{q:"What surprised both students about the visitors?",options:["how much money they saved","how many of them came for company","how skilled they were"],key:"B",ev:"what people mentioned again and again was the company"},
{q:"What does the tutor say about the slides?",options:["They need more pictures.","They contain too much text.","They are in the wrong order."],key:"B",ev:"there's far too much writing on each one"},
{q:"How long should the students speak before taking questions?",options:["5 minutes","15 minutes","20 minutes"],key:"B",ev:"Aim for fifteen, and leave five at the end."}]},
{type:"matching",instruction:"Who will deal with each part of the presentation? Choose the correct letter, A–D. You may use any letter more than once.",options:["Leila","Marcus","both students","neither student"],questions:[
{q:"introduction",key:"A",ev:"I'd like to do the introduction, since I know the background."},
{q:"research method",key:"B",ev:"I'll explain how we did the interviews"},
{q:"results",key:"C",ev:"Let's do that section together."},
{q:"comparison with other countries",key:"D",ev:"I think we should leave it out."},
{q:"conclusion",key:"A",ev:"I'll do it, as long as you deal with the questions."}]}]},
{title:"Lecture: a short history of ice",text:`Lecturer: Today I want to look at something we rarely think about, which is ice, and how people stored and sold it before the refrigerator.
Lecturer: Let's begin with storage. Long before machines, people in several dry regions built ice houses. A typical one was a deep pit with a thick dome above it. The walls had to keep heat out, so builders mixed clay with sand, and often added ash or animal hair to stop the surface cracking. The dome had an opening at the top. That may sound strange, but warm air rises, so the opening allowed it to escape.
Lecturer: In colder countries the problem was different. Ice was easy to find in winter, but it had to last until summer. Workers cut it from lakes. At first this was done by hand with an axe, and the pieces were all different shapes, which meant that they melted quickly because of the gaps between them. The great improvement came when a cutter was designed that could be pulled by a horse. It scored the surface into a neat grid, and the blocks that came out were all the same size. They could be packed tightly, like bricks.
Lecturer: Next, how do you keep ice cold on a journey of several weeks? The answer turned out to be a waste product. Sawmills had huge quantities of sawdust that nobody wanted, and it proved to be an excellent insulator. Merchants could often collect it for nothing. Ships carrying ice in this way crossed the equator, and although part of the load was lost, enough remained to make a profit.
Lecturer: Who bought it? To begin with, it was a luxury, and the first customers were hotels, which used it in cold drinks. But the customers who really changed the trade were hospitals, where ice was used to treat fever. Later came the fishing industry. Once boats could carry ice, they were able to stay at sea longer, and fresh fish could be sold in towns a long way from the coast.
Lecturer: The trade had its difficulties. The greatest risk was not theft or shipwreck but a mild winter. If the lakes didn't freeze properly, there was nothing to sell. And as cities grew, there was a second worry, which was pollution. People began to ask whether ice from a dirty river was safe to put in a glass.
Lecturer: Factories that made ice from clean water answered both of these problems, and by the early twentieth century the natural ice trade was shrinking fast. It left its mark on our homes, however. Families kept food in a wooden cabinet with a block of ice inside, and when the electric refrigerator arrived, many people carried on using the old name and called it an icebox.
Lecturer: Next week we'll see how cold storage changed the way that cities were supplied with milk.`,
blocks:[{type:"gap",instruction:oneWord,questions:[
{q:"Ice house walls were made of sand mixed with ____",key:"clay",ev:"builders mixed clay with sand"},
{q:"An opening in the dome let warm ____ escape",key:"air",ev:"warm air rises, so the opening allowed it to escape"},
{q:"The improved ice cutter was pulled by a ____",key:"horse",ev:"a cutter was designed that could be pulled by a horse"},
{q:"The new blocks were all the same ____",key:"size",ev:"the blocks that came out were all the same size"},
{q:"On long journeys ice was protected with ____",key:"sawdust",ev:"Sawmills had huge quantities of sawdust that nobody wanted"},
{q:"The first customers for ice were ____",key:"hotels",ev:"the first customers were hotels"},
{q:"Hospitals used ice to treat ____",key:"fever|fevers",ev:"where ice was used to treat fever"},
{q:"The biggest risk to the trade was a mild ____",key:"winter",ev:"The greatest risk was not theft or shipwreck but a mild winter."},
{q:"In growing cities people also worried about ____",key:"pollution",ev:"there was a second worry, which was pollution"},
{q:"The lecture next week will be about the supply of ____",key:"milk",ev:"the way that cities were supplied with milk"}]}]}],
reading:[
{title:"The return of the salt marsh",text:`For most of the last four centuries, the salt marsh was regarded as land that had not yet been put to use. These flat, muddy areas, covered by the sea at high tide and exposed at low tide, produced no crops and were difficult to cross. Along many coasts they were enclosed behind earth banks, drained and turned into fields. Few people thought of this as a loss. The new farmland was fertile, and the banks were a matter of local pride.

The disadvantages took longer to appear. A living marsh rises slowly, because its plants trap the mud carried in by each tide. Land behind a bank receives no new mud. Instead, as the soil dries out, it shrinks and sinks. In some places fields that were level with the marsh when they were enclosed now lie more than a metre below it. The bank must therefore hold back a greater depth of water than its builders ever intended, and each repair costs more than the last.

At the same time, engineers began to measure what the remaining marshes were doing for nothing. Marsh plants are not tall, but they are dense and flexible, and a wave travelling through them quickly loses its energy. Experiments in large indoor tanks have shown that even a fairly narrow strip of marsh can reduce the height of storm waves considerably. A sea bank with a marsh in front of it can be lower, and so cheaper, than one that faces the open water.

These findings led to a policy that at first sounded absurd to the communities affected. Rather than repairing certain banks, the authorities would make a hole in them on purpose and let the sea return. A new and shorter bank would be built further inland, and the land between the two would be left to become marsh again. The approach is usually called managed realignment.

At Orrin Point, one of the earlier schemes, the process began on a calm morning in autumn. Two excavators removed a section of bank forty metres wide, and by evening the tide had covered fields where barley had been harvested in August. Local people had been told to expect bare mud for up to ten years. In fact, the first plant, a fleshy species called samphire, appeared the following spring, and within four years most of the site was green. Its seeds had not been sown. They had simply floated in.

Fish arrived even sooner. Young bass, which need warm, shallow water and shelter from larger fish, were found in the new creeks during the first summer. This persuaded some fishing families, who had been among the strongest opponents of the scheme, to change their minds. Birds were slower to respond. Wading birds came to feed almost at once, but species that nest on the ground stayed away until the vegetation had grown thicker.

Not every hope has been fulfilled. Surveys show that restored marshes tend to have fewer kinds of plant than ancient ones, even after several decades. One explanation is that years of ploughing left the soil flat and dense, so that water drains from it poorly. On more recent schemes, contractors have dug channels and built low mounds before letting in the sea, in order to imitate the uneven surface of a natural marsh. It is too early to say how well this works.

There is also the question of what is given up. Farmers are paid for land that is flooded, but payment does not settle every objection, particularly where a family has worked the same fields for generations. Supporters of realignment reply that the choice is not between keeping the land and losing it. Where a bank is failing, they argue, the sea will return in any case, and the only thing left to decide is whether it does so at a time that people have chosen.`,
blocks:[{type:"tfng",instruction:"Do the following statements agree with the information in the passage? Write TRUE, FALSE or NOT GIVEN.",questions:[
{q:"In the past, draining salt marshes was widely seen as a harmful activity.",key:"FALSE",ev:"Few people thought of this as a loss."},
{q:"Fields behind a sea bank can become lower than the marsh outside it.",key:"TRUE",ev:"fields that were level with the marsh when they were enclosed now lie more than a metre below it"},
{q:"Tall plants are better than short ones at reducing the force of waves.",key:"NOT GIVEN",ev:"Marsh plants are not tall, but they are dense and flexible"},
{q:"A sea bank that has a marsh in front of it can cost less to build.",key:"TRUE",ev:"A sea bank with a marsh in front of it can be lower, and so cheaper"},
{q:"The fields at Orrin Point had been unused for several years before they were flooded.",key:"FALSE",ev:"the tide had covered fields where barley had been harvested in August"},
{q:"Plants grew back at Orrin Point sooner than people had been told to expect.",key:"TRUE",ev:"the first plant, a fleshy species called samphire, appeared the following spring"},
{q:"Most farmers whose land is flooded are satisfied with the amount they are paid.",key:"NOT GIVEN",ev:"payment does not settle every objection"}]},
{type:"gap",instruction:"Complete the notes. Choose ONE WORD ONLY from the passage for each answer.",questions:[
{q:"The first plant to appear at Orrin Point was ____",key:"samphire",ev:"a fleshy species called samphire"},
{q:"The seeds had not been planted but had ____ in",key:"floated",ev:"They had simply floated in."},
{q:"Young ____ were found in the creeks in the first summer",key:"bass",ev:"Young bass, which need warm, shallow water"},
{q:"Some ____ families stopped opposing the scheme",key:"fishing",ev:"This persuaded some fishing families"},
{q:"Birds that ____ on the ground took longer to return",key:"nest",ev:"species that nest on the ground stayed away"},
{q:"On newer sites, channels and low ____ are made before the sea is let in",key:"mounds",ev:"contractors have dug channels and built low mounds"}]}]},
{title:"The sound of the city",text:`A  When city councils first tried to deal with noise, they treated it as a kind of dirt. It was something to be measured, limited and, if possible, removed. Laws set a maximum number of decibels for factories, vehicles and building sites, and officials with meters were sent out to enforce them. The approach had real successes. Lorries and aircraft are far quieter than they were fifty years ago. Yet in many cities the number of people who say that noise bothers them has hardly fallen.

B  One reason is that the meter and the ear do not agree. A fountain and a busy road may produce exactly the same reading, but few people would choose to sit beside the road. In one well-known type of experiment, volunteers listen to recordings at an identical volume and are asked how pleasant they are. Birdsong, water and distant voices are rated highly. Engines and alarms are not. What a sound means to us seems to matter at least as much as how loud it is.

C  This idea lies behind the soundscape approach. The word was made popular in the 1970s by the Canadian composer R. Murray Schafer, who asked his students to walk through the city in silence and write down everything they heard. A soundscape, like a landscape, is a whole scene as somebody experiences it. Planners who follow this method begin not with a meter but with a walk. They take residents along a route, stop at agreed points and ask what can be heard, what is welcome and what is missing.

D  The results are often unexpected. In the port district of Vell, planners assumed that people would complain about ships' horns. Instead, residents described them with affection and said the area would lose its character without them. What they disliked was a sound no official had thought to record: the rattle of metal shutters when shops closed at night. Rubber strips were fitted to the shutters at very little cost, and complaints in the district fell by half.

E  Adding sound can be as useful as taking it away. In a small square in the same city, traffic from a nearby avenue could not be reduced. Designers placed a low wall of running water between the benches and the road. The meter showed that the square was now slightly louder than before. Visitors, however, described it as calmer, and they stayed there longer. The water did not cover the traffic completely, but it gave people something else to listen to.

F  The method has its critics. Some engineers point out that a pleasant sound does not protect anyone from the medical effects of a harmful one. Long exposure to night-time traffic is linked to poor sleep and to heart disease, whether or not there is a fountain nearby. Others ask whose preferences count. The people who join a sound walk on a weekday morning tend to be older and to have time to spare, and a street that seems lively to a student may be unbearable to a nurse who works at night.

G  Most supporters accept these points. They do not propose to replace limits but to add to them, using the meter where health is at risk and the walk where the aim is to make a place worth visiting. For a long time, they say, cities have asked only how much noise people can put up with. It would be better to begin by asking what they would like to hear.`,
blocks:[{type:"headings",instruction:"The passage has seven paragraphs, A–G. Choose the correct heading for paragraphs A–F from the list below.",options:["Learning by listening on foot","Making a place louder but more restful","Why quiet areas cost more to live in","Success in cutting noise, but not annoyance","The danger of relying on one method","A cheap answer to an unexpected problem","The same volume, a different reaction","How animals respond to city noise"],questions:[
{q:"Paragraph A",key:"iv",ev:"the number of people who say that noise bothers them has hardly fallen"},
{q:"Paragraph B",key:"vii",ev:"A fountain and a busy road may produce exactly the same reading, but few people would choose to sit beside the road."},
{q:"Paragraph C",key:"i",ev:"Planners who follow this method begin not with a meter but with a walk."},
{q:"Paragraph D",key:"vi",ev:"Rubber strips were fitted to the shutters at very little cost"},
{q:"Paragraph E",key:"ii",ev:"The meter showed that the square was now slightly louder than before."},
{q:"Paragraph F",key:"v",ev:"a pleasant sound does not protect anyone from the medical effects of a harmful one"}]},
{type:"gap",instruction:"Complete the sentences. Choose NO MORE THAN TWO WORDS from the passage for each answer.",questions:[
{q:"Volunteers gave low ratings to the sound of alarms and ____",key:"engines",ev:"Engines and alarms are not."},
{q:"R. Murray Schafer worked as a ____",key:"composer|canadian composer",ev:"the Canadian composer R. Murray Schafer"},
{q:"People in Vell were fond of the sound of ships' ____",key:"horns",ev:"planners assumed that people would complain about ships' horns"},
{q:"Noise from shop shutters was reduced with strips of ____",key:"rubber",ev:"Rubber strips were fitted to the shutters"},
{q:"In the square, ____ was used to draw attention away from the traffic",key:"water|running water",ev:"Designers placed a low wall of running water"},
{q:"Night-time traffic noise has been linked to poor sleep and ____",key:"heart disease",ev:"linked to poor sleep and to heart disease"},
{q:"People who join sound walks are often ____ than average",key:"older",ev:"tend to be older and to have time to spare"}]}]},
{title:"Do we remember what we photograph?",text:`It has become a familiar complaint that people at concerts, museums and family dinners look at their phones rather than at what is in front of them. Behind the complaint lies a claim about memory: that by asking a camera to remember for us, we stop doing so ourselves. The claim is plausible, and a good deal of research has been devoted to it. The answer that has emerged is more interesting than either the critics or the defenders of the phone might wish.

The best-known early study took place in a museum. Visitors were led past a series of objects and told either to look at each one or to photograph it. The next day they remembered fewer of the objects they had photographed, and fewer details of those they did remember. The researcher suggested that people had, in effect, handed over the work of remembering to the camera. Newspapers were delighted, and the finding was widely reported as proof that photography damages memory.

One detail received much less attention. When visitors were asked to zoom in on part of an object, the effect disappeared. They remembered the object as well as if they had simply looked at it, and that included the parts that were outside the picture. It seems that what mattered was not the presence of the camera but what the mind was doing while the camera was in use. Choosing what to zoom in on requires a decision, and decisions require attention.

Later experiments have moved closer to real life. In the museum study, visitors were told what to photograph. Outside the laboratory, people choose for themselves. When researchers allowed volunteers to take pictures freely during a tour, those with a camera recognised more of what they had seen than those without one. They did, however, recall less of what they had heard. Attention had not been lost but had been moved, from the ear to the eye. Whether this counts as harm depends on whether one has come for the paintings or for the guide.

The purpose of the picture also appears to matter. In one study, tourists were asked to take photographs either for a private album or to share online. Those who planned to share enjoyed the experience less. They reported thinking about how others would judge the pictures, and when they described the day later, they tended to describe it as an observer might, seeing themselves in the scene. I find this result more worrying than the original museum study, because it concerns not how much we remember but whose view of our lives we end up keeping.

What nearly all of this research leaves out is what happens afterwards. For most of the history of photography, a picture was something people returned to. Albums were taken from the shelf and discussed, and there is solid evidence that talking about an event in this way strengthens the memory of it. Today a person may take several thousand pictures a year and look again at almost none. If photographs now do less for memory than they once did, the fault may lie less in the moment of taking them than in the years of ignoring them.

It would be a mistake, then, to draw a simple rule from the evidence. Advice to put the phone away is not wrong, but it is incomplete. A person who takes three considered pictures, and looks at them again with a friend, has probably lost nothing and may have gained something. A person who holds up a phone for an entire concert has made a different bargain. The camera is not the enemy of memory. Inattention is, and it was with us long before the camera was.`,
blocks:[{type:"mcq",instruction:"Choose the correct letter, A, B, C or D.",questions:[
{q:"What does the writer say about the early museum study?",options:["Its results have never been repeated.","It was reported in a one-sided way.","It used too few visitors.","Its author later rejected it."],key:"B",ev:"One detail received much less attention."},
{q:"What happened when visitors zoomed in on part of an object?",options:["They remembered only the part in the picture.","They forgot the object more quickly.","They remembered the whole object well.","They took longer to finish the tour."],key:"C",ev:"that included the parts that were outside the picture"},
{q:"How were the later experiments different from the museum study?",options:["The volunteers decided what to photograph.","The volunteers were professional guides.","The volunteers were not allowed to listen.","The volunteers used better cameras."],key:"A",ev:"When researchers allowed volunteers to take pictures freely during a tour"},
{q:"What did volunteers with a camera find harder in the later experiments?",options:["recognising paintings","remembering spoken information","paying attention to other visitors","finding their way around"],key:"B",ev:"They did, however, recall less of what they had heard."},
{q:"What is the writer's main point in the final paragraph?",options:["People should stop taking photographs at concerts.","Photographs are more reliable than memory.","How we use a camera matters more than whether we use one.","Attention is worse today than it was in the past."],key:"C",ev:"The camera is not the enemy of memory. Inattention is"}]},
{type:"ynng",instruction:"Do the following statements agree with the views of the writer? Write YES, NO or NOT GIVEN.",questions:[
{q:"The idea that cameras weaken memory is unreasonable.",key:"NO",ev:"The claim is plausible"},
{q:"Making a decision about a picture helps people to pay attention.",key:"YES",ev:"Choosing what to zoom in on requires a decision, and decisions require attention."},
{q:"The study about sharing pictures online is of greater concern than the museum study.",key:"YES",ev:"I find this result more worrying than the original museum study"},
{q:"Printed albums should be used in schools to improve memory.",key:"NOT GIVEN",ev:"Albums were taken from the shelf and discussed"},
{q:"Telling people to put their phones away is completely wrong.",key:"NO",ev:"Advice to put the phone away is not wrong, but it is incomplete."}]},
{type:"gap",instruction:"Complete the summary. Choose ONE WORD ONLY from the passage for each answer.",questions:[
{q:"Tourists who took pictures to share online ____ the experience less.",key:"enjoyed",ev:"Those who planned to share enjoyed the experience less."},
{q:"When they described the day, they saw it as an ____ would.",key:"observer",ev:"they tended to describe it as an observer might"},
{q:"In the past people kept their pictures in ____ and discussed them.",key:"albums",ev:"Albums were taken from the shelf and discussed"},
{q:"This kind of ____ about an event makes the memory stronger.",key:"talking",ev:"talking about an event in this way strengthens the memory of it"}]}]}],
writing:{
academic:{title:"Task 1",text:"The line graph shows the number of passengers, in millions, who used three types of public transport in one city between 2000 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",visual:{kind:"line",title:"Passengers by type of transport, 2000–2025",unit:"millions a year",columns:["2000","2005","2010","2015","2020","2025"],series:[{name:"Bus",values:[62,58,51,47,30,41]},{name:"Tram",values:[12,18,27,35,24,43]},{name:"Ferry",values:[9,9,8,10,5,8]}]}},
general:{title:"Task 1",text:"You recently hired a boat for a day out with your family, and there was a problem with it. Write a letter to the manager of the boat hire company. In your letter: describe the problem, explain how it affected your day, and say what you would like the manager to do. Write at least 150 words. Begin your letter: Dear Sir or Madam,"},
essay:{title:"Task 2",text:"In many cities, people complain about noise more than they did in the past. What are the causes of this problem? What can be done to reduce it? Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words."}},
speaking:[
{title:"Part 1 · Introduction and interview",text:"Let's talk about water and the outdoors. Do you live near a river, a lake or the sea? How often do you spend time outdoors? Did you enjoy swimming when you were a child? Let's talk about photographs. Do you take many photographs? Do you prefer to take pictures of people or places?"},
{title:"Part 2 · Long turn",text:"Describe something that you repaired, or that somebody repaired for you. You should say: what it was, how it was broken, who repaired it, and explain how you felt when it was working again. You have one minute to prepare. Then speak for one to two minutes."},
{title:"Part 3 · Discussion",text:"Why do many people throw things away instead of repairing them? Should schools teach practical skills such as sewing or basic electronics? Do you think products were better made in the past? How could companies be encouraged to make things that last longer?"}]};
