// Thông tin hiển thị của các game: màu chủ đạo, hình nhỏ (SVG tự vẽ), kỹ năng, mẹo ngắn.
// Không import logic game để bản đóng gói từng game vẫn nhỏ.
import { VI } from './i18n.js';

const svg = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;

const GAMES_EN = [
  {
    key: 'quay-trai-cay', short: 'Fruit', title: 'Fruit Stand', skill: 'Speed', color: '#d9661a', levels: 10,
    icon: svg('<circle cx="32" cy="37" r="20" fill="#f59e0b"/><path d="M32 17c0-6 4-10 10-10-1 6-4 10-10 10Z" fill="#2e7d32"/><circle cx="25" cy="31" r="4" fill="#fde68a"/>'),
    tips: ["Say the fruit name in your head (\"orange\", \"mango\") to remember it longer.", "Don't rush: being right matters more than being fast.", "At the 2-back level, quietly repeat the last two fruits."],
  },
  {
    key: 'mau-hay-chu', short: 'Color', title: 'Color or Word', skill: 'Flexibility', color: '#6d4bb0', levels: 10,
    icon: svg('<rect x="6" y="14" width="52" height="36" rx="8" fill="#fff"/><text x="32" y="41" font-size="19" font-weight="700" text-anchor="middle" fill="#1565c0" font-family="Arial">RED</text>'),
    tips: ["Look at the color of the letters, not the word.", "Squint a little so the word blurs and the color stands out.", "Keep your fingers ready over the buttons."],
  },
  {
    key: 'den-long', short: 'Lanterns', title: 'Lantern Street', skill: 'Memory', color: '#c62828', levels: 10,
    icon: svg('<line x1="32" y1="2" x2="32" y2="12" stroke="#fde68a" stroke-width="3"/><rect x="22" y="10" width="20" height="5" rx="2" fill="#fbbf24"/><ellipse cx="32" cy="33" rx="18" ry="19" fill="#ef4444"/><rect x="22" y="50" width="20" height="5" rx="2" fill="#fbbf24"/><line x1="32" y1="55" x2="32" y2="62" stroke="#fde68a" stroke-width="3"/>'),
    tips: ["Remember the lit lanterns as a shape (an L, a diagonal...) instead of one by one.", "Split the grid into left and right halves.", "No hurry: take your time and tap carefully."],
  },
  {
    key: 'dan-ca-chep', short: 'Koi', title: 'Koi School', skill: 'Attention', color: '#00796b', levels: 10,
    icon: svg('<ellipse cx="28" cy="32" rx="18" ry="11" fill="#f97316"/><path d="M44 32l14-10v20Z" fill="#fb923c"/><circle cx="18" cy="29" r="3" fill="#fff"/><circle cx="18" cy="29" r="1.5" fill="#111"/>'),
    tips: ["Keep your eyes on the + in the middle before the fish appear.", "Only watch the middle fish; the others are there to trick you.", "If the middle fish is red, follow the direction of the whole school."],
  },
  {
    key: 'shipper', short: 'Delivery', title: 'Delivery Rider', skill: 'Problem Solving', color: '#2e7d32', levels: 10,
    icon: svg('<rect x="12" y="18" width="40" height="32" rx="4" fill="#d6a46a"/><rect x="12" y="18" width="40" height="9" fill="#b9854a"/><rect x="28" y="18" width="8" height="32" fill="#f5deb3"/>'),
    tips: ["Before you ride, look at the whole map and plan the shortest route.", "Pick up from nearby shops first, then deliver in one trip.", "Use the Undo button freely; it costs no points."],
  },
  {
    key: 'chim-se', short: 'Sparrows', title: 'Sparrow Count', skill: 'Speed', color: '#a1662f', levels: 10,
    icon: svg('<rect x="4" y="40" width="56" height="5" rx="2" fill="#6b4a2f"/><ellipse cx="22" cy="32" rx="9" ry="7" fill="#8d5a3b"/><circle cx="29" cy="26" r="5" fill="#6d4028"/><ellipse cx="44" cy="32" rx="9" ry="7" fill="#8d5a3b"/><circle cx="51" cy="26" r="5" fill="#6d4028"/>'),
    tips: ["Don't count each bird; see which branch looks fuller.", "Look at the space between the branches to see both at once.", "At high levels they differ by just 1 bird: trust your first feeling."],
  },
  {
    key: 'cho-phien', short: 'Market', title: 'Market Regulars', skill: 'Memory', color: '#ad1457', levels: 10,
    icon: svg('<path d="M8 22h48l-4-10H12Z" fill="#2e7d32"/><rect x="12" y="22" width="40" height="26" fill="#f3e9d6"/><circle cx="32" cy="34" r="7" fill="#f1c27d"/><path d="M22 52c0-8 20-8 20 0Z" fill="#d32f2f"/>'),
    tips: ["Link the name with the shirt color: \"Mary in red\".", "Picture the person holding what they usually buy.", "Repeat the name and item once before pressing Next."],
  },
  {
    key: 'the-bai', short: 'Cards', title: 'Two-Rule Cards', skill: 'Flexibility', color: '#3949ab', levels: 10,
    icon: svg('<rect x="10" y="8" width="26" height="40" rx="4" fill="#5fb4ea" stroke="#fff" stroke-width="2"/><rect x="28" y="16" width="26" height="40" rx="4" fill="#a5713f" stroke="#fff" stroke-width="2"/><text x="41" y="44" font-size="20" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">7</text>'),
    tips: ["Look at the background first, then the number.", "Repeat the rules in your head: \"sky: odd or even, ground: low or high\".", "Slowing down a little when the rule changes is normal."],
  },
  {
    key: 'nga-tu', short: 'Crossroads', title: 'Scooter Crossroads', skill: 'Attention', color: '#546e7a', levels: 10,
    icon: svg('<path d="M28 60V34L12 10h10l10 16 10-16h10L36 34v26Z" fill="#9e9e9e"/><circle cx="32" cy="34" r="7" fill="#fff" stroke="#1565c0" stroke-width="3"/><rect x="8" y="2" width="10" height="8" fill="#d32f2f"/><rect x="46" y="2" width="10" height="8" fill="#1565c0"/>'),
    tips: ["Watch the scooter closest to a junction and switch it first.", "After switching, look at the next scooter, not the one that just passed.", "You can press the 1, 2, 3 buttons below instead of tapping the map."],
  },
  {
    key: 'gach-hoa', short: 'Tiles', title: 'Tile Puzzle', skill: 'Problem Solving', color: '#00838f', levels: 10,
    icon: svg('<rect x="6" y="6" width="25" height="25" fill="#c62828"/><rect x="33" y="6" width="25" height="25" fill="#1565c0"/><rect x="6" y="33" width="25" height="25" fill="#f9a825"/><rect x="33" y="33" width="25" height="25" fill="#2e7d32"/><circle cx="18" cy="18" r="6" fill="#fff6e0"/><circle cx="45" cy="18" r="6" fill="#fff6e0"/><circle cx="18" cy="45" r="6" fill="#fff6e0"/><circle cx="45" cy="45" r="6" fill="#fff6e0"/>'),
    tips: ["Place the big and long pieces first, small ones last.", "Fill the corners of the frame first; the middle gets easier.", "Hints cost only a little, so use them when stuck."],
  },
  {
    key: 'thoi-tien', short: 'Change', title: 'Making Change', skill: 'Math', color: '#2e7d5b', levels: 10,
    icon: svg('<rect x="4" y="16" width="44" height="24" rx="3" fill="#5f9a5a"/><rect x="16" y="26" width="44" height="24" rx="3" fill="#c0587a"/><circle cx="38" cy="38" r="6" fill="#fff" opacity=".85"/><text x="38" y="42" font-size="10" font-weight="700" text-anchor="middle" fill="#c0587a" font-family="Arial">$</text>'),
    tips: ["Count up from the price to the bill: $15 to $20 is $5.", "Work out the dollars first, then the cents.", "Round the price up to an even number, then add the rest."],
  },
  {
    key: 'can-dia', short: 'Scale', title: 'Balance Scale', skill: 'Math', color: '#8d6e3f', levels: 10,
    icon: svg('<rect x="30" y="12" width="4" height="40" fill="#6d4c2f"/><rect x="8" y="14" width="48" height="4" rx="2" fill="#8d6e3f"/><path d="M4 36h20l-4 6H8Z" fill="#c9a23a"/><path d="M40 30h20l-4 6H44Z" fill="#c9a23a"/><rect x="20" y="52" width="24" height="5" rx="2" fill="#6d4c2f"/>'),
    tips: ["Add up each side before comparing; ignore how many bags there are.", "Cross out equal bags on both sides and compare the rest.", "More bags does not always mean heavier."],
  },
  {
    key: 'ghep-tieng', short: 'Words', title: 'Compound Words', skill: 'Language', color: '#b26a00', levels: 10,
    icon: svg('<rect x="4" y="16" width="26" height="32" rx="5" fill="#fff6e0" stroke="#8a5a2b" stroke-width="3"/><rect x="34" y="16" width="26" height="32" rx="5" fill="#fff6e0" stroke="#8a5a2b" stroke-width="3"/><text x="17" y="39" font-size="16" font-weight="700" text-anchor="middle" fill="#5d4037" font-family="Arial">sun</text><text x="47" y="39" font-size="18" font-weight="700" text-anchor="middle" fill="#c62828" font-family="Arial">?</text>'),
    tips: ["Say both parts together out loud and see if it sounds familiar.", "Think of an everyday sentence that uses the word.", "Rule out the parts that make no sense first."],
  },
  {
    key: 'tuc-ngu', short: 'Proverbs', title: 'Finish the Proverb', skill: 'Language', color: '#a2342c', levels: 10,
    icon: svg('<rect x="10" y="6" width="44" height="5" rx="2" fill="#6d4c2f"/><rect x="13" y="11" width="38" height="42" fill="#f6ead2"/><rect x="10" y="53" width="44" height="5" rx="2" fill="#6d4c2f"/><rect x="19" y="20" width="26" height="3" fill="#5d4037"/><rect x="19" y="28" width="16" height="3" fill="#5d4037"/><rect x="37" y="27" width="8" height="5" fill="#c62828"/><rect x="19" y="36" width="22" height="3" fill="#5d4037"/>'),
    tips: ["Read the whole saying silently; the missing word often pops up.", "Many sayings rhyme or repeat a sound: listen for it.", "If you don't remember it, pick the word that makes the most sense."],
  },

  // ---- Nhóm game bảng vẽ (src/core/board.js) ----
  // Speed
  {
    key: 'dom-dom', short: 'Fireflies', title: 'Firefly Night', skill: 'Speed', color: '#283593', levels: 10,
    icon: svg('<circle cx="32" cy="38" r="16" fill="#e6ff7a" opacity=".45"/><ellipse cx="24" cy="24" rx="9" ry="5" fill="#e3f2fd" transform="rotate(-30 24 24)"/><ellipse cx="40" cy="24" rx="9" ry="5" fill="#e3f2fd" transform="rotate(30 40 24)"/><ellipse cx="32" cy="28" rx="5" ry="8" fill="#3e2a1a"/><ellipse cx="32" cy="40" rx="6" ry="7" fill="#f4ff7a"/>'),
    tips: ['Look for the glow, not the wings.', 'Keep your finger resting on the button so you can react fast.', 'If you are not sure, wait: moths cost more than a slow catch.'],
  },
  {
    key: 'khac-biet', short: 'Odd One', title: 'Odd One Out', skill: 'Speed', color: '#00897b', levels: 10,
    icon: svg('<circle cx="16" cy="16" r="9" fill="#4db6ac"/><circle cx="48" cy="16" r="9" fill="#4db6ac"/><circle cx="16" cy="48" r="9" fill="#4db6ac"/><circle cx="48" cy="48" r="9" fill="#ffb300"/><circle cx="32" cy="32" r="9" fill="#4db6ac"/>'),
    tips: ['Relax your eyes and take in the whole board at once.', 'The odd one often "pops out" if you do not stare at one spot.', 'Sweep row by row if nothing pops out.'],
  },
  {
    key: 'bat-den', short: 'Lights', title: 'Light Switch', skill: 'Speed', color: '#f57f17', levels: 10,
    icon: svg('<circle cx="32" cy="26" r="16" fill="#ffd600"/><rect x="25" y="41" width="14" height="10" rx="2" fill="#8d8d8d"/><rect x="27" y="52" width="10" height="4" rx="2" fill="#5f5f5f"/><path d="M28 40l2-12h4l2 12" stroke="#a66b00" stroke-width="2" fill="none"/>'),
    tips: ['Rest your eyes in the middle of the row.', 'Use the number keys on a keyboard if you have one.', 'Blue bulbs are only there to distract you.'],
  },
  {
    key: 'cap-doi', short: 'Pair?', title: 'Pair or Not', skill: 'Speed', color: '#5e35b1', levels: 10,
    icon: svg('<rect x="4" y="14" width="26" height="36" rx="6" fill="#fff"/><rect x="34" y="14" width="26" height="36" rx="6" fill="#fff"/><text x="17" y="41" font-size="22" font-weight="700" text-anchor="middle" fill="#5e35b1" font-family="Georgia">A</text><text x="47" y="41" font-size="22" font-weight="700" text-anchor="middle" fill="#5e35b1" font-family="Georgia">a</text>'),
    tips: ['Decide on your first impression; second-guessing costs time.', 'For letters, say the letter name in your head.', 'Look at both cards at once, not one then the other.'],
  },
  // Memory
  {
    key: 'chen-tra', short: 'Tea Cups', title: 'Pick a New Cup', skill: 'Memory', color: '#6d4c41', levels: 10,
    icon: svg('<ellipse cx="32" cy="52" rx="22" ry="5" fill="#efe6d4"/><path d="M14 24q2 26 18 26t18-26Z" fill="#f7f3ea"/><ellipse cx="32" cy="24" rx="18" ry="4" fill="#a5683a"/><path d="M50 30a6 6 0 1 1 0 10" stroke="#f7f3ea" stroke-width="4" fill="none"/><circle cx="32" cy="38" r="5" fill="#e53935"/>'),
    tips: ['Remember the patterns you have picked, not where they were.', 'Say the patterns out loud in your head: "red circle, blue star".', 'Pick in a fixed order (for example, by color) to make it easier.'],
  },
  {
    key: 'so-dien-thoai', short: 'Phone', title: 'Phone Numbers', skill: 'Memory', color: '#1e88e5', levels: 10,
    icon: svg('<rect x="16" y="4" width="32" height="56" rx="7" fill="#263238"/><rect x="20" y="10" width="24" height="16" rx="3" fill="#cfe8d0"/><g fill="#90a4ae"><circle cx="24" cy="33" r="3"/><circle cx="32" cy="33" r="3"/><circle cx="40" cy="33" r="3"/><circle cx="24" cy="42" r="3"/><circle cx="32" cy="42" r="3"/><circle cx="40" cy="42" r="3"/><circle cx="32" cy="51" r="3"/></g>'),
    tips: ['Group the digits in twos or threes, like a real phone number.', 'Say the digits quietly as they appear.', 'For backwards, picture the number written on paper and read it from the end.'],
  },
  {
    key: 'buoc-da', short: 'Stones', title: 'Stepping Stones', skill: 'Memory', color: '#0277bd', levels: 10,
    icon: svg('<rect width="64" height="64" fill="#4fa3c7"/><ellipse cx="16" cy="18" rx="10" ry="7" fill="#a8a29a"/><ellipse cx="44" cy="26" rx="10" ry="7" fill="#ffe066"/><ellipse cx="22" cy="46" rx="10" ry="7" fill="#a8a29a"/><ellipse cx="48" cy="52" rx="10" ry="7" fill="#a8a29a"/>'),
    tips: ['Trace the path with your eyes as a line or shape.', 'Notice where the path turns.', 'Take your time when tapping: there is no clock.'],
  },
  {
    key: 'da-thay', short: 'Seen It', title: 'Seen It Before?', skill: 'Memory', color: '#8e24aa', levels: 10,
    icon: svg('<path d="M4 32q28-26 56 0q-28 26-56 0Z" fill="#fff"/><circle cx="32" cy="32" r="12" fill="#8e24aa"/><circle cx="32" cy="32" r="5" fill="#1a1a1a"/><circle cx="36" cy="28" r="3" fill="#fff"/>'),
    tips: ['Give each thing a quick name in your head.', 'Watch out for look-alikes: a tomato is not an apple!', 'If it feels familiar but you are unsure, think of when you saw it.'],
  },
  {
    key: 'lat-the', short: 'Pairs', title: 'Matching Pairs', skill: 'Memory', color: '#c0392b', levels: 10,
    icon: svg('<rect x="6" y="8" width="22" height="30" rx="4" fill="#c0392b" stroke="#f4c27a" stroke-width="2"/><rect x="36" y="8" width="22" height="30" rx="4" fill="#fff"/><rect x="6" y="40" width="22" height="20" rx="4" fill="#fff"/><rect x="36" y="40" width="22" height="20" rx="4" fill="#c0392b" stroke="#f4c27a" stroke-width="2"/><circle cx="47" cy="23" r="6" fill="#ec407a"/><circle cx="17" cy="50" r="6" fill="#ec407a"/>'),
    tips: ['Turn over cards you have not seen before trying a guess.', 'Remember pictures by row: "top row: fish, moon…".', 'When you find one half, think hard before tapping the second card.'],
  },
  // Attention
  {
    key: 'tim-do', short: 'Find It', title: 'Find It', skill: 'Attention', color: '#ad1457', levels: 10,
    icon: svg('<circle cx="26" cy="26" r="16" fill="#fff" stroke="#ad1457" stroke-width="6"/><path d="M38 38l16 16" stroke="#ad1457" stroke-width="8" stroke-linecap="round"/><path d="M26 17l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7Z" fill="#ffb300"/>'),
    tips: ['Look for the color first, then check the shape.', 'Scan the board in rows, like reading.', 'Answer "No" only after one full sweep.'],
  },
  {
    key: 'tam-nhin', short: 'Wide View', title: 'Wide View', skill: 'Attention', color: '#2e7d32', levels: 10,
    icon: svg('<circle cx="32" cy="32" r="26" fill="none" stroke="#c8e6c9" stroke-width="4" stroke-dasharray="6 6"/><circle cx="32" cy="32" r="9" fill="#fff"/><path d="M52 10l2 5 5 1-4 3 1 5-4-3-5 2 2-5-3-4 5-1Z" fill="#ffc107"/>'),
    tips: ['Keep your eyes on the middle; let the edge come to you.', 'Do not move your eyes when the flash happens.', 'Answer the middle animal first, then think about the star.'],
  },
  {
    key: 'dem-hat', short: 'Beads', title: 'Bead Counter', skill: 'Attention', color: '#e53935', levels: 10,
    icon: svg('<path d="M4 34q28 14 56 0" stroke="#8a5a2b" stroke-width="3" fill="none"/><circle cx="12" cy="37" r="7" fill="#e53935"/><circle cx="26" cy="40" r="7" fill="#1e88e5"/><circle cx="40" cy="40" r="7" fill="#e53935"/><circle cx="53" cy="37" r="7" fill="#43a047"/><circle cx="32" cy="16" r="8" fill="#e53935"/>'),
    tips: ['Count only red beads, silently: "one… two…".', 'Ignore orange and pink beads: they are not red.', 'Tap your foot for each red bead to keep track.'],
  },
  {
    key: 'doi-khac', short: 'Changed', title: 'What Changed?', skill: 'Attention', color: '#00838f', levels: 10,
    icon: svg('<rect x="4" y="10" width="26" height="44" rx="5" fill="#fff"/><rect x="34" y="10" width="26" height="44" rx="5" fill="#fff"/><circle cx="17" cy="24" r="6" fill="#1e88e5"/><rect x="11" y="36" width="12" height="12" fill="#43a047"/><circle cx="47" cy="24" r="6" fill="#e53935"/><rect x="41" y="36" width="12" height="12" fill="#43a047"/>'),
    tips: ['Take a mental "photo" of the whole board.', 'Count the shapes: if the number changed, something vanished or appeared.', 'Notice colors in groups: "two reds at the top".'],
  },
  // Flexibility
  {
    key: 'so-lon', short: 'Big/Bold', title: 'Big or Bold', skill: 'Flexibility', color: '#6a1b9a', levels: 10,
    icon: svg('<rect x="4" y="12" width="26" height="40" rx="5" fill="#fff"/><rect x="34" y="12" width="26" height="40" rx="5" fill="#fff"/><text x="17" y="38" font-size="12" font-weight="700" text-anchor="middle" fill="#2b2118" font-family="Arial">8</text><text x="47" y="46" font-size="32" font-weight="700" text-anchor="middle" fill="#2b2118" font-family="Arial">3</text>'),
    tips: ['Read the sign at the top before looking at the numbers.', 'For "Bigger number", say the two numbers in your head.', 'Big print is a trap when the sign says 🔢.'],
  },
  {
    key: 'luat-an', short: 'Sort', title: 'Sort by Rule', skill: 'Flexibility', color: '#455a64', levels: 10,
    icon: svg('<rect x="6" y="8" width="16" height="22" rx="3" fill="#fff"/><rect x="24" y="8" width="16" height="22" rx="3" fill="#fff"/><rect x="42" y="8" width="16" height="22" rx="3" fill="#fff"/><circle cx="14" cy="19" r="4" fill="#e53935"/><path d="M32 13l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4Z" fill="#1e88e5"/><path d="M50 14l5 9h-10Z" fill="#43a047"/><text x="32" y="56" font-size="22" font-weight="700" text-anchor="middle" fill="#ffd54f" font-family="Arial">?</text>'),
    tips: ['Read the rule on the board before each card.', 'When it turns orange, the rule has just changed.', 'Look only at the part the rule asks for: color, shape or number.'],
  },
  {
    key: 'chi-huong', short: 'Point', title: 'Point or Place', skill: 'Flexibility', color: '#1565c0', levels: 10,
    icon: svg('<rect x="31" y="6" width="2" height="52" fill="#fff" opacity=".6"/><path d="M8 32l14-12v8h6v8h-6v8Z" fill="#fff"/><circle cx="46" cy="32" r="6" fill="#ff7043"/>'),
    tips: ['Check the sign first: 🧭 means direction, 📍 means side.', 'When the side and direction match, both rules give the same answer.', 'Slow down slightly when the sign changes.'],
  },
  {
    key: 'nguoc-chieu', short: 'Opposite', title: 'Opposite Day', skill: 'Flexibility', color: '#ef6c00', levels: 10,
    icon: svg('<rect x="6" y="6" width="52" height="52" rx="10" fill="#fff3e0" stroke="#ef6c00" stroke-width="6"/><path d="M14 32l12-10v6h12v8H26v6Z" fill="#37474f"/><path d="M50 32L38 42v-6h-4v-8h4v-6Z" fill="#ef6c00" opacity=".6"/>'),
    tips: ['Green means "same", orange means "opposite".', 'For orange, think "flip it" before you press.', 'Keep your fingers over all the arrow buttons.'],
  },
  // Problem Solving
  {
    key: 'truot-o', short: 'Slide', title: 'Sliding Tiles', skill: 'Problem Solving', color: '#7b1fa2', levels: 10,
    icon: svg('<rect x="4" y="4" width="56" height="56" rx="6" fill="#6d4c2f"/><rect x="8" y="8" width="15" height="15" rx="3" fill="#e57373"/><rect x="25" y="8" width="15" height="15" rx="3" fill="#ffb74d"/><rect x="42" y="8" width="15" height="15" rx="3" fill="#fff176"/><rect x="8" y="25" width="15" height="15" rx="3" fill="#aed581"/><rect x="25" y="25" width="15" height="15" rx="3" fill="#4db6ac"/><rect x="42" y="25" width="15" height="15" rx="3" fill="#64b5f6"/><rect x="8" y="42" width="15" height="15" rx="3" fill="#9575cd"/><rect x="25" y="42" width="15" height="15" rx="3" fill="#f06292"/>'),
    tips: ['Fix the top row first, then the rest.', 'Tiles with a green border are already in the right place.', 'Move the gap around a tile to bring it where you want.'],
  },
  {
    key: 'ai-cao', short: 'Tallest', title: "Who's Tallest?", skill: 'Problem Solving', color: '#558b2f', levels: 10,
    icon: svg('<rect x="6" y="36" width="14" height="22" fill="#c5e1a5"/><rect x="25" y="16" width="14" height="42" fill="#8bc34a"/><rect x="44" y="28" width="14" height="30" fill="#aed581"/><circle cx="13" cy="30" r="5" fill="#fff"/><circle cx="32" cy="10" r="5" fill="#fff"/><circle cx="51" cy="22" r="5" fill="#fff"/>'),
    tips: ['Line the animals up in your head as you read each clue.', '"Shorter than" is the same clue turned around.', 'Find who is never shorter than anyone: that is the tallest.'],
  },
  {
    key: 'tiep-theo', short: 'Next', title: 'What Comes Next?', skill: 'Problem Solving', color: '#00695c', levels: 10,
    icon: svg('<circle cx="10" cy="32" r="7" fill="#e53935"/><circle cx="26" cy="32" r="7" fill="#1e88e5"/><circle cx="42" cy="32" r="7" fill="#e53935"/><rect x="50" y="22" width="12" height="20" rx="3" fill="#fff3c4"/><text x="56" y="38" font-size="15" font-weight="700" text-anchor="middle" fill="#c9a23a" font-family="Arial">?</text>'),
    tips: ['Look at how each item changes from the one before it.', 'For numbers, write the differences in your head: +2, +2, +2…', 'Check color and shape separately; they may follow different rules.'],
  },
  {
    key: 'chong-dia', short: 'Plates', title: 'Stack the Plates', skill: 'Problem Solving', color: '#bf360c', levels: 10,
    icon: svg('<rect x="2" y="54" width="60" height="5" fill="#8d6e3f"/><rect x="11" y="18" width="3" height="36" fill="#6d4c2f"/><rect x="31" y="28" width="3" height="26" fill="#6d4c2f"/><rect x="51" y="38" width="3" height="16" fill="#6d4c2f"/><rect x="3" y="45" width="19" height="8" rx="4" fill="#e53935"/><rect x="3" y="36" width="19" height="8" rx="4" fill="#1e88e5"/><rect x="23" y="45" width="19" height="8" rx="4" fill="#43a047"/>'),
    tips: ['Look at which plate must end up at the bottom first.', 'The short posts are handy for parking a plate.', 'Count your planned moves before touching anything.'],
  },
  // Math
  {
    key: 'dung-sai', short: 'Sums', title: 'Right or Wrong?', skill: 'Math', color: '#2f4f3a', levels: 10,
    icon: svg('<rect x="4" y="10" width="56" height="40" rx="4" fill="#2f4f3a" stroke="#8a5a2b" stroke-width="4"/><text x="32" y="36" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">7+5=12</text><circle cx="50" cy="50" r="9" fill="#43a047"/><path d="M45 50l4 4 6-7" stroke="#fff" stroke-width="3" fill="none"/>'),
    tips: ['Check the last digit first: 7 + 5 must end in 2.', 'Round to the nearest ten to check quickly.', 'Wrong answers are often off by 1 or by 10.'],
  },
  {
    key: 'dau-phep', short: 'Signs', title: 'Missing Sign', skill: 'Math', color: '#5d4037', levels: 10,
    icon: svg('<rect x="4" y="20" width="16" height="24" rx="3" fill="#e8c99a"/><rect x="24" y="20" width="16" height="24" rx="3" fill="#fff3c4"/><rect x="44" y="20" width="16" height="24" rx="3" fill="#e8c99a"/><text x="32" y="39" font-size="18" font-weight="700" text-anchor="middle" fill="#c62828" font-family="Arial">?</text><text x="12" y="38" font-size="14" font-weight="700" text-anchor="middle" fill="#3e2723" font-family="Arial">8</text><text x="52" y="38" font-size="14" font-weight="700" text-anchor="middle" fill="#3e2723" font-family="Arial">2</text>'),
    tips: ['If the answer is bigger, try + or ×; if smaller, try − or ÷.', 'Multiplying makes numbers grow fastest.', 'Check your pick by doing the sum once.'],
  },
  {
    key: 'tong-dich', short: 'Target', title: 'Target Sum', skill: 'Math', color: '#c49a2c', levels: 10,
    icon: svg('<circle cx="20" cy="22" r="12" fill="#ffe082" stroke="#8a6a1f" stroke-width="3"/><circle cx="44" cy="22" r="12" fill="#ffe082" stroke="#8a6a1f" stroke-width="3"/><circle cx="32" cy="44" r="12" fill="#fff59d" stroke="#1565c0" stroke-width="4"/><text x="32" y="49" font-size="13" font-weight="700" text-anchor="middle" fill="#4e342e" font-family="Arial">10</text>'),
    tips: ['Start with the biggest coin that fits, then find the rest.', 'Subtract: target minus one coin tells you what is missing.', 'Tap a coin again to put it back.'],
  },
  // Language
  {
    key: 'xao-chu', short: 'Scramble', title: 'Unscramble', skill: 'Language', color: '#8a5a2b', levels: 10,
    icon: svg('<rect x="4" y="22" width="16" height="20" rx="3" fill="#f3d9a4" stroke="#8a5a2b" stroke-width="2"/><rect x="24" y="22" width="16" height="20" rx="3" fill="#f3d9a4" stroke="#8a5a2b" stroke-width="2"/><rect x="44" y="22" width="16" height="20" rx="3" fill="#f3d9a4" stroke="#8a5a2b" stroke-width="2"/><text x="12" y="37" font-size="14" font-weight="700" text-anchor="middle" fill="#3e2723" font-family="Arial">T</text><text x="32" y="37" font-size="14" font-weight="700" text-anchor="middle" fill="#3e2723" font-family="Arial">A</text><text x="52" y="37" font-size="14" font-weight="700" text-anchor="middle" fill="#3e2723" font-family="Arial">C</text>'),
    tips: ['Try putting common pairs together: TH, CH, SH, ER.', 'Find the vowels (A, E, I, O, U) and build around them.', 'Use the picture clue at the first levels.'],
  },
  {
    key: 'dong-nghia', short: 'Twins', title: 'Word Twins', skill: 'Language', color: '#0d47a1', levels: 10,
    icon: svg('<rect x="2" y="16" width="28" height="22" rx="5" fill="#fff"/><rect x="34" y="26" width="28" height="22" rx="5" fill="#fff"/><text x="16" y="31" font-size="10" font-weight="700" text-anchor="middle" fill="#0d47a1" font-family="Arial">big</text><text x="48" y="41" font-size="9" font-weight="700" text-anchor="middle" fill="#0d47a1" font-family="Arial">large</text><text x="32" y="58" font-size="12" font-weight="700" text-anchor="middle" fill="#ffd54f" font-family="Arial">=</text>'),
    tips: ['Put each choice in a sentence with the word and see which fits.', 'Watch the sign: = is same, ↔ is opposite.', 'A word that means the same is a trap on an opposite card.'],
  },
  {
    key: 'chinh-ta', short: 'Spelling', title: 'Spell Check', skill: 'Language', color: '#1a237e', levels: 10,
    icon: svg('<rect x="8" y="6" width="48" height="52" rx="4" fill="#fff"/><g stroke="#90caf9" stroke-width="2"><path d="M8 20h48M8 32h48M8 44h48"/></g><path d="M16 6v52" stroke="#ef9a9a" stroke-width="2"/><path d="M38 40l14-22 5 3-14 22-6 2Z" fill="#ffb300"/>'),
    tips: ['Look closely at double letters: "necessary" has one C and two S.', 'Say the word slowly, sound by sound.', '"I before E except after C" works for many words.'],
  },
  {
    key: 'lac-loai', short: 'Odd Word', title: 'Odd Word Out', skill: 'Language', color: '#4e342e', levels: 10,
    icon: svg('<rect x="4" y="6" width="26" height="24" rx="4" fill="#fff"/><rect x="34" y="6" width="26" height="24" rx="4" fill="#fff"/><rect x="4" y="34" width="26" height="24" rx="4" fill="#fff"/><rect x="34" y="34" width="26" height="24" rx="4" fill="#ffcdd2"/><circle cx="17" cy="18" r="6" fill="#e53935"/><circle cx="47" cy="18" r="6" fill="#fb8c00"/><circle cx="17" cy="46" r="6" fill="#fdd835"/><path d="M41 40l12 12M53 40L41 52" stroke="#c62828" stroke-width="4"/>'),
    tips: ['Name the group the others belong to: "all are fruits".', 'Close groups are tricky: a carrot is a vegetable, not a fruit.', 'Say the group out loud, then test each word.'],
  },
];

// Bản tiếng Việt: [tên ngắn, tên đầy đủ, 3 mẹo]
const VI_TEXT = {
  'quay-trai-cay': ['Trái Cây', 'Quầy Trái Cây', ['Đọc tên trái trong đầu ("cam", "xoài") giúp nhớ lâu hơn.', 'Đừng vội: trả lời đúng quan trọng hơn trả lời nhanh.', 'Ở cấp nhớ 2 lượt, hãy lẩm nhẩm hai trái gần nhất.']],
  'mau-hay-chu': ['Màu & Chữ', 'Màu hay Chữ', ['Nhìn vào màu của nét chữ, đừng đọc chữ.', 'Có thể nheo mắt một chút để chữ mờ đi, màu sẽ nổi hơn.', 'Để tay sẵn trên các nút để bấm nhanh hơn.']],
  'den-long': ['Đèn Lồng', 'Đèn Lồng Phố Cổ', ['Nhớ các đèn theo hình (chữ L, đường chéo...) thay vì từng đèn.', 'Chia lưới làm hai nửa trái, phải để nhớ dễ hơn.', 'Không cần vội, cứ từ từ chạm lại cho chắc.']],
  'dan-ca-chep': ['Cá Chép', 'Đàn Cá Chép', ['Nhìn chằm chằm vào dấu + ở giữa trước khi cá hiện ra.', 'Chỉ để ý con cá giữa, các con khác là để đánh lừa.', 'Gặp cá đỏ ở giữa: chọn theo hướng cả đàn.']],
  'shipper': ['Shipper', 'Shipper Phố Cổ', ['Trước khi chạy, nhìn cả bản đồ và tính đường ngắn nhất.', 'Lấy hàng ở quán gần nhau trước rồi giao một lượt.', 'Dùng nút Đi lại thoải mái, không bị trừ điểm.']],
  'chim-se': ['Chim Sẻ', 'Đàn Chim Sẻ', ['Đừng đếm từng con, hãy nhìn xem cành nào "dày" hơn.', 'Nhìn vào khoảng giữa hai cành để thấy cả hai cùng lúc.', 'Ở cấp cao chỉ chênh 1 con, chọn theo cảm giác đầu tiên.']],
  'cho-phien': ['Chợ Phiên', 'Chợ Phiên', ['Ghép tên với màu áo: "Cô Lan áo đỏ".', 'Tưởng tượng người đó đang cầm món họ hay mua.', 'Nhẩm lại tên và món một lần trước khi bấm Tiếp.']],
  'the-bai': ['Thẻ Bài', 'Thẻ Bài Hai Luật', ['Nhìn nền trước, rồi mới nhìn số.', 'Nhẩm luật trong đầu: "trời: chẵn lẻ, đất: lớn nhỏ".', 'Khi đổi luật, chậm lại nửa nhịp là bình thường.']],
  'nga-tu': ['Ngã Tư', 'Ngã Tư Xe Máy', ['Nhìn xe sắp tới ngã rẽ nhất, gạt trước cho nó.', 'Gạt xong thì nhìn ngay xe kế tiếp, đừng nhìn theo xe đã qua.', 'Có thể bấm nút số 1, 2, 3 bên dưới thay vì chạm bản đồ.']],
  'gach-hoa': ['Gạch Hoa', 'Ghép Gạch Hoa', ['Đặt mảnh to và mảnh dài vào trước, mảnh nhỏ để sau.', 'Lấp các góc khung trước, phần giữa sẽ dễ hơn.', 'Gợi ý không bị phạt nặng, cứ dùng khi bí.']],
  'thoi-tien': ['Thối Tiền', 'Thối Tiền Ở Chợ', ['Đếm thêm từ giá lên tới số tiền khách đưa: 15 → 20 là 5 nghìn.', 'Tính phần nghìn trước, phần lẻ (500 đồng) sau.', 'Làm tròn giá lên số chẵn chục rồi cộng phần còn lại.']],
  'can-dia': ['Cân Đĩa', 'Cân Đĩa', ['Cộng từng bên rồi mới so, đừng nhìn số bao.', 'Bỏ các bao giống nhau ở hai bên, chỉ so phần còn lại.', 'Bên nhiều bao chưa chắc đã nặng hơn.']],
  'ghep-tieng': ['Ghép Tiếng', 'Ghép Tiếng Thành Từ', ['Đọc to cả hai tiếng ghép lại xem có quen tai không.', 'Nghĩ đến câu nói hằng ngày có từ đó.', 'Loại trước những tiếng nghe vô nghĩa.']],
  'tuc-ngu': ['Tục Ngữ', 'Tục Ngữ Khuyết Chữ', ['Đọc thầm cả câu, chữ thiếu thường hiện ra ngay.', 'Câu lục bát: chữ cuối câu 6 vần với chữ thứ 6 câu 8.', 'Chưa nhớ thì chọn chữ hợp nghĩa nhất.']],
  'dom-dom': ['Đom Đóm', 'Đêm Đom Đóm', ['Nhìn ánh sáng, đừng nhìn cánh.', 'Để sẵn ngón tay trên nút để bấm cho nhanh.', 'Chưa chắc thì cứ chờ: bắt nhầm bướm đêm mất nhiều hơn bắt chậm.']],
  'khac-biet': ['Khác Biệt', 'Tìm Hình Khác', ['Thả lỏng mắt, nhìn cả bảng cùng lúc.', 'Hình khác thường tự "nổi" lên nếu không nhìn chằm chằm một chỗ.', 'Chưa thấy thì quét lần lượt từng hàng.']],
  'bat-den': ['Bật Đèn', 'Bật Đèn', ['Để mắt nghỉ ở giữa hàng đèn.', 'Có bàn phím thì dùng phím số cho nhanh.', 'Bóng xanh chỉ để đánh lừa thôi.']],
  'cap-doi': ['Cặp Đôi', 'Giống hay Khác', ['Quyết theo cảm giác đầu tiên, phân vân sẽ mất giờ.', 'Với chữ cái, đọc tên chữ trong đầu.', 'Nhìn cả hai thẻ cùng lúc, đừng nhìn lần lượt.']],
  'chen-tra': ['Chén Trà', 'Chọn Chén Mới', ['Nhớ hoa văn đã chọn, không cần nhớ vị trí.', 'Đọc thầm hoa văn: "tròn đỏ, sao xanh".', 'Chọn theo một thứ tự cố định (ví dụ theo màu) cho dễ.']],
  'so-dien-thoai': ['Số ĐT', 'Nhớ Số Điện Thoại', ['Gom số thành nhóm 2–3 số như số điện thoại thật.', 'Đọc nhỏ từng số khi nó hiện ra.', 'Khi nhập ngược, hình dung số viết trên giấy rồi đọc từ cuối.']],
  'buoc-da': ['Bước Đá', 'Bước Trên Đá', ['Dõi đường đi bằng mắt như một nét vẽ.', 'Để ý chỗ đường đi rẽ hướng.', 'Cứ từ từ chạm, không tính giờ.']],
  'da-thay': ['Đã Thấy', 'Đã Thấy Chưa?', ['Đặt cho mỗi thứ một cái tên ngắn trong đầu.', 'Coi chừng đồ na ná: cà chua không phải quả táo!', 'Thấy quen mà chưa chắc thì nhớ lại đã thấy lúc nào.']],
  'lat-the': ['Lật Thẻ', 'Lật Thẻ Tìm Cặp', ['Lật những thẻ chưa thấy trước khi đoán.', 'Nhớ hình theo hàng: "hàng trên: cá, trăng…".', 'Lật được một nửa thì nghĩ kỹ rồi mới lật thẻ thứ hai.']],
  'tim-do': ['Tìm Đồ', 'Tìm Đồ Vật', ['Tìm theo màu trước, rồi xem hình.', 'Quét bảng theo hàng như đọc sách.', 'Chỉ trả lời "Không" sau khi đã quét hết một lượt.']],
  'tam-nhin': ['Tầm Nhìn', 'Tầm Nhìn Rộng', ['Giữ mắt ở giữa, để phần rìa tự hiện vào mắt.', 'Đừng đảo mắt khi hình loé lên.', 'Trả lời con vật ở giữa trước, rồi mới nghĩ tới ngôi sao.']],
  'dem-hat': ['Đếm Hạt', 'Đếm Hạt Cườm', ['Chỉ đếm hạt đỏ, đếm thầm: "một… hai…".', 'Bỏ qua hạt cam và hạt hồng: chúng không phải màu đỏ.', 'Gõ nhẹ chân mỗi khi thấy hạt đỏ để khỏi quên.']],
  'doi-khac': ['Đổi Khác', 'Cái Gì Đã Đổi?', ['"Chụp ảnh" cả bảng trong đầu.', 'Đếm số hình: nếu số lượng đổi là có hình mất hoặc thêm.', 'Nhớ màu theo nhóm: "hai hình đỏ ở trên".']],
  'so-lon': ['Số Lớn', 'Số Lớn hay Chữ To', ['Đọc dấu hiệu ở trên trước khi nhìn số.', 'Khi hỏi "số lớn hơn", đọc thầm hai số.', 'Chữ in to là cái bẫy khi dấu hiệu là 🔢.']],
  'luat-an': ['Xếp Thẻ', 'Xếp Thẻ Theo Luật', ['Nhìn luật trên bảng trước mỗi thẻ.', 'Chữ luật chuyển màu cam là luật vừa đổi.', 'Chỉ để ý phần luật hỏi: màu, hình hoặc số lượng.']],
  'chi-huong': ['Chỉ Hướng', 'Hướng hay Vị Trí', ['Xem dấu hiệu trước: 🧭 là hướng, 📍 là bên nào.', 'Khi bên và hướng trùng nhau, hai luật cho cùng đáp án.', 'Chậm lại một chút khi dấu hiệu đổi.']],
  'nguoc-chieu': ['Ngược', 'Ngày Ngược Chiều', ['Xanh lá là "giống", cam là "ngược lại".', 'Gặp khung cam, nghĩ "lật ngược" trước khi bấm.', 'Để tay sẵn trên tất cả các nút mũi tên.']],
  'truot-o': ['Trượt Ô', 'Trượt Ô Số', ['Xếp hàng trên cùng trước, rồi tới phần còn lại.', 'Ô có viền xanh là đã đúng chỗ.', 'Đưa ô trống vòng quanh một ô để dời nó tới chỗ muốn.']],
  'ai-cao': ['Ai Cao', 'Ai Cao Nhất?', ['Xếp các con vật thành hàng trong đầu khi đọc từng gợi ý.', '"Thấp hơn" là cùng gợi ý nhưng nói ngược lại.', 'Tìm con không thấp hơn ai cả: đó là con cao nhất.']],
  'tiep-theo': ['Tiếp Theo', 'Tiếp Theo Là Gì?', ['Xem mỗi hình thay đổi thế nào so với hình trước.', 'Với dãy số, nhẩm khoảng cách: +2, +2, +2…', 'Xét màu và hình riêng; chúng có thể theo luật khác nhau.']],
  'chong-dia': ['Chồng Đĩa', 'Xếp Chồng Đĩa', ['Xem đĩa nào phải nằm dưới cùng trước.', 'Cọc ngắn rất tiện để gửi tạm một đĩa.', 'Tính trước số bước rồi mới chạm.']],
  'dung-sai': ['Đúng Sai', 'Đúng hay Sai?', ['Xem chữ số cuối trước: 7 + 5 phải tận cùng là 2.', 'Làm tròn tới chục gần nhất để kiểm nhanh.', 'Đáp số sai thường lệch 1 hoặc lệch 10.']],
  'dau-phep': ['Dấu Phép', 'Điền Dấu Phép Tính', ['Kết quả lớn hơn thì thử + hoặc ×; nhỏ hơn thì thử − hoặc ÷.', 'Phép nhân làm số tăng nhanh nhất.', 'Tính lại một lần để kiểm tra dấu đã chọn.']],
  'tong-dich': ['Tổng Đích', 'Gom Đủ Tổng', ['Bắt đầu bằng đồng lớn nhất còn vừa, rồi tìm phần còn lại.', 'Lấy tổng trừ một đồng sẽ biết còn thiếu bao nhiêu.', 'Chạm lại đồng xu để bỏ ra.']],
  'xao-chu': ['Xếp Chữ', 'Xếp Lại Chữ', ['Tìm nguyên âm có dấu trước rồi ghép phụ âm quanh nó.', 'Các cặp hay đi cùng nhau: NG, NH, CH, TR, GI, PH.', 'Dùng hình gợi ý ở các cấp đầu.']],
  'dong-nghia': ['Đồng Nghĩa', 'Từ Song Sinh', ['Đặt từng lựa chọn vào một câu với từ đã cho xem câu nào hợp.', 'Xem dấu: = là cùng nghĩa, ↔ là trái nghĩa.', 'Gặp thẻ trái nghĩa thì từ cùng nghĩa chính là cái bẫy.']],
  'chinh-ta': ['Chính Tả', 'Soát Chính Tả', ['Chú ý dấu hỏi và dấu ngã.', 'Phân biệt s/x, ch/tr, d/gi/r, l/n.', 'Đọc chậm từng tiếng một.']],
  'lac-loai': ['Lạc Loài', 'Từ Lạc Loài', ['Gọi tên nhóm của các từ còn lại: "đều là trái cây".', 'Nhóm gần nhau rất dễ nhầm: cà rốt là rau, không phải trái cây.', 'Nói tên nhóm ra rồi thử từng từ.']],
};

// Tên kỹ năng tiếng Việt (khoá vẫn là tên tiếng Anh)
const SKILL_VI = {
  'Speed': 'Tốc độ', 'Memory': 'Trí nhớ', 'Attention': 'Chú ý', 'Flexibility': 'Linh hoạt',
  'Problem Solving': 'Giải quyết vấn đề', 'Math': 'Toán', 'Language': 'Ngôn ngữ',
};
export const skillName = (skill) => (VI ? SKILL_VI[skill] ?? skill : skill);

// Chữ trong icon cần đổi sang tiếng Việt: [chuỗi cũ, chuỗi mới]
const ICON_VI = {
  'mau-hay-chu': [['font-size="19"', 'font-size="22"'], ['>RED<', '>ĐỎ<']],
  'thoi-tien': [['>$<', '>đ<']],
  'ghep-tieng': [['>sun<', '>áo<']],
  'xao-chu': [['>T<', '>È<'], ['>A<', '>O<'], ['>C<', '>M<']],
  'dong-nghia': [['>big<', '>to<'], ['font-size="9" font-weight="700" text-anchor="middle" fill="#0d47a1" font-family="Arial">large<', 'font-size="10" font-weight="700" text-anchor="middle" fill="#0d47a1" font-family="Arial">lớn<']],
};
export const GAMES = VI
  ? GAMES_EN.map((g) => {
    const v = VI_TEXT[g.key];
    if (!v) return g;
    const icon = (ICON_VI[g.key] || []).reduce((ic, [a, b]) => ic.replace(a, b), g.icon);
    return { ...g, short: v[0], title: v[1], tips: v[2], icon };
  })
  : GAMES_EN;

export const gameInfo = (key) => GAMES.find((g) => g.key === key);

// Icon cho từng kỹ năng (dùng thay chữ ở màn bắt đầu, Tiến bộ)
export const SKILL_ICONS = {
  'Speed': '⚡', 'Memory': '🧠', 'Attention': '🎯', 'Flexibility': '🔀', 'Problem Solving': '🧩', 'Math': '🔢', 'Language': '📖',
};
export const skillIcon = (skill) => SKILL_ICONS[skill] || '🧠';

// Đổi màu hex sáng/tối hơn (k > 0 sáng hơn)
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k));
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(f);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// Icon kiểu ứng dụng iOS 26: ô bo tròn, nền chuyển sắc, lớp kính bóng phía trên, hình chính có bóng đổ
export function appIcon(g) {
  const id = `ai-${g.key}`;
  const glyph = g.icon.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  return `<svg class="app-icon" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-bg" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stop-color="${shade(g.color, 0.35)}"/><stop offset="1" stop-color="${shade(g.color, -0.25)}"/>
      </linearGradient>
      <linearGradient id="${id}-gl" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </linearGradient>
      <filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-opacity=".35"/></filter>
      <clipPath id="${id}-cl"><rect width="64" height="64" rx="15"/></clipPath>
    </defs>
    <g clip-path="url(#${id}-cl)">
      <rect width="64" height="64" fill="url(#${id}-bg)"/>
      <ellipse cx="32" cy="2" rx="44" ry="26" fill="url(#${id}-gl)"/>
      <g filter="url(#${id}-sh)" transform="translate(9 9) scale(.72)">${glyph}</g>
    </g>
    <rect x=".75" y=".75" width="62.5" height="62.5" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
  </svg>`;
}
