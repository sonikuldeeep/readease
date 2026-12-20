// The user's starter file, and made-up people for the Community preview. Books live in library/.
const p = t => ({ t });
const GUIDE = { id:'f-guide', title:'Getting started.txt', file:true, sub:'Your file', text:[
 p('Welcome to ReadEase. This short guide shows the tools you can use on any page.'),
 p('Tap Text at the bottom of the reader to change the font, size, spacing and page colour. The page changes as you choose, so you can see what feels best.'),
 p('Tap Listen to hear the page read aloud. The sentence being read is highlighted, and the current word is underlined.'),
 p('Tap Simplify, then tap a paragraph, to get a simpler version of it. The original text never changes.'),
 p('Tap Note, then tap a paragraph, to write down a thought about it.')]};
const CREDITS = [['alice','Alice’s Adventures in Wonderland, cover of the Arthur Rackham edition, 1907'],['pride','Pride and Prejudice, first edition title page, 1813'],['oz','The Wonderful Wizard of Oz, first edition cover, W. W. Denslow, 1900'],['peter','Peter and Wendy, first edition cover, 1911'],['women','Little Women, title page, 1868'],['garden','The Secret Garden, first edition cover, 1911'],['sherlock','The Adventures of Sherlock Holmes, first edition cover, 1892'],['aesop','Three Hundred Æsop’s Fables, Townsend, 1867'],['fox','The Fox and the Grapes, Milo Winter, The Aesop for Children, 1919']];
const FRIENDS = [
 { id:'aanya', n:'Aanya', full:'Aanya Mehta', c:'#9A5B13', book:'pride', pct:64 },
 { id:'kabir', n:'Kabir', full:'Kabir Shah', c:'#2F4FA8', book:'oz', pct:31 },
 { id:'meera', n:'Meera', full:'Meera Iyer', c:'#A03A3E', book:'women', pct:48 },
 { id:'rohan', n:'Rohan', full:'Rohan Das', c:'#4C6A28', book:'treasure', pct:80 }];
const CIRCLES = [
 { id:'sunday', n:'Sunday Classics', book:'pride', readers:14, when:'Sun · 6:00 pm', part:'Chapters 1–5 this week', d:'One classic a month, a few chapters a week. Everyone reads at their own pace and settings.', joined:true },
 { id:'short', n:'Short & Sweet', book:'tortoise', readers:8, when:'Wed · 8:00 pm', part:'One fable this week', d:'One short read a week, small enough for a tea break.', joined:true },
 { id:'mystery', n:'Mystery Night', book:'sherlock', readers:21, when:'Fri · 9:00 pm', part:'The first story this week', d:'Clues, red herrings and who-did-it guesses. Spoilers stay hidden until you reach them.', joined:false }];
const POSTS = [
 { id:'n1', by:'aanya', book:'pride', ch:0, para:0, quote:'It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.', to:'Sunday Classics', body:'I love that the very first line is a joke about everyone in the room. It took me two reads with Listen turned on to catch it.', likes:12, replies:[['Meera','#A03A3E','Same! Hearing it read out made the irony click.'],['Zoya','#5B3A78','Mrs. Bennet is going to be a whole mood.']] },
 { id:'n2', by:'rohan', book:'sherlock', ch:0, para:0, quote:'He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position.', to:'Mystery Night', body:'“Reasoning and observing machine” — Watson clearly admires him and finds him a bit much at the same time.', likes:19, replies:[] }];
