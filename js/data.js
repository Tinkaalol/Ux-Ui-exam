/* Fictional sample data. "Today" is fixed so the demo looks the same on any date. */
const TODAY = new Date(2026, 11, 13); // Sunday 13 Dec 2026
const USERS = [
  { email: 'marat@example.com', password: 'Test1234', name: 'Marat Omarov', role: 'user' },
  { email: 'elena@example.com', password: 'Mod12345', name: 'Elena Smirnova', role: 'moderator' }
];
const PEOPLE = ['Dana Nurlanova','Marat Omarov','Алина Серикова','Timur Akhmetov','Olga Petrova','Aigerim Bekova','Elena Smirnova'];
const GROUPS = [
  { id: 1, name: 'Almaty Photographers', cat: 'hobbies', district: 'medeu', members: 1248, type: 'public', color: '#6A82B2',
    desc: ['Photo walks, tips and gear talk for photographers of Almaty.', 'Фотопрогулки, советы и обсуждение техники для фотографов Алматы.', 'Алматы фотографтарына арналған фотожорықтар мен кеңестер.'] },
  { id: 2, name: 'Almaty Cycling', cat: 'sports', district: 'bostandyk', members: 3410, type: 'public', color: '#5E9A50',
    desc: ['Weekend rides and safe routes around the city.', 'Велопрогулки выходного дня и безопасные маршруты по городу.', 'Қала бойынша демалыс күнгі велосапар және қауіпсіз бағыттар.'] },
  { id: 3, name: 'Our Yard — Sunkar', cat: 'neighbourhood', district: 'alatau', members: 312, type: 'private', color: '#8A93A5',
    desc: ['Neighbours of the Sunkar district: news, help and events.', 'Соседи микрорайона Сункар: новости, помощь и события.', 'Сұңқар шағынауданының көршілері: жаңалықтар, көмек, іс-шаралар.'] },
  { id: 4, name: 'Language Exchange KZ / RU / EN', cat: 'education', district: 'auezov', members: 856, type: 'public', color: '#C68A2E',
    desc: ['Practice Kazakh, Russian and English with native speakers.', 'Практикуйте казахский, русский и английский с носителями.', 'Қазақ, орыс және ағылшын тілдерін тілдік серіктестермен жаттықтырыңыз.'] },
  { id: 5, name: 'UI/UX Almaty', cat: 'work', district: 'medeu', members: 1020, type: 'public', color: '#496396',
    desc: ['Designers and researchers: meetups, jobs, feedback.', 'Дизайнеры и исследователи: встречи, вакансии, обратная связь.', 'Дизайнерлер мен зерттеушілер: кездесулер, жұмыс, пікір.'] },
  { id: 6, name: 'Medeu Runners', cat: 'sports', district: 'medeu', members: 590, type: 'public', color: '#3D7A8A',
    desc: ['Morning and evening runs around Medeu and Kok-Tobe.', 'Утренние и вечерние пробежки на Медеу и Кок-Тобе.', 'Медеу мен Көктөбедегі таңғы және кешкі жүгіру.'] },
  { id: 7, name: 'Книжный клуб на Достык', cat: 'hobbies', district: 'bostandyk', members: 204, type: 'public', color: '#A0507A',
    desc: ['Monthly book club: reading list and discussions.', 'Ежемесячный книжный клуб: список чтения и обсуждения.', 'Айлық кітап клубы: оқу тізімі мен талқылаулар.'] }
];
const CATS = ['all','hobbies','sports','neighbourhood','education','work'];
const DISTRICTS = ['all','medeu','bostandyk','alatau','auezov'];
const POSTS = [
  { id: 'p1', author: 'Elena Smirnova', pinned: true, ago: { n: 1, u: 'day' }, likes: 8, group: 0,
    text: 'Reminder: advertising posts are not allowed here. Please read the community rules before posting.',
    comments: [] },
  { id: 'p2', author: 'Dana Nurlanova', ago: { n: 12, u: 'min' }, likes: 24, group: 6,
    text: 'Skating at Medeu opens this Saturday! Who wants to go together? ⛸',
    comments: [['Timur Akhmetov', 'I am in, let us meet at 11.'], ['Aigerim Bekova', 'Is it open in the evening too?']] },
  { id: 'p3', author: 'Marat Omarov', ago: { n: 1, u: 'h' }, likes: 15, group: 0,
    text: 'When will the snow on Abay Avenue be cleared? Stuck for 20 minutes today.',
    comments: [['Olga Petrova', 'They said the machines arrive after 6 pm.']] },
  { id: 'p4', author: 'Алина Серикова', ago: { n: 3, u: 'h' }, likes: 31, group: 1,
    text: 'Ищу компанию на фотопрогулку по Кок-Тобе в воскресенье утром.',
    comments: [['Timur Akhmetov', 'Я с вами! Возьму объектив 35 мм.']] },
  { id: 'p5', author: 'Aigerim Bekova', ago: { n: 1, u: 'day' }, likes: 19, group: 0,
    text: 'Қыста Алматыдағы ең жақсы кофеханалар қайсы? Ұсыныстарыңызды күтемін!',
    comments: [['Dana Nurlanova', 'Менің сүйікті орным — Абай даңғылындағы шағын кофехана.']] }
];
const GROUP_CHAT = [
  { who: 'Timur Akhmetov', text: 'Guys, golden hour at 4:40 today at the Kok-Tobe viewpoint.', time: '15:02' },
  { who: 'Алина Серикова', text: "I'm in! Bringing the 35 mm lens.", time: '15:05' },
  { who: 'Dana Nurlanova', text: 'Can someone share a tripod? 😅', time: '15:07' },
  { who: 'Timur Akhmetov', text: 'I have a spare one, see you there.', time: '15:08' }
];
const DIALOGS = [
  { id: 1, who: 'Dana Nurlanova', msgs: [['Dana Nurlanova', 'Hi! Are you coming to the meetup on Monday?', '12:10']] },
  { id: 2, who: 'Timur Akhmetov', msgs: [['Timur Akhmetov', 'Thanks for the tip about the viewpoint!', '09:41']] },
  { id: 3, who: 'Aigerim Bekova', msgs: [['Aigerim Bekova', 'Сәлем! Іс-шара туралы ақпарат бар ма?', 'Yesterday']] }
];
/* weather: [now, feels, wind, humidity, cond] + 7 days [hi, lo, cond] ; cond: sun|partly|cloud|rain|snow */
const WEATHER = {
  almaty:   { now: [3, 1, 3, 68, 'partly'],  days: [[4,-2,'cloud'],[2,-3,'snow'],[0,-6,'snow'],[-1,-7,'partly'],[1,-5,'sun'],[3,-3,'partly'],[4,-1,'cloud']] },
  astana:   { now: [-9, -15, 6, 81, 'cloud'], days: [[-7,-14,'cloud'],[-10,-18,'snow'],[-12,-20,'snow'],[-8,-16,'partly'],[-6,-13,'sun'],[-7,-12,'cloud'],[-9,-15,'snow']] },
  shymkent: { now: [8, 6, 2, 55, 'sun'],    days: [[9,1,'sun'],[7,0,'partly'],[5,-1,'cloud'],[6,-2,'partly'],[8,1,'sun'],[10,2,'sun'],[9,3,'partly']] }
};
/* public holidays of Kazakhstan [month(1-12), day, names EN/RU/KZ] */
const HOLIDAYS = [
  [1,1,['New Year','Новый год','Жаңа жыл']],[1,2,['New Year','Новый год','Жаңа жыл']],[1,7,['Orthodox Christmas','Рождество Христово','Православиелік Рождество']],
  [3,8,["International Women's Day",'Международный женский день','Халықаралық әйелдер күні']],[3,21,['Nauryz','Наурыз','Наурыз']],[3,22,['Nauryz','Наурыз','Наурыз']],[3,23,['Nauryz','Наурыз','Наурыз']],
  [5,1,['Unity Day','Праздник единства народа','Қазақстан халқының бірлігі күні']],[5,7,['Defender of the Fatherland Day','День защитника Отечества','Отан қорғаушылар күні']],[5,9,['Victory Day','День Победы','Жеңіс күні']],
  [7,6,['Capital City Day','День столицы','Астана күні']],[8,30,['Constitution Day','День Конституции','Конституция күні']],[10,25,['Republic Day','День Республики','Республика күні']],
  [12,16,['Independence Day','День Независимости','Тәуелсіздік күні']],[12,17,['Independence Day','День Независимости','Тәуелсіздік күні']],[12,31,["New Year's Eve",'Канун Нового года','Жаңа жыл қарсаңы']]
];
/* local events (sample) [year,month,day,time,names EN/RU/KZ, place] */
const EVENTS = [
  [2026,12,14,'19:00',['UI/UX Almaty Meetup','Митап UI/UX Almaty','UI/UX Almaty кездесуі'],'Hub 21'],
  [2026,12,18,'12:00',['Winter Market','Зимняя ярмарка','Қысқы жәрмеңке'],'Panfilov Park'],
  [2026,12,20,'15:00',['Open-air skating for beginners','Каток под открытым небом для новичков','Жаңадан бастаушыларға арналған ашық мұз айдыны'],'Medeu'],
  [2026,12,26,'11:00',["Neighbours' New Year Party",'Новогодний праздник соседей','Көршілердің Жаңа жыл кеші'],'Sunkar']
];
const REPORTS_INIT = [
  { id: 4821, reason: 'spam', reporter: 'Olga Petrova', author: 'Dmitry K.', time: '2 h', status: 'new', excerpt: 'Buy cheap followers now!!! Write to my DM for a discount code.' },
  { id: 4793, reason: 'offensive', reporter: 'Marat Omarov', author: 'Anonymous user', time: '5 h', status: 'new', excerpt: 'Insulting comment about another resident in the Sunkar district group.' },
  { id: 4750, reason: 'misleading', reporter: 'Dana Nurlanova', author: 'Nurlan S.', time: '1 day', status: 'resolved', excerpt: 'False announcement: "the Medeu rink is closed until spring".' }
];
