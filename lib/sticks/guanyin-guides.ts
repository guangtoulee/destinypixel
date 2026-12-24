import readings02 from "./guanyin-guides-02-33.json";
import readings34 from "./guanyin-guides-34-60.json";
import readings61 from "./guanyin-guides-61-80.json";
import readings81 from "./guanyin-guides-81-100.json";

// Story headings and verse order follow the Chinese Temples Committee edition.
// All examples, readings, reflection questions and FAQs below are editorial.
type Guide = {
  story: string;
  reading: string[];
  questions: [string, string, string, string];
  faq: [string, string];
};

function fromJson(rows: Record<string, {story: string; reading: string[]; questions: string[]; faq: string[]}>) {
  const guides: Record<number, Guide> = {};
  for (const [id, row] of Object.entries(rows)) {
    const { questions, faq } = row;
    if (questions.length !== 4 || faq.length !== 2) throw new Error("Incomplete Guanyin reading " + id);
    guides[Number(id)] = {
      ...row,
      questions: [questions[0], questions[1], questions[2], questions[3]],
      faq: [faq[0], faq[1]],
    };
  }
  return guides;
}

export const guanyinGuides: Record<number, Guide> = {
  ...fromJson(readings02),
  ...fromJson(readings34),
  ...fromJson(readings61),
  ...fromJson(readings81),
  1: {
    story: "Zhongli attains the Way. The story title names a destination. The poem takes us back to the very beginning, when heaven and earth first part. Read together, they stretch a single lucky day across a whole lifetime. Imagine coming back to this day years from now. Which of the promises you made would you most like to have kept?",
    reading: [
      "There is a wedding sound to the opening couplet. A good match, a fortunate day and a well-chosen hour all belong to the language of celebration. Think about the work that goes into making a gathering feel effortless. Someone checks that the guests can travel, that the two families understand the plan and that the people at the center of it actually want the same occasion.",
      "How will you know when “everything is ready”? Suppose you and a friend have been talking for years about opening a little bakery. Now a shop is available and the owner wants an answer tomorrow. You might agree about the bread, the neighborhood and even the rent. Have you agreed who gets up at four, who can take a holiday in August and who carries the keys if one of you needs to leave?",
      "Then the third line interrupts the wedding music. It speaks directly to the person holding the stick. Drawing this lot, it says, is no small matter. The next line pairs recognition by a ruler with the way you conduct yourself. In the bakery, that might come down to a paragraph in the lease. If your friend read your agreement aloud at a family dinner, which part would you hope they’d skip?",
      "It’s easy to call the day fortunate when the keys are finally in your hand. There’s a quieter bit of good fortune in the days before you sign, while the two of you still have time to work out a fair answer.",
    ],
    questions: [
      "What do we each mean when we say we are ready for the next step?",
      "Who needs a voice in setting the terms before the invitation goes out?",
      "Which shared expense have we quietly assumed the other person will cover?",
      "Where would a full night’s sleep fit into the week we’ve just planned?",
    ],
    faq: [
      "Does drawing the first stick mean I should start immediately?",
      "The poem celebrates a moment when several things fall into place at once. A deadline can feel a lot like that moment. One way to tell them apart is to ask what you’d still want to know if the shop were yours to take at any time.",
    ],
  },
  4: {
    story: "Yulian meets Shipeng. That little word “meets” leaves a great deal open. What would they recognize in each other after time apart? For one way to imagine the encounter, look at the mirror in the first line. It’s a thousand years old. Even when it’s whole again, the faces looking into it will have changed.",
    reading: [
      "Look carefully at the changes of scale. First there is an object small enough to hold. Then there are two people considering marriage, a household whose arrangements change, and finally children and grandchildren. Each line brings somebody else into the room. A reunion that feels simple when two people meet for coffee can look quite different once everyone affected has a place at the table.",
      "Imagine that you and a former partner have begun exchanging messages again. You remember the easy jokes and the way you used to spend Sundays. The old disagreement was about whose work took priority when one of you had to move. A round mirror gives you an appealing picture of what you miss. Turn it a little and ask what happened on the Monday mornings that followed those Sundays.",
      "The third line holds a surprise. Just when you might expect everything to go back to the way it was, the household changes. For two people considering a reunion, that could mean keeping two homes for a while. It could mean taking turns traveling. Even a decision about who makes the trip next Sunday would tell them something about whether the old disagreement still stands.",
      "There is a place here for a quieter kind of repair, too. Two relatives might settle how they will care for a parent while remaining distant in other parts of their lives. A mirror can reflect the present as faithfully as it reflects a familiar face.",
    ],
    questions: [
      "If we tried again, what would we do differently on an ordinary Monday?",
      "What would need to change before I could work with this colleague again?",
      "How would a reunion affect the people who already share my household expenses?",
      "How much time alone do I need to feel at home with someone again?",
    ],
    faq: [
      "Does the round mirror mean I’m meant to get back together with someone?",
      "A reunion is one possibility the poem entertains. It leaves both people free to decide. When only one person wants to try again, there may still be something worth recovering from that time, even if it’s simply a part of your own life you’ve missed.",
    ],
  },
  8: {
    story: "Yao Neng encounters an immortal. There’s a hint of that sudden encounter tucked into the third line of the poem, in the word 忽然, “all of a sudden.” After years of wind and snow, a tree finds a use in a single day. What could possibly change that fast? The last line gives us a building in need of a beam.",
    reading: [
      "It takes a while to pick out one tree in a forest of pines and cypresses. Walk around it, though, and you can begin to see what a builder might see. Here’s a trunk long enough to span the hall, with a straight run of grain. All through those winters when the trees looked much the same from a distance, this one was quietly reaching the height a builder might need.",
      "At a community theater, a volunteer has spent three seasons labeling cables, checking lights and drawing little maps of the backstage cupboards for the next crew. Then the technical director is away on opening night. The volunteer is the first person everyone turns to. The invitation is sudden. The capacity to make sense of the room has been growing on ordinary evenings when the theater was empty.",
      "What makes a piece of timber fit for a beam is its ability to bear a particular load. If you have been waiting to be noticed, try describing your experience in terms of what it can support. “I kept a record” becomes “another crew could set up the stage from my notes.” The second sentence gives a prospective collaborator a reason to call.",
      "There is a limit to the weather metaphor. A tree that has survived a storm still needs sound roots. A person who has done difficult work may need a second pair of hands, decent equipment or time off. Before agreeing to hold up a roof, look around at what will hold up the other end.",
    ],
    questions: [
      "Which quiet habit has made it easier for someone to rely on me?",
      "What do people call me about ten minutes before the doors open?",
      "Which tools or materials have I been supplying at my own expense without noticing?",
      "When everyone turns to me, who can take over long enough for me to rest?",
    ],
    faq: [
      "Why does a poem about success spend so much time on bad weather?",
      "The storms tell us how long the trees have been there. The call to put them to use comes much later. If you’ve just been offered a larger role, it’s worth counting the years of work that made someone think of you in the first place.",
    ],
  },
  9: {
    story: "Kongming chooses his generals. A commander has to decide who should be entrusted with a task. The verse paired with this heading says surprisingly little about military talent. It turns the light on the person making the choice, asking how a private inclination would sound if it had to be explained in public.",
    reading: [
      "The first two lines are blunt about private motives. Then comes an unexpected pair of images. You can hold a piece of clear ice in your palm and look straight through it. The moon is so far away that everyone standing in the courtyard can see it at once. There’s a difference between being certain, in your heart, that you’ve acted fairly and giving everyone else a chance to judge for themselves.",
      "Suppose a group of friends is choosing an artist to paint a mural in a shared courtyard. Your cousin has sent in a beautiful sketch. You also know that giving them the commission would settle an awkward family obligation. Both things can be true. Before the group looks at the sketches, what do they need to know about your connection? Who else could make the choice?",
      "You could say, “This one’s my cousin’s. I’ll sit this vote out.” That tells the group something it needs to know before deciding. What your cousin told you at dinner can stay in the family. The other artists might have a different question altogether. Had the group agreed on the budget and the size of the wall before anyone picked a favorite?",
      "You can use the same distinction in a conversation between two people. “Everyone thinks you should take the job” is difficult to answer. “I would be glad to live closer to my family if you took it” makes your stake in the decision visible. The other person now has something honest to respond to, even if their answer disappoints you. That small shift gives both of you a fairer conversation.",
    ],
    questions: [
      "When I say “we both know,” have I given the other person a chance to disagree?",
      "Could a person who missed the meeting explain how we chose the successful applicant?",
      "Who benefits from this purchase, and does everyone contributing know that?",
      "Which parts of my health story am I comfortable sharing, and with whom?",
    ],
    faq: [
      "How much do I owe the people asking for an explanation?",
      "In the courtyard, the family connection matters because it could influence the vote. Details of a private conversation belong to the people who had it. You can give a clear account of your own part in a decision and still keep someone else’s confidence.",
    ],
  },
  11: {
    story: "A letter recommends Jiang Wei. The small object in this heading matters. A letter can travel where its subject has never been, carrying a judgment about someone from a person who knows them to a person who might give them a chance. The poem ends with a similar journey from one helpful person to a place where others can help.",
    reading: [
      "The poem barely has time to celebrate a promising start before family life gets in the way. Everyone’s busy. You may know the peculiar disappointment of finally finding someone willing to help, only to have three weeks go by without a word. From your end it feels like a door closing. At the other end someone may be looking after a relative, saving your letter for a quiet evening.",
      "Then the poem brings a deer and an arrow into view. One way to approach this compressed image is to think about aim. What exactly is the favor you are hoping for? A vague request to “put in a good word” leaves a potential supporter with a surprising amount of work. They have to guess whom to approach, which part of your story matters and what you want the recipient to do.",
      "Imagine a young translator hoping to meet a publisher. A former teacher has offered to help. The translator could send a short sample, name the editor whose list suits the book and explain why a fifteen-minute conversation would make a difference. The teacher can then decide whether the introduction makes sense and whether there is time to write it.",
      "The last line says 貴人 twice. In the translator’s case, the first person knows the work well enough to recommend it. The second knows which books a publisher is looking for this year. Between them, they can open a door neither could open alone. The teacher can write an honest letter without having to guess what the editor will think of the book.",
    ],
    questions: [
      "When family takes up every evening, how do I let someone know I still want to see them?",
      "What small sample of my work could travel with a recommendation?",
      "What costs would I need to understand before accepting an invitation to travel?",
      "Who could cover a family errand on the day of my appointment?",
    ],
    faq: [
      "What if the person who offered to help hasn’t written back?",
      "The opening lines allow for a delay. If the date matters, a short note with the deadline and an easy way to decline can spare you both a good deal of guessing. A recommendation is a favor, and the person writing it needs time to consider it.",
    ],
  },
  12: {
    story: "Wu Ji meets a teacher. A meeting like that changes what being stuck can feel like. You may still be standing in the same spot, looking at the same mountain, yet somebody beside you can point out a path you have walked past a dozen times. The poem plays with just this difference between distance and difficulty.",
    reading: [
      "The opening puts 否 and 泰, obstruction and ease, almost shoulder to shoulder. Then the pace changes. The person coming out of the mountains walks slowly. Anyone who’s had a good teacher may recognize those two speeds. A sentence scribbled in the margin can change how you see a problem in seconds. Learning to do the work yourself takes considerably longer.",
      "Consider a student who keeps beginning a research paper and abandoning it. A tutor notices that the draft tries to answer three questions using the same handful of letters. Together they choose one question that the letters can actually answer. The relief is immediate. Sorting the documents, checking dates and writing the pages may still take most of the term.",
      "The tiger and rabbit appear in the line about welcome news. Readers sometimes turn these animals into a private calendar. For a different approach, think about what news would be useful enough to change your plans. It could be the date the archive reopens, a reply from a supervisor or confirmation that a box of records has survived. Write down where you could check for it.",
      "What might it feel like to find quiet in the middle of a busy afternoon? The student still has a desk covered with papers. But now, each time she picks up a letter, she knows what she’s looking for. Some go back in the box unopened. For the first time all week, the pile gets smaller.",
    ],
    questions: [
      "What would I like to understand about the way we keep returning to the same disagreement?",
      "Where exactly in the task would a demonstration save me another afternoon of guessing?",
      "Which unfamiliar word on the estimate would I like someone to explain?",
      "What would make the next busy afternoon feel a little less tiring?",
    ],
    faq: [
      "Can the tiger and rabbit tell me when a reply will arrive?",
      "The line about the two animals opens with 若, a word that means “if.” It leaves the date open. If you’re waiting on an archive, the useful distinction may be between the day you expect to hear back and the day you’ll need to make other plans.",
    ],
  },
  13: {
    story: "Luo Tong becomes a pupil. Of all the advantages the poem gives its speaker, the one in the story title is easily overlooked. Who gets to stop someone in the middle of a performance and ask them to start again? A teacher can do just that, even when everyone else in the room has come to hear a famous name.",
    reading: [
      "The first two lines describe surroundings. Fine things are everywhere the speaker looks. When that has always been the view from your window, it can be hard to see how much of your starting point came from other people. A family workshop, a spare room in which to practice and an uncle who knows whom to call can all feel like ordinary features of the world.",
      "The purple robe and the gold fish pouch in the third line are a different kind of gift. Someone in authority presents them, and other people can recognize the honor they convey. Think about the difference between owning a very good violin and being given a seat in an orchestra. The instrument makes certain things possible. The seat comes with a rehearsal time and a row of people listening for your entrance.",
      "If you are stepping into a visible role through a family connection, the most useful question may be who will still give you candid feedback. A trusted teacher might listen to a difficult passage twice, stop you at the same bar and explain why the rest of the section cannot hear the beat. That kind of attention can be hard to find once people start applauding.",
      "By the last line, the speaker’s name has crossed the seas. Back in the rehearsal room, the violinist beside you knows something the distant audience never will. On the first run through that tricky passage you lost your place. On the second, you caught their eye just in time for the two of you to come in together.",
    ],
    questions: [
      "What advantage did I grow up taking for granted that my partner may never have had?",
      "Who can give me an honest assessment even when my title makes that awkward?",
      "Whose unpaid time or borrowed equipment helped make this project affordable?",
      "Where can I admit I’m worn out without worrying about how it sounds?",
    ],
    faq: [
      "What if I didn’t grow up surrounded by luxury?",
      "The third line gives you another way into the poem. Think of the first time someone trusted you with a role you’d watched from the audience. What did that invitation make possible, and who could you still turn to when you needed a lesson?",
    ],
  },
  14: {
    story: "Ziya leaves office. The heading describes a particular departure, and the poem lets a crane show us how that departure might feel. The bird has wings before the cage opens. What changes at the threshold is the space available to use them. That is an inviting image when a role you once wanted has begun to feel too small.",
    reading: [
      "In the Chinese couplet, the word for cage, 樊籠, appears twice. The crane has barely flown out of one line before the bars are there again in the next. It’s a familiar feeling if you’ve ever left a job on Friday, slept in on Saturday and reached for your work phone the moment you woke up.",
      "Imagine leaving the committee that runs a neighborhood festival. You have handed over the keys and the account book. Yet the florist still calls your number, the printer still sends proofs to your address and every Saturday morning you wake up thinking about the seating plan. What would it take to finish the handover? Who needs the new contact list?",
      "Only after the threshold comes the roll call of directions. North, south, east and west are equally available for a line, an unusual luxury for anyone used to working toward one destination. Before you fill a newly empty Saturday, consider two very different ways you could spend it. Notice whether one of them comes from a wish you had almost forgotten.",
      "Then the crane changes direction one last time. Up it goes, high enough to see all four roads at once. From up there, the festival is a few bright tents in one corner of town. There are streets the bird has never followed and a river running all the way to the edge of the picture. That’s how I imagine the first Saturday the phone stays quiet.",
    ],
    questions: [
      "Which part of our routine would we each choose again if we were starting fresh?",
      "What duty could I hand over properly before deciding whether the entire role needs to change?",
      "What would my ordinary monthly expenses look like during a gap between roles?",
      "What would I like to do with an hour that is finally mine again?",
    ],
    faq: [
      "Is the crane telling me to resign?",
      "Ziya leaves his post in the title. What catches your eye in the poem may be something smaller and more specific. If all the calls went to the right person next week, would you still want to leave? That answer can help you tell what you want to be free of.",
    ],
  },
  16: {
    story: "Ye Mengxiong has an audience with the emperor. The title takes us to a place where someone with unusual authority can finally hear what a visitor has to say. The poem then takes an unexpected turn away from the court, down to a patch of dirty ground where a skilled worker sees something worth picking up.",
    reading: [
      "The first sign of change is barely visible. A worried brow relaxes for a moment. Anyone who has waited a long time for a chance to explain a problem may recognize that small physical release when a listener finally says, “Show me what happened.” The problem is still there, but you have somebody’s attention.",
      "The third line takes us from the clouds all the way down to the muck where the jade lies buried. How far down would you be willing to bend to take a closer look? Imagine a designer showing you a dated website they’ve spent years keeping in working order. You might be ready to close the tab before you ever reach the form at the bottom of the page.",
      "Now try getting through the form using only the keyboard. On the old site, the cursor gets trapped in the date field. In the designer’s version, a few taps take you straight through to the last question. Someone who uses a keyboard to get around the web could spot that difference in seconds. There’s the trained eye of the last line.",
      "If you’re on the other side of the desk, pause for a moment before moving on to the next portfolio. You could ask, “What’s one thing I can do here that I couldn’t have done a year ago?” Watch what happens to the face across the table. It might be the first time all morning that someone’s asked to see the work the designer is proudest of.",
    ],
    questions: [
      "What small act of care might I have missed because I was waiting for a grand gesture?",
      "Who knows enough about this particular problem to appreciate what changed?",
      "Which overlooked item in my records would help explain a confusing total?",
      "What have I stopped mentioning because I’ve gotten so used to working around it?",
    ],
    faq: [
      "Do I have to wait for someone to discover the hidden jade?",
      "The worker in the poem can recognize a good stone once it comes into view. The designer can help that happen. A twenty-second demonstration of the old form and the new one, using made-up details, tells a story that a polished screenshot would miss entirely.",
    ],
  },
  18: {
    story: "Cao Guojiu becomes an immortal. With a heading like that you might expect the poem to describe an escape from ordinary time. Instead it begins with sunset and moonrise, a sequence so familiar that we can go for weeks without looking up to see it. The extraordinary event in the title sits beside the most dependable rhythm in the verse.",
    reading: [
      "The golden crow descends in the west as the hare rises in the east. These are poetic figures for the sun and moon. Try following them with your eyes across an imaginary sky. To see the light that is arriving, you have to turn away from the place where you last saw daylight.",
      "That movement can be useful when two people share a home but live on different clocks. Picture a baker returning from an early shift just as a musician is getting ready to leave for a rehearsal. Each remembers a moment when they came in hungry for conversation and found the other half asleep. They could easily read that timing as a measure of affection.",
      "On Wednesday the baker has the day off. The musician gets up late and wanders into the kitchen just as the second pot of coffee is ready. An hour goes by before either looks at the clock. Ask them when they last had a night out together and the answer might be months ago. Ask them how often they do this and the answer might be every week.",
      "The last lines list people whose days have very different shapes, from monks to farmers to merchants. All of them live under the same sky. The pleasure of the ending lies in the freedom it gives each to find a rhythm of their own. For the two people in the kitchen, Wednesday breakfast may be the one appointment worth keeping.",
    ],
    questions: [
      "When do we both have enough attention left to enjoy a real conversation?",
      "Whose working hours have we overlooked in choosing a regular meeting time?",
      "Which regular costs and incoming payments fall at awkward points in the month?",
      "Which part of my day would I miss most if my hours changed?",
    ],
    faq: [
      "Does day following night mean nothing in my situation will change?",
      "The sun sets every day. What you’re doing when it goes down can change considerably, even from one week to the next. If you keep missing each other by an hour, the pattern itself may tell you when you’d have the best chance of meeting.",
    ],
  },
  20: {
    story: "Jiang Taigong meets King Wen. It takes a moment to read that title. The poem makes us wait. First there’s a whole season of rain, then a clearing sky and the slow return of the light. Only at the very end does something happen as quickly as a meeting between two people. The Dragon Gate is crossed in a single leap.",
    reading: [
      "There’s a special joy in the first clear day of a wet spring. Even before the ground has dried, people start coming outside to see what’s survived. In the second line the moon hare and the sun crow take turns shining a little brighter. For a moment it feels as though we’ve watched a whole series of days and nights go by. Anyone waiting for a chance to show their work knows how much can get done while the sky clears.",
      "Think of a photographer who has spent a year trying to exhibit a series of portraits. A small gallery finally has a cancellation. The invitation arrives on Friday and the pictures would need to be on the wall by Tuesday. From the outside, it looks like the lucky break that changes everything in a weekend.",
      "Now read the third line, where an old matter reaches completion and a new one can go forward. Have the sitters agreed to a public exhibition? Are the prints ready? Does the photographer know which picture should hang by the door? Some of the least glamorous decisions made during that long rainy season will determine whether a short opening in the calendar can actually be used.",
      "Imagine standing in the gallery on Tuesday night. People keep asking how the photographer managed it all in four days. Look closely at the dates on the little labels under the portraits. The answer is right there on the wall.",
    ],
    questions: [
      "What unfinished conversation would help us enter a new phase with fewer misunderstandings?",
      "If an invitation arrived on Friday, which part of my work could I show on Tuesday?",
      "Which costs belong to finishing the old project, and which would come with the new one?",
      "When plans change at short notice, which part of my routine helps me stay rested?",
    ],
    faq: [
      "Why does the light return so slowly if the leap happens all at once?",
      "The second line repeats 漸, “gradually.” By the time the leap comes, an old piece of business has already been settled. If you’re waiting for an opening, which part of the job could be finished even while it’s still raining?",
    ],
  },
  21: {
    story: "Li Dan’s match is called a union of dragon and phoenix in the story title. Look again at the third line of the verse. The dragon is still there, only this time it meets a serpent. Then, just when you think you’ve sorted out the pairs, bears wander into a dream. What holds these images together is the delight of finding company.",
    reading: [
      "The first half treats marriage with a sense of wonder. Out of all the people who might have met, how did these two lives come to share a story? For someone looking back on a chance meeting, the language of heaven can express just how improbable that encounter still feels years later.",
      "There is a second question worth asking after the story of how you met. How do the two of you make a home? Think of a couple planning their first holiday together. One remembers a kitchen full of cousins, neighbors coming through an unlocked door and a table that could always fit another chair. The other remembers a train ride to the coast with just one parent and a bag of sandwiches.",
      "Both may speak warmly about spending the day “with family” and picture almost opposite things. Ask each person to describe the hour they would most like to keep from their childhood version of the holiday. The answer may reveal a wish for a lively meal or for a little uninterrupted time with someone they love. It becomes easier to plan once each wish has a name.",
      "At the end, the dream gives way to joy at a reunion. I like to picture the couple taking an early train to the coast, then arriving late at the noisy kitchen, a little sand still in their shoes. Someone pulls up an extra chair. Next year they may choose a different way to spend the day. This year they’ve found room for both versions of home.",
    ],
    questions: [
      "Which family tradition would I love to share with a partner, and which could I let go?",
      "When we promise to work closely, how much time together does each of us imagine?",
      "What expectations about gifts or family visits would affect our shared budget?",
      "At a big family gathering, where can I take a quiet break if I need one?",
    ],
    faq: [
      "Do the dragon and serpent tell me which zodiac signs make a good match?",
      "Even the pair in the story title differs from the one in the poem. There’s no list of compatible signs here. The question the verse actually asks is much more personal. When you look back at how you met, can you believe it happened by chance?",
    ],
  },
  29: {
    story: "Zhao Zilong rescues A Dou. Read the poem on its own and it’s easy to picture the crowd, dazzled by the sight of a bright sword. Read it again with the story title in mind and one person in the picture matters more than all the others. From A Dou’s point of view, the question is whether someone can get him to safety.",
    reading: [
      "The poem plays a little trick with time. First we see the flash of the blade. Then it’s back in the case, where the metal has stayed free of dust. When it comes out again in the third line we see a hand holding it. Someone knew what was in the case and when it would be useful.",
      "A skill can spend a surprisingly long time in a case like that. Perhaps you grew up speaking two languages at home and rarely use one of them at work. At a neighborhood meeting about a new playground, a parent explains that several families cannot follow the discussion. They ask whether you would be willing to help everyone hear what those families have to say.",
      "In this example the person who brings the sword into the light is the parent who noticed a gap in the conversation. The skill becomes visible through a specific invitation. Before accepting it, you might ask which part of the meeting needs interpreting, whether everyone is happy with the arrangement and who can help with unfamiliar technical terms.",
      "The last line gives us the admiring crowd. There’s another moment I’d love to see in the playground story, a week later, when someone brings around the minutes of the meeting. A parent runs a finger down the list of suggestions and stops at the one about a swing a child could use from a wheelchair. “There,” they say. “That’s the one we asked for.”",
    ],
    questions: [
      "When someone confides in me, have I checked whether they want help, company or simply a listener?",
      "Who’s seen me do something well that I rarely get to do in my current role?",
      "Who will cover the time and materials involved in a favor that has grown into regular work?",
      "What kind of company, if any, would I welcome at an appointment?",
    ],
    faq: [
      "What does the sword mean if I’m trying to avoid a fight?",
      "Nobody strikes a blow in these four lines. What people notice is the sight of the blade and the authority of the person carrying it. In a room full of raised voices, someone who can make sure a quieter person gets heard may be just as striking.",
    ],
  },
  42: {
    story: "Mulian sees his mother. There’s a whole poem’s worth of feeling in those four words, especially for anyone who has ever dreamed of seeing a parent again. The verse that goes with the title widens the circle until it takes in every living being. One way to read it is to begin with a single person you miss and follow the traces of their kindness outward.",
    reading: [
      "The poem opens with a gift from the highest authority in the land. Then it says something puzzling about making further petitions. Nothing is added, nothing taken away. If you’ve ever worried about getting a ceremony exactly right, there’s some comfort in those words. How much of what matters to you was already there before anyone lit the first stick of incense?",
      "Picture a family gathering on the anniversary of a mother’s death. One child wants to prepare the dish she used to make for visitors. Another would like to spend the afternoon at a temple. A third finds the anniversary difficult and would rather go for a walk. Each may be afraid that the others will read a different choice as a sign of how much they cared.",
      "If the third line includes every living being, it surely includes the three people trying to decide what to do on a difficult afternoon. One small kindness might be to leave the kitchen door open for anyone who wants to drop in. Another might be to wrap up a plate for the one who’d like to eat alone when they get home.",
      "The last line places the human world and the heavens in a single thought. People with very different beliefs may still recognize the wish to extend the kindness they received. A recipe written out for a younger relative can carry the memory of a generous table to a house its original host never visited.",
    ],
    questions: [
      "Whose way of remembering someone do I find hardest to understand, and what could I ask them?",
      "Which person quietly keeps our shared work going when somebody needs to be away?",
      "How can everyone take part in a family occasion without being pressed to spend beyond their means?",
      "If a difficult anniversary is approaching, what support would I like to have available?",
    ],
    faq: [
      "Do I need to pay for a ceremony after drawing this stick?",
      "The verse sets no price and asks for no further offering. A prayer or a family custom can have great personal meaning. The second line leaves room for the person who can only come for a few minutes, sit quietly and remember.",
    ],
  },
  43: {
    story: "A practitioner attains the Way. The title leaves the traveler unnamed. Looking for some sign of what this person has learned, I keep coming back to the second line. Three times in seven characters, the poem returns to 自, “self.” How does someone grow, find nourishment and come to rest in a world where everything around them keeps changing?",
    reading: [
      "Where I notice that mixture of change and completeness most is in a kitchen garden. In spring you can see bare spaces between the seedlings. By summer the leaves touch. In autumn the beds start to look empty again. Ask the person carrying an armful of green onions into the kitchen when the garden was at its best and they might well say today.",
      "Think of the first supper you manage to cook in a new home. You know where the pan is, you’ve found a shop nearby that sells the rice you like, and for once you don’t have to eat standing up. For a few minutes, with half the boxes still unpacked, you have everything you need.",
      "If you have recently moved somewhere new, try a small experiment with the third line and its profusion of sights. Take the same short walk twice. The first time, find your destination. On the return trip, notice what else is there. A window full of musical instruments, a notice about a language exchange or a bench under a tree can begin to turn a route into a neighborhood.",
      "At the very end the speaker thanks the sages. Think back to that first supper. You can make the dish with your eyes shut now, yet when you lift the lid to check the rice you can almost hear the voice of the person who taught you how. In that small way, they’re still there in the kitchen with you.",
    ],
    questions: [
      "What do I enjoy doing alone that also makes me happier to come home to someone?",
      "What do I do by instinct now that I once had to ask someone to show me?",
      "Which ordinary comfort do I value enough to make room for it in my budget?",
      "What part of my daily routine do I miss most when life is unsettled?",
    ],
    faq: [
      "Why give thanks at the end of a poem about self-reliance?",
      "The speaker seems quite at ease with both ideas. One of the nicest ways to remember a good teacher is to catch yourself passing on a lesson of theirs, word for word, years after you thought you’d forgotten it.",
    ],
  },
  45: {
    story: "Renzong meets an immortal. It’s a grand encounter to imagine, an emperor face to face with someone who can live forever. Then the poem brings the whole thing down to the scale of a single swallow. The person holding the cup is terribly thirsty. At that moment, what gift could either of those two figures give that would be more welcome than a drink?",
    reading: [
      "To see how gentleness gets the upper hand in the first line, imagine two people trying to loosen a knot in a fine necklace. Pulling hard on opposite ends makes the knot smaller. The person who sets the chain down and gives one loop a little slack may be the first to see where the ends actually go.",
      "A conversation about a looming deadline can tighten in much the same way. A designer has been waiting for a photograph. The photographer is still waiting for permission to use it. With every message demanding the finished page, both people spend a little more time defending themselves and a little less time thinking about what else could go in the space.",
      "“We still need a picture by four. Which ones can we use today?” There’s a little slack in the chain now. The photographer remembers a second portrait from the same sitting, already cleared for publication. It had been set aside because the subject was laughing. The designer tries it on the page and likes it better.",
      "The poem’s second line imagines a household where small kindnesses have accumulated over the years. I think of the person who sets a glass of water by the door every afternoon just before someone walks home in the heat. The last line calls the drink precious nectar. On a day like that, plain water would taste just as sweet.",
    ],
    questions: [
      "How could I state a firm boundary in words that leave the other person’s dignity intact?",
      "How could I make the deadline clear without putting someone on the defensive?",
      "What form of help could I comfortably offer without making a financial promise?",
      "On a difficult day, what kind of help would come as a real relief?",
    ],
    faq: [
      "Does being gentle mean I have to give in?",
      "You can speak softly and still say, “I can’t agree to that.” The designer keeps both the deadline and the need for permission firmly in view. And if someone keeps ignoring a clear refusal, you’re free to end the conversation.",
    ],
  },
  47: {
    story: "Liang Hao passes the examinations. A short title for what the third line suggests was a long wait. It speaks directly to people who fear that recognition has come too late. If you’ve watched a classmate celebrate a milestone you’re still working toward, you may know the feeling of being genuinely happy for them and a little sore all the same.",
    reading: [
      "The flowers at the start of the poem land on brocade. Look between the petals and there’s a design already woven into the cloth, thread by thread, long before the flowers arrived. What would you see if you looked at the years before a public success as closely as you looked at the day it was announced?",
      "A reader returning to school after years away might recognize the fabric more easily than the flowers. Consider a shopkeeper studying for a formal qualification in a second language. Years of listening to customers have given her a fine ear for changes in tone. She knows how to explain an unfamiliar object in three ways and how to recognize when somebody is too polite to say they are lost.",
      "An examination may ask for different things. There may be a timed essay, unfamiliar spelling conventions and a particular way of presenting an argument. A disappointing first attempt can give her a list of things to practice. It says very little about the patience and ingenuity it took to help a visitor find the right thing in the shop yesterday.",
      "Imagine the shopkeeper hanging her certificate on the wall one day. The customers who’ve been coming in for years might be surprised to learn she only just qualified. For the rest of us the date on the paper marks the day she passed. They could tell us about the afternoon, years earlier, when she first helped them find exactly the words they needed.",
    ],
    questions: [
      "Whose timetable am I using when I worry that a relationship milestone is late?",
      "What did I learn on the job long before I had a name for it?",
      "What expenses would I need to account for if I took another course or sat an exam again?",
      "What support would make a demanding period of study easier to manage?",
    ],
    faq: [
      "Does the final line mean I’ll pass next time?",
      "The poem cheers a late success. It can’t tell you the result of a particular sitting. If you have a marked paper from last time, where did you lose points? The answer may be much narrower, and easier to work on, than “I started too late.”",
    ],
  },
  48: {
    story: "Han Xin takes command. The story title gives us the view from the ground, where a person has just been given an army to lead. The poem gives us the view from the air. In autumn a bird turns into the great Peng. The distance that once took all day to cross looks small enough to cover in a few beats of its wings.",
    reading: [
      "It’s a surprisingly happy poem about taking charge. The bird is having a wonderful time. Before you count the hours a bigger role will cost or the people who’ll need your attention, there’s a question worth enjoying for its own sake. What have you always wanted to try that simply wouldn’t fit into the space you had before?",
      "Picture a musician who has always arranged songs for a trio and now has the chance to direct a large ensemble. For the first time, a melody imagined on a walk can pass from a flute to a whole row of strings. The sound in the rehearsal room might be bigger and stranger than anything the musician could have made alone.",
      "There is a practical change of scale as well. Three people can agree on a new ending over lunch. Thirty people need clear parts, a signal they can all see and a way to tell the director when a passage is impossible to play. What habits from the smaller group will still work in the larger room?",
      "The last line leaves the other birds far behind. There’s a risk in taking the comparison too literally when you’re the one at the front of a rehearsal room. From the podium you can see everyone. From the back row, behind a tall music stand, a player may have to lean sideways just to catch sight of your hand.",
    ],
    questions: [
      "How could I share my excitement about a new opportunity while leaving room for a partner’s concerns?",
      "What will people need from me once I become responsible for the whole group?",
      "Which costs grow with every participant, even when the basic plan stays the same?",
      "Who could share the practical work if a bigger role leaves me feeling overwhelmed?",
    ],
    faq: [
      "What if the people I started with can’t come with me?",
      "The poem lets the Peng enjoy its flight. It leaves us to imagine how things look to the other birds. With the original trio, a conversation about the next performance could clear up something important. Is there still a place for all three of you to play together?",
    ],
  },
  51: {
    story: "Kongming enters Shu. Someone has just arrived from elsewhere. I picture the moment a visitor steps into a crowded room and says, “It’s sweltering in here. Does that window open?” Everyone inside has been too hot for hours. It takes the fresh eyes of someone who’s barely through the doorway to notice the latch.",
    reading: [
      "Read the first line slowly. It’s summer, it’s a blazing day, and the day goes on and on. Even the word 日, meaning “day” or “sun,” comes round twice. By the time the next line tells us how miserable everyone feels, it’s easy to remember a long afternoon when one more perfectly reasonable question felt like the last straw.",
      "The second line gives the discomfort to everybody. That little detail changes how we might read a room. Imagine a team of volunteers packing boxes for a neighborhood move. By late afternoon they are snapping at each other about labels. Three people have written the same address in three different ways, and nobody can remember which pile is going on the first truck.",
      "A newcomer might see that the only copy of the delivery list is folded in somebody’s pocket. Imagine borrowing it for five minutes and copying it onto a sheet of paper taped to the wall, with one column for each truck. Now everyone can see where the boxes go. The volunteer whose handwriting was causing such a fuss can put the pen down and get back to packing.",
      "The last line has its own little repetition, 拂拂, the soft movement of air brushing past. Summer goes on. So does the work. But now the person carrying a heavy box can glance at the wall, find the right truck and walk straight to it. For the first time in an hour, nobody has had to shout across the room.",
    ],
    questions: [
      "Which of our arguments seem to happen only when we are both rushed or tired?",
      "What has everyone in the room had to ask for at least twice today?",
      "Which repeated expense causes confusion because nobody knows who has already paid?",
      "Where could I ask for a quiet pause when a long day becomes difficult?",
    ],
    faq: [
      "Should I wait for the breeze to come on its own?",
      "In the poem the breeze arrives unbidden. In the packing room someone has to unfold a sheet of paper. Both scenes begin with the same clue. When everyone is struggling at once, it’s worth looking around to see what they’re all up against.",
    ],
  },
  53: {
    story: "Liu Bei seeks a marriage match. The title puts a wedding in mind, yet by the last line the speaker is hoping to make a name in the world. In between, a dragon calls and a tiger roars. It’s quite a sound to imagine at a wedding. What would it take for two voices that powerful to sound good together?",
    reading: [
      "In the opening line one character makes all the difference. The speaker goes from 失意, disappointment, to 得意, satisfaction. In English it takes a few more words to catch the feeling. Imagine hearing yourself say, months after a rejection, “That was the day we met.” At the time you were probably still trying to work out what had gone wrong.",
      "Imagine two cooks who applied separately to run the same small restaurant. The landlord chooses somebody else. One cook has a following for a Saturday breakfast menu. The other has spent years learning how to feed a crowded room at the end of a late shift. They meet while collecting their sample menus and discover that a community kitchen nearby is available at both of those hours.",
      "The dragon calls and the tiger roars. Each sound is recognizable on its own. Before the cooks put their names on a shared sign, they might try serving a single weekend of meals. Who buys the ingredients, who can change a recipe and whose name goes on each menu? There is a difference between liking somebody’s company and wanting to share a kitchen with them every week.",
      "By the third line there’s a road through the sky. I like the possibility that the two cooks might go on serving entirely different meals. One locks up after a late supper and leaves a note for the other about a temperamental oven. By breakfast there’s a fresh loaf on the shelf with the night cook’s name on it.",
    ],
    questions: [
      "What part of my own plans would I like to keep if we decide to build something together?",
      "Who did I get to know while working toward something that fell through?",
      "How would we record each person’s contribution if we shared equipment or space?",
      "If I take on another shift, when will I actually get to sleep?",
    ],
    faq: [
      "Does a change of fortune mean the person who turned me down will say yes?",
      "The speaker has another chance, and the verse leaves the route open. The two cooks can keep looking for a kitchen even while the landlord’s answer stands. In a relationship, too, it’s possible to respect someone’s answer and still hope to meet a good match.",
    ],
  },
};
