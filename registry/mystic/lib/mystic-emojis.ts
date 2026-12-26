/* The emojis people really use, with their names and other words that find them. EmojiPicker shows these. For another
   language, or for signs of your own, pass it a list like this one. */

export type Emoji = {
  sign: string
  name: string
  /** Other words that find it. */
  words: string
  /** It can take a color of skin. */
  toned: boolean
}

export type EmojiGroup = { name: string; emojis: Emoji[] }

/* A line without a stroke starts a group. A star says that it can take a color of skin */
const LIST = `
Smileys and people
😀 grinning face|happy smile
😃 grinning face with big eyes|happy joy
😄 grinning face with smiling eyes|happy laugh
😁 beaming face|grin teeth
😆 squinting face|laugh haha
😅 grinning face with sweat|phew relief nervous
🤣 rolling on the floor laughing|rofl lol
😂 face with tears of joy|lol laugh cry haha
🙂 slightly smiling face|ok
🙃 upside-down face|silly irony
🫠 melting face|hot embarrassed
😉 winking face|flirt joke
😊 smiling face with smiling eyes|blush happy
😇 smiling face with halo|angel innocent
🥰 smiling face with hearts|love
😍 heart eyes|love crush
🤩 star-struck|wow excited
😘 face blowing a kiss|love kiss
😋 face savoring food|yummy delicious
😛 face with tongue|joke
😜 winking face with tongue|crazy joke
🤪 zany face|crazy goofy
🤗 hugging face|hug thanks
🤭 face with hand over mouth|oops giggle
🫢 surprised face with hand over mouth|gasp shock
🤫 shushing face|quiet secret
🤔 thinking face|hmm consider
🫡 saluting face|yes sir respect
🤐 zipper-mouth face|secret quiet
🤨 raised eyebrow|doubt skeptic
😐 neutral face|meh
😑 expressionless face|meh blank
😶 face without mouth|silent
😏 smirking face|smug
😒 unamused face|annoyed
🙄 face with rolling eyes|annoyed whatever
😬 grimacing face|awkward eek
😌 relieved face|calm peace
😔 pensive face|sad sorry
😪 sleepy face|tired
😴 sleeping face|zzz night tired
😷 face with medical mask|sick ill
🤒 face with thermometer|sick fever ill
🤕 face with head-bandage|hurt injury
🤢 nauseated face|sick disgust
🤧 sneezing face|cold flu
🥵 hot face|heat sweat
🥶 cold face|freezing winter
🥴 woozy face|dizzy drunk
🤯 exploding head|mind blown wow
🤠 cowboy hat face|western
🥳 partying face|birthday celebrate party
😎 smiling face with sunglasses|cool
🤓 nerd face|geek smart
🧐 face with monocle|inspect curious
😕 confused face|unsure
😟 worried face|concern
🙁 slightly frowning face|sad
😮 face with open mouth|wow surprise
😯 hushed face|surprise
😲 astonished face|shock wow
😳 flushed face|embarrassed
🥺 pleading face|please puppy eyes
🥹 face holding back tears|touched grateful
😨 fearful face|scared
😰 anxious face with sweat|nervous
😢 crying face|sad tear
😭 loudly crying face|sad sob
😱 screaming in fear|scared shock
😖 confounded face|upset
😞 disappointed face|sad
😩 weary face|tired
😫 tired face|exhausted
🥱 yawning face|bored tired
😤 face with steam from nose|proud angry
😡 enraged face|angry mad
😠 angry face|mad
🤬 face with symbols on mouth|swear curse
😈 smiling face with horns|devil
💀 skull|dead
💩 pile of poo|poop
🤡 clown face|joke
👻 ghost|halloween boo
👽 alien|ufo space
🤖 robot|bot ai machine
😺 grinning cat|happy
😹 cat with tears of joy|laugh
😻 cat with heart eyes|love
🙈 see-no-evil monkey|shy hide
🙉 hear-no-evil monkey|
🙊 speak-no-evil monkey|secret oops
🧑 person|human adult
👶 baby|child
🧒 child|kid
👩‍💻 woman technologist|developer computer
👨‍💻 man technologist|developer computer
🧑‍🎨 artist|painter design
🧑‍🍳 cook|chef kitchen
🧑‍🚀 astronaut|space
🥷 ninja|hidden
🦸 superhero|hero
🎅 Santa Claus|christmas
👪 family|parents children
Hands and hearts
👋* waving hand|hello hi bye
🤚* raised back of hand|stop
✋* raised hand|stop high five
🖖* vulcan salute|spock star trek
👌* OK hand|perfect fine
🤌* pinched fingers|italian
🤏* pinching hand|small little
✌️* victory hand|peace two
🤞* crossed fingers|luck hope
🫰* hand with index finger and thumb crossed|love money
🤟* love-you gesture|ily
🤘* sign of the horns|rock metal
🤙* call me hand|phone shaka
👈* pointing left|direction
👉* pointing right|direction
👆* pointing up|above
👇* pointing down|below
☝️* index pointing up|one wait
👍* thumbs up|yes good like agree +1
👎* thumbs down|no bad dislike -1
✊* raised fist|power
👊* oncoming fist|bump punch
👏* clapping hands|applause bravo congratulations
🙌* raising hands|hooray celebrate
🫶* heart hands|love thanks
👐* open hands|hug
🤝 handshake|deal agree
🙏* folded hands|please thanks pray
✍️* writing hand|write sign
💅* nail polish|beauty
🤳* selfie|photo phone
💪* flexed biceps|strong muscle gym
👀 eyes|look see watching
🧠 brain|mind smart idea
👁️ eye|look
👄 mouth|lips
🤷* person shrugging|dunno whatever
🤦* person facepalming|oh no
🙋* person raising hand|question me
🙇* person bowing|sorry thanks
❤️ red heart|love like
🧡 orange heart|love
💛 yellow heart|love
💚 green heart|love
💙 blue heart|love
💜 purple heart|love
🖤 black heart|love
🤍 white heart|love
🤎 brown heart|love
🩷 pink heart|love
💔 broken heart|sad breakup
❤️‍🔥 heart on fire|passion
💕 two hearts|love
💖 sparkling heart|love
💘 heart with arrow|cupid valentine
💌 love letter|mail
💋 kiss mark|lips
💯 hundred points|100 perfect score
💢 anger symbol|mad
💥 collision|boom bang
💫 dizzy|star
💦 sweat droplets|water
💨 dashing away|fast wind
💬 speech balloon|comment chat
💭 thought balloon|think
💤 zzz|sleep
Nature
🐶 dog face|puppy pet
🐱 cat face|kitten pet
🐭 mouse face|
🐹 hamster|pet
🐰 rabbit face|bunny easter
🦊 fox|
🐻 bear|
🐼 panda|
🐨 koala|
🐯 tiger face|
🦁 lion|king
🐮 cow face|
🐷 pig face|
🐸 frog|
🐵 monkey face|
🐔 chicken|
🐧 penguin|linux
🐦 bird|
🐤 baby chick|
🦆 duck|debug
🦅 eagle|
🦉 owl|night wise
🐺 wolf|
🐴 horse face|
🦄 unicorn|magic
🐝 honeybee|bee
🐛 bug|insect error
🦋 butterfly|
🐌 snail|slow
🐞 lady beetle|ladybug
🕷️ spider|
🐢 turtle|slow
🐍 snake|python
🐙 octopus|
🦀 crab|rust
🐠 tropical fish|
🐬 dolphin|
🐳 spouting whale|docker
🦈 shark|
🐘 elephant|
🦒 giraffe|
🐑 ewe|sheep
🐾 paw prints|pet
💐 bouquet|flowers
🌸 cherry blossom|spring flower
🌹 rose|flower love
🌻 sunflower|flower
🌷 tulip|flower spring
🌱 seedling|plant grow
🌲 evergreen tree|forest
🌳 deciduous tree|forest
🌴 palm tree|vacation beach
🌵 cactus|desert
🍀 four leaf clover|luck
🍁 maple leaf|autumn fall
🍂 fallen leaf|autumn
🌍 globe Europe-Africa|earth world
🌎 globe Americas|earth world
🌏 globe Asia-Australia|earth world
🌙 crescent moon|night
⭐ star|favorite
🌟 glowing star|shine
✨ sparkles|magic new clean ai
⚡ lightning|fast power electric
☀️ sun|weather sunny
🌤️ sun behind small cloud|weather
☁️ cloud|weather
🌧️ rain|weather
⛈️ thunderstorm|weather
🌈 rainbow|pride
❄️ snowflake|cold winter
⛄ snowman|winter
🔥 fire|hot lit trending
💧 droplet|water
🌊 water wave|sea ocean
Food
🍎 red apple|fruit
🍐 pear|fruit
🍊 tangerine|orange fruit
🍋 lemon|fruit
🍌 banana|fruit
🍉 watermelon|fruit summer
🍇 grapes|fruit wine
🍓 strawberry|fruit
🍒 cherries|fruit
🍑 peach|fruit
🥭 mango|fruit
🍍 pineapple|fruit
🥥 coconut|
🥑 avocado|
🍅 tomato|
🥕 carrot|
🌽 corn|
🌶️ hot pepper|spicy chili
🥦 broccoli|
🍄 mushroom|
🥐 croissant|breakfast bakery
🍞 bread|toast
🥨 pretzel|
🧀 cheese|
🥚 egg|
🍳 cooking|egg breakfast
🥓 bacon|
🥞 pancakes|breakfast
🍔 hamburger|burger
🍟 French fries|
🍕 pizza|
🌭 hot dog|
🥪 sandwich|lunch
🌮 taco|
🌯 burrito|wrap
🥗 green salad|healthy
🍝 spaghetti|pasta
🍜 steaming bowl|noodles ramen soup
🍣 sushi|
🍱 bento box|lunch
🍚 cooked rice|
🍦 soft ice cream|summer
🍩 doughnut|donut
🍪 cookie|biscuit
🎂 birthday cake|party
🍰 shortcake|cake dessert
🧁 cupcake|dessert
🥧 pie|dessert
🍫 chocolate bar|
🍬 candy|sweet
🍿 popcorn|movie
☕ hot beverage|coffee tea break
🍵 teacup|tea green
🧃 beverage box|juice
🥤 cup with straw|soda drink
🍺 beer mug|drink pub
🍻 clinking beer mugs|cheers drink
🥂 clinking glasses|cheers celebrate
🍷 wine glass|drink
🍸 cocktail glass|drink bar
🍾 bottle with popping cork|champagne celebrate
🧊 ice|cold
Activities
⚽ soccer ball|football sport
🏀 basketball|sport
🏈 American football|sport
⚾ baseball|sport
🎾 tennis|sport
🏐 volleyball|sport
🏓 ping pong|table tennis
🏸 badminton|sport
🥊 boxing glove|fight
🥋 martial arts uniform|judo karate
⛳ flag in hole|golf
🎣 fishing pole|
🎿 skis|winter
🏂 snowboarder|winter
🏋️ person lifting weights|gym
🚴 person biking|cycling
🏃 person running|jog fast
🏊 person swimming|pool
🏄 person surfing|sea
🧘 person in lotus position|yoga meditate
🏆 trophy|win award
🥇 1st place medal|gold win first
🥈 2nd place medal|silver
🥉 3rd place medal|bronze
🏅 sports medal|award
🎯 bullseye|target goal
🎮 video game|controller play
🕹️ joystick|game
🎲 game die|dice luck
🧩 puzzle piece|
♟️ chess pawn|game
🎨 artist palette|art paint design
🎭 performing arts|theater
🎬 clapper board|movie film
🎤 microphone|sing karaoke
🎧 headphone|music listen
🎵 musical note|music song
🎶 musical notes|music song
🎸 guitar|music rock
🎹 musical keyboard|piano
🎻 violin|music
🥁 drum|music
🎉 party popper|celebrate congratulations tada
🎊 confetti ball|celebrate party
🎈 balloon|party birthday
🎁 wrapped gift|present birthday
🎀 ribbon|
🎄 Christmas tree|xmas
🎃 jack-o-lantern|halloween pumpkin
🎆 fireworks|new year celebrate
🎟️ admission ticket|event
Travel
🚗 automobile|car drive
🚕 taxi|cab
🚌 bus|
🚓 police car|
🚑 ambulance|emergency
🚒 fire engine|
🚚 delivery truck|shipping
🚲 bicycle|bike
🛵 motor scooter|
🏍️ motorcycle|
🚆 train|
🚇 metro|subway underground
🚄 high-speed train|
✈️ airplane|flight travel
🛫 airplane departure|flight
🛬 airplane arrival|flight
🚀 rocket|launch ship fast space
🛸 flying saucer|ufo
🚁 helicopter|
⛵ sailboat|sea
🚢 ship|cruise
⚓ anchor|harbor
🚦 traffic light|
🚧 construction|work in progress wip
⛽ fuel pump|gas
🗺️ world map|travel
🧭 compass|direction
🏔️ snow-capped mountain|
🏕️ camping|tent
🏖️ beach with umbrella|vacation summer
🏝️ desert island|vacation
🏠 house|home
🏡 house with garden|home
🏢 office building|work
🏥 hospital|
🏦 bank|money
🏨 hotel|
🏫 school|
🏭 factory|
🏰 castle|
🗼 Tokyo tower|
🗽 Statue of Liberty|new york
🌁 foggy|bridge
🌃 night with stars|city
🌅 sunrise|morning
🌇 sunset|evening
🎡 ferris wheel|fair
🧳 luggage|travel suitcase
Objects
⌚ watch|time
📱 mobile phone|smartphone
💻 laptop|computer work
⌨️ keyboard|type
🖥️ desktop computer|screen
🖨️ printer|
🖱️ computer mouse|
💾 floppy disk|save
📷 camera|photo
🎥 movie camera|video film
📞 telephone receiver|call
📺 television|tv
🔋 battery|power
🔌 electric plug|power
💡 light bulb|idea
🔦 flashlight|
🕯️ candle|
💸 money with wings|spend
💵 dollar banknote|money cash
💶 euro banknote|money cash
💳 credit card|pay money
🧾 receipt|bill invoice
💎 gem stone|diamond
⚖️ balance scale|justice law
🔧 wrench|fix tool
🔨 hammer|build tool
🛠️ hammer and wrench|tools build fix
⚙️ gear|settings
🧰 toolbox|
🧲 magnet|
🧪 test tube|science experiment
🔬 microscope|science
🔭 telescope|space
💊 pill|medicine
💉 syringe|vaccine
🩹 adhesive bandage|fix patch
🚪 door|exit
🛏️ bed|sleep
🛋️ couch and lamp|sofa
🚿 shower|
🧹 broom|clean
🧺 basket|laundry
🧼 soap|clean
🛒 shopping cart|buy
🔑 key|password access
🔒 locked|secure private
🔓 unlocked|open
📦 package|box delivery shipping
✉️ envelope|mail email
📧 e-mail|
📥 inbox tray|download
📤 outbox tray|upload send
📝 memo|note write
📁 file folder|
📂 open file folder|
📅 calendar|date
📆 tear-off calendar|date
📈 chart increasing|growth up
📉 chart decreasing|down
📊 bar chart|stats data
📋 clipboard|list copy
📌 pushpin|pin
📍 round pushpin|location place
📎 paperclip|attach
🔗 link|url chain
✂️ scissors|cut
🖊️ pen|write
✏️ pencil|edit write
🔍 magnifying glass|search find
📖 open book|read
📚 books|read library study
📰 newspaper|news
🔔 bell|notification
🔕 bell with slash|mute silent
📣 megaphone|announce
📢 loudspeaker|announce
⏰ alarm clock|time wake
⏱️ stopwatch|time
⏳ hourglass not done|wait time
🗑️ wastebasket|delete trash
👓 glasses|
🕶️ sunglasses|cool
👕 t-shirt|clothes
👟 running shoe|sneaker
👑 crown|king queen
🎓 graduation cap|school
💍 ring|wedding
🌂 closed umbrella|rain
Symbols
✅ check mark button|done yes ok
✔️ check mark|done yes
❌ cross mark|no wrong delete
❎ cross mark button|no
➕ plus|add
➖ minus|remove
❓ question mark|help
❗ exclamation mark|important
‼️ double exclamation mark|important
⚠️ warning|caution alert
🚫 prohibited|no forbidden
⛔ no entry|stop forbidden
🆕 new button|
🆗 OK button|
🆘 SOS button|help
🔴 red circle|stop
🟠 orange circle|
🟡 yellow circle|
🟢 green circle|go
🔵 blue circle|
🟣 purple circle|
⚫ black circle|
⚪ white circle|
🟥 red square|
🟩 green square|
🟦 blue square|
🔺 red triangle pointed up|
🔻 red triangle pointed down|
➡️ right arrow|next
⬅️ left arrow|back
⬆️ up arrow|
⬇️ down arrow|
🔄 counterclockwise arrows|refresh sync reload
🔁 repeat button|loop
🔀 shuffle tracks button|random
▶️ play button|start
⏸️ pause button|
⏹️ stop button|
♻️ recycling symbol|green
♾️ infinity|forever
🔞 no one under eighteen|adult
🔝 TOP arrow|best
🔜 SOON arrow|
💲 heavy dollar sign|money
©️ copyright|
®️ registered|
™️ trade mark|
🏁 chequered flag|finish race
🚩 triangular flag|problem
🏳️ white flag|surrender
🏳️‍🌈 rainbow flag|pride
🏴‍☠️ pirate flag|
`

/** Reads a list as it is written above: "👍* thumbs up|yes good like". */
export function readEmojis(text: string): EmojiGroup[] {
  const groups: EmojiGroup[] = []
  for (const line of text.trim().split("\n")) {
    if (!line.includes("|")) {
      groups.push({ name: line, emojis: [] })
      continue
    }
    const space = line.indexOf(" ")
    const [name, words] = line.slice(space + 1).split("|")
    const sign = line.slice(0, space)
    groups[groups.length - 1].emojis.push({
      sign: sign.replace("*", ""),
      name,
      words,
      toned: sign.endsWith("*"),
    })
  }
  return groups
}

let read: EmojiGroup[] | undefined
export const mysticEmojis = () => (read ??= readEmojis(LIST))

const tones = [
  "",
  "\u{1F3FB}",
  "\u{1F3FC}",
  "\u{1F3FD}",
  "\u{1F3FE}",
  "\u{1F3FF}",
]

/** The hand in one of five colors, or in yellow with 0. */
export function withTone(
  { sign, toned }: Pick<Emoji, "sign" | "toned">,
  tone: number
) {
  if (!toned || !tone) return sign
  // The color comes right after the hand, and takes the place of the sign that asks for a picture
  const [hand, ...rest] = [...sign]
  return hand + tones[tone] + rest.filter((part) => part !== "\uFE0F").join("")
}
