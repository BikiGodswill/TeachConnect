// Educational articles. Plain advice only: no statistics, no invented claims. To add an article, add an object here and it appears
// on /blog, in the sitemap and with Article data automatically.
// scope: 'global' or a country slug (e.g. 'cameroon'). links: [label, path] shown at the end of the article.
export const PUBLISHED = '2026-12-21';
export const UPDATED = '2026-12-27';
export const AUTHOR = 'The Hutors team';

export const RESOURCES = [
  {
    slug: 'how-to-find-the-right-private-tutor', scope: 'global',
    title: 'How to find the right private tutor',
    description: 'A practical checklist for choosing a private tutor: set a clear goal, check experience, ask for a trial lesson and compare more than one profile.',
    sections: [
      ['Start with one clear goal', ['“Better at maths” is hard to measure. “Move from a failing grade to a pass before the end-of-term exam” is not. Write down the subject, the level, the date you need to see progress, and the biggest problem (understanding new topics, speed, exam technique, confidence). A tutor can only plan lessons around a goal you can both see.']],
      ['Check three things on a profile', ['Subject and level: a tutor who teaches secondary-school physics is not automatically right for university physics. Experience: ask how long they have taught that exact level and what results their students usually get. Verification: prefer tutors whose identity and qualifications have been checked.', 'Reviews from real students are useful, but read what they say about teaching, not only the star rating.']],
      ['Compare at least two or three tutors', ['Tutors differ in teaching style as much as in price. Message two or three, describe your goal, and notice who asks good questions about you before they promise results. The best tutors want to know where you are stuck.']],
      ['Use a trial lesson', ['A first lesson is the best test. Decide beforehand what you want to learn from it: Did the tutor explain clearly? Did they check that you understood? Did you feel comfortable asking questions? If not, try another tutor; it costs far less than months with the wrong one.']],
      ['Agree the practical details', ['Confirm price, lesson length, online or in person, how to reschedule, and how payment works. Paying through the platform keeps a record and gives you protection if something goes wrong.']],
    ],
    links: [['Find a tutor', '/tutors'], ['Browse subjects', '/subjects'], ['Request a tutor', '/request-tutor']],
  },
  {
    slug: 'how-to-find-an-online-mathematics-tutor', scope: 'global',
    title: 'How to find an online mathematics tutor',
    description: 'What to look for in an online maths tutor: the right level, a shared whiteboard, worked examples, regular practice and honest feedback.',
    sections: [
      ['Match the level exactly', ['Mathematics is a ladder. A tutor must know which rung you are on and what you need next: arithmetic and fractions, algebra, geometry, trigonometry, calculus or statistics. Tell the tutor your current topic and the exam you are preparing for, and ask which topics they teach most often.']],
      ['What good online maths teaching looks like', ['Maths is learned by doing, so a good lesson has the tutor explaining one idea with a worked example, then you solving a similar problem while they watch. Look for tutors who use a shared whiteboard or tablet, ask you to explain your steps out loud, and correct the method, not just the answer.']],
      ['Check your setup', ['You need a stable internet connection, a device where you can see the tutor’s writing clearly, and paper beside you. A phone screen can work for simple topics, but a laptop or tablet is easier for diagrams and graphs.']],
      ['Ask for a practice plan', ['One lesson a week helps only if you practise between lessons. A good tutor sets a few focused problems after each session and starts the next one by reviewing them. Ask how they track progress, for example by revisiting weak topics after two or three weeks.']],
      ['Compare tutors before committing', ['Read profiles, check reviews and book a first lesson with one or two tutors. If you are not sure which topics are weak, start with a short diagnostic: the tutor gives you mixed questions and shows you where the gaps are.']],
    ],
    links: [['Online mathematics tutors', '/tutors/mathematics'], ['Find a tutor', '/tutors']],
  },
  {
    slug: 'benefits-of-online-tutoring', scope: 'global',
    title: 'Benefits of online tutoring',
    description: 'Why many students choose online tutoring: wider choice of tutors, flexible time, no travel, recorded notes and often lower cost.',
    sections: [
      ['A wider choice of tutors', ['In person, you are limited to tutors who live nearby. Online, you can choose the tutor who is best at your subject and level, wherever they are. This matters most for specialist subjects such as further mathematics, programming or professional exams.']],
      ['Flexible and no travel time', ['Travel can take as long as the lesson itself. Online lessons can fit into the evening or weekend, and rescheduling is simpler. For families, it also means no arranging transport or a safe meeting place.']],
      ['Tools that help learning', ['Shared whiteboards, screen sharing and typed notes make explanations easier to follow. Many students find it easier to revisit notes after the lesson, because the working is already on screen.']],
      ['Where in-person lessons are still better', ['Very young children, practical subjects and students who struggle to concentrate on a screen may do better with a tutor in the room. Many families mix both: online for most lessons, in person when it helps.']],
      ['Getting the most from it', ['Choose a quiet place, test your connection before the lesson, keep a notebook and pen ready, and send your questions to the tutor beforehand. Treat the lesson like a class: be on time and have the homework ready.']],
    ],
    links: [['Find an online tutor', '/tutors'], ['Browse subjects', '/subjects']],
  },
  {
    slug: 'how-parents-can-choose-a-tutor', scope: 'global',
    title: 'How parents can choose a tutor for their child',
    description: 'A guide for parents: talk to your child first, check a tutor’s experience and verification, start with a trial lesson and stay involved.',
    sections: [
      ['Talk to your child first', ['Ask what is difficult: a particular topic, a teacher’s pace, fear of getting things wrong. Children learn better with a tutor they feel comfortable with, and they are more willing to work when they have had a say in choosing.']],
      ['Look for the right fit, not only the best CV', ['A tutor with a degree is not automatically a good teacher for a nine-year-old. Look for experience at your child’s age and level, a patient manner, and clear explanations in the language your child learns best. A short first conversation tells you a lot.']],
      ['Safety and verification', ['Choose tutors whose identity and qualifications have been checked. For in-person lessons, meet the tutor first, keep lessons in a shared part of the home, and tell the school or another adult when and where lessons happen. For online lessons, keep the device in a shared space.']],
      ['Start small and review', ['Begin with one trial lesson, then a few weeks. After a month, ask three questions: does my child understand more, are they more confident, and are school results or homework improving? If not, talk to the tutor or try another one.']],
      ['Stay involved', ['Ask the tutor for a short summary after lessons and a plan for the next few weeks. Good tutors work alongside school teachers, so share school reports and upcoming exams with them.']],
    ],
    links: [['Find a tutor', '/tutors'], ['Request a tutor', '/request-tutor']],
  },
  {
    slug: 'how-to-improve-your-mathematics', scope: 'global',
    title: 'How to improve your mathematics',
    description: 'Practical habits that improve maths: fix the foundations, practise daily, learn from mistakes, explain your steps and ask for help early.',
    sections: [
      ['Fix the foundations first', ['Most maths problems are old problems in disguise. If fractions, negative numbers or basic algebra are shaky, later topics feel impossible. Go back and rebuild the weak step, even if it feels too easy; it is faster than struggling forward.']],
      ['Practise a little every day', ['Thirty focused minutes a day beats three hours on Sunday. Start each session with a few questions from the last topic, so you keep it fresh, then move to something new.']],
      ['Learn from mistakes', ['Keep a mistakes notebook. For each wrong answer, write the question, what you did, the correct method and why your method failed. Review it before tests. Patterns appear quickly: sign errors, skipped steps, misread questions.']],
      ['Explain it out loud', ['If you can explain a method to someone else step by step, you understand it. If you cannot, you have found what to study. A tutor can listen to your explanation and spot exactly where the thinking goes wrong.']],
      ['Ask for help early', ['Falling behind in maths compounds, because each topic depends on the last. When you are stuck for more than one session on the same idea, ask your teacher, a classmate or a tutor. A few targeted lessons usually help more than many general ones.']],
    ],
    links: [['Mathematics tutors', '/tutors/mathematics'], ['Find a tutor', '/tutors']],
  },
  {
    slug: 'how-to-find-a-home-tutor-in-buea', scope: 'cameroon',
    title: 'How to find a home tutor in Buea',
    description: 'How to find a home tutor in Buea: where students live, how to compare tutors, safe meeting arrangements, scheduling around school and paying safely.',
    sections: [
      ['Know what you need', ['Buea has many secondary school students and university students, so needs vary: GCE Ordinary or Advanced Level preparation, help with a difficult subject, or support with university courses. Write down the subject, the level and how many lessons a week you can manage before you start looking.']],
      ['Start with your area', ['Travel time decides whether home lessons last. Look for tutors who already teach near you, for example around Molyko, Great Soppo or Muea, and ask whether they come to your home or meet you in a shared place. Some tutors teach both at home and online, which helps when roads or weather make travel hard.']],
      ['Compare tutors', ['Read each profile for subjects, level, years of experience and reviews. A tutor who has studied or taught the exact subject at your level is better than a general one. Hutors shows whether a tutor is verified, and you can compare several tutors before you book.']],
      ['Plan the schedule around school', ['Evenings and weekends work best. Agree the day, the start time and the length of each lesson, and what happens if either side needs to cancel. Regular times help students build a routine.']],
      ['Keep it safe', ['Meet the tutor for a first lesson with a parent or another adult at home. Keep lessons in a shared room. Tell someone the tutor’s name and the lesson times.']],
      ['Pay in a way that protects you', ['Paying through the platform keeps a record and gives you protection if there is a problem. Agree the price per lesson before the first one.']],
    ],
    links: [['Tutors in Buea', '/tutors/cameroon/buea'], ['Tutors in Cameroon', '/tutors/cameroon'], ['Request a tutor', '/request-tutor']],
  },
  {
    slug: 'best-ways-to-prepare-for-gce-mathematics', scope: 'cameroon',
    title: 'Best ways to prepare for GCE Mathematics',
    description: 'How to prepare for GCE Mathematics in Cameroon: know the syllabus, practise past questions, build speed, show your working and get help on weak topics.',
    sections: [
      ['Start from the syllabus', ['Get the published syllabus for your level (Ordinary or Advanced) and tick off each topic. It shows what can be examined, so you do not waste time on topics that will not appear and you do not miss any that will.']],
      ['Practise past questions', ['Past papers show how questions are asked and which topics come up often. Do them in stages: first topic by topic with your notes, then full papers with no notes and a timer. Mark your work honestly using a marking scheme or your teacher.']],
      ['Build speed and accuracy together', ['In an exam, a correct method that you cannot finish in time does not help. Time yourself on short sets of questions, then reduce the time gradually. Check each answer: does the size and sign make sense?']],
      ['Show your working', ['Examiners give marks for method, not only the final answer. Write each step clearly, state formulas before you use them and keep units where they apply. A small slip then costs one mark, not the whole question.']],
      ['Fix weak topics early', ['List the topics where you lose marks most often and work on one at a time. If a topic still does not make sense after two attempts, ask your teacher or a tutor to explain it a different way.']],
      ['Plan the last weeks', ['In the final weeks, revise by doing questions, not by rereading notes. Sleep properly, check what you need to bring to each paper, and keep one mistakes notebook to read the night before.']],
    ],
    links: [['Mathematics tutors in Cameroon', '/tutors/cameroon/mathematics'], ['Tutors in Cameroon', '/tutors/cameroon']],
  },
  {
    slug: 'how-to-find-a-gce-tutor-in-cameroon', scope: 'cameroon',
    title: 'How to find a GCE tutor in Cameroon',
    description: 'How to find a GCE tutor in Cameroon: choose the right level and subject, check experience with the exam, compare tutors and decide between one-to-one and group lessons.',
    sections: [
      ['Match the level and subject', ['Ordinary Level and Advanced Level are different. Ask the tutor which level and subject they teach most, and whether they have helped students prepare for the GCE exam. A tutor who knows what examiners expect saves you time.']],
      ['Ask about past questions and the syllabus', ['A good GCE tutor works from the syllabus and uses past questions, not only notes. Ask how they plan the lessons before the exam, and how they will check your progress.']],
      ['Start early', ['Starting several months before the exam allows time to fix weak topics and practise full papers. Starting a few weeks before still helps, but lessons then focus on the highest-value topics.']],
      ['One-to-one or group', ['One-to-one lessons let the tutor focus on your gaps. Small groups cost less per student and can work well if the students are at a similar level. Ask the tutor how many students attend and how they give each one attention.']],
      ['Online or at home', ['Online lessons widen your choice, which matters for subjects with few tutors nearby. Home lessons help students who concentrate better in person. Many students combine both.']],
      ['Compare before you commit', ['Look at profiles, reviews and verification, message two or three tutors, and book a first lesson with the one who explains best. On Hutors you can request a tutor if you cannot find one for your subject.']],
    ],
    links: [['Tutors in Cameroon', '/tutors/cameroon'], ['Request a tutor', '/request-tutor']],
  },
  {
    slug: 'benefits-of-extra-classes-in-cameroon', scope: 'cameroon',
    title: 'Benefits of extra classes in Cameroon',
    description: 'What extra classes can do for students in Cameroon: fill gaps, build confidence, prepare for exams, and what to check so the classes really help.',
    sections: [
      ['Fill gaps school classes cannot', ['Classes can be large, and teachers must keep to the syllabus. Extra classes give time to go back to a topic you missed, at your own pace, and to ask the questions you did not want to ask in front of the class.']],
      ['Build confidence', ['Many students struggle in a subject partly because they believe they cannot do it. Small wins in a one-to-one or small-group lesson, such as solving a problem you could not solve last month, change that belief faster than being told to try harder.']],
      ['Prepare for exams', ['For exams such as the GCE, BEPC, Probatoire or Baccalauréat, extra classes can focus on past questions, exam technique and time management, which regular lessons often have little time for.']],
      ['What to check so they really help', ['More hours do not always mean better results. Ask what will be taught, how progress is measured and how it fits with the school timetable. Avoid classes that only repeat school lessons, and make sure the student has time to rest.']],
      ['Choose a format that fits', ['Group extra classes cost less; one-to-one lessons go deeper. Online lessons save travel time, home lessons suit students who prefer a person in the room. Hutors lets you compare tutors for each option.']],
    ],
    links: [['Tutors in Cameroon', '/tutors/cameroon'], ['Find a tutor', '/tutors']],
  },
  {
    slug: 'how-parents-can-find-a-private-tutor-in-cameroon', scope: 'cameroon',
    title: 'How parents can find a private tutor in Cameroon',
    description: 'A guide for parents in Cameroon: decide the need, think about language and level, compare verified tutors, agree the price in FCFA and pay safely.',
    sections: [
      ['Decide what your child needs', ['Is it one subject, exam preparation, or general homework support? Check your child’s recent results and ask their teacher where they are weakest. Knowing the need makes it easier to judge tutors.']],
      ['Think about language and system', ['Cameroon has English-language and French-language school systems. Choose a tutor who teaches in the language and follows the system your child studies in, and who knows the exam your child will sit.']],
      ['Compare tutors on Hutors', ['Search by subject and your city, read the profiles, check which tutors are verified and compare prices and reviews. If you cannot find the right tutor, send a tutor request and we will help match you.']],
      ['Agree the price clearly', ['Prices are shown in FCFA on each profile. Agree the price per lesson, how long a lesson lasts and how many lessons a week. Ask whether there is a cheaper rate for online lessons or for several lessons booked together.']],
      ['Pay safely', ['Paying through the app with mobile money keeps a record, and the money is released to the tutor after the lesson. If something goes wrong, you can report it within the dispute period.']],
      ['Review after a month', ['Check progress after about a month: is your child more confident, do they complete homework more easily, are results improving? If not, speak to the tutor or change to another one.']],
    ],
    links: [['Tutors in Cameroon', '/tutors/cameroon'], ['Request a tutor', '/request-tutor']],
  },
  {
    slug: 'how-to-find-the-best-mathematics-tutor-in-cameroon', scope: 'cameroon',
    title: 'How to find the best mathematics tutor in Cameroon',
    description: 'What to check when choosing a mathematics tutor in Cameroon: your exam level, the tutor’s experience with that syllabus, a trial lesson, and online or home lessons.',
    sections: [
      ['Start from your exam and your gap', ['Decide what you are preparing for (GCE Ordinary Level, GCE Advanced Level, BEPC, Probatoire, Baccalauréat or a university course) and which topics lose you marks. Tutors can then be judged on one question: have they taught this level and these topics before?']],
      ['What to look for on a profile', ['Check the levels taught, years of experience, price per hour, whether the tutor is verified, and reviews from other students. A short bio that names the syllabus and typical problems students bring is a better sign than a long list of subjects.']],
      ['Home or online', ['Home lessons help younger students stay focused, while online lessons give you a wider choice of tutors, including ones outside your town. Many tutors on Hutors offer both; the profile shows which.']],
      ['Test with one lesson', ['Book a first lesson with a clear aim, such as finishing one past question and understanding every step. If the tutor explains clearly and asks you to try the next step yourself, that is a good sign.']],
    ],
    links: [['Mathematics tutors in Cameroon', '/tutors/cameroon/mathematics'], ['Online mathematics tutors', '/tutors/mathematics'], ['Tutors in Cameroon', '/tutors/cameroon']],
  },
  {
    slug: 'best-ways-to-prepare-for-gce-physics', scope: 'cameroon',
    title: 'How to prepare for GCE Physics',
    description: 'A practical plan for GCE Physics: learn definitions and laws first, practise calculations with units, work past questions under time, and get help on the topics you keep missing.',
    sections: [
      ['Know the syllabus and what is assessed', ['Get the current syllabus for your level from your school or the examination board, and tick off topics as you revise. Physics papers mix recall (definitions, laws), calculations and explanations, so prepare for all three.']],
      ['Learn definitions, then practise calculations', ['Write each law and definition in your own words and learn the exact wording used in mark schemes. For calculations, always write the formula, substitute with units, and give the answer with its unit; many marks are lost for missing units or steps.']],
      ['Draw and label', ['Make a clear diagram for mechanics, circuits, waves and optics problems before calculating. A good diagram often shows which formula to use.']],
      ['Work past questions under time', ['After each topic, try past questions without notes, then mark them honestly with the mark scheme. Keep a list of mistakes and review it each week.']],
      ['When a tutor helps', ['If the same topic keeps going wrong, a tutor can find the misunderstanding and give you a few well-chosen problems. Tell the tutor your exam date so lessons are planned backwards from it.']],
    ],
    links: [['Physics tutors in Cameroon', '/tutors/cameroon/physics'], ['Online physics tutors', '/tutors/physics'], ['Find a GCE tutor', '/blog/how-to-find-a-gce-tutor-in-cameroon']],
  },
  {
    slug: 'how-much-does-a-private-tutor-cost-in-cameroon', scope: 'cameroon',
    title: 'How much does a private tutor cost in Cameroon?',
    description: 'What decides the price of a private tutor in Cameroon, how to compare rates fairly, and how to see the real hourly prices of tutors on Hutors.',
    sections: [
      ['There is no single price', ['Tutors set their own rates. The price usually depends on the subject and level (university or exam-class lessons often cost more than primary), the tutor’s experience and qualifications, whether the lesson is online or at your home, the town, and how long each lesson lasts.']],
      ['How to compare fairly', ['Compare the price per hour, not per month, and check what is included: lesson length, travel, and any notes or practice work. Two tutors at the same price can offer very different value, so also read reviews and the bio.']],
      ['See real prices on Hutors', ['Every tutor’s hourly rate is shown on their profile and card, and you can filter tutors by price. The city and subject pages also show the lowest price of the tutors listed there.']],
      ['Ways to keep lessons affordable', ['Book a regular weekly slot instead of many one-off lessons, prepare questions before each lesson, choose online lessons to avoid travel costs, and ask whether the tutor offers lesson packages.']],
    ],
    links: [['Find a tutor in Cameroon', '/tutors/cameroon'], ['Compare all tutors', '/teachers']],
  },
  {
    slug: 'online-tutoring-vs-home-tutoring', scope: 'global',
    title: 'Online tutoring vs home tutoring: which is better?',
    description: 'A fair comparison of online and home tutoring: convenience, choice of tutor, focus, subjects and cost, and how to decide which one suits the learner.',
    sections: [
      ['Where online tutoring is stronger', ['You are not limited to tutors in your town, there is no travel time, and lessons are easy to fit in. Digital whiteboards, screen sharing and recordings can help subjects such as maths, programming and languages.']],
      ['Where home tutoring is stronger', ['A tutor in the room can keep a younger child focused, check handwriting and workings, and help learners who find screens distracting or who have an unreliable internet connection.']],
      ['Questions to decide', ['How old is the learner? Is the internet reliable? Is the best tutor for this subject nearby? Does the lesson need hands-on materials? If most answers favour convenience and choice, try online. If focus and presence matter most, try home lessons.']],
      ['You do not have to choose forever', ['Many learners mix both: home lessons for foundations and online sessions before exams. On Hutors each tutor shows whether they teach online, at home, or both.']],
    ],
    links: [['Online tutors', '/online-tutors'], ['Home tutors in Cameroon', '/tutors/cameroon']],
  },
  {
    slug: 'how-to-become-an-online-tutor', scope: 'global',
    title: 'How to become an online tutor',
    description: 'Steps to start tutoring online: choose your subjects and level, prepare your setup, build a trustworthy profile, get verified, set a fair price and plan your first lessons.',
    sections: [
      ['Choose what you teach', ['Pick subjects and levels where you are confident and can explain clearly. It is better to be known for a few things (for example “GCE Ordinary Level mathematics”) than for everything.']],
      ['Prepare your setup', ['You need a camera and microphone, a stable internet connection, a quiet place and a way to write, such as paper under a camera or a tablet. Test your setup before the first lesson.']],
      ['Build a profile students trust', ['Add a clear photo, a specific headline, a short bio with your experience, and your price. Submit your ID and qualifications so you can earn a Verified badge.']],
      ['Plan your lessons', ['For a first lesson, ask the student what they want to achieve, check their level with a few questions, and agree a plan. Give a little practice work after each lesson and review it at the start of the next.']],
      ['Start', ['On Hutors you can create a free tutor account, complete your profile and start receiving booking requests.']],
    ],
    links: [['Become a tutor', '/become-a-tutor'], ['How teaching online works', '/teach-online']],
  },
  {
    slug: 'best-study-techniques-for-university-students', scope: 'global',
    title: 'Study techniques that help university students',
    description: 'Practical study methods for university students: plan your week, practise recall instead of re-reading, space your revision, work past papers, and know when to ask for help.',
    sections: [
      ['Plan the week, not just the exam', ['Block fixed study times for each course and protect them. Short, regular sessions beat one long night before the test.']],
      ['Practise recall', ['Close your notes and write down what you remember, or explain a topic out loud. Trying to recall is harder than re-reading, and it is what makes memory stronger.']],
      ['Space your revision', ['Return to each topic a few days later, then a week later, instead of studying it once. Keep a list of what you will review and when.']],
      ['Work past questions', ['Past papers and problem sets show how the course is assessed. Attempt them under time, mark them, and study what you got wrong.']],
      ['Ask for help early', ['If a concept stays unclear after trying, get help from a lecturer, a study group or a tutor before it blocks the next topic.']],
    ],
    links: [['Find a university tutor', '/teachers'], ['Online tutors', '/online-tutors']],
  },
  {
    slug: 'benefits-of-private-tutoring', scope: 'global',
    title: 'Benefits of private tutoring',
    description: 'How one-to-one tutoring can help: lessons fitted to the learner, faster feedback, more confidence, exam preparation and flexible timing, plus when a tutor is not the answer.',
    sections: [
      ['Lessons fitted to the learner', ['A tutor can start where the learner is, skip what is already known, and spend time on what is hard. A classroom has to move at the pace of the whole group.']],
      ['Immediate feedback', ['Mistakes are corrected as they happen, so wrong methods do not become habits.']],
      ['Confidence', ['Learners often ask questions in a one-to-one lesson that they would not ask in front of a class, and steady progress builds confidence.']],
      ['Exam preparation', ['A tutor can plan revision around the syllabus and exam date and coach exam technique, such as reading questions carefully and managing time.']],
      ['When tutoring is not enough', ['A tutor helps most when the learner also practises between lessons. If a learner is struggling with attendance, health or home circumstances, speak to the school as well.']],
    ],
    links: [['Find the right tutor', '/blog/how-to-find-the-right-private-tutor'], ['Find a tutor', '/tutors']],
  },
];

export const getResource = (slug) => RESOURCES.find((r) => r.slug === slug) || null;
export const resourcesFor = (scope) => RESOURCES.filter((r) => r.scope === scope);

// Articles about a subject (matched on the main word of its name, e.g. "Mathematics").
import { words } from '@/lib/search';
export const resourcesForSubject = (name) => {
  const w = words(name)[0];
  return w ? RESOURCES.filter((r) => r.slug.includes(w)) : [];
};
