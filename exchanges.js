// Optional conversation practice, separate from the textbook prompts.
// Each answer is split into movable phrases in its intended order.
const exchanges = [
  {
    line:'Welke bloemen wilt u?', gloss:'Which flowers would you like?',
    reply:['Ik','wil','graag','rode tulpen'], goal:'I’d like red tulips.',
    reaction:'Natuurlijk! Hier is uw bos.', meaning:'Of course! Here’s your bouquet.',
    tip:'After ik, place the verb before graag.'
  },
  {
    line:'Hoeveel appels wilt u?', gloss:'How many apples would you like?',
    reply:['Mag ik','een kilo','appels','alstublieft'], goal:'May I have a kilo of apples, please?',
    reaction:'Alstublieft. Anders nog iets?', meaning:'Here you go. Anything else?',
    also:['0312'], tip:'Start with Mag ik. Alstublieft can come before the quantity or at the end.'
  },
  {
    line:'Wat zoekt u?', gloss:'What are you looking for?',
    reply:['Ik','zoek','kaneel','voor mijn taart'], goal:'I’m looking for cinnamon for my cake.',
    reaction:'De kaneel staat hier.', meaning:'The cinnamon is here.',
    also:['3102','0132'], tip:'Zoeken takes a direct object. If you start with Voor mijn taart, put zoek before ik.'
  },
  {
    line:'Wilt u donuts?', gloss:'Would you like doughnuts?',
    reply:['Ja,','ik','neem','er zes'], goal:'Yes, I’ll take six of them.',
    reaction:'Prima! Zes donuts voor u.', meaning:'Great! Six doughnuts for you.',
    tip:'Start with Ja. Use er before a number when the noun is understood.'
  },
  {
    line:'Wilt u iets proeven?', gloss:'Would you like a taste?',
    reply:['Mag ik','die amandelen','proeven'], goal:'May I taste those almonds?',
    reaction:'Zeker! Ze zijn net gebrand.', meaning:'Certainly! They’ve just been roasted.',
    tip:'Start with the modal verb mag. The second verb goes at the end.'
  },
  {
    line:'Kan ik u helpen?', gloss:'Can I help you?',
    reply:['Hoeveel','kost','deze haring'], goal:'How much does this herring cost?',
    reaction:'Twee euro per stuk.', meaning:'Two euros each.',
    tip:'Begin with the question word, then the verb.'
  },
  {
    line:'Wat wilt u drinken?', gloss:'What would you like to drink?',
    reply:['Ik','wil','graag','een kop koffie'], goal:'I’d like a cup of coffee.',
    reaction:'Komt eraan!', meaning:'Coming right up!',
    tip:'Place graag after the verb to make your order polite.'
  },
  {
    line:'Wat vindt u van de Markthal?', gloss:'What do you think of the Markthal?',
    reply:['Ik','vind','het gebouw','prachtig'], goal:'I think the building is beautiful.',
    reaction:'Dank u wel! Kijk ook eens omhoog.', meaning:'Thank you! Look up too.',
    tip:'Say what you’re describing before you give your opinion of it.'
  }
];
