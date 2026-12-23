const books=[
["Thinking in Bets","Annie Duke","Money & decisions","money","thinking-in-bets.jpg","Better decisions don’t always produce better outcomes, especially when you’re working with incomplete information. Duke explores how to think in probabilities, learn from results, and adjust your judgment as new evidence comes in.","https://drive.google.com/file/d/1L7CScHVYIu99_8FrIKYnz4KHGuEWsJWS/view?usp=drive_link"],
["The Subtle Art of Not Giving a F*ck","Mark Manson","Perspective","perspective","subtle-art.jpg","Manson asks readers to be more deliberate about what deserves their attention. The book considers how choosing meaningful values, accepting life’s unavoidable difficulties, and letting go of lesser concerns can shape a more grounded life.","https://drive.google.com/file/d/1Zgbh5yW6he1GQy4Rk297tvD2ACVicc-5/view?usp=drive_link"],
["The Psychology of Money","Morgan Housel","Money & decisions","money","psychology-of-money.jpg","Through short stories, Housel shows how our experiences and emotions shape the way we handle money. It offers a thoughtful look at financial behaviour, risk, patience, and what “enough” can mean.","https://drive.google.com/file/d/1CZQIGX7bMmXTDt2-SAWEaA0cb0G53XIO/view?usp=drive_link"],
["The Creative Act: A Way of Being","Rick Rubin","Creativity & writing","creative","creative-act.jpg","Rubin treats creativity as a way of engaging with the world, not a gift reserved for a few people. His reflections encourage curiosity, attention, and openness throughout the creative process.","https://drive.google.com/file/d/1qI5yZBaBMv3_sM21k-GUFvnUn_qrfyUZ/view?usp=drive_link"],
["The Almanack of Naval Ravikant","Eric Jorgenson","Money & decisions","money","almanack.jpg","A collection of Naval Ravikant’s ideas on building wealth, developing judgment, and pursuing happiness. It brings together reflections and conversations for readers interested in long-term thinking and personal growth.","https://drive.google.com/file/d/1LBkixlmcZKpiKMYruBxVhdZsqulFFCcH/view?usp=drive_link"],
["Show Your Work!","Austin Kleon","Creativity & writing","creative","show-your-work.jpg","Kleon makes the case for sharing your creative process in small, generous ways. This is a practical guide to putting your work into the world and helping people discover it without turning self-promotion into your whole personality.","https://drive.google.com/file/d/15UnqaZnW3w6edxZ2TJoxd740brlgv2tP/view?usp=drive_link"],
["Rich Dad Poor Dad","Robert T. Kiyosaki","Money & decisions","money",null,"Kiyosaki contrasts two different ways of thinking about work, money, and financial education through the stories of two father figures. It’s a prompt to examine the money lessons we’ve inherited and how we think about earning and building assets.","https://drive.google.com/file/d/1RlQ0Z-b3UWwyZOCe5KDRn3sIoPDTP5he/view?usp=drive_link"],
["On Writing Well","William Zinsser","Creativity & writing","creative","on-writing-well.jpg","Zinsser’s guide focuses on clear, readable nonfiction writing: choosing words carefully, organising ideas, and keeping the reader in mind. Its advice spans subjects from business and science to memoir and travel.","https://drive.google.com/file/d/1ia_WrtFYnnB37GGfwOcLi3O9Sl-mJFho/view?usp=drive_link"],
["Meditations","Marcus Aurelius","Perspective","perspective","meditations.jpg","These personal reflections explore Stoic ideas about character, adversity, responsibility, and how to meet the demands of daily life. It’s a book to dip into slowly, returning to its thoughts as questions arise.","https://drive.google.com/file/d/1coqRoHX3hMYPkgAAvG3jCzwV1gWRIavt/view?usp=drive_link"],
["How to Take Smart Notes","Sönke Ahrens","Creativity & writing","creative","smart-notes.jpg","Ahrens introduces a note-taking approach that helps readers connect ideas instead of letting useful thoughts disappear into scattered notes. It’s aimed at people who want their reading and thinking to lead more naturally into learning and writing.","https://drive.google.com/file/d/146lw9clFeQXWU5TeNUfUgf-Pn-WShAzp/view?usp=drive_link"],
["Eat That Frog!","Brian Tracy","Habits & focus","habits","eat-that-frog.jpg","Tracy’s practical advice centres on identifying your most important and challenging task, then giving it your attention before distractions take over. The book offers strategies for prioritising work and getting past procrastination.","https://drive.google.com/file/d/1xymL7sbrmCxaPPL8ghl6NtDlwtqTD6XN/view?usp=drive_link"],
["Atomic Habits","James Clear","Habits & focus","habits","atomic-habits.jpg","Clear explores how small, repeatable changes can build into meaningful progress over time. The book offers practical ways to shape routines and surroundings so good habits become easier to maintain.","https://drive.google.com/file/d/15zn-1o1OVROfTC9K9GAW2kCwMq9y8_mg/view?usp=drive_link"]
];

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const idFor=title=>'book-'+slug(title);
function cover(title,author,file){
 if(file)return '<span class="shelf-cover"><img src="images/books/'+esc(file)+'" alt="" loading="lazy" decoding="async"></span>';
 return '<span class="shelf-cover shelf-cover--type" aria-hidden="true"><small>READING SHELF</small><strong>RICH DAD<br>POOR DAD</strong><span>Robert T. Kiyosaki</span></span>';
}
function openLink(url,title){
 return '<a class="shelf-open" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="Open '+esc(title)+' in a new tab">Open book <span aria-hidden="true">↗</span></a>';
}
const cards=books.map(([title,author,shelf,key,file,summary,url])=>{
 const id=idFor(title);
 return '<article class="shelf-card" id="'+id+'" data-book-card data-category="'+key+'" data-search="'+esc((title+' '+author+' '+shelf+' '+summary).toLowerCase())+'">'+
 '<div class="shelf-art">'+cover(title,author,file)+'</div><div class="shelf-card-content"><p class="shelf-category">'+esc(shelf)+'</p><h3>'+esc(title)+'</h3><p class="shelf-author">'+esc(author)+'</p>'+
 '<p class="shelf-summary">'+esc(summary)+'</p><div class="shelf-actions"><a class="shelf-preview" href="#'+id+'" data-book-preview>Read overview <span aria-hidden="true">→</span></a>'+openLink(url,title)+'</div></div>'+
 '<template data-book-detail><div class="shelf-dialog-art">'+cover(title,author,file)+'</div><div class="shelf-dialog-copy"><p class="shelf-category">'+esc(shelf)+'</p><h2 id="shelf-dialog-title">'+esc(title)+'</h2><p class="shelf-author">By '+esc(author)+'</p><p>'+esc(summary)+'</p>'+openLink(url,title)+'</div></template></article>';
}).join('');
export function renderBookshelf(){
 const filters=[['all','All books'],['money','Money & decisions'],['creative','Creativity & writing'],['habits','Habits & focus'],['perspective','Perspective']];
 const featured=books.find(b=>b[0]==='The Almanack of Naval Ravikant');
 const [title,author,shelf,key,file]=featured;
 return '<main id="main" class="bookshelf-page">'+
 '<section class="shelf-hero"><div class="shelf-intro"><a class="shelf-back" href="index.html#journal">← Back to writing</a><p class="shelf-kicker"><span aria-hidden="true">✳</span> A READING GIFT FROM KHALEEL</p><h1>The Corner<br><em>Bookshelf.</em></h1><p>A small collection of books that have shaped how I think, write and grow. Explore a few ideas, then pick a book that speaks to you.</p><a class="shelf-browse" href="#browse-books">Browse the books <span aria-hidden="true">↓</span></a></div>'+
 '<aside class="shelf-feature" aria-label="Featured book"><div class="shelf-feature-art">'+cover(title,author,file)+'</div><div><p class="shelf-feature-label">FEATURED READ</p><h2>'+esc(title)+'</h2><p>By '+esc(author)+'</p><a href="#'+idFor(title)+'" data-book-preview>Explore this book <span aria-hidden="true">→</span></a></div></aside></section>'+
 '<section class="shelf-library" id="browse-books" aria-labelledby="shelf-heading"><div class="shelf-heading"><div><p class="shelf-kicker">THE COLLECTION</p><h2 id="shelf-heading">Find your next read.</h2></div><p>Short overviews to help you choose.</p></div>'+
 '<div class="shelf-tools"><label class="shelf-search"><span>Search the shelf</span><input type="search" data-book-search placeholder="Title, author or topic" autocomplete="off"></label>'+
 '<div class="shelf-filters" role="group" aria-label="Filter books by topic">'+filters.map(([key,label],i)=>'<button type="button" data-book-filter="'+key+'" aria-pressed="'+(i===0?'true':'false')+'">'+esc(label)+'</button>').join('')+'</div></div>'+
 '<p class="shelf-count" data-book-results role="status" aria-live="polite">Showing '+books.length+' books</p><div class="shelf-grid">'+cards+'</div>'+
 '<div class="shelf-empty" data-book-empty hidden><h3>No books found.</h3><p>Try a different search or choose another topic.</p><button type="button" data-book-reset>Clear filters</button></div></section>'+
 '<p class="shelf-end">Take your time. Pick one, start somewhere, and enjoy the process. ❤️</p>'+
 '<dialog class="shelf-dialog" aria-label="Book overview"><div class="shelf-dialog-top"><span>BOOK OVERVIEW</span><button type="button" data-book-close aria-label="Close book overview">×</button></div><div class="shelf-dialog-content"></div></dialog></main><script src="bookshelf.js" defer></script>';
}
