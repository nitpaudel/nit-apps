// Made-up bots, questions and history, to see the app full. Switched on and off in Settings, never mixed into bots.json or "Copy decisions".
// One bot per line: name | state | what it is doing now; and next; ... | what it did today, newest first
const Demo = (() => {
  const BOTS = `
Designer|working|drawing 3 covers for the new post;picking colours for the landing page;resizing ads for Instagram|finished the cover for Monday;made 4 ad sizes;fixed the logo spacing;started on the landing page
Inbox|working|sorting 42 new emails;writing a reply to a supplier;cleaning up newsletters|answered 9 emails;flagged 2 urgent ones;unsubscribed from 6 newsletters;sorted the night's emails
Researcher|working|comparing 5 booking tools;reading 12 customer reviews;checking what rivals charge|sent a report on rival prices;read 18 articles;saved 6 useful sources
Qualifier|working|scoring 31 new leads;checking company sizes;removing double entries|marked 7 leads as hot;dropped 12 that do not fit;scored the first 40
Finance|working|matching 18 receipts;checking last month's card costs;preparing the weekly summary|matched 23 receipts;found one double charge;sent 2 invoices;closed last week's books
Outreach|working|writing 15 first messages;following up with 8 people;planning tomorrow's messages|sent 12 messages;got 3 replies;booked 1 call;wrote 2 new openers
Leads|working|finding cafes in Parramatta;looking up 20 phone numbers;building a list of gyms|added 34 new leads;checked 20 websites;finished the cafe list
Strategist|working|planning next month;reviewing the week's numbers;writing 3 goals|wrote the plan for the week;compared this month with last month;set 3 goals
Follow up|working|checking who has not replied;writing 6 short reminders;updating the contact list|sent 6 reminders;closed 4 old chats;moved 2 people to booked
Scheduler|working|finding a time for 3 calls;moving the Thursday meeting;sending reminders|booked 2 calls;moved 1 meeting;sent 5 reminders;cleared Friday afternoon
Fact checker|working|checking 9 claims in a draft;looking for the source of a number;reading a study|corrected 2 numbers;approved 3 drafts;found a better source
Video editor|working|cutting a 40 second clip;adding captions;choosing a thumbnail|finished 2 short clips;added captions to 3 videos;removed the background noise
Commenter|working|answering comments on LinkedIn;thanking new followers;finding posts to join|answered 14 comments;joined 5 good posts;hid 3 spam comments
Analyst|working|building the weekly chart;counting new sign ups;comparing two ads|found the best posting time;finished the sales chart;spotted a drop on Sunday
Newsletter|working|writing this week's email;testing 2 subject lines;cleaning the mailing list|sent the test email;wrote 3 subject lines;removed 11 dead addresses
Bookkeeper|working|sorting costs into groups;checking the GST;saving 9 bills|saved 14 bills;sorted 52 costs;checked the GST for May
Scout|working|watching 6 rival websites;looking for new events;checking job boards|found 2 events nearby;saw a rival drop a price;added 8 companies
Support|working|answering 5 customers;writing a help page;checking a refund|solved 11 questions;passed 1 on to you;wrote 2 help pages
Caller|idle|waiting for the next call|finished 4 calls;left 2 voice messages;wrote the call notes
Translator|working|translating a page to Nepali;checking the Spanish version;fixing 4 sentences|translated 3 posts;finished the Spanish page;checked the menu
SEO|working|fixing 7 page titles;looking for new keywords;checking broken links|fixed 5 broken links;found 12 keywords;wrote 4 page titles
Photo editor|working|brightening 16 photos;cutting out 5 products;naming files|edited 24 photos;removed 6 backgrounds;sorted the photo folder
Storyteller|working|turning a voice note into a post;finding a better opening;saving 3 ideas|wrote 2 short stories;saved 7 ideas;rewrote an opening
Planner|working|ordering today's tasks;checking 3 deadlines;making a list for tomorrow|planned the day;moved 2 deadlines;finished 6 small tasks
Reply helper|working|drafting 4 answers;checking the tone;shortening a long email|drafted 10 answers;shortened 3 emails;saved 2 templates
Price watcher|working|checking 30 prices;comparing 2 suppliers;watching flight prices|found a cheaper supplier;checked 60 prices;saved a price list
List cleaner|working|removing double contacts;fixing phone numbers;checking old addresses|removed 48 doubles;fixed 17 numbers;checked 200 contacts
Interviewer|idle|waiting for an answer|wrote 8 questions;read 5 CVs;booked 1 interview
Night watch|asleep||checked the website 40 times;restarted one slow page;saved the backup`;
  // bot | minutes ago | question | details
  const ASKS = `
Writer|6|Publish the post about slow mornings?|i used to check my phone before my feet touched the floor. now the first 20 minutes are mine. nothing changed at work. everything changed at home.
Writer|19|Use this opening line?|Nobody told me the hard part starts after you win.
Writer|37|Post this one on Thursday instead?|Thursday at 8:10 had the most readers in the last four weeks.
Writer|52|Delete the old draft about hiring?|It has not been touched for 3 weeks.
Inbox|4|Send this reply to the landlord?|Hi, thanks for the note. Saturday at 10 works for the inspection. Please bring a copy of the key.
Inbox|23|Unsubscribe from 6 newsletters?|You have not opened any of them since March.
Inbox|41|Reply to the supplier about the late order?|Hi, the order was due on Monday. Can you tell me the new delivery date today?
Inbox|75|Archive 120 old emails?|All are older than 6 months and none has a star.
Designer|9|Use the dark cover for Monday?|White words on black, with the glass icon in the middle.
Designer|28|Change the button from grey to white?|It is easier to see on a phone in the sun.
Designer|46|Send 4 ad sizes to the printer?|A4, A5, square and story.
Designer|88|Remove the shadow under the logo?|It looks cleaner at small sizes.
Outreach|12|Send 15 first messages?|Hi, I saw you opened a second cafe. Who looks after your bookings now?
Outreach|33|Follow up with 8 people who did not reply?|Just checking this did not get lost. Is it worth a quick call?
Outreach|58|Offer a free 15 minute call?|Two people asked about the price this morning.
Finance|15|Pay the hosting bill?|$48.00, due on Friday.
Finance|49|Ask for a refund on a double charge?|The same $29.00 was taken twice on the 14th.
Finance|95|Send the invoice to the gym?|$640.00 for two weeks of work, due in 14 days.
Researcher|21|Read 10 more reviews before the report?|It takes about 5 more minutes.
Researcher|64|Share the price report with the team?|Five rivals, from $19 to $89 a month.
Scheduler|8|Move Thursday's meeting to 2:30 pm?|The other person has a clash at 1 pm.
Scheduler|31|Book a call with the new lead?|Tomorrow at 11:00, 20 minutes.
Support|17|Give this customer a refund?|$35.00. The order came broken and they sent a photo.
Support|44|Publish the new help page?|How to change your booking in 3 steps.`;
  const rows = t => t.trim().split('\n').map(l => l.split('|')), id = name => 'demo-' + name.toLowerCase().replace(/ /g, '-');
  const began = Date.now(), ago = m => new Date(began - m * 6e4).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }).replace(/^0/, '');
  const bots = rows(BOTS).map(([name, state, doing, did], n) => ({ id: id(name), name, state, demo: true, next: doing.split(';'), doing: doing.split(';')[0], newest: began - (3 + n * 4) * 6e4,
    today: did.split(';').map((t, i) => `${ago(3 + n * 4 + i * (31 + n * 7 % 23))} ${t}`).reverse() }));
  const queue = rows(ASKS).map(([bot, m, ask, detail], n) => ({ id: 'demo-' + n, bot, ask, detail, at: ago(+m), demo: true }));
  let on = true; try { on = localStorage.getItem('bots.demo') !== 'false'; } catch (e) {}
  return {
    get on() { return on; }, get bots() { return on ? bots : []; }, get queue() { return on ? queue : []; },
    turn(v) { on = v; try { localStorage.setItem('bots.demo', v); } catch (e) {} },
    step() { const busy = bots.filter(b => b.next.length > 1), b = busy[Math.floor(Math.random() * busy.length)]; b.next.push(b.next.shift()); b.doing = b.next[0]; return b; }, // one bot goes on to its next job
  };
})();
