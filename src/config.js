// Saara text yahin hai. Kuch bhi badalna ho to bas ye file edit karo.
import song from './assets/music/ed_sheeran_perfect.mp3'

export const herName = 'Paridhi'
export const herNameHindi = 'परिधि'
export const yourName = 'Yashvardhan' // end mein sign hota hai. Sirf quotes ke andar ka naam badlo
export const birthDate = new Date(2004, 8, 16) // month 0 se start hota hai: 8 = September
export const oldYear = 2026
export const newYear = 2027
export const music = song

const DAY = 86400000
const now = new Date()
const hadBirthday =
  now.getMonth() > birthDate.getMonth() ||
  (now.getMonth() === birthDate.getMonth() && now.getDate() >= birthDate.getDate())
export const age = now.getFullYear() - birthDate.getFullYear() - (hadBirthday ? 0 : 1)
const daysAlive = Math.floor((now - birthDate) / DAY).toLocaleString('en-IN')

export const gate = {
  title: `${herName}, ek circle banao.`,
  hint: 'Ungli se, yahin screen par. Perfect hona zaroori nahi.',
  retry: 'Thoda aur. Poora ghumao.',
  skip: 'Mere liye bana do',
  score: (n) => `${n}% perfect circle.`,
  rest: (n) => (n >= 99 ? 'Tumse yahi umeed thi.' : `Baaki ${100 - n}% main sambhal lunga.`),
}

// Har chapter ke "beats" scroll karne par ek-ek karke aate hain.
export const chapters = {
  name: [
    { big: 'Tumhare naam ka matlab pata hai?' },
    { big: 'Circle ki woh line, jiske andar sab kuch hota hai.' },
    { big: 'Meri duniya ki bhi ek hai.' },
    { big: 'Tum.', huge: true },
  ],
  birth: [
    { big: '16 September 2004', small: 'Ek Thursday tha. Mujhe kya pata tha ki itna important din hai.' },
    { big: `Tab se suraj ke ${age} chakkar.`, small: 'Har ring, tumhara ek saal.' },
    { big: `${daysAlive} din`, small: 'aur duniya har din thodi zyada khoobsurat.' },
  ],
  story: [
    { big: 'Phir ek din, ek story.' },
    { big: 'Aur ek reply.' },
    { big: 'Bas. Sab wahin se shuru hua.', small: 'Socha bhi nahi tha ki ek chhota sa reply mujhe yahan tak le aayega.' },
  ],
  indore: [
    { big: 'Indore', small: 'Hum pehli baar mile.' },
    { big: 'Tumhare saath Ranjeet Hanuman jaana.' },
    { big: 'Sapna sach hona kise kehte hain, us din samajh aaya.' },
  ],
  ujjain: [
    { big: 'Ujjain', small: 'Phir ek shaadi mein tum yahan aayi.' },
    { big: 'Itni lights. Itne log.', small: 'Aur meri nazar bas ek jagah.' },
    { big: 'Hati hi nahi.' },
  ],
  two: [
    { big: 'Hum sirf do baar mile hain.' },
    { big: 'Do.', huge: true },
    { big: 'Aur tum mere liye sab kuch ho gayi.' },
  ],
}

export const thanks = {
  title: 'Shukriya',
  lines: [
    'us ek reply ke liye.',
    'Ranjeet mere saath chalne ke liye.',
    'Ujjain aane ke liye.',
    'har us baat ke liye jo humne ki.',
    'mere saath naye saal mein aane ke liye.',
  ],
}

export const photo = {
  text: 'Hamari saath mein ek bhi photo nahi hai. Isliye maine ye banaya.',
  frame: 'Hamari pehli photo ki jagah',
}

export const letter = [
  `${herName},`,
  'Ye sab main tumhe seedhe bhi bol sakta tha. Par tum saamne hoti ho to main bas dekhta reh jaata hoon. Ujjain mein bhi yahi hua tha.',
  'Hum do hi baar mile hain, phir bhi tumse baat karna mere din ka sabse accha hissa hai. Tum mere liye kitni important ho, shayad main kabhi theek se bata nahi paunga. Ye meri koshish hai.',
  'Main bahut khush hoon ki is saal se agle saal mein tumhare saath ja raha hoon.',
  'I’m just really glad it’s you.',
]

export const year = {
  before: `${oldYear} ki sabse acchi baat tum ho.`,
  ask: `Chalo, ${newYear} mein saath chalte hain.`,
  hold: 'Dabaye rakho',
  wish: `Happy New Year, ${herName}!`,
  after: `${newYear} mein bhi, saath mein.`,
  // button ke baad scroll karne par
  next: [
    { big: `${newYear} mein do se zyada baar milenge.` },
    { big: 'Aur ek photo bhi lenge.', small: 'Woh khaali frame yaad hai na?' },
  ],
  left: `${newYear} aane mein`,
}

export const finale = [
  { big: 'Circle ka koi end nahi hota.' },
  { big: 'I’m so glad I have a girl like you.' },
  { big: 'And I’ll fall for you again, every single day.', small: yourName },
]
export const scrollHint = 'Neeche scroll karo'
export const replay = 'Phir se dekho'
