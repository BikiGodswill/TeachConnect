// Useful, factual study guidance for core subjects. A subject with a guide here can be indexed by Google even before a tutor
// is listed for it, because the page helps on its own (what the subject covers, what a tutor does, how to start).
// Plain advice only: no statistics, no results promised. To add a subject, add an entry keyed by its slug.
export const SUBJECT_GUIDES = {
  mathematics: {
    covers: 'Arithmetic and fractions, algebra, geometry, trigonometry, statistics and probability, and calculus at higher levels.',
    sections: [
      ['What a mathematics tutor helps with', ['Finding the exact topic where understanding broke down, working through examples step by step, and practising past exam-style questions until the method is automatic. Maths builds on earlier topics, so one weak area (fractions, say) can hold back algebra for years.']],
      ['How online mathematics lessons work', ['The tutor explains an idea on a shared whiteboard or tablet, you solve a similar problem while they watch, and they correct the method, not just the answer. A stable connection and paper beside you are enough to start.']],
    ],
  },
  physics: {
    covers: 'Mechanics, heat, waves, light, electricity and magnetism, and modern physics, with the mathematics needed to solve problems.',
    sections: [
      ['What a physics tutor helps with', ['Connecting formulas to real situations, setting up problems correctly (units, diagrams, what is given and what is asked), and practising calculation and explanation questions. Many students lose marks not on the physics but on how they set the problem up.']],
      ['Preparing for exams', ['A good plan covers one topic at a time, with definitions and laws learnt first, then calculations, then past questions under time. Tell your tutor your exam and date so lessons are planned backwards from it.']],
    ],
  },
  chemistry: {
    covers: 'Atomic structure, bonding, the periodic table, reactions and equations, acids and bases, organic chemistry, and calculations such as moles and concentrations.',
    sections: [
      ['What a chemistry tutor helps with', ['Balancing equations, understanding why reactions happen rather than memorising them, mole calculations, and organising the large amount of facts in organic and inorganic chemistry into patterns you can recall.']],
      ['Practical work and theory', ['Tutors can explain what experiments are meant to show and how to answer practical-style questions, even when lessons are online, using diagrams and worked examples.']],
    ],
  },
  english: {
    covers: 'Grammar and vocabulary, reading comprehension, essay and letter writing, summary skills, speaking, and literature.',
    sections: [
      ['What an English tutor helps with', ['Writing clearly and correctly, understanding texts, structuring an essay, and speaking with confidence. For learners of English as an additional language, a tutor also builds everyday conversation and listening.']],
      ['Getting better between lessons', ['Reading a little every day and writing short pieces for the tutor to correct is the fastest route. Ask your tutor for feedback on one or two repeated mistakes at a time rather than everything at once.']],
    ],
  },
  'computer-science': {
    covers: 'How computers work, programming and problem solving, algorithms, data and databases, networks, and the web.',
    sections: [
      ['What a computer science tutor helps with', ['Learning to break a problem into steps, writing and debugging code, and understanding the ideas behind it. Lessons can be built around a school syllabus, a first programming language or a project you want to finish.']],
      ['Why online suits this subject', ['Computer science works well online: the tutor can see your screen, review your code and fix mistakes with you live.']],
    ],
  },
  sociology: {
    covers: 'Culture and socialisation, social structure and inequality, family, education, religion and the economy, crime and deviance, social change, and research methods.',
    sections: [
      ['What a sociology tutor helps with', ['Understanding the main theories (for example functionalist, conflict and interpretationist approaches) and the thinkers behind them, applying concepts to real examples, planning and writing essays, and learning how sociological research is designed and evaluated.']],
      ['Who it is for', ['University and college students taking sociology or social science courses, and learners who want a clear introduction to the subject. Tell the tutor your course outline and essay or exam dates so lessons follow what you are assessed on.']],
      ['Learning online', ['Sociology is a reading, discussion and writing subject, so it suits online lessons well: the tutor can talk through concepts, review your drafts and give feedback on essay structure.']],
    ],
  },
};

export const GUIDED_SLUGS = Object.keys(SUBJECT_GUIDES);
export const guideFor = (slug) => SUBJECT_GUIDES[slug] || null;
