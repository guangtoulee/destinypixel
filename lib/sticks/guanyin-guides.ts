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
    story: "Zhongli attains the Way. The title gives us the end of a spiritual journey, while the first line of the poem takes us all the way back to the opening of heaven and earth. Put those two images side by side and a curious question appears. What would it mean to begin a project with a clear idea of the kind of person you hope to be when it ends?",
    reading: [
      "There is a wedding sound to the opening couplet. A good match, a fortunate day and a well-chosen hour all belong to the language of celebration. Think about the work that goes into making a gathering feel effortless. Someone checks that the guests can travel, that the two families understand the plan and that the people at the center of it actually want the same occasion.",
      "That gives the word “complete” a practical use. Suppose you and a friend have been talking for years about opening a little bakery. Now a shop is available and the owner wants an answer tomorrow. You might agree about the bread, the neighborhood and even the rent. Have you agreed who gets up at four, who can take a holiday in August and who carries the keys if one of you needs to leave?",
      "The last line puts upright conduct next to recognition by a ruler. For a smaller, contemporary version of that test, imagine someone reading your agreement aloud in front of both families. Notice which parts you would be proud to explain and which you would hurry past. A clause that sounds embarrassing in daylight deserves another conversation in private.",
      "The lovely thing about the opening of the world as an image for a beginning is the amount of room it leaves. You can still choose the shape of the arrangement. Try writing the first promise in words plain enough for either person to repeat.",
    ],
    questions: [
      "What do we each mean when we say we are ready for the next step?",
      "Who needs a voice in setting the terms before the invitation goes out?",
      "Which shared expense have we quietly assumed the other person will cover?",
      "Whose help would make room in my calendar for a conversation with a clinician?",
    ],
    faq: [
      "Does drawing the first stick mean I should start immediately?",
      "The poem celebrates a fit between people, circumstances and conduct. A useful way to honor its enthusiasm is to name what is already in place and check the one condition on which the rest depends.",
    ],
  },
  4: {
    story: "Yulian meets Shipeng. In the heading we get two names and a meeting. In the poem we get an ancient mirror becoming round again. A mirror can be put back together only if there was a whole to begin with, so this is an especially rich image for people trying to decide what remains of a shared life after time apart.",
    reading: [
      "Look carefully at the changes of scale. First there is an object small enough to hold. Then there are two people considering marriage, a household whose arrangements change, and finally children and grandchildren. Each line brings somebody else into the room. A reunion that feels simple when two people meet for coffee can look quite different once everyone affected has a place at the table.",
      "Imagine that you and a former partner have begun exchanging messages again. You remember the easy jokes and the way you used to spend Sundays. The old disagreement was about whose work took priority when one of you had to move. A round mirror gives you an appealing picture of what you miss. Turn it a little and ask what happened on the Monday mornings that followed those Sundays.",
      "The line about the household changing is the one I would linger over. A new arrangement might involve separate homes for a while, a different way of sharing care or a clear understanding about visits from relatives. What evidence of change could both people see in a normal week? The answer belongs to the people involved, each of whom is free to decline.",
      "There is a place here for a quieter kind of repair, too. Two relatives might settle how they will care for a parent while remaining distant in other parts of their lives. A mirror can reflect the present as faithfully as it reflects a familiar face.",
    ],
    questions: [
      "If we met again, which old expectation would I want us to discuss before making plans?",
      "What would need to change before I could work with this colleague again?",
      "How would a reunion affect the people who already share my household expenses?",
      "Who has my permission to be part of a conversation about my well-being?",
    ],
    faq: [
      "Is the round mirror a promise that an ex will return?",
      "It is an image of reunion. The other person’s intentions remain theirs to express. If contact is unwelcome, the most respectful reading leaves the boundary intact and turns toward the relationships you can tend today.",
    ],
  },
  8: {
    story: "Yao Neng encounters an immortal. The heading invites us to picture an extraordinary meeting, but the poem gives almost all its attention to trees. We see them growing, weathering storms and eventually finding a use in a building. That difference in pace makes the stick particularly interesting when an opportunity seems to have arrived out of nowhere.",
    reading: [
      "Pines and cypresses grow together in a thick wood. Try to picture just one of them before anyone has called it valuable. It needs the right ground, enough light and many seasons in which very little seems to happen. By the time someone wants a beam for a roof, much of the work has already taken place.",
      "Take an example from a community theater. For three seasons a volunteer has labeled cables, checked the lights and drawn small diagrams so the next crew can find everything. Then the technical director is away on opening night. The volunteer is the first person everyone turns to. The invitation is sudden. The capacity to make sense of the room has been growing on ordinary evenings when the theater was empty.",
      "What makes a piece of timber fit for a beam is its ability to bear a particular load. If you have been waiting to be noticed, try describing your experience in terms of what it can support. “I kept a record” becomes “another crew could set up the stage from my notes.” The second sentence gives a prospective collaborator a reason to call.",
      "There is a limit to the weather metaphor. A tree that has survived a storm still needs sound roots. A person who has done difficult work may need a second pair of hands, decent equipment or time off. Before agreeing to hold up a roof, look around at what will hold up the other end.",
    ],
    questions: [
      "Which quiet habit has made it easier for someone to rely on me?",
      "What ordinary task could I show a future collaborator to demonstrate what I can do?",
      "Which tools or materials have I been supplying at my own expense without noticing?",
      "What kind of support would make it easier to speak up when I feel stretched?",
    ],
    faq: [
      "Why does a poem about success spend so much time on bad weather?",
      "The list of rain, snow, wind and frost gives the timber a history. It invites you to notice skills built over time, including the ones you use so easily that you have stopped counting them as skills.",
    ],
  },
  9: {
    story: "Kongming chooses his generals. A commander has to decide who should be entrusted with a task. The verse paired with this heading says surprisingly little about military talent. It turns the light on the person making the choice, asking how a private inclination would sound if it had to be explained in public.",
    reading: [
      "There are two striking sources of light in the final lines. Ice suggests a heart that can be seen through. The bright moon hangs high enough for everyone to see it. One image concerns your own clarity about what you want. The other concerns what people standing well outside your circle can observe.",
      "Suppose a group of friends is choosing an artist to paint a mural in a shared courtyard. Your cousin has sent in a beautiful sketch. You also know that giving them the commission would settle an awkward family obligation. Both things can be true. Before the group looks at the sketches, what do they need to know about your connection? Who else could make the choice?",
      "The invitation to speak openly takes some skill. The artist’s private circumstances may have no place in the discussion. The selection criteria, the deadline and your relationship to one of the applicants do. It can help to put the relevant facts on a single sheet of paper and ask someone outside the group to point out what is still unclear.",
      "You can use the same distinction in a conversation between two people. “Everyone thinks you should take the job” is difficult to answer. “I would be glad to live closer to my family if you took it” makes your stake in the decision visible. The other person now has something honest to respond to, even if their answer disappoints you. That small shift gives both of you a fairer conversation.",
    ],
    questions: [
      "Which preference of mine have I been presenting as something we both want?",
      "Could a person who missed the meeting explain how we chose the successful applicant?",
      "Who benefits from this purchase, and does everyone contributing know that?",
      "Which parts of my health story am I comfortable sharing, and with whom?",
    ],
    faq: [
      "Does the call for openness mean I should reveal a confidence?",
      "A fair process can protect private information. Start with your own reasons for acting and the rules that affected the choice. Ask permission before including details that belong to someone else, especially if those details would make no difference to the decision.",
    ],
  },
  11: {
    story: "A letter recommends Jiang Wei. The small object in this heading matters. A letter can travel where its subject has never been, carrying a judgment about someone from a person who knows them to a person who might give them a chance. The poem ends with a similar journey from one helpful person to a place where others can help.",
    reading: [
      "The speaker wants something wonderful to happen and immediately runs into a very ordinary obstacle. Friends and relatives are busy. It is easy to recognize the uncomfortable stretch of time between asking someone for an introduction and hearing back. In that silence a person can invent a remarkable number of explanations for a perfectly full calendar.",
      "Then the poem brings a deer and an arrow into view. One way to approach this compressed image is to think about aim. What exactly is the favor you are hoping for? A vague request to “put in a good word” leaves a potential supporter with a surprising amount of work. They have to guess whom to approach, which part of your story matters and what you want the recipient to do.",
      "Imagine a young translator hoping to meet a publisher. A former teacher has offered to help. The translator could send a short sample, name the editor whose list suits the book and explain why a fifteen-minute conversation would make a difference. The teacher can then decide whether the introduction makes sense and whether there is time to write it.",
      "The repetition of the word for a helpful person in the last line is generous. It allows for an introduction that leads to another introduction. Someone who cannot offer you a place may know a reading group where your work would find its first careful audience. Make it easy for them to suggest a different direction.",
    ],
    questions: [
      "Have I asked whether my friend is comfortable introducing me to someone they know?",
      "What small sample of my work could travel with a recommendation?",
      "What costs would I need to understand before accepting an invitation to travel?",
      "Who could help me gather the questions I want to bring to an appointment?",
    ],
    faq: [
      "Who is the helpful person mentioned twice at the end?",
      "The verse leaves the person unnamed. Look for a specific connection between what you hope to learn and what somebody has offered to share. A librarian who knows the right collection can be as useful as a well-known patron.",
    ],
  },
  12: {
    story: "Wu Ji meets a teacher. A meeting like that changes what being stuck can feel like. You may still be standing in the same spot, looking at the same mountain, yet somebody beside you can point out a path you have walked past a dozen times. The poem plays with just this difference between distance and difficulty.",
    reading: [
      "At the opening, obstruction and ease seem almost close enough to touch. In the next line a person comes out of the mountains gradually. Those two speeds are worth keeping separate. It can take a moment to understand what has been getting in your way and quite a while to work out how to do things differently.",
      "Consider a student who keeps beginning a research paper and abandoning it. A tutor notices that the draft tries to answer three questions using the same handful of letters. Together they choose one question that the letters can actually answer. The relief is immediate. Sorting the documents, checking dates and writing the pages may still take most of the term.",
      "The tiger and rabbit appear in the line about welcome news. Readers sometimes turn these animals into a private calendar. For a different approach, think about what news would be useful enough to change your plans. It could be the date the archive reopens, a reply from a supervisor or confirmation that a box of records has survived. Write down where you could check for it.",
      "The closing thought is about finding ease while busy. Try describing your task to an imaginary teacher in one sentence. Then add the precise place where you get lost. “I can find the letters but I cannot tell which version came first” is a question someone can help you answer. Even the act of phrasing it may make the next hour feel less crowded.",
    ],
    questions: [
      "What would I like to understand about the way we keep returning to the same disagreement?",
      "Where exactly in the task would a demonstration save me another afternoon of guessing?",
      "Which unfamiliar word on the estimate would I like someone to explain?",
      "Is there a practical question I keep forgetting to ask at appointments?",
    ],
    faq: [
      "Can the tiger and rabbit tell me when a reply will arrive?",
      "The animals give the line a memorable pair of images. The verse supplies no reliable deadline for your particular situation. An agreed date for checking back can give the wait a more comfortable shape.",
    ],
  },
  13: {
    story: "Luo Tong takes a teacher. The poem begins with a childhood surrounded by wealth and ends with a name carried far and wide. What could someone who already has so much hope to gain from becoming a pupil? The heading leaves room for a reading about the rare experience of having a beginner’s mistakes pointed out with care.",
    reading: [
      "The first two lines describe surroundings. Fine things are everywhere the speaker looks. When that has always been the view from your window, it can be hard to see how much of your starting point came from other people. A family workshop, a spare room in which to practice and an uncle who knows whom to call can all feel like ordinary features of the world.",
      "The purple robe and the gold fish pouch in the third line are a different kind of gift. Someone in authority presents them, and other people can recognize the honor they convey. Think about the difference between owning a very good violin and being given a seat in an orchestra. The instrument makes certain things possible. The seat comes with a rehearsal time and a row of people listening for your entrance.",
      "If you are stepping into a visible role through a family connection, the most useful question may be who will still give you candid feedback. A trusted teacher might listen to a difficult passage twice, stop you at the same bar and explain why the rest of the section cannot hear the beat. That kind of attention can be hard to find once people start applauding.",
      "The poem’s final horizon is enormous. Bring it back into the rehearsal room for a minute. If a single story about your work were to travel beyond that room, what would you hope the person sitting beside you would say?",
    ],
    questions: [
      "What advantage did I grow up taking for granted that my partner may never have had?",
      "Who can give me an honest assessment even when my title makes that awkward?",
      "Whose unpaid time or borrowed equipment helped make this project affordable?",
      "When I feel pressure to appear capable, whom can I tell that I need support?",
    ],
    faq: [
      "Can I relate to this stick if I did not grow up wealthy?",
      "Try reading it through the figure of the pupil. You might have learned a craft at a family table or found someone willing to lend you a quiet room. What would you like to learn next, and who could teach it?",
    ],
  },
  14: {
    story: "Ziya leaves office. The heading describes a particular departure, and the poem lets a crane show us how that departure might feel. The bird has wings before the cage opens. What changes at the threshold is the space available to use them. That is an inviting image when a role you once wanted has begun to feel too small.",
    reading: [
      "The cage appears twice in quick succession. Read the first two lines aloud and listen to how long the poem stays at the door. A person who has spent years arranging life around one set of responsibilities may need time to notice exactly which restriction has lifted. Sometimes the door is open on paper while the old expectations are still very much in place.",
      "Imagine leaving the committee that runs a neighborhood festival. You have handed over the keys and the account book. Yet the florist still calls your number, the printer still sends proofs to your address and every Saturday morning you wake up thinking about the seating plan. What would it take to finish the handover? Who needs the new contact list?",
      "Only after the threshold comes the roll call of directions. North, south, east and west are equally available for a line, an unusual luxury for anyone used to working toward one destination. Before you fill a newly empty Saturday, consider two very different ways you could spend it. Notice whether one of them comes from a wish you had almost forgotten.",
      "Finally the poem opens upward into the high heavens. That height gives the crane a wider view of the ground it has just left. Looking back, you might see parts of the old position you would gladly carry into a new one, such as the pleasure of bringing people together, alongside duties you are ready to leave behind.",
    ],
    questions: [
      "Which part of our routine would we each choose again if we were starting fresh?",
      "What duty could I hand over properly before deciding whether the entire role needs to change?",
      "What would my ordinary monthly expenses look like during a gap between roles?",
      "What would I like to do with an hour that is finally mine again?",
    ],
    faq: [
      "Is the crane telling me to resign?",
      "Ziya’s departure supplies a story to think with. Your own options may include changing hours, sharing a duty or asking for a clearer remit. Give each possibility the same careful look, including the effects on people who depend on you.",
    ],
  },
  16: {
    story: "Ye Mengxiong has an audience with the emperor. The title takes us to a place where someone with unusual authority can finally hear what a visitor has to say. The poem then takes an unexpected turn away from the court, down to a patch of dirty ground where a skilled worker sees something worth picking up.",
    reading: [
      "The first sign of change is barely visible. A worried brow relaxes for a moment. Anyone who has waited a long time for a chance to explain a problem may recognize that small physical release when a listener finally says, “Show me what happened.” The problem is still there, but you have somebody’s attention.",
      "The jade in the third line is hidden in distinctly unglamorous surroundings. There is an important difference between a stone being hard to see and a stone being worthless. Consider a designer applying for a new position after years of maintaining an old website. The site looks dated. Buried in the change history is a redesign that allowed people using a keyboard to complete a form they previously had to abandon.",
      "The worker in the last line brings a trained eye to the ground. In the designer’s case that person could be a colleague who tests websites with assistive technology. They might recognize exactly why a change to the order of a few fields matters. With permission, the designer could put together a short demonstration using invented information and show the old and new experiences side by side.",
      "There are two roles available in this reading. Perhaps you are hoping somebody will notice the best part of your work. Or perhaps you are the person with the experience to spot another applicant’s contribution under an awkward presentation. What would you ask them to show you before you moved on to the next portfolio?",
    ],
    questions: [
      "What small act of care might I have missed because I was waiting for a grand gesture?",
      "Who knows enough about this particular problem to appreciate what changed?",
      "Which overlooked item in my records would help explain a confusing total?",
      "What example from an ordinary day would help me describe a concern to a professional?",
    ],
    faq: [
      "Does hidden jade mean a valuable discovery is coming?",
      "The image offers a way to look again at something already in front of you. An experienced reader, listener or craftsperson may notice a detail you missed. The poem cannot tell you what an object is worth or what someone will decide.",
    ],
  },
  18: {
    story: "Cao Guojiu becomes an immortal. With a heading like that you might expect the poem to describe an escape from ordinary time. Instead it begins with sunset and moonrise, a sequence so familiar that we can go for weeks without looking up to see it. The extraordinary event in the title sits beside the most dependable rhythm in the verse.",
    reading: [
      "The golden crow descends in the west as the rabbit rises in the east. These are poetic figures for the sun and moon. Try following them with your eyes across an imaginary sky. To see the light that is arriving, you have to turn away from the place where you last saw daylight.",
      "That movement can be useful when two people share a home but live on different clocks. Picture a baker returning from an early shift just as a musician is getting ready to leave for a rehearsal. Each remembers a moment when they came in hungry for conversation and found the other half asleep. They could easily read that timing as a measure of affection.",
      "A week drawn out on paper might tell a more interesting story. The overlap may be a slow breakfast on Wednesday or a walk to the station every other afternoon. The poem gives day and night a long history together. It makes room for a form of companionship built around recurring moments that look quite modest on any single day.",
      "The last two lines widen the frame again. People devoted to religious practice appear alongside scholars, farmers, artisans and merchants. Their days have different demands, yet they all live under that moving sky. If the schedule you have inherited works beautifully for someone else, which hours of your own day would you arrange differently if you could?",
    ],
    questions: [
      "When do we both have enough attention left to enjoy a real conversation?",
      "Whose working hours have we overlooked in choosing a regular meeting time?",
      "Which regular costs and incoming payments fall at awkward points in the month?",
      "What pattern in my daily energy would I like to describe at my next checkup?",
    ],
    faq: [
      "Is there a special hour for acting on this stick?",
      "The verse describes a repeating cycle that different people experience in different ways. Its most useful time marker may be a moment you recognize from your own week, such as the quiet stretch when you can finally give a difficult letter your full attention.",
    ],
  },
  20: {
    story: "Jiang Taigong meets King Wen. Two names share a single line in the story heading, making the meeting feel almost instantaneous. The poem makes us wait for it. It opens on a spring so wet that the first patch of clear sky is an occasion for joy, then lets the light grow stronger by degrees.",
    reading: [
      "There is a wonderful change of tempo between the second and fourth lines. The moon and sun, pictured as the jade rabbit and golden crow, slowly come into focus. Then, in barely a breath, something leaps across the Dragon Gate. If you remember only the leap, you miss most of what the poem has to say about getting there.",
      "Think of a photographer who has spent a year trying to exhibit a series of portraits. A small gallery finally has a cancellation. The invitation arrives on Friday and the pictures would need to be on the wall by Tuesday. From the outside, it looks like the lucky break that changes everything in a weekend.",
      "Now read the third line, where an old matter reaches completion and a new one can go forward. Have the sitters agreed to a public exhibition? Are the prints ready? Does the photographer know which picture should hang by the door? Some of the least glamorous decisions made during that long rainy season will determine whether a short opening in the calendar can actually be used.",
      "Try making a miniature version of the exhibition list for something you have been waiting to do. Mark the item you can finish without an invitation, then the item that genuinely requires someone else to respond. The distinction can make a long wait easier to inhabit. You might even discover that a smaller showing is already possible in a place you had overlooked.",
    ],
    questions: [
      "What unfinished conversation would help us enter a new phase with fewer misunderstandings?",
      "If an invitation arrived on Friday, which part of my work could I show on Tuesday?",
      "Which costs belong to finishing the old project, and which would come with the new one?",
      "What practical arrangements would help me keep an appointment if a place opened up at short notice?",
    ],
    faq: [
      "Does crossing the Dragon Gate guarantee a successful application?",
      "The leap gives a vivid shape to the hope of crossing a threshold. A real application also depends on requirements, reviewers and available places. Use the image to identify the threshold that matters in your particular case and check what it asks of you.",
    ],
  },
  21: {
    story: "Li Dan and the union of dragon and phoenix. The heading makes a pair of two magnificent creatures. The poem itself offers a different pairing, dragon and snake, before it turns to a dream of bears. Keeping the heading and the lines distinct lets us notice how many ways this little text finds to bring things together.",
    reading: [
      "The first half treats marriage with a sense of wonder. Out of all the people who might have met, how did these two lives come to share a story? For someone looking back on a chance meeting, the language of heaven can express just how improbable that encounter still feels years later.",
      "There is a second question worth asking after the story of how you met. How do the two of you make a home? Think of a couple planning their first holiday together. One remembers a kitchen full of cousins, neighbors coming through an unlocked door and a table that could always fit another chair. The other remembers a train ride to the coast with just one parent and a bag of sandwiches.",
      "Both may speak warmly about spending the day “with family” and picture almost opposite things. Ask each person to describe the hour they would most like to keep from their childhood version of the holiday. The answer may reveal a wish for a lively meal or for a little uninterrupted time with someone they love. It becomes easier to plan once each wish has a name.",
      "The dream at the end comes with a note of happiness at reunion. Family hopes can carry particular weight when relatives have strong opinions about marriage or children. It is worth asking whose dream is being described. The people building a life together get to talk about the size and shape of the family they want.",
    ],
    questions: [
      "Which family tradition would I love to share with a partner, and which could I let go?",
      "When we promise to work closely, how much time together does each of us imagine?",
      "What expectations about gifts or family visits would affect our shared budget?",
      "Which personal topics would I prefer relatives to leave out of a holiday conversation?",
    ],
    faq: [
      "Can the animals identify my future partner or tell me whether I will have children?",
      "The animals belong to the poem’s language of pairing and family celebration. They cannot establish a person’s identity, a pregnancy or a future event. A conversation about what each person wants can tell you much more about your hopes for a family.",
    ],
  },
  29: {
    story: "Zhao Zilong rescues A Dou. Before reading the poem about a gleaming sword, pause over the object of the verb in the heading. A person needs to be brought to safety. That detail gives the display of strength in the final line a purpose, and offers a useful question for anyone about to take charge. Who stands to benefit from what you can do?",
    reading: [
      "A sword in its case has two qualities that seem at odds. It is invisible to the crowd, and it is beautifully protected from the dust. The first two lines let us see the sudden flash of the blade and then look back at the quiet conditions that kept it in good order.",
      "A skill can spend a surprisingly long time in a case like that. Perhaps you grew up speaking two languages at home and rarely use one of them at work. At a neighborhood meeting about a new playground, a parent explains that several families cannot follow the discussion. They ask whether you would be willing to help everyone hear what those families have to say.",
      "In this example the person who brings the sword into the light is the parent who noticed a gap in the conversation. The skill becomes visible through a specific invitation. Before accepting it, you might ask which part of the meeting needs interpreting, whether everyone is happy with the arrangement and who can help with unfamiliar technical terms.",
      "By the last line the crowd is impressed. It is a satisfying scene, though a quieter measure of success would be whether those families can recognize their suggestions in the notes afterward. If you are invited to speak for somebody, leave room for them to correct your wording. A useful kind of authority is the ability to give the floor back.",
    ],
    questions: [
      "When someone confides in me, have I checked whether they want help, company or simply a listener?",
      "Which skill would my colleagues have no reason to know I possess?",
      "Who will cover the time and materials involved in a favor that has grown into regular work?",
      "What kind of company, if any, would I welcome at an appointment?",
    ],
    faq: [
      "What does the sword mean if I am trying to avoid a dispute?",
      "The sword spends much of the poem safely stored. Read its brightness as the moment a useful ability becomes visible. A calm explanation, a carefully kept record or a well-timed introduction could serve that purpose in a difficult conversation.",
    ],
  },
  42: {
    story: "Mulian sees his mother. The title places a very personal bond at the entrance to a poem whose circle of concern keeps widening. By the third line, every sentient being has a place in it. That movement from one beloved person to a whole world of lives offers a tender way into a question about care.",
    reading: [
      "The poem opens in the formal language of royal generosity. Its second line turns to prayer and ritual petitions, with an unusual phrase about nothing being diminished or increased. Try sitting with that phrase for a moment. What would you still want to give someone if there were no way to measure what came back?",
      "Picture a family gathering on the anniversary of a mother’s death. One child wants to prepare the dish she used to make for visitors. Another would like to spend the afternoon at a temple. A third finds the anniversary difficult and would rather go for a walk. Each may be afraid that the others will read a different choice as a sign of how much they cared.",
      "The breadth of the third line offers a little breathing space. The people doing the remembering are among the living beings in the poem. What would it mean to include their comfort in the plans? Perhaps the kitchen can stay open for anyone who wants to drop in, and someone can put a portion aside for the sibling who prefers a quiet evening.",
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
      "Drawing a stick creates no obligation to buy anything. The poem leaves ample room for a private act of remembrance or an ordinary kindness offered in someone’s honor. A person’s generosity cannot be measured by the price of a ritual.",
    ],
  },
  43: {
    story: "A practitioner attains the Way. The heading here uses a description of a person on a path. We can read it without assigning the traveler a famous name. The poem gives us a world in motion, a person able to sustain a life within it and, in the closing words, a gesture of thanks toward those who have taught by example.",
    reading: [
      "The opening line holds change and completeness together. A small garden offers a way to picture that. In spring you can see bare spaces between the seedlings. By summer the leaves touch, and by autumn the tallest stalks may have been cut down. At which point would you say the garden is complete? An answer depends very much on what you went there to find.",
      "The second line keeps returning to the self. Read slowly, it sounds like someone discovering the simple pleasure of being able to look after an ordinary day. Cooking a familiar meal, getting to work by a route you know and having a place to put your things can feel remarkable after a long period of upheaval.",
      "If you have recently moved somewhere new, try a small experiment with the third line and its profusion of sights. Take the same short walk twice. The first time, find your destination. On the return trip, notice what else is there. A window full of musical instruments, a notice about a language exchange or a bench under a tree can begin to turn a route into a neighborhood.",
      "Then comes the surprise at the end. After all that emphasis on what a person can do for themselves, the speaker remembers the sages. Who taught you one of the things you can now do with ease? You might thank them by showing a newcomer how to find the same bench.",
    ],
    questions: [
      "What do I enjoy doing alone that also makes me happier to come home to someone?",
      "Which once-difficult part of my job could I now teach a newcomer?",
      "Which ordinary comfort do I value enough to make room for it in my budget?",
      "What part of my daily routine do I miss most when life is unsettled?",
    ],
    faq: [
      "Why does a stick about self-reliance end with gratitude?",
      "Learning to sustain a life of your own can make earlier acts of help easier to recognize. Think of the first time somebody showed you a task you can now do almost without thinking. Both people have a place in that memory.",
    ],
  },
  45: {
    story: "Renzong meets an immortal. A ruler might be expected to bring power to an encounter, yet the very first line of the poem gives the advantage to gentleness. By the end, all the grandeur of the heading has been distilled into a sensation anyone can recognize, the extraordinary pleasure of a drink at the moment of real thirst.",
    reading: [
      "It is worth asking what kind of strength the first line has in mind. Imagine two people trying to loosen a knot in a fine necklace. Pulling hard on opposite ends makes the knot smaller. The person who sets the chain down and gives one loop a little slack may be the first to see where the ends actually go.",
      "A conversation about a missed deadline can tighten in much the same way. A designer has been waiting for a photograph. The photographer is still waiting for permission to use it. With every message demanding the finished page, both people spend a little more time defending themselves and a little less time thinking about what else could go in the space.",
      "One gentle question might be, “Is there a picture we already have permission to use?” It gives the other person a way to explain the obstacle without losing face. It also leaves the deadline perfectly clear. Gentleness can be quite precise about what is needed and about how long someone is willing to wait.",
      "The final image is often the one that lingers. A precious drink tastes especially good because of the thirst that came before it. If you want to do someone a kindness, find out what they are short of at this particular moment. An hour of quiet while you take a turn answering the door may be remembered long after a much more elaborate gift.",
    ],
    questions: [
      "How could I state a firm boundary in words that leave the other person’s dignity intact?",
      "Which question would make it easier for someone to tell me what is holding up the work?",
      "What form of help could I comfortably offer without making a financial promise?",
      "When I ask for support, can I describe a specific thing that would make today easier?",
    ],
    faq: [
      "Does choosing gentleness mean giving in?",
      "Think about the knot. Easing the tension gives you a chance to see what needs to move. You can speak quietly, decline a request and end an uncomfortable conversation. Nothing in a favorable reading requires you to accept mistreatment or stay in an unsafe situation.",
    ],
  },
  47: {
    story: "Liang Hao succeeds in the examinations. The heading records an achievement in very few words. What makes this particular stick so recognizable to a reader still waiting for a turn is the third line of the poem. It addresses the people who fear that the moment for their name to be known has already passed.",
    reading: [
      "Look at the order in which the first image is assembled. There is already a piece of brocade, with its own pattern, color and intricate weave. Somebody adds flowers. Their brightness is a delight, and it depends on the existence of a finished fabric strong enough to hold another layer of work.",
      "A reader returning to school after years away might recognize the fabric more easily than the flowers. Consider a shopkeeper studying for a formal qualification in a second language. Years of listening to customers have given her a fine ear for changes in tone. She knows how to explain an unfamiliar object in three ways and how to recognize when somebody is too polite to say they are lost.",
      "An examination may ask for different things. There may be a timed essay, unfamiliar spelling conventions and a particular way of presenting an argument. A disappointing first attempt can give her a list of things to practice. It says very little about the patience and ingenuity it took to help a visitor find the right thing in the shop yesterday.",
      "The last line moves from a single successful sitting to news traveling across the world. Public celebrations often compress a long stretch of learning into the date on a certificate. If you are comparing your progress with someone else’s announcement, ask which years of their story are missing from the photograph and which years of your own you have left out.",
    ],
    questions: [
      "Whose timetable am I using when I worry that a relationship milestone is late?",
      "Which skill did I develop long before I had a formal name for it?",
      "What expenses would I need to account for if I took another course or sat an exam again?",
      "What support would make a demanding period of study easier to manage?",
    ],
    faq: [
      "Does the final line mean I will pass on my next attempt?",
      "The poem offers encouragement to people who feel behind. An actual result depends on the assessment. A useful starting point is to compare a recent piece of work against the published criteria and find one skill that would benefit from focused practice.",
    ],
  },
  48: {
    story: "Han Xin takes command. The story heading marks a change of responsibility. The poem makes that change visible through a bird transformed into a vast Peng in autumn. Imagine learning that the wings you have used to move between nearby trees can now carry you above the clouds. The old map would suddenly seem very small.",
    reading: [
      "A delight in flight runs through the middle of the verse. The bird can range widely and seems to enjoy discovering how far its wings will take it. That pleasure deserves some attention. When a person is offered greater responsibility, it is quite reasonable to feel excited about the new things they might finally be able to try.",
      "Picture a musician who has always arranged songs for a trio and now has the chance to direct a large ensemble. For the first time, a melody imagined on a walk can pass from a flute to a whole row of strings. The sound in the rehearsal room might be bigger and stranger than anything the musician could have made alone.",
      "There is a practical change of scale as well. Three people can agree on a new ending over lunch. Thirty people need clear parts, a signal they can all see and a way to tell the director when a passage is impossible to play. What habits from the smaller group will still work in the larger room?",
      "The final line looks back at other birds that cannot follow the Peng on this flight. Read that distance carefully if you are taking charge of a team. A leader who has flown beyond everyone’s hearing may be enjoying a magnificent view while the group below is still waiting for a cue. Decide where you will come together again before you take off.",
    ],
    questions: [
      "How could I share my excitement about a new opportunity while leaving room for a partner’s concerns?",
      "What will people need from me once I become responsible for the whole group?",
      "Which costs grow with every participant, even when the basic plan stays the same?",
      "Who could share the practical work if a bigger role leaves me feeling overwhelmed?",
    ],
    faq: [
      "Why does the bird change in autumn?",
      "Autumn gives the transformation a season and places a turning point in the story. The image can help you think about what has changed around you since you first learned a skill. It offers no dependable month for a promotion or a move.",
    ],
  },
  51: {
    story: "Kongming enters the land of Shu, in the region of Sichuan. The heading suggests movement into a new place. The verse asks us to experience a very different kind of movement, a breeze passing through the thick air of a summer day. What would someone arriving from outside notice about the conditions everybody else has endured for so long?",
    reading: [
      "The opening lines are unusually good at making time feel slow. The day is long, the air is close and everyone is uncomfortable. If you have ever sat through the final hour of a meeting in a crowded room, you may remember how easy it was to become irritated with the person who asked one more perfectly reasonable question.",
      "The second line gives the discomfort to everybody. That little detail changes how we might read a room. Imagine a team of volunteers packing boxes for a neighborhood move. By late afternoon they are snapping at each other about labels. Three people have written the same address in three different ways, and nobody can remember which pile is going on the first truck.",
      "A newcomer might see that the only copy of the delivery list is folded in somebody’s pocket. A sheet of paper on the wall, with one column for each truck, would let the entire room see what is going where. The argument about who has the worst handwriting could lose much of its heat.",
      "The breeze in the closing line arrives gently. The season is still summer. A small shift in the conditions can be enough to make a hard afternoon bearable, even while the larger task remains. If you are the person arriving halfway through a difficult day, ask the people already there what they have had to explain over and over. Their answer may point to the window that needs opening.",
    ],
    questions: [
      "Which of our arguments seem to happen only when we are both rushed or tired?",
      "What piece of information does everyone keep having to ask the same person for?",
      "Which repeated expense causes confusion because nobody knows who has already paid?",
      "Where could I ask for a quiet pause when a long day becomes difficult?",
    ],
    faq: [
      "Should I wait for the breeze to come on its own?",
      "Try noticing what already brings a little relief. If the room works better whenever two people exchange notes at the start of a shift, you have a concrete idea to explore with them. The poem leaves the timing of any larger change open.",
    ],
  },
  53: {
    story: "Liu Bei seeks a marriage match. A marriage in the heading, a dragon and tiger in the second line, and a renewed hope of public achievement at the end make this an intriguing stick for anyone whose private plans and public ambitions have become tangled together. Where do two strong voices find a way to sound good together?",
    reading: [
      "The first line begins after a disappointment. Read it once from the point of view of someone who knows how the story ends, then again as somebody still opening the envelope with the unwelcome news. The distance between those two readings is where much of the poem’s emotional force lies.",
      "Imagine two cooks who applied separately to run the same small restaurant. The landlord chooses somebody else. One cook has a following for a Saturday breakfast menu. The other has spent years learning how to feed a crowded room at the end of a late shift. They meet while collecting their sample menus and discover that a community kitchen nearby is available at both of those hours.",
      "The dragon calls and the tiger roars. Each sound is recognizable on its own. Before the cooks put their names on a shared sign, they might try serving a single weekend of meals. Who buys the ingredients, who can change a recipe and whose name goes on each menu? There is a difference between liking somebody’s company and wanting to share a kitchen with them every week.",
      "The clear sky in the third line makes a road visible again. For these two cooks it could lead to a joint venture, or simply to an introduction to the people who run the kitchen. One refused application can still leave you with a menu, a new acquaintance and a clearer idea of the hours you would like to work.",
    ],
    questions: [
      "What part of my own plans would I like to keep if we decide to build something together?",
      "Could we try a small collaboration before asking either person for a long commitment?",
      "How would we record each person’s contribution if we shared equipment or space?",
      "Which everyday needs do I tend to overlook when a new project becomes exciting?",
    ],
    faq: [
      "Does this stick mean the person who turned me down will change their mind?",
      "The change of fortune in the verse leaves the route open. A refusal deserves to be respected. You may find it more useful to ask which parts of your original hope are still possible through a different invitation, setting or partnership.",
    ],
  },
};
