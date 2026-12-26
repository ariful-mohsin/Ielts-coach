/** Words of the kind that often fill gaps in IELTS Listening. One per line: word (other accepted spellings after "/"), meaning, Bangla meaning, example. */
export type Level = "easy" | "medium" | "hard";
export type DictationWord = { word: string; accepted: string[]; meaning: string; bangla: string; example: string; level: Level };
const lists: Record<Level, string> = {
easy: `garden|land with plants next to a house|বাগান|The garden is open to visitors.
kitchen|the room where you cook|রান্নাঘর|We share a kitchen on the second floor.
ticket|a paper or code that lets you enter or travel|টিকিট|A ticket costs five pounds.
station|a place where trains or buses stop|স্টেশন|Meet me outside the station.
market|a place where people buy and sell|বাজার|The market opens at seven.
bridge|a road or path over a river|সেতু|Turn left after the bridge.
blanket|a warm cover for a bed|কম্বল|Please bring a blanket for the trip.
doctor|a person who treats sick people|চিকিৎসক|The doctor is free on Monday.
library|a place to read and borrow books|গ্রন্থাগার|The library closes at nine.
breakfast|the first meal of the day|সকালের নাস্তা|Breakfast is included in the price.
address|where someone lives or works|ঠিকানা|Can you spell your address?
deposit|money you pay first to hold something|অগ্রিম জমা|You need to pay a deposit.
insurance|a plan that pays if something goes wrong|বীমা|Does the price include insurance?
holiday|a time when you do not work|ছুটি|The office is shut for the holiday.
passport|a document for travelling abroad|পাসপোর্ট|Please show your passport.
weather|sun, rain, wind and so on|আবহাওয়া|The weather was cold and wet.
furniture|tables, chairs and beds|আসবাব|The flat comes with furniture.
swimming|moving through water|সাঁতার|Swimming lessons start in May.
painting|a picture made with paint|চিত্রকর্ম|The painting is on the first floor.
bicycle|a vehicle with two wheels|সাইকেল|You can rent a bicycle here.
teacher|a person who helps others learn|শিক্ষক|The teacher will send you an email.
hospital|a place for sick or hurt people|হাসপাতাল|The hospital is near the park.
email|a message sent by computer or phone|ইমেইল|I will confirm by email.
river|water that flows to the sea|নদী|The path follows the river.
island|land with water all around it|দ্বীপ|A boat goes to the island twice a day.
summer|the warmest season|গ্রীষ্ম|The course runs in summer.
winter|the coldest season|শীত|The road is closed in winter.
student|a person who studies|শিক্ষার্থী|Every student gets a card.
museum|a building with old or special things|জাদুঘর|The museum has a small shop.
airport|a place where planes land|বিমানবন্দর|A bus goes to the airport.
jacket|a short coat|জ্যাকেট|Bring a waterproof jacket.
cheese|food made from milk|পনির|They make cheese on the farm.
forest|a large area of trees|বন|Many birds live in the forest.
mirror|glass that shows your face|আয়না|There is a mirror in the hall.
window|glass in a wall|জানালা|The window is broken.
dinner|the main evening meal|রাতের খাবার|Dinner is served at eight.
parking|a place to leave a car|গাড়ি রাখার জায়গা|Parking is free at weekends.
morning|the early part of the day|সকাল|The tour leaves in the morning.
football|a team sport with a ball|ফুটবল|There is a football club for children.
picnic|a meal you eat outside|বনভোজন|We will have a picnic by the lake.`,
medium: `accommodation|a place to live or stay|থাকার জায়গা|The college helps with accommodation.
restaurant|a place where you pay for a meal|রেস্তোরাঁ|The restaurant is on the top floor.
environment|the natural world around us|পরিবেশ|Plastic harms the environment.
government|the group that rules a country|সরকার|The government paid for the study.
temperature|how hot or cold something is|তাপমাত্রা|Check the temperature every hour.
laboratory|a room for science work|গবেষণাগার|The samples are in the laboratory.
necessary|needed|প্রয়োজনীয়|Experience is not necessary.
separate|not together|আলাদা|Put glass in a separate box.
February|the second month|ফেব্রুয়ারি|The course begins in February.
Wednesday|the day after Tuesday|বুধবার|The class is on Wednesday.
certificate|a paper that proves something|সনদ|You will receive a certificate.
equipment|the tools needed for a job|সরঞ্জাম|All equipment is provided.
vegetarian|a person who eats no meat|নিরামিষভোজী|Is there a vegetarian choice?
assignment|a piece of work for a course|নির্ধারিত কাজ|The assignment is due on Friday.
questionnaire|a list of questions for a study|প্রশ্নপত্র|Please fill in the questionnaire.
receipt|a paper that shows you paid|রসিদ|Keep the receipt.
calendar|a list of days and months|দিনপঞ্জি|Write the date in your calendar.
knowledge|what a person knows|জ্ঞান|Local knowledge is useful.
professional|done as a paid job|পেশাদার|She is a professional photographer.
colleague|a person you work with|সহকর্মী|My colleague will call you.
business|the work of buying and selling|ব্যবসা|He runs a small business.
management|control of a company or project|ব্যবস্থাপনা|She teaches time management.
advertisement|a notice that sells something|বিজ্ঞাপন|I saw your advertisement online.
entertainment|things people enjoy watching or doing|বিনোদন|There is live entertainment at night.
population|all the people in a place|জনসংখ্যা|The population doubled in ten years.
agriculture|farming|কৃষি|Agriculture uses most of the water.
pollution|dirt in air, water or land|দূষণ|Noise pollution affects sleep.
photograph|a picture from a camera|আলোকচিত্র|Attach a recent photograph.
exhibition|a public show of art or things|প্রদর্শনী|The exhibition ends in June.
theatre/theater|a place to watch plays|নাট্যশালা|The theatre has two hundred seats.
neighbour/neighbor|a person who lives near you|প্রতিবেশী|A neighbour found the keys.
programme/program|a plan of events, or a show|কর্মসূচি|The programme starts at ten.
centre/center|the middle, or a building for an activity|কেন্দ্র|The sports centre is new.
jewellery/jewelry|rings, necklaces and so on|গয়না|She makes silver jewellery.
transport|a way of moving people or goods|পরিবহন|Public transport is cheap here.
guarantee|a firm promise|নিশ্চয়তা|The phone has a two-year guarantee.
beginning|the start|শুরু|Come at the beginning of March.
successful|having a good result|সফল|The project was successful.
different|not the same|ভিন্ন|Each room has a different view.
interesting|making you want to know more|আগ্রহজাগানো|The talk was interesting.`,
hard: `entrepreneur|a person who starts a business|উদ্যোক্তা|A young entrepreneur opened the shop.
Mediterranean|the sea between Europe and Africa|ভূমধ্যসাগর|The plant grows near the Mediterranean.
archaeology/archeology|the study of old buildings and objects|প্রত্নতত্ত্ব|She studied archaeology at university.
psychology|the study of the mind|মনোবিজ্ঞান|He gave a lecture on psychology.
pharmaceutical|about making medicines|ওষুধশিল্প-সংক্রান্ত|She works for a pharmaceutical company.
millennium|one thousand years|সহস্রাব্দ|The tower was built at the start of the millennium.
bureaucracy|a system with many official rules|আমলাতন্ত্র|Too much bureaucracy slows the work.
miscellaneous|of many mixed kinds|নানা রকম|Put it in the box for miscellaneous items.
surveillance|careful watching|নজরদারি|The street is under surveillance.
conscientious|careful to do work well|দায়িত্বশীল|She is a conscientious worker.
rhythm|a regular beat|ছন্দ|The song has a slow rhythm.
silhouette|a dark shape against light|ছায়ামূর্তি|We saw the silhouette of a tree.
manoeuvre/maneuver|a skilful movement|কৌশলী চালনা|It is a difficult manoeuvre in a small boat.
hygiene|keeping things clean|পরিচ্ছন্নতা|Food hygiene rules are strict.
hypothesis|an idea to be tested|অনুমান|The results support the hypothesis.
phenomenon|something that happens and can be studied|ঘটনা|This phenomenon happens every spring.
catastrophe|a terrible event|মহাবিপর্যয়|The flood was a catastrophe for farmers.
biodiversity|the range of living things in a place|জীববৈচিত্র্য|The forest has rich biodiversity.
fluorescent|giving a very bright light|প্রতিপ্রভ|The room has fluorescent lights.
itinerary|a plan of a journey|ভ্রমণসূচি|I will send you the itinerary.
reservoir|a lake that stores water|জলাধার|The reservoir supplies the city.
aesthetic/esthetic|about beauty|নান্দনিক|The change was made for aesthetic reasons.
chronological|in order of time|কালানুক্রমিক|List your jobs in chronological order.
physiotherapy|treatment with exercise and movement|ফিজিওথেরাপি|He needs physiotherapy for his knee.
sustainability|using things without running out|টেকসই অবস্থা|The talk is about sustainability.
irrigation|bringing water to crops|সেচ|Irrigation began in the dry season.
infrastructure|roads, power and other basic systems|অবকাঠামো|The city needs better infrastructure.
parliament|the group that makes laws|সংসদ|The law passed through parliament.
pneumonia|a serious illness of the lungs|নিউমোনিয়া|He was in hospital with pneumonia.
camouflage|colours that help something hide|ছদ্মবেশ|The insect uses camouflage.
acquaintance|a person you know a little|পরিচিত ব্যক্তি|An acquaintance told me about the job.
occurrence|something that happens|ঘটনা|Heavy snow is a rare occurrence.
embarrassment|a feeling of shame|বিব্রতবোধ|He laughed to hide his embarrassment.
simultaneously|at the same time|একই সঙ্গে|Two talks will run simultaneously.
deterioration|becoming worse|অবনতি|Damp causes deterioration of the paper.
Antarctic|the area around the South Pole|দক্ষিণ মেরু অঞ্চল|They sailed to the Antarctic.
queue|a line of waiting people|সারি|There was a long queue at the gate.
quarantine|time kept apart to stop disease|সঙ্গনিরোধ|The dogs spend a week in quarantine.
liaison|contact between groups|সমন্বয়|She works in liaison with local schools.
vaccination|an injection that prevents disease|টিকাদান|Vaccination is free for children.`
};
export const dictationWords: DictationWord[] = (Object.keys(lists) as Level[]).flatMap(level => lists[level].split("\n").map(line => {
  const [spellings, meaning, bangla, example] = line.split("|"), accepted = spellings.split("/");
  return { word: accepted[0], accepted, meaning, bangla, example, level };
}));
export const isCorrect = (word: DictationWord, answer: string) => word.accepted.some(a => a.toLowerCase() === answer.trim().toLowerCase());
export function pick(words: DictationWord[], count: number) {
  const deck = [...words];
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck.slice(0, count);
}
/** Twenty words that get harder: six easy, eight medium and six hard. */
export const testWords = () => (["easy", "medium", "hard"] as Level[]).flatMap((level, i) => pick(dictationWords.filter(w => w.level === level), [6, 8, 6][i]));
