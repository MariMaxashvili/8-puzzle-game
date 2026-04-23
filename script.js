// ვპოულობთ მთავარ კონტეინერს, სადაც პაზლის ნაწილებია განლაგებული
const container = document.querySelector(".main__container");

let moveCount = 0; // ცვლადი სვლების რაოდენობის დასათვლელად
const moveCountEl = document.getElementById("move-count"); // სვლების გამოსატანი ელემენტი HTML-ში
const goalMessage = document.getElementById("goal-message"); // მოგების შეტყობინების ელემენტი

// საბოლოო (მიზნობრივი) მდგომარეობა: 1-დან 8-მდე ციფრები და 0 (ცარიელი ადგილი)
const goalState = [1, 2, 3, 4, 5, 6, 7, 8, 0];

let selectedTile = null; // ცვლადი, რომელშიც შევინახავთ მომხმარებლის მიერ არჩეულ უჯრას

// მაუსის დაჭერის მოვლენა - უჯრის არჩევა
container.addEventListener("mousedown", (event) => {
  const tile = event.target.closest(".container__item");
  // თუ დავაჭირეთ არა უჯრას, ან ცარიელ ადგილს - ვაიგნორებთ
  if (!tile || tile.textContent.trim() === "") return;
  selectedTile = tile;
  selectedTile.classList.add("selected"); // ვიზუალური ეფექტი არჩეულ უჯრაზე
});

// მაუსის აშვების მოვლენა - უჯრის გადაადგილების მცდელობა
container.addEventListener("mouseup", (event) => {
  if (!selectedTile) return;

  const dropTarget = event.target.closest(".container__item");
  console.log(dropTarget);
  // ვამოწმებთ, არის თუ არა სამიზნე ადგილი ცარიელი
  const targetIsEmpty = dropTarget && dropTarget.textContent.trim() === "";

  // თუ ადგილი ცარიელია და ეს უჯრები ერთმანეთის მეზობლები არიან, ვცვლით ადგილებს
  if (targetIsEmpty && isAdjacent(selectedTile, dropTarget)) {
    swapTiles(selectedTile, dropTarget);
  }

  selectedTile.classList.remove("selected"); // ვიზუალური ეფექტის მოცილება
  selectedTile = null;
});

// ყველა უჯრის მასივი ინდექსების დასადგენად
const tiles = Array.from(container.querySelectorAll(".container__item"));

// ფუნქცია, რომელიც ამოწმებს არიან თუ არა უჯრები მეზობლები (ზედა, ქვედა, მარცხენა, მარჯვენა)
function isAdjacent(tileA, tileB) {
  const iA = tiles.indexOf(tileA);
  const iB = tiles.indexOf(tileB);

  // გადაგვაქვს ინდექსები 2D კოორდინატებში (სტრიქონი, სვეტი)
  const rowA = Math.floor(iA / 3);
  const colA = iA % 3;
  const rowB = Math.floor(iB / 3);
  const colB = iB % 3;

  // მანჰეტენის მანძილი: თუ სხვაობა არის ზუსტად 1, ე.ი. მეზობლებია
  return Math.abs(rowA - rowB) + Math.abs(colA - colB) === 1;
}

// ფუნქცია მიმდინარე მდგომარეობის მასივად ამოსაკითხად DOM-იდან
function getCurrentState() {
  return Array.from(container.querySelectorAll(".container__item")).map(
    (tile) => (tile.textContent.trim() === "" ? 0 : +tile.textContent.trim()),
  );
}

// ფუნქცია, რომელიც ამოწმებს მივაღწიეთ თუ არა მიზანს
function checkGoal() {
  const current = getCurrentState();
  const reached = current.every((val, i) => val === goalState[i]);

  if (reached) {
    goalMessage.textContent = `🎉 Solved in ${moveCount} moves!`;
  } else {
    goalMessage.textContent = "";
  }
}

// ფუნქცია ორი უჯრის ადგილის შესაცვლელად (ვიზუალურად და მონაცემებში)
function swapTiles(a, b) {
  const temp = a.textContent;
  a.textContent = b.textContent;
  b.textContent = temp;

  // კლასების განახლება ცარიელი ადგილის სწორად დასახატად
  a.classList.toggle("empty", a.textContent.trim() === "");
  b.classList.toggle("empty", b.textContent.trim() === "");
  moveCount++;
  moveCountEl.textContent = moveCount;
  checkGoal();
}

// ========== დამხმარე ფუნქციები ალგორითმებისთვის ==========

// აბრუნებს ყველა შესაძლო მდგომარეობას, რაც შეიძლება მივიღოთ ერთი სვლით
function getNeighbors(state) {
  const neighbors = [];
  const zeroIndex = state.indexOf(0); // ვპოულობთ ცარიელი ადგილის ინდექსს
  const row = Math.floor(zeroIndex / 3);
  const col = zeroIndex % 3;

  const directions = [
    { r: -1, c: 0 }, // ზემოთ
    { r: 1, c: 0 }, // ქვემოთ
    { r: 0, c: -1 }, // მარცხნივ
    { r: 0, c: 1 }, // მარჯვნივ
  ];

  for (const { r, c } of directions) {
    const newRow = row + r;
    const newCol = col + c;
    // ვამოწმებთ, რომ ახალი კოორდინატი არ სცილდება პაზლის საზღვრებს (3x3)
    if (newRow >= 0 && newRow < 3 && newCol >= 0 && newCol < 3) {
      const newIndex = newRow * 3 + newCol;

      const newState = [...state];
      // ვცვლით ადგილებს ცარიელ უჯრასა და მეზობელს შორის
      [newState[zeroIndex], newState[newIndex]] = [
        newState[newIndex],
        newState[zeroIndex],
      ];
      neighbors.push(newState);
    }
  }
  return neighbors;
}

// ნაპოვნი გამოსავლის ანიმაცია (step-by-step ჩვენება)
function animateSolution(solution) {
  moveCount = 0;
  container.style.pointerEvents = "none"; // ვთიშავთ მაუსს ანიმაციის დროს
  let step = 0;
  const interval = setInterval(() => {
    if (step >= solution.length) {
      clearInterval(interval);
      container.style.pointerEvents = "auto"; // ვააქტიურებთ მაუსს დასრულებისას
      return;
    }
    applyStateAnimated(solution[step]);
    step++;
  }, 300); // 400 მილიწამი თითოეულ სვლას შორის
}

// უჯრების განლაგების განახლება ანიმაციის დროს
function applyStateAnimated(state) {
  const tileDivs = container.querySelectorAll(".container__item");
  tileDivs.forEach((tile, i) => {
    tile.textContent = state[i] === 0 ? "" : state[i];
    tile.classList.toggle("empty", state[i] === 0);
  });
  moveCount++;
  moveCountEl.textContent = moveCount;
  checkGoal();
}

// ========== BFS (Breadth-First Search) - სიგანეში ძებნა ==========

/**
 * BFS არის "ბრმა" ძებნა. ის ამოწმებს ყველა შესაძლო სვლას თანმიმდევრულად.
 * ჯერ ნახულობს ყველა 1-სვლიან კომბინაციას, მერე ყველა 2-სვლიანს და ა.შ.
 * გარანტირებულად პოულობს უმოკლეს გზას, მაგრამ ხარჯავს ბევრ მეხსიერებას (RAM).
 */
function solveBFS() {
  const start = getCurrentState();

  if (!isSolvable(start)) {
    goalMessage.textContent = "❌ This puzzle is not solvable!";
    return;
  }
  // რიგი (Queue), სადაც ვინახავთ: {მიმდინარე მდგომარეობა, გავლილი გზა}
  const queue = [{ state: start, path: [] }];
  const visited = new Set(); // კომპლექტში ვინახავთ უკვე ნანახ მდგომარეობებს, რომ ციკლში არ ჩავვარდეთ
  visited.add(start.join(","));

  let nodesExpanded = 0; // დათვალიერებული ვარიანტების რაოდენობა
  while (queue.length > 0) {
    nodesExpanded++;
    const { state, path } = queue.shift(); // ვიღებთ პირველ ელემენტს (FIFO პრინციპი)

    // თუ მივაღწიეთ მიზანს
    if (state.every((v, i) => v === goalState[i])) {
      console.log(`BFS expanded ${nodesExpanded} nodes.`);
      animateSolution(path);
      return;
    }

    // ვამატებთ ყველა ახალ მეზობელ მდგომარეობას რიგში
    for (const neighbor of getNeighbors(state)) {
      const key = neighbor.join(",");
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ state: neighbor, path: [...path, neighbor] });
      }
    }
  }
  alert("No solution found!");
}

// ========== A* (A-Star) - "ჭკვიანი" ძებნა ==========

/**
 * ჰევრისტიკული ფუნქცია: მანჰეტენის მანძილი.
 * ითვლის, ჯამში რამდენი სვლით არის დაშორებული თითოეული ციფრი თავის სწორ ადგილს.
 * ეს ეხმარება ალგორითმს "მიხვდეს", რომელი სვლა უფრო აახლოებს მიზანთან.
 */
function heuristic(state) {
  let distance = 0;
  for (let i = 0; i < state.length; i++) {
    const val = state[i];
    if (val === 0) continue; // ცარიელ უჯრას არ ვითვლით
    const goalIndex = goalState.indexOf(val);
    const currRow = Math.floor(i / 3),
      currCol = i % 3;
    const goalRow = Math.floor(goalIndex / 3),
      goalCol = goalIndex % 3;
    distance += Math.abs(currRow - goalRow) + Math.abs(currCol - goalCol);
  }
  return distance;
}

/**
 * A* არის "ინფორმირებული" ძებნა. ის იყენებს ფორმულას: f(n) = g(n) + h(n).
 * g(n) - რეალურად გაკეთებული სვლების რაოდენობა.
 * h(n) - ჰევრისტიკული ვარაუდი, კიდევ რამდენი სვლა დაგვჭირდება.
 * A* ყოველთვის ირჩევს იმ ვარიანტს, რომელსაც ჯამური f(n) ყველაზე ნაკლები აქვს.
 */
function solveAStar() {
  const start = getCurrentState();
  if (!isSolvable(start)) {
    goalMessage.textContent = "❌ This puzzle is not solvable!";
    return;
  }
  // openSet არის ვარიანტების სია, რომლებიც უნდა შევამოწმოთ
  const openSet = [{ state: start, path: [], g: 0 }];
  const visited = new Map(); // ვინახავთ ნანახ მდგომარეობებს და მათ "ფასს" (g)

  let nodesExpanded = 0;

  while (openSet.length > 0) {
    nodesExpanded++;

    // ვახარისხებთ სიას: წინ ვაყენებთ იმას, ვისაც f(n) = g + h ყველაზე მცირე აქვს
    openSet.sort(
      (a, b) => a.g + heuristic(a.state) - (b.g + heuristic(b.state)),
    );

    const { state, path, g } = openSet.shift(); // ვიღებთ ყველაზე პერსპექტიულ ვარიანტს
    const key = state.join(",");

    // თუ ეს მდგომარეობა უკვე ვნახეთ უფრო იაფად, ვაიგნორებთ
    if (visited.has(key)) continue;
    visited.set(key, g);

    // თუ მივაღწიეთ მიზანს
    if (state.every((v, i) => v === goalState[i])) {
      console.log(`A* expanded ${nodesExpanded} nodes.`);
      animateSolution(path);
      return;
    }

    // ვამატებთ მეზობლებს და ვუზრდით g-ს (გავლილ მანძილს) ერთით
    for (const neighbor of getNeighbors(state)) {
      const nKey = neighbor.join(",");
      if (!visited.has(nKey)) {
        openSet.push({ state: neighbor, path: [...path, neighbor], g: g + 1 });
      }
    }
  }
  alert("No solution found!");
}

// ========== ღილაკების მიბმა ფუნქციებთან ==========

document.getElementById("btnAStar").onclick = () => solveAStar();
document.getElementById("btnBFS").onclick = () => solveBFS();

// საწყისი მდგომარეობის დაყენება
const initialState = [1, 2, 0, 3, 4, 5, 6, 7, 8];
let currentStartState = [...initialState];

// ფუნქცია ეკრანზე მდგომარეობის გამოსასახად (ანიმაციის გარეშე)
function applyState(state) {
  const tiles = Array.from(container.querySelectorAll(".container__item"));
  tiles.forEach((tile, i) => {
    tile.textContent = state[i] === 0 ? "" : state[i];
    tile.classList.toggle("empty", state[i] === 0);
  });
  moveCount = 0;
  moveCountEl.textContent = 0;
  goalMessage.textContent = "";
}

// ---- არევის ლოგიკა (Shuffle) ----

/**
 * ამოწმებს, არის თუ არა მოცემული განლაგება ამოხსნადი.
 * 8-პაზლის ვარიანტების ნახევარი ამოუხსნადია.
 * ამისთვის იყენებს "ინვერსიების" რაოდენობის დათვლას.
 */
function isSolvable(state) {
  const arr = state.filter((n) => n !== 0);
  let inversions = 0;
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++) if (arr[i] > arr[j]) inversions++;
  return inversions % 2 === 0; // თუ ინვერსიების ჯამი ლუწია - ამოხსნადია
}

// აგენერირებს შემთხვევით, ოღონდ აუცილებლად ამოხსნად მდგომარეობას
function shuffleState() {
  let state;
  do {
    state = [1, 2, 3, 4, 5, 6, 7, 8, 0].sort(() => Math.random() - 0.5);
  } while (!isSolvable(state) || state.join(",") === goalState.join(","));
  return state;
}

// ღილაკების ჰენდლერები: Reset (დაბრუნება) და Shuffle (არევა)
document.getElementById("btnReset").onclick = () =>
  applyState(currentStartState);
document.getElementById("btnShuffle").onclick = () => {
  currentStartState = shuffleState();
  applyState(currentStartState);
};
