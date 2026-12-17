// Everything the page says and links to. Edit here: words, handles, links.
export const LINKS = {
	linkedin: 'https://www.linkedin.com/in/seifeldin-shamseldin-954157178',
	instagram: 'https://www.instagram.com/seif.shamss/',
	youtube: 'https://www.youtube.com/@seif.shamss',
	tiktok: 'https://www.tiktok.com/@seif.shamss5',
	facebook: 'https://www.facebook.com/share/1BhuEBt1Fe/',
	whatsapp: 'https://wa.me/491788199827?text=' + encodeURIComponent('أهلاً سيف، جاي من موقعك وعايز نتكلم عن تعاون'),
	email: 'mailto:seif.shams6655@gmail.com?subject=' + encodeURIComponent('Collab — Seif Shams'),
	igdm: 'https://ig.me/m/seif.shamss',
	form: 'https://formsubmit.co/seif.shams6655@gmail.com',
	portfolio: 'https://www.seifshams.com/',
};

export const ICONS = {
	linkedin: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V16M8 7.6v.1M11.5 16v-3.2c0-1.4.9-2.3 2.1-2.3s1.9.9 1.9 2.3V16M11.5 10.5V16"/></svg>',
	down: '<svg viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7"/></svg>',
	instagram: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="f" cx="17.5" cy="6.5" r="1.2"/></svg>',
	youtube: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path class="f" d="M10 9.2v5.6l4.8-2.8z"/></svg>',
	tiktok: '<svg viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.2 4.2 5 4.5"/></svg>',
	facebook: '<svg viewBox="0 0 24 24"><path d="M14.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H9v3h2.5V21"/></svg>',
	contact: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/></svg>',
	whatsapp: '<svg viewBox="0 0 24 24"><path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.2z"/><path d="M9 8.5c0 3.2 2.8 6.5 6.4 6.5l1.1-1.4-1.9-.9-.8.9c-1.2-.5-2.2-1.5-2.7-2.7l.9-.8-.9-1.9z"/></svg>',
	email: '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/></svg>',
	shams: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8 7.2 20l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/></svg>',
	out: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
};

// one entry per pin. color = brand colour of the circle
export const PINS = [
	{id: 'youtube', color: 'var(--yt)'},
	{id: 'instagram', color: 'var(--ig)'},
	{id: 'tiktok', color: 'var(--tt)'},
	{id: 'facebook', color: 'var(--fb)'},
	{id: 'whatsapp', color: 'var(--wa)'},
	{id: 'email', color: 'var(--blue)'},
	{id: 'linkedin', color: '#0a66c2'},
	{id: 'shams', color: 'var(--yellow)'},
];

export const TEXT = {
	ar: {
		p_role: 'صانع محتوى عربيات · مهندس روبوتات', p_bio: 'بحب العربيات من وأنا صغير. بكتب كل فيديو بنفسي، بتأكد من كل معلومة، وبحكيها كأني بكلم صاحبي. وشمس بيعيش الحكاية معايا.',
		p_f1: 'سلاسل ريلز', p_f2: 'منصات', p_f3: 'حلقة يوتيوب في الأسبوع', p_follow: 'تابعني', p_contact: 'كلمني', p_chip: 'سيف',
		whatsapp_l: 'واتساب', whatsapp_h: 'كلمني واتساب', whatsapp_p: 'عندك عربية، منتج، أو فكرة؟ ابعتلي على طول.', whatsapp_b: 'ابعت رسالة واتساب',
		email_l: 'إيميل', email_h: 'ابعتلي إيميل', email_p: 'للتعاون والبراندات، ابعتلي وهرد عليك.', email_b: 'ابعت إيميل',
		linkedin_l: 'لينكدإن', linkedin_h: 'لينكدإن', linkedin_p: 'الجانب الهندسي: سوفتوير، روبوتات، وذكاء اصطناعي.', linkedin_b: 'افتح لينكدإن',
		who_tag: 'مين أنا', who_hi: 'أهلاً، أنا سيف', who_line: 'محتوى عربيات بالمصري، الناس بتتفرج عليه للآخر.',
		who_name: 'سيف شمس', who_p: 'مصري عايش في ميونخ، ألمانيا. مهندس روبوتات، وبعمل محتوى عربيات بالمصري: بكتب كل فيديو بنفسي، وشمس بيعيش الحكاية معايا.',
		who_ig: 'تابعني على إنستجرام', who_wa: 'كلمني واتساب', who_li: 'لينكدإن', cue: 'انزل لتحت', back: 'ارجع للجراج',
		hint: 'دوس على الدبابيس، أو اسحب عشان تلف الجراج', loading: 'شمس بيفتح الجراج…', arrive: 'شمس جاي بالعربية…', contact_btn: 'كلمني',
		youtube_l: 'يوتيوب', youtube_h: '«الدنيا من غير»', youtube_p: 'حلقات 8 لـ 12 دقيقة عن عربية واحدة: اتعملت إزاي، مين ورا اسمها، وليه الناس لسه بتحبها.', youtube_b: 'شوف الحلقات',
		instagram_l: 'إنستجرام', instagram_h: 'الريلز', instagram_p: 'ريلز عربيات بالمصري، 3 سلاسل، والناس بتتفرج عليها للآخر.', instagram_b: 'تابعني على إنستجرام',
		tiktok_l: 'تيك توك', tiktok_h: 'تيك توك', tiktok_p: 'نفس الريلز، بسرعة، على تيك توك.', tiktok_b: 'تابعني على تيك توك',
		facebook_l: 'فيسبوك', facebook_h: 'فيسبوك', facebook_p: 'الريلز والحلقات، والكلام في الكومنتات.', facebook_b: 'الصفحة على فيسبوك',
		contact_l: 'كلمني', contact_h: 'يلا نشتغل سوا', contact_p: 'عندك عربية، منتج، أو فكرة؟ ابعتلي على طول أو سيب رسالة هنا.',
		wa: 'واتساب', mail: 'إيميل', dm: 'رسالة إنستا', or: 'أو ابعت رسالة',
		f_name: 'اسمك', f_email: 'الإيميل', f_msg: 'عايز نعمل إيه سوا؟', f_send: 'ابعت',
		shams_l: 'شمس', shams_h: 'أهلاً، أنا شمس', shams_p: 'الميكانيكي بتاع سيف. سيف بيكتب ويحكي، وأنا بفك وبركب. دلوقتي شغالين على الـE92 دي.', shams_b: 'اعرف أكتر عن سيف',
	},
	en: {
		p_role: 'Car content creator · Robotics engineer', p_bio: 'I have loved cars since I was a kid. I write every video myself, check every fact, and tell it like I am talking to a friend. Shams lives the story with me.',
		p_f1: 'reel series', p_f2: 'platforms', p_f3: 'YouTube episode a week', p_follow: 'Follow', p_contact: 'Contact', p_chip: 'Seif',
		whatsapp_l: 'WhatsApp', whatsapp_h: 'WhatsApp me', whatsapp_p: 'Got a car, a product or an idea? Message me directly.', whatsapp_b: 'Send a WhatsApp message',
		email_l: 'Email', email_h: 'Email me', email_p: 'For collabs and brands, write and I will reply.', email_b: 'Send an email',
		linkedin_l: 'LinkedIn', linkedin_h: 'LinkedIn', linkedin_p: 'The engineering side: software, robotics and AI.', linkedin_b: 'Open LinkedIn',
		who_tag: 'WHO AM I', who_hi: "Hi, I'm Seif", who_line: 'Car content in Egyptian Arabic that people watch to the end.',
		who_name: 'Seif Shams', who_p: 'Egyptian, living in Munich, Germany. A robotics engineer who makes car content in Egyptian Arabic: I write every video myself, and Shams lives the story with me.',
		who_ig: 'Follow on Instagram', who_wa: 'WhatsApp me', who_li: 'LinkedIn', cue: 'Scroll down', back: 'Back to the garage',
		hint: 'Tap the pins, or drag to turn the garage', loading: 'Shams is opening the garage…', arrive: 'Shams is bringing the car…', contact_btn: 'Contact',
		youtube_l: 'YouTube', youtube_h: '«الدنيا من غير»', youtube_p: '8–12 minute episodes about one car: how it was made, who is behind the name, and why people still love it.', youtube_b: 'Watch the episodes',
		instagram_l: 'Instagram', instagram_h: 'Reels', instagram_p: 'Car reels in Egyptian Arabic, three series, watched to the end.', instagram_b: 'Follow on Instagram',
		tiktok_l: 'TikTok', tiktok_h: 'TikTok', tiktok_p: 'The same reels, fast, on TikTok.', tiktok_b: 'Follow on TikTok',
		facebook_l: 'Facebook', facebook_h: 'Facebook', facebook_p: 'Reels, episodes and the talk in the comments.', facebook_b: 'Open the Facebook page',
		contact_l: 'Contact', contact_h: "Let's work together", contact_p: 'Got a car, a product or an idea? Message me directly or leave a note here.',
		wa: 'WhatsApp', mail: 'Email', dm: 'Insta DM', or: 'or send a message',
		f_name: 'Your name', f_email: 'Email', f_msg: 'What should we make together?', f_send: 'Send',
		shams_l: 'Shams', shams_h: "Hi, I'm Shams", shams_p: "Seif's mechanic. Seif writes and tells the story, I take things apart and put them back. Right now: this E92.", shams_b: 'More about Seif',
	},
};

export const HANDLES = {linkedin: 'Seif Shams', email: 'seif.shams6655@gmail.com', instagram: '@seif.shamss', youtube: '@seif.shamss', tiktok: '@seif.shamss5', facebook: 'Seif Shams'};

// who am I: three short chips
export const CHIPS = {
	ar: [{i: 'pin', t: 'ميونخ، ألمانيا'}, {i: 'bot', t: 'مهندس روبوتات'}, {i: 'play', t: 'محتوى عربيات بالمصري'}],
	en: [{i: 'pin', t: 'Munich, Germany'}, {i: 'bot', t: 'Robotics engineer'}, {i: 'play', t: 'Car content in Egyptian Arabic'}],
};
export const CHIP_ICONS = {
	pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
	bot: '<svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M2 13h3M19 13h3"/></svg>',
	play: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6l5-3z"/></svg>',
};
