# Interview track: question list

66 frontend build questions reported at 39 companies, gathered on 26 December 2026.

**Status: built.** Questions 1 to 20 are `w29-01` to `w29-20` (Junior rounds), 21 to 51 are `w30-01` to `w30-31` (Mid rounds), 52 to 66 are `w31-01` to `w31-15` (Senior rounds), and the Next.js versions are `w32-01` to `w32-06`.

## How to read this

- **Evidence** is the best source behind a row:
  - **First-hand** (19): a candidate's own post.
  - **Compiled** (43): a site that collects candidate reports.
  - **Weak** (4): a prep-site question bank, or a post I could only see as a search summary.
- A company marked `*` has only weak evidence for that question, even if the row as a whole is stronger.
- No company has confirmed any of these. The wording is paraphrased from the reports.
- **Level** (the section a row sits in) is my grouping by difficulty. Levels that candidates stated are in the text.
- **Already in LevelUp** names existing challenges on the same idea, so the interview version should go further.

## Junior: 20 to 45 minutes (20)

| # | Challenge | Companies | What was asked | Reported follow-ups | Evidence | Already in LevelUp |
|---|---|---|---|---|---|---|
| 1 | **Star rating in a form** | Airbnb [[1]](https://frontendlead.com/discuss/t/frontend-interview-at-airbnb-experience/319)[[2]](https://interviewrecap.com/experiences/airbnb-software-development-engineer-1-interview-experience-mmbpo26a-yx)[[3]](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) | Click to set, hover to preview, lower stars fill too. The value must submit with a normal HTML form. | Several independent ratings on one page; keyboard support; controlled vs uncontrolled | First-hand | – |
| 2 | **Accordion, one open or many** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), LinkedIn [[7]](https://www.frontendinterviewhandbook.com/companies/linkedin-front-end-interview-questions), Walmart [[8]](https://frontendatlas.com/companies/walmart/preview) | One section open at a time by default; a checkbox allows several. | ARIA and keyboard; 1,000 FAQs with like counts and pagination | Compiled | FAQ accordion, Compound accordion |
| 3 | **Tabs from data** | Airbnb [[3]](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview), Razorpay [[9]](https://frontendatlas.com/machine-coding) | Render tabs from a list of titles and contents, one selected at a time. An Amazon variant puts language tabs inside a modal. | Design the component's API | Compiled | Product tabs |
| 4 | **Like button for a design system** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) | Match an image. The button keeps its own liked state and runs one of two callbacks passed in by the caller. | – | Compiled | Like button (simpler) |
| 5 | **To-do app, the interview version** | Microsoft [[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Atlassian [[11]](https://frontendlead.com/discuss/tag/atlassian)[[12]](https://www.frontendinterviewhandbook.com/companies/atlassian-front-end-interview-questions), Intuit [[13]](https://frontendatlas.com/companies/intuit/preview), ServiceNow [[14]](https://frontendatlas.com/companies/servicenow/preview), SaaS Labs [[9]](https://frontendatlas.com/machine-coding), Arctic Wolf [[9]](https://frontendatlas.com/machine-coding), FanCode [[9]](https://frontendatlas.com/machine-coding) | Add, edit, remove, toggle. Variants add three filter tabs, search, or saved tasks. | Atlassian: load todos from an API and show 20 at a time | First-hand | Packing checklist (simpler) |
| 6 | **Countdown timer** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview), MakeMyTrip [[9]](https://frontendatlas.com/machine-coding) | Start, pause and reset from a duration the user enters; stop at zero. Reported as tough in 30 minutes. | – | Compiled | The checkout stopwatch |
| 7 | **Counter with a five-second lockout** | ServiceNow [[14]](https://frontendatlas.com/companies/servicenow/preview) | A counter where either action blocks both buttons for five seconds. | – | Compiled | – |
| 8 | **Live poll with animated bars** | Uber [[15]](https://frontendatlas.com/companies/uber/preview), ServiceNow [[14]](https://frontendatlas.com/companies/servicenow/preview) | Four options; each click adds a vote and every option's share animates as a bar. | Add options from a form input (Uber L5A, 2026) | Compiled | – |
| 9 | **Address book form and table** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Microsoft [[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions) | Validate name, email and phone, then append to a table and clear the form. | Filter by phone; load more entries with a pagination token (Microsoft) | Compiled | – |
| 10 | **Paginated address list** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) | Five per page, previous and next, disabled at the ends. | How you model the data and props | Compiled | – |
| 11 | **Card from an image** | Microsoft [[16]](https://frontendlead.com/discuss/t/microsoft-senior-frontend-engineer-interview/2561)[[17]](https://frontendatlas.com/companies/microsoft/preview), Amazon [[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes) | Rebuild a newsfeed card (header, title, centred image, footer) or a responsive product card from a picture. | – | First-hand | BOSS: Responsive product card |
| 12 | **Modal to a spec** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview) | A centred button opens a modal. In Microsoft's version it embeds a random video. | – | Compiled | A modal in a portal, Accessible quick-view modal |
| 13 | **Digital clock** | Lyft [[18]](https://www.frontendinterviewhandbook.com/companies/lyft-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview) | A clock that updates every second. | – | Compiled | – |
| 14 | **Snake-pattern table generator** | Google [[19]](https://www.frontendinterviewhandbook.com/companies/google-front-end-interview-questions) | Enter rows and columns; render a table numbered in a snake pattern. | – | Compiled | – |
| 15 | **Feed grid: static, then fetched** | Atlassian [[20]](https://prachub.com/interview-experiences/atlassian-senior-frontend-engineer-interview-experience-20-minutes-of-coding-10-of-system-design-rejected) | A 2x3 grid of feeds, first from static data, then from an API. About 20 minutes, own editor, AI features off. | Explain which hooks you used and why | First-hand | – |
| 16 | **Three panels that fetch** | Amazon [[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes) | Three numbered buttons, each opening a closable panel that fetches and shows its data. | – | Compiled | – |
| 17 | **Colour swatch with a slider** | Google [[19]](https://www.frontendinterviewhandbook.com/companies/google-front-end-interview-questions) | A colour swatch component (L4 round, 2025). | Add a slider control | Compiled | – |
| 18 | **Relative time label** | Amazon [[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) | Show “just now” or “n days ago” from a timestamp. | – | Compiled | – |
| 19 | **Feature flag component** | Atlassian\* [[21]](https://medium.com/@singht216/atlassian-interview-experience-frontend-software-engineer-8f69f3c5c8ea)[[22]](https://frontendlead.com/company-specific-questions/atlassian) | Read flags from an API and render children only when a flag is on. | – | Weak | – |
| 20 | **Bar chart** | Atlassian [[11]](https://frontendlead.com/discuss/tag/atlassian) | “Code a bar chart”; the candidate shared no more detail. | – | First-hand | – |

## Mid: 45 to 60 minutes (31)

| # | Challenge | Companies | What was asked | Reported follow-ups | Evidence | Already in LevelUp |
|---|---|---|---|---|---|---|
| 21 | **Autocomplete / typeahead** | Airbnb [[2]](https://interviewrecap.com/experiences/airbnb-software-development-engineer-1-interview-experience-mmbpo26a-yx)[[3]](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions), Adobe [[23]](https://curebugs.com/interview-process/adobe), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Uber [[24]](https://devtools.tech/blog/uber-frontend-interview-experience-sde-2---rid---dCWHwzvBTfbpsf7QzzqX)[[15]](https://frontendatlas.com/companies/uber/preview), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Lyft [[18]](https://www.frontendinterviewhandbook.com/companies/lyft-front-end-interview-questions), X [[25]](https://www.frontendinterviewhandbook.com/companies/twitter-front-end-interview-questions), Intuit [[13]](https://frontendatlas.com/companies/intuit/preview), Swiggy [[26]](https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z), Rippling\* [[27]](https://github.com/sumitsingh4411/interview-rounds/blob/main/content/interviews/rippling-2.md), Zeta [[9]](https://frontendatlas.com/machine-coding), Mercer Mettl [[9]](https://frontendatlas.com/machine-coding) | Suggestions from an API as you type, with loading and empty states. | Debounce, cancel stale requests, arrow keys and Enter, cache results, write unit tests (Intuit) | First-hand | Fix the search race condition, useDebounce |
| 22 | **Grid lights** | Uber [[24]](https://devtools.tech/blog/uber-frontend-interview-experience-sde-2---rid---dCWHwzvBTfbpsf7QzzqX)[[28]](https://www.hannahfabian.com/blog/how-to-solve-grid-lights), Rippling [[29]](https://devtools.tech/blog/rippling-frontend-interview-experience---rid---n4yp5bZBiParUibIGjEe) | A 3x3 grid without its centre. Cells turn green on click; when all are on they switch off in reverse order, 300 ms apart. | Build it from a matrix; block clicks while switching off | First-hand | – |
| 23 | **Progress bars, three at a time** | Uber [[15]](https://frontendatlas.com/companies/uber/preview)[[30]](https://www.frontendinterviewhandbook.com/companies/uber-front-end-interview-questions), MakeMyTrip [[9]](https://frontendatlas.com/machine-coding), CommerceIQ [[9]](https://frontendatlas.com/machine-coding), Kotak [[9]](https://frontendatlas.com/machine-coding) | Each click adds a bar that fills over a few seconds. At most three run; the rest wait. | One after another; pause and resume | Compiled | – |
| 24 | **File explorer** | Atlassian [[31]](https://frontendlead.com/discuss/t/atlassian-frontend-engineer-p40-onsite/2192)[[11]](https://frontendlead.com/discuss/tag/atlassian), PayPal [[32]](https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-paypal-failed-in-dream-interview---5137bce5-fcb2-48c8-9f47-ceebbdc05108), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Swiggy [[9]](https://frontendatlas.com/machine-coding), Kotak [[9]](https://frontendatlas.com/machine-coding), MakeMyTrip [[9]](https://frontendatlas.com/machine-coding), Walmart\* [[33]](https://www.teamblind.com/post/walmart-swe-iii-ui-chennai-india-crushed-dsa-mid-react-chances-djz6jwne) | Render a folder tree from nested JSON; each folder keeps its own open state. | Create, rename, delete (PayPal); lazy-load subfolders (Atlassian); performance at scale | First-hand | – |
| 25 | **Tic-tac-toe, N by N** | Atlassian [[34]](https://learnersbucket.com/tech/frontend-interview-process-at-atlassian/)[[11]](https://frontendlead.com/discuss/tag/atlassian), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview)[[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions), Amazon [[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), X [[25]](https://www.frontendinterviewhandbook.com/companies/twitter-front-end-interview-questions), TrueFoundry [[9]](https://frontendatlas.com/machine-coding) | Two players, winner and draw. Board size, or the number of boards, comes in as a prop. | Add features to an existing game (X) | First-hand | – |
| 26 | **Carousel with a duration per slide** | Airbnb [[3]](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview)[[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions), Dropbox [[35]](https://www.frontendinterviewhandbook.com/companies/dropbox-front-end-interview-questions), Razorpay [[9]](https://frontendatlas.com/machine-coding) | Each slide has its own duration and it stops on the last one. Other companies ask for a plain carousel. | Show a countdown for each slide | Compiled | – |
| 27 | **Pagination with ellipsis** | Razorpay [[36]](https://mocklingo.com/blogs/i-interviewed-at-razorpay-for-frontend)[[9]](https://frontendatlas.com/machine-coding), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Adobe [[37]](https://primly.io/c/adobe/thread/primly-human-adobe-x-adobe-frontend-engineer-interview-breakdown), Atlassian [[34]](https://learnersbucket.com/tech/frontend-interview-process-at-atlassian/) | Page numbers, previous and next, ellipsis for many pages, active page marked (Material UI style). | Adobe: a paginated list judged on keyboard, ARIA and focus | First-hand | – |
| 28 | **OTP input** | Swiggy\* [[38]](https://www.jsguide.dev/companies/swiggy), Razorpay\* [[39]](https://codingactivist.com/questions/razorpay-frontend-interview-questions), Stripe\* [[40]](https://frontendlead.com/company-specific-questions/stripe) | One box per digit; typing moves on, Backspace moves back, pasting fills every box. | onComplete callback, arrow keys, one-time-code autofill | Weak | – |
| 29 | **Infinite scroll feed** | Adobe [[41]](https://www.fastprep.io/experience/adobe-frontend-and-qa-interviews-55-experiences-part-6-148x0drsfj)[[42]](https://leetcode.com/discuss/post/6938276/adobe-mts-2-interview-experience-fe-by-a-5h33/), Swiggy [[26]](https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z), LinkedIn [[7]](https://www.frontendinterviewhandbook.com/companies/linkedin-front-end-interview-questions), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Google [[19]](https://www.frontendinterviewhandbook.com/companies/google-front-end-interview-questions), Headout [[9]](https://frontendatlas.com/machine-coding) | Load the next page near the bottom, with loading and error states. | A reusable cursor-based hook (Adobe); slow networks; keep the scroll position | First-hand | Load more, without duplicates |
| 30 | **Transfer list** | TikTok [[43]](https://www.frontendinterviewhandbook.com/companies/bytedance-tiktok-front-end-interview-questions), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview) | Move the selected items, or all of them, between two lists. | Reorder items; add rows from a text area (Microsoft) | Compiled | – |
| 31 | **Nested comments** | Adobe [[23]](https://curebugs.com/interview-process/adobe)[[42]](https://leetcode.com/discuss/post/6938276/adobe-mts-2-interview-experience-fe-by-a-5h33/), Uber [[15]](https://frontendatlas.com/companies/uber/preview), Amazon [[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes), Intuit [[13]](https://frontendatlas.com/companies/intuit/preview), CoinDCX [[9]](https://frontendatlas.com/machine-coding), Atlassian\* [[44]](https://codingactivist.com/questions/atlassian-frontend-interview-questions) | Reply at any depth, edit and delete. Adobe adds like/dislike, saved drafts and keyboard access. | Sort; build the tree from a flat id/parentId list (Amazon); avoid re-renders | Compiled | – |
| 32 | **Nested checkboxes** | Google [[19]](https://www.frontendinterviewhandbook.com/companies/google-front-end-interview-questions), Rippling\* [[27]](https://github.com/sumitsingh4411/interview-rounds/blob/main/content/interviews/rippling-2.md), Deutsche Telekom [[9]](https://frontendatlas.com/machine-coding) | Parent and children stay in sync, with an indeterminate state. The simple version is a list with Select all. | – | Compiled | – |
| 33 | **Multi-step form** | Stripe [[45]](https://prachub.com/interview-experiences/stripe-frontend-engineer-interview-experience-passed-the-45-minute-live-coding-phone-screen), Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Razorpay\* [[39]](https://codingactivist.com/questions/razorpay-frontend-interview-questions) | User info, address, confirm. Validate each step, disable buttons, show submit loading and failure. 45 minutes at Stripe. | Why a reducer? Scale to many steps; save a draft (Microsoft) | First-hand | BOSS: Checkout wizard |
| 34 | **Email chips with suggestions** | Amazon [[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) | Suggest people while typing in “To” and turn each pick into a chip with an avatar. | – | Compiled | – |
| 35 | **Data table: search and sort** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview)[[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Stripe\* [[40]](https://frontendlead.com/company-specific-questions/stripe) | Build a table from an array of objects, with search and column sort. | Reusable pagination without needless re-renders; multi-column sort | Compiled | Sortable orders table |
| 36 | **Dropdown select, single and multi** | Walmart [[8]](https://frontendatlas.com/companies/walmart/preview), Jio Hotstar [[9]](https://frontendatlas.com/machine-coding), Amazon [[4]](https://frontendatlas.com/companies/amazon/preview), TikTok [[43]](https://www.frontendinterviewhandbook.com/companies/bytedance-tiktok-front-end-interview-questions), Razorpay [[9]](https://frontendatlas.com/machine-coding) | A select built from scratch that supports single and multiple choice and custom children. | Edge cases, accessibility, search inside the list | Compiled | – |
| 37 | **Tooltip** | LinkedIn [[7]](https://www.frontendinterviewhandbook.com/companies/linkedin-front-end-interview-questions) | A reusable tooltip component. | – | Compiled | – |
| 38 | **Shopping cart with live totals** | Swiggy [[26]](https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z), PayPal\* [[46]](https://interviewexperiences.in/experience/paypal/paypal-senior-software-engineer-frontend-interview-experience), Flipkart\* [[47]](https://medium.com/@abhishek4075/ui-engineer-ii-interview-experience-flipkart-711c4b374a0c) | Add, remove and change quantity; prices update at once. | Search, filters, stock and pagination | First-hand | BOSS: The shopping cart and others |
| 39 | **Deal five cards** | Airbnb [[1]](https://frontendlead.com/discuss/t/frontend-interview-at-airbnb-experience/319)[[3]](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions) | Shuffle and deal five poker cards; reveal them one by one with an animation. | – | First-hand | – |
| 40 | **Chessboard highlight** | Amazon [[5]](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions), Intuit [[13]](https://frontendatlas.com/companies/intuit/preview) | An n by n board; clicking a cell highlights it and clears the previous one. | Movable pieces; make it extensible | Compiled | – |
| 41 | **Snackbar system** | Amazon [[4]](https://frontendatlas.com/companies/amazon/preview), Microsoft [[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions) | Fire notifications from any component; at most five, newest first, auto-close, with info, warning and alert levels. | What happens to the sixth? | Compiled | – |
| 42 | **Overlapping circles** | Uber [[24]](https://devtools.tech/blog/uber-frontend-interview-experience-sde-2---rid---dCWHwzvBTfbpsf7QzzqX)[[30]](https://www.frontendinterviewhandbook.com/companies/uber-front-end-interview-questions) | Click to draw circles and detect when two overlap. | – | First-hand | – |
| 43 | **useFetch hook** | Adobe\* [[48]](https://ritwik-69146.medium.com/i-interviewed-at-adobe-for-member-of-technical-staff-2-heres-every-question-they-asked-2026-50feb62b6fdd) | A custom hook for data fetching and error handling. | – | Weak | useProduct: loading, errors and races |
| 44 | **Memory game** | Uber [[15]](https://frontendatlas.com/companies/uber/preview), Harness [[9]](https://frontendatlas.com/machine-coding) | A memory game on a grid. Uber wanted it optimised, in vanilla JS. | – | Compiled | – |
| 45 | **Connect Four** | Uber [[15]](https://frontendatlas.com/companies/uber/preview) | Two players drop discs; detect the winner. | – | Compiled | – |
| 46 | **Search results with highlighting** | Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview) | A results page: paginated, about 500 characters of preview each, with the query highlighted. | – | Compiled | – |
| 47 | **Restaurant list with filters** | Swiggy [[26]](https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z) | List restaurants with filtering and sorting. | Add error boundaries and loading states | First-hand | – |
| 48 | **Social feed in four levels** | X [[25]](https://www.frontendinterviewhandbook.com/companies/twitter-front-end-interview-questions), Uber [[15]](https://frontendatlas.com/companies/uber/preview) | 1: show hardcoded posts. 2: add a post. 3: fetch posts and authors, “You” for your own. 4: likes, sorted by likes. | Uber: infinite scroll, error boundary, optimistic likes | Compiled | – |
| 49 | **Job board with load more** | Walmart [[8]](https://frontendatlas.com/companies/walmart/preview) | List jobs from a public API with a load-more button (staff coding screen, 2026). | – | Compiled | Load more, without duplicates |
| 50 | **Favourites app with two routes** | Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview) | Home and Favourites, add and remove, search on Home, details at /item/:id (SE II, 2026). | – | Compiled | – |
| 51 | **Fix this React app** | Amazon [[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes), Walmart [[8]](https://frontendatlas.com/companies/walmart/preview), Wayfair [[49]](https://gitranks.com/learn/lessons/react-machine-coding-at-wayfair) | Debug or extend an unfamiliar React app under time pressure. Candidates did not share the code, so we would write our own. | – | Compiled | – |

## Senior: 60 to 120 minutes (15)

| # | Challenge | Companies | What was asked | Reported follow-ups | Evidence | Already in LevelUp |
|---|---|---|---|---|---|---|
| 52 | **Jira-style Kanban board** | Uber [[15]](https://frontendatlas.com/companies/uber/preview), Adobe [[50]](https://www.frontendgeek.com/interview-experience/adobe-frontend-interview-experience-sde3-ghosted---a341c46f-b849-4b7d-a3ef-0ac4d0dce83a), Atlassian\* [[44]](https://codingactivist.com/questions/atlassian-frontend-interview-questions) | Columns and cards with drag and drop, in one hour. Adobe asked for a Jira-like dashboard in vanilla JS. | Reorder within a column; undo; a keyboard way to move cards | First-hand | – |
| 53 | **Weekly calendar with overlaps** | Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Flipkart [[9]](https://frontendatlas.com/machine-coding) | Seven columns of events from an API, previous/next/today buttons, overlapping events side by side. Two hours. | – | Compiled | – |
| 54 | **Form from a config** | Eightfold [[9]](https://frontendatlas.com/machine-coding), Postman [[9]](https://frontendatlas.com/machine-coding) | Render and validate a form from a schema. | Postman: a builder where you add fields and see the live form | Compiled | – |
| 55 | **Virtualised list of 10,000 rows** | Headout [[9]](https://frontendatlas.com/machine-coding), Amazon [[6]](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes) | Render only the visible rows of a very long list. | – | Compiled | – |
| 56 | **Priority-based modals** | Uber [[24]](https://devtools.tech/blog/uber-frontend-interview-experience-sde-2---rid---dCWHwzvBTfbpsf7QzzqX) | Several modals compete to open and priority decides which shows. Only the title was shared, so the spec would be ours. | – | First-hand | – |
| 57 | **Chat app** | Flipkart [[51]](https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-flipkart-%7C-ui-engineer-1---3bd78736-afb8-4c5b-849e-99205628fcdc)[[9]](https://frontendatlas.com/machine-coding), Uber [[15]](https://frontendatlas.com/companies/uber/preview), Microsoft [[10]](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions) | Contacts on the left, conversation on the right, search, messages saved locally. 90 minutes at Flipkart. | Attachments; mock the async API yourself (Uber) | First-hand | – |
| 58 | **File tree with search** | Uber [[15]](https://frontendatlas.com/companies/uber/preview) | A file-tree sidebar where search highlights matches and opens their parent folders (L4, 2026). | Make the search fast | Compiled | – |
| 59 | **Instagram-style stories** | Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview) | Design stories, then implement parts as the interviewer adds requirements (SE II, 2026). | – | Compiled | – |
| 60 | **Minesweeper** | Uber [[15]](https://frontendatlas.com/companies/uber/preview), Lyft [[18]](https://www.frontendinterviewhandbook.com/companies/lyft-front-end-interview-questions) | The full game; Lyft asked for the logic only, in vanilla JS. | – | Compiled | – |
| 61 | **Mini spreadsheet** | Uber [[15]](https://frontendatlas.com/companies/uber/preview) | setCell and readCell with formulas that reference other cells. Asked as plain JS; we would add the grid UI. | – | Compiled | – |
| 62 | **Email inbox** | Flipkart [[9]](https://frontendatlas.com/machine-coding) | An inbox built from a written brief in 90 to 120 minutes, then a code review. | – | Compiled | – |
| 63 | **Checkout flow on one page** | Intuit [[13]](https://frontendatlas.com/companies/intuit/preview) | Products from an API, address, discounted prices; data survives between steps without changing route. | – | Compiled | BOSS: Checkout wizard |
| 64 | **Streaming AI answer** | Intuit [[13]](https://frontendatlas.com/companies/intuit/preview) | Stream text from an LLM endpoint onto the page; handle errors and malformed output; add tests. | – | Compiled | – |
| 65 | **Role-based access control** | Wishlink\* [[52]](https://medium.com/@abhishek4075/frontend-interview-experience-wishlink-5511641b1cbc) | Custom routes, authentication and authorisation, with requirements added during the round. | – | Weak | BOSS: Sign-in flow (part) |
| 66 | **Rebuild a React hook** | Microsoft [[17]](https://frontendatlas.com/companies/microsoft/preview), Uber [[15]](https://frontendatlas.com/companies/uber/preview), Walmart [[8]](https://frontendatlas.com/companies/walmart/preview) | Write your own useEffect (Microsoft), useCallback (Uber) or useMemo (Walmart). | – | Compiled | – |

## Next.js

I found **no report of a company asking for a specific Next.js build**. Next.js comes up as discussion questions, and generic hiring guides suggest take-homes. These are my own Next.js versions of questions above, and should be labelled “inspired by”, not “asked at”:

| Based on | Next.js version |
|---|---|
| #48 Social feed in four levels | Server Component feed, Server Action to post, optimistic likes |
| #50 Favourites app with two routes | app/item/[id]/page, favourites kept in a cookie |
| #47 Restaurant list with filters | Filters in the URL, read from searchParams on the server |
| #49 Job board with load more | Route handler with cursor pagination |
| #65 Role-based access control | proxy.js guard plus server-side checks |
| #31 Nested comments | Server Actions with revalidation |

## By company

| Company | Questions |
|---|---|
| Amazon (26) | #1, #2, #3, #4, #5, #6, #9, #10, #11, #12, #13, #16, #18, #21, #24, #25, #26, #29, #31, #34, #35, #36, #40, #41, #51, #55 |
| Microsoft (18) | #5, #9, #11, #12, #21, #24, #25, #26, #27, #30, #33, #41, #46, #50, #53, #57, #59, #66 |
| Uber (16) | #8, #21, #22, #23, #31, #42, #44, #45, #48, #52, #56, #57, #58, #60, #61, #66 |
| Atlassian (9) | #5, #15, #19\*, #20, #24, #25, #27, #31\*, #52\* |
| Adobe (6) | #21, #27, #29, #31, #43\*, #52 |
| Intuit (6) | #5, #21, #31, #40, #63, #64 |
| Razorpay (6) | #3, #26, #27, #28\*, #33\*, #36 |
| Swiggy (6) | #21, #24, #28\*, #29, #38, #47 |
| Walmart (6) | #2, #24\*, #36, #49, #51, #66 |
| Airbnb (5) | #1, #3, #21, #26, #39 |
| Flipkart (4) | #38\*, #53, #57, #62 |
| Google (4) | #14, #17, #29, #32 |
| LinkedIn (3) | #2, #29, #37 |
| Lyft (3) | #13, #21, #60 |
| MakeMyTrip (3) | #6, #23, #24 |
| Rippling (3) | #21\*, #22, #32\* |
| ServiceNow (3) | #5, #7, #8 |
| Stripe (3) | #28\*, #33, #35\* |
| X (3) | #21, #25, #48 |
| Headout (2) | #29, #55 |
| Kotak (2) | #23, #24 |
| PayPal (2) | #24, #38\* |
| TikTok (2) | #30, #36 |
| Arctic Wolf (1) | #5 |
| CoinDCX (1) | #31 |
| CommerceIQ (1) | #23 |
| Deutsche Telekom (1) | #32 |
| Dropbox (1) | #26 |
| Eightfold (1) | #54 |
| FanCode (1) | #5 |
| Harness (1) | #44 |
| Jio Hotstar (1) | #36 |
| Mercer Mettl (1) | #21 |
| Postman (1) | #54 |
| SaaS Labs (1) | #5 |
| TrueFoundry (1) | #25 |
| Wayfair (1) | #51 |
| Wishlink (1) | #65\* |
| Zeta (1) | #21 |

## Where these rounds take place

CodeSandbox is only one of several environments. Reports that name one mention CodeSandbox (Kotak, 2024), a “CodeSandbox-type” editor (Adobe), HackerRank (Amazon, Swiggy, Walmart, Atlassian), CoderPad (Dropbox, Salesforce), CodeSignal (Uber's online test) and the candidate's own editor with AI switched off (Atlassian, 2026). Several rounds were vanilla JavaScript rather than React, notably at Flipkart, Amazon and LinkedIn. The versions here would all be React.

## Gaps

- **Meta:** no UI build found. The reports I saw describe JavaScript tasks; the handbook page I tried returned a 404.
- **GreatFrontEnd's company lists** refused automated reading, so they are not included.
- **Netflix, Coinbase, Notion, Figma, Zomato, CRED, Meesho, PhonePe:** nothing solid enough to list.
- Algorithm rounds, JavaScript utilities (debounce, `Promise.all`) and system-design discussions are left out on purpose.

## Decisions

- One set with a company filter, not a track per company: the popular questions repeat.
- A company marked `*` above is not shown in the app.
- Follow-ups are stages that appear when the tests pass. We did not build every reported one, and added a few of our own.
- The app's versions are all React. Where a report left the details out (priority modals, the broken app), the brief is ours.

## Sources

1. [FrontendLead forum: Airbnb L6 loop](https://frontendlead.com/discuss/t/frontend-interview-at-airbnb-experience/319) (first-hand)
2. [InterviewRecap: Airbnb SDE 1, 2026](https://interviewrecap.com/experiences/airbnb-software-development-engineer-1-interview-experience-mmbpo26a-yx) (first-hand)
3. [Frontend Interview Handbook: Airbnb](https://www.frontendinterviewhandbook.com/companies/airbnb-front-end-interview-questions) (compiled)
4. [FrontendAtlas: 84 Amazon questions](https://frontendatlas.com/companies/amazon/preview) (compiled)
5. [Frontend Interview Handbook: Amazon](https://www.frontendinterviewhandbook.com/companies/amazon-front-end-interview-questions) (compiled)
6. [FastPrep: 11 Amazon reports, 2026](https://www.fastprep.io/experience/amazon-frontend-oa-interviews-in-2026-10-recent-experiences-tdcq6ptzes) (compiled)
7. [Frontend Interview Handbook: LinkedIn](https://www.frontendinterviewhandbook.com/companies/linkedin-front-end-interview-questions) (compiled)
8. [FrontendAtlas: Walmart questions](https://frontendatlas.com/companies/walmart/preview) (compiled)
9. [FrontendAtlas: 30 machine-coding reports, 19 companies](https://frontendatlas.com/machine-coding) (compiled)
10. [Frontend Interview Handbook: Microsoft](https://www.frontendinterviewhandbook.com/companies/microsoft-front-end-interview-questions) (compiled)
11. [FrontendLead forum: Atlassian thread excerpts](https://frontendlead.com/discuss/tag/atlassian) (first-hand)
12. [Frontend Interview Handbook: Atlassian](https://www.frontendinterviewhandbook.com/companies/atlassian-front-end-interview-questions) (compiled)
13. [FrontendAtlas: 46 Intuit questions](https://frontendatlas.com/companies/intuit/preview) (compiled)
14. [FrontendAtlas: 35 ServiceNow questions](https://frontendatlas.com/companies/servicenow/preview) (compiled)
15. [FrontendAtlas: 55 Uber questions](https://frontendatlas.com/companies/uber/preview) (compiled)
16. [FrontendLead forum: Microsoft Senior](https://frontendlead.com/discuss/t/microsoft-senior-frontend-engineer-interview/2561) (first-hand)
17. [FrontendAtlas: 74 Microsoft questions](https://frontendatlas.com/companies/microsoft/preview) (compiled)
18. [Frontend Interview Handbook: Lyft](https://www.frontendinterviewhandbook.com/companies/lyft-front-end-interview-questions) (compiled)
19. [Frontend Interview Handbook: Google](https://www.frontendinterviewhandbook.com/companies/google-front-end-interview-questions) (compiled)
20. [PracHub: Atlassian Senior, Oct 2026](https://prachub.com/interview-experiences/atlassian-senior-frontend-engineer-interview-experience-20-minutes-of-coding-10-of-system-design-rejected) (first-hand)
21. [Medium: Atlassian experience (page blocked, search summary only)](https://medium.com/@singht216/atlassian-interview-experience-frontend-software-engineer-8f69f3c5c8ea) (weak)
22. [FrontendLead: Atlassian question bank](https://frontendlead.com/company-specific-questions/atlassian) (weak)
23. [CureBugs: 27 Adobe reports](https://curebugs.com/interview-process/adobe) (compiled)
24. [Devtools Tech: Uber SDE 2, Jan 2026](https://devtools.tech/blog/uber-frontend-interview-experience-sde-2---rid---dCWHwzvBTfbpsf7QzzqX) (first-hand)
25. [Frontend Interview Handbook: X/Twitter](https://www.frontendinterviewhandbook.com/companies/twitter-front-end-interview-questions) (compiled)
26. [InterviewRecap: Swiggy, Jun 2025](https://interviewrecap.com/experiences/swiggy-frontend-engineer-interview-experience-mbwudc2t-1z) (first-hand)
27. [interview-rounds repo: Rippling (curated)](https://github.com/sumitsingh4411/interview-rounds/blob/main/content/interviews/rippling-2.md) (weak)
28. [Hannah Fabian: grid lights write-up](https://www.hannahfabian.com/blog/how-to-solve-grid-lights) (compiled)
29. [Devtools Tech: Rippling, Jan 2026](https://devtools.tech/blog/rippling-frontend-interview-experience---rid---n4yp5bZBiParUibIGjEe) (first-hand)
30. [Frontend Interview Handbook: Uber](https://www.frontendinterviewhandbook.com/companies/uber-front-end-interview-questions) (compiled)
31. [FrontendLead forum: Atlassian P40 onsite](https://frontendlead.com/discuss/t/atlassian-frontend-engineer-p40-onsite/2192) (first-hand)
32. [FrontendGeek: PayPal SDE 2, Mar 2025](https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-paypal-failed-in-dream-interview---5137bce5-fcb2-48c8-9f47-ceebbdc05108) (first-hand)
33. [Blind: Walmart SWE III (search summary only)](https://www.teamblind.com/post/walmart-swe-iii-ui-chennai-india-crushed-dsa-mid-react-chances-djz6jwne) (weak)
34. [LearnersBucket: Atlassian P5, 2023](https://learnersbucket.com/tech/frontend-interview-process-at-atlassian/) (first-hand)
35. [Frontend Interview Handbook: Dropbox](https://www.frontendinterviewhandbook.com/companies/dropbox-front-end-interview-questions) (compiled)
36. [MockLingo: Razorpay, May 2026](https://mocklingo.com/blogs/i-interviewed-at-razorpay-for-frontend) (first-hand)
37. [Primly: Adobe Creative Cloud web](https://primly.io/c/adobe/thread/primly-human-adobe-x-adobe-frontend-engineer-interview-breakdown) (first-hand)
38. [JSGuide: Swiggy prep page](https://www.jsguide.dev/companies/swiggy) (weak)
39. [CodingActivist: Razorpay question bank](https://codingactivist.com/questions/razorpay-frontend-interview-questions) (weak)
40. [FrontendLead: Stripe question bank](https://frontendlead.com/company-specific-questions/stripe) (weak)
41. [FastPrep: Adobe frontend experiences](https://www.fastprep.io/experience/adobe-frontend-and-qa-interviews-55-experiences-part-6-148x0drsfj) (compiled)
42. [LeetCode: Adobe MTS 2 FE (search summary only)](https://leetcode.com/discuss/post/6938276/adobe-mts-2-interview-experience-fe-by-a-5h33/) (weak)
43. [Frontend Interview Handbook: ByteDance/TikTok](https://www.frontendinterviewhandbook.com/companies/bytedance-tiktok-front-end-interview-questions) (compiled)
44. [CodingActivist: Atlassian question bank](https://codingactivist.com/questions/atlassian-frontend-interview-questions) (weak)
45. [PracHub: Stripe phone screen, Sep 2025](https://prachub.com/interview-experiences/stripe-frontend-engineer-interview-experience-passed-the-45-minute-live-coding-phone-screen) (first-hand)
46. [PayPal Senior FE experience (search summary only)](https://interviewexperiences.in/experience/paypal/paypal-senior-software-engineer-frontend-interview-experience) (weak)
47. [Medium: Flipkart UI 2 (page blocked, search summary only)](https://medium.com/@abhishek4075/ui-engineer-ii-interview-experience-flipkart-711c4b374a0c) (weak)
48. [Medium: Adobe MTS 2, 2026 (page blocked, search summary only)](https://ritwik-69146.medium.com/i-interviewed-at-adobe-for-member-of-technical-staff-2-heres-every-question-they-asked-2026-50feb62b6fdd) (weak)
49. [GitRanks: Wayfair, two 2025 reports](https://gitranks.com/learn/lessons/react-machine-coding-at-wayfair) (compiled)
50. [FrontendGeek: Adobe SDE 3, Mar 2025](https://www.frontendgeek.com/interview-experience/adobe-frontend-interview-experience-sde3-ghosted---a341c46f-b849-4b7d-a3ef-0ac4d0dce83a) (first-hand)
51. [FrontendGeek: Flipkart UI Engineer 1, 2021](https://www.frontendgeek.com/interview-experience/frontend-interview-experience-at-flipkart-%7C-ui-engineer-1---3bd78736-afb8-4c5b-849e-99205628fcdc) (first-hand)
52. [Medium: Wishlink SDE 2 (search summary only)](https://medium.com/@abhishek4075/frontend-interview-experience-wishlink-5511641b1cbc) (weak)
