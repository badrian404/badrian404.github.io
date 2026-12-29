// TEXT in Polish and English. Add a language by copying one of the blocks.
const plBall = (k) => (k === 1 ? "kulę" : k % 10 >= 2 && k % 10 <= 4 && !(k % 100 >= 12 && k % 100 <= 14) ? "kule" : "kul");
const plPoint = (k) => (k === 1 ? "punkt" : k % 10 >= 2 && k % 10 <= 4 && !(k % 100 >= 12 && k % 100 <= 14) ? "punkty" : "punktów");
const rows = (n, f) => Array.from({ length: n }, (_, L) => `<tr>${f(L + 1, n - L).map((x) => `<td>${x}</td>`).join("")}</tr>`).join("");

export const TEXT = {
  pl: {
    title: "Piramida z kul", tagline: "Buduj piramidę. Układaj kwadraty. Zdobądź szczyt!",
    play: "Graj", resume: "Wróć do gry", rules: "Zasady", close: "Zamknij", back: "Wróć",
    players: "Gracze", two: "2 graczy", computer: "Z komputerem",
    size: "Pierwsza warstwa", sizeInfo: (t, b) => `${t} miejsc, po ${b} ${plBall(b)} + 1 bonusowa`,
    bigger: "Większa plansza", smaller: "Mniejsza plansza",
    target: "Gramy do", onePyramid: "1 piramida", points: (k) => `${k} ${plPoint(k)}`, pts: "pkt",
    more: "Więcej punktów", less: "Mniej punktów",
    targetInfo: (k) => (k ? `Wygrywa, kto pierwszy zdobędzie co najmniej ${k} pkt. Punkty z kolejnych piramid się sumują.` : "Wygrywa, kto ma więcej punktów po jednej piramidzie."),
    dice: "Kostka", classic: "1 lub 2 kule", fast: "Tyle kul, ile oczek",
    diceInfo: (f) => (f ? "Szybka gra, dobra na duże plansze." : "Nieparzysta: 1 kula. Parzysta: 2 kule."),
    board: "Plansza", world: "Tło", surprise: "Losowo", surpriseInfo: "Losowo: każda nowa piramida to inna plansza lub inne tło. Proste: najlżejsze, dla wolniejszych urządzeń.",
    boards: { folk: "Ludowa", wood: "Drewno", ice: "Lód", candy: "Cukierki", neon: "Neon", royal: "Królewska" },
    worlds: { folk: "Ludowe", meadow: "Łąka", ocean: "Ocean", winter: "Zima", space: "Kosmos", candy: "Słodycze", lava: "Wulkan", plain: "Proste" },
    looks: "Zmień wygląd", hints: "Pokazuj punkty na wolnych miejscach", music: "Muzyka", sfx: "Dźwięki",
    colors: { yellow: "Żółty", red: "Czerwony", blue: "Niebieski", green: "Zielony", pink: "Różowy", purple: "Fioletowy", orange: "Pomarańczowy", white: "Biały" },
    level: "Poziom komputera", levels: ["Łatwy", "Średni", "Trudny"], colorOf: (w) => `Kolor: ${w}`, player: (k) => `Gracz ${k}`, you: "Ty", ai: "Komputer",
    drawTitle: "Kto zaczyna?", drawInfo: "Zaczyna ten, kto jako jedyny wyrzuci liczbę parzystą.", drawBtn: "Rzućcie kostkami",
    drawAgain: "Obie parzyste albo obie nieparzyste. Jeszcze raz!", starts: (n) => `Zaczyna ${n}!`,
    tapDie: (n) => `${n}: stuknij kostkę`, aiTurn: "Komputer myśli…",
    placeN: (n, k) => `${n}: połóż ${k} ${plBall(k)}`, tapAgain: "Stuknij jeszcze raz, aby położyć",
    bonusReady: "Teraz kula bonusowa: 3 × poziom", bonusBtn: "Bonus", undo: "Cofnij", roll: "Rzuć", view: "Widok", menu: "Menu",
    left: (k) => `Kule: ${k}`, square: (k) => (k > 1 ? `${k} kwadraty!` : "Kwadrat!"), layer: (k) => `Poziom ${k}!`, peak: "Szczyt!",
    lastTarget: (n, k) => `${n} ma już ${k} pkt! Ostatni ruch rywala.`, lastBalls: "Ostatni ruch!",
    wins: (n) => `Wygrywa ${n}!`, draw: "Remis!", pyramidDone: (k) => `Piramida ${k} gotowa!`, keepGoing: (k) => `Gramy dalej do ${k} pkt.`,
    next: "Następna piramida", again: "Jeszcze raz", toMenu: "Menu główne",
    rowBalls: "Kule", rowSquares: "Kwadraty 2×2", rowBonus: "Kula bonusowa", rowCarried: "Poprzednie piramidy", rowTotal: "Razem",
    quit: "Zacznij od nowa", paused: "Pauza",
    noGL: "Ta przeglądarka nie może pokazać grafiki 3D. Spróbuj w innej.",
    rulesHtml: (n, b) => `
<p>Gra dla dwóch graczy. Na planszy ${n}×${n} każdy ma ${b} ${plBall(b)} swojego koloru i jedną kulę bonusową. Razem budujecie piramidę. Wygrywa ten, kto zdobędzie więcej punktów za kule swojego koloru.</p>
<h3>Plansza i wartość kul</h3>
<p>Kule pierwszej warstwy leżą w zagłębieniach planszy. Każda wyższa kula musi spoczywać na czterech kulach tworzących kwadrat 2×2 bezpośrednio pod nią. Kolor kul podpierających jest dowolny.</p>
<table><tr><th>Poziom</th><th>Układ</th><th>Miejsca</th><th>Kula</th><th>Bonus</th></tr>${rows(n, (l, w) => [l, `${w}×${w}`, w * w, l, l * 3])}</table>
<h3>Kto zaczyna</h3>
<p>Każdy rzuca kostką. Jeśli dokładnie jeden gracz wyrzuci liczbę parzystą, to on zaczyna. Jeśli obie liczby są parzyste albo obie nieparzyste, rzucacie jeszcze raz. Ta kolejność obowiązuje do końca piramidy.</p>
<h3>Tura</h3>
<ul><li><b>1, 3 lub 5:</b> kładziesz jedną kulę.</li><li><b>2, 4 lub 6:</b> kładziesz dwie kule, jedną po drugiej. Pierwsza może podeprzeć drugą.</li><li>Jeśli została Ci jedna kula, kładziesz ją przy każdym wyniku.</li><li>W szybkiej grze kładziesz tyle kul, ile oczek wypadło.</li></ul>
<p>Sam wybierasz wolne miejsca. Niższa warstwa nie musi być pełna. Położone kule zostają na miejscu do końca, chyba że użyjecie przycisku Cofnij.</p>
<h3>Punkty</h3>
<ul><li>Każda kula daje tyle punktów, na którym jest poziomie.</li><li>Każdy kwadrat 2×2 z czterech kul Twojego koloru w jednej warstwie daje <b>2 punkty</b>. Kwadraty mogą mieć wspólne kule: prostokąt 2×3 to dwa kwadraty, czyli 4 punkty.</li><li>Kula bonusowa jest warta <b>3 × poziom</b>: 3 punkty na dole, 12 na czwartym poziomie. Liczy się jako jedna z kładzionych kul i pasuje do kwadratów Twojego koloru.</li></ul>
<h3>Koniec gry</h3>
<p>Piramida kończy się po pełnej turze, w której ktoś wyłożył wszystkie swoje kule, albo gdy zabraknie wolnych miejsc. Jeśli rozpoczynający wyłoży ostatnią kulę, drugi gracz ma jeszcze swój ruch. Równa liczba punktów to remis.</p>
<p><b>Gra do punktów:</b> punkty z kolejnych piramid się sumują. Gra kończy się po pełnej turze, w której ktoś osiągnął cel i prowadzi.</p>`,
  },
  en: {
    title: "Marble Pyramid", tagline: "Build the pyramid. Make squares. Take the top!",
    play: "Play", resume: "Continue game", rules: "Rules", close: "Close", back: "Back",
    players: "Players", two: "2 players", computer: "Vs computer",
    size: "First layer", sizeInfo: (t, b) => `${t} spots, ${b} balls each + 1 bonus`,
    bigger: "Bigger board", smaller: "Smaller board",
    target: "Play to", onePyramid: "1 pyramid", points: (k) => `${k} points`, pts: "pts",
    more: "More points", less: "Fewer points",
    targetInfo: (k) => (k ? `First to ${k} points or more wins. Points add up from one pyramid to the next.` : "Whoever has more points after one pyramid wins."),
    dice: "Die", classic: "1 or 2 balls", fast: "As many as rolled",
    diceInfo: (f) => (f ? "A faster game, good for big boards." : "Odd: 1 ball. Even: 2 balls."),
    board: "Board", world: "Background", surprise: "Surprise", surpriseInfo: "Surprise: every new pyramid brings a different one. Plain: the lightest, for slower devices.",
    boards: { folk: "Folk", wood: "Wood", ice: "Ice", candy: "Candy", neon: "Neon", royal: "Royal" },
    worlds: { folk: "Folk", meadow: "Meadow", ocean: "Ocean", winter: "Winter", space: "Space", candy: "Candy", lava: "Volcano", plain: "Plain" },
    looks: "Change the look", hints: "Show points on free spots", music: "Music", sfx: "Sounds",
    colors: { yellow: "Yellow", red: "Red", blue: "Blue", green: "Green", pink: "Pink", purple: "Purple", orange: "Orange", white: "White" },
    level: "Computer level", levels: ["Easy", "Medium", "Hard"], colorOf: (w) => `Color: ${w}`, player: (k) => `Player ${k}`, you: "You", ai: "Computer",
    drawTitle: "Who goes first?", drawInfo: "You start if you are the only one to roll an even number.", drawBtn: "Roll the dice",
    drawAgain: "Both even or both odd. Roll again!", starts: (n) => `${n} starts!`,
    tapDie: (n) => `${n}: tap the die`, aiTurn: "Computer is thinking…",
    placeN: (n, k) => `${n}: place ${k} ball${k > 1 ? "s" : ""}`, tapAgain: "Tap again to place it",
    bonusReady: "Bonus ball next: 3 × level", bonusBtn: "Bonus", undo: "Undo", roll: "Roll", view: "View", menu: "Menu",
    left: (k) => `Balls: ${k}`, square: (k) => (k > 1 ? `${k} squares!` : "Square!"), layer: (k) => `Level ${k}!`, peak: "The top!",
    lastTarget: (n, k) => `${n} reached ${k}! One last move for the rival.`, lastBalls: "Last move!",
    wins: (n) => `${n} wins!`, draw: "It's a draw!", pyramidDone: (k) => `Pyramid ${k} is done!`, keepGoing: (k) => `Keep playing to ${k} points.`,
    next: "Next pyramid", again: "Play again", toMenu: "Main menu",
    rowBalls: "Balls", rowSquares: "2×2 squares", rowBonus: "Bonus ball", rowCarried: "Earlier pyramids", rowTotal: "Total",
    quit: "Start over", paused: "Paused",
    noGL: "This browser cannot show 3D graphics. Please try another one.",
    rulesHtml: (n, b) => `
<p>A game for two players. On a ${n}×${n} board each player has ${b} balls of their own color and one bonus ball. You build the pyramid together. The player with more points for balls of their color wins.</p>
<h3>The board and ball values</h3>
<p>First-layer balls sit in the hollows of the board. Every higher ball must rest on four balls that form a 2×2 square directly below it. The supporting balls can be any color.</p>
<table><tr><th>Level</th><th>Layout</th><th>Spots</th><th>Ball</th><th>Bonus</th></tr>${rows(n, (l, w) => [l, `${w}×${w}`, w * w, l, l * 3])}</table>
<h3>Who goes first</h3>
<p>Each player rolls a die. If exactly one of you rolls an even number, that player starts. If both are even or both are odd, roll again. The order stays the same until the pyramid is finished.</p>
<h3>Your turn</h3>
<ul><li><b>1, 3 or 5:</b> place one ball.</li><li><b>2, 4 or 6:</b> place two balls, one after the other. The first can help support the second.</li><li>If you have one ball left, you place it whatever you roll.</li><li>In the fast game you place as many balls as the die shows.</li></ul>
<p>You choose the free spots. A lower layer does not have to be full. Balls stay where they are until the end, unless you use the Undo button.</p>
<h3>Points</h3>
<ul><li>A ball is worth as many points as its level.</li><li>Each 2×2 square of four balls of your color in one layer adds <b>2 points</b>. Squares can share balls: a 2×3 rectangle has two squares, so 4 points.</li><li>The bonus ball is worth <b>3 × its level</b>: 3 points at the bottom, 12 on level four. It counts as one of the balls you place, and it can be part of your squares.</li></ul>
<h3>End of the game</h3>
<p>A pyramid ends after a full round in which someone has placed all their balls, or when there are no free spots left. If the starting player places their last ball, the other player still gets a move. Equal points is a draw.</p>
<p><b>Playing to a number of points:</b> points add up from one pyramid to the next. The game ends after a full round in which someone has reached the target and is ahead.</p>`,
  },
};
