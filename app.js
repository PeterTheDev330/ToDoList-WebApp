const homeScreen = document.querySelector("#home-screen");
const listScreen = document.querySelector("#list-screen");
const listTitle = document.querySelector(".list-title");
const taskList = document.querySelector(".task-list");
const taskTemplate = document.querySelector("#task-template");
const toggle = document.querySelector(".section-toggle");
const sectionBody = document.querySelector(".section-body");

// checked section
const checkedSection = document.querySelector(".checked-section");
const checkedList = document.querySelector(".checked-list");
const checkedToggle = document.querySelector(".checked-toggle");

// create a task line, after another line or at the end

function addTask(after){
   const task = taskTemplate.content.firstElementChild.cloneNode(true);
   const text = task.querySelector(".task-text");
   const remove = task.querySelector(".delete-task");

   text.addEventListener("keydown", (event) => {
      if(event.key === "Enter"){
         event.preventDefault();
         addTask(task.parentElement === taskList ? task : null);
      }
   });

   // this part keeps the x visible while it is being pressed
   remove.addEventListener("pointerdown", (event) => event.preventDefault());
   remove.addEventListener("click", () => task.remove());

   if(after){
      after.after(task);
   }else{
      taskList.append(task);
   }
   text.focus();
}

// the + button on the home screen opens a new list 
document.querySelector(".add-button").addEventListener("click", () => {
   listTitle.value = "";
   taskList.innerHTML = "";
   homeScreen.hidden = true;
   listScreen.hidden = false;
   addTask();
});

document.querySelector(".back-button").addEventListener("click", () => {
   listScreen.hidden = true;
   homeScreen.hidden = false;
});

document.querySelector(".add-task").addEventListener("click", () => addTask());

// the arrow hides or shows the unchecked tasks
toggle.addEventListener("click", () => {
   sectionBody.hidden = !sectionBody.hidden;
   toggle.setAttribute("aria-expanded", !sectionBody.hidden);
});

new Sortable(taskList, {
   handle: ".handle",
   animation: 150,
   delay: 200,
   delayOnTouchOnly: true
});

// ticking or unticking moves the task

listScreen.addEventListener("change", (event) => {
   if(event.target.type !== "checkbox") return;
   const task = event.target.closest(".task");
   (event.target.checked ? checkedList : taskList).append(task);
});

function updateCounts() {
   document.querySelector("#unchecked-count").textContent = taskList.children.length;
   document.querySelector("#checked-count").textContent = checkedList.children.length;
   checkedSection.hidden = checkedList.children.length === 0;
}

const observer = new MutationObserver(updateCounts);
observer.observe(taskList, { childList: true});
observer.observe(checkedList, { childList: true});
updateCounts();

checkedToggle.addEventListener("click", () => {
   checkedList.hidden = !checkedList.hidden;
   checkedToggle.setAttribute("aria-expanded", !checkedList.hidden);
});

// here, a new list starts with nothing checked
document.querySelector(".add-button").addEventListener("click", () => {
   checkedList.innerHTML = "";
});

// SAVING A LIST 
const listCards = document.querySelector(".list-cards");
const emptyState = document.querySelector(".empty-state");
let lists = JSON.parse(localStorage.getItem("lists")) || [];
let currentId = null;
function saveList() {
   if (listScreen.hidden) return;
   const title = listTitle.value.trim();
   const tasks = [...listScreen.querySelectorAll(".task")]
      .map((task) => ({
         text: task.querySelector(".task-text").value,
         done: task.querySelector('input[type="checkbox"]').checked
      }))
      .filter((task) => task.text.trim() !== "");
   let list = lists.find((item) => item.id === currentId);
   if (!title && tasks.length === 0) {
      lists = lists.filter((item) => item !== list); // nothing to keep
   } else {
      if (!list) {
         const number = Math.max(0, ...lists.map((item) => item.number)) + 1;
         currentId = Date.now();
         list = { id: currentId, number };
         lists.push(list);
      }
      list.title = title;
      list.tasks = tasks;
   }
   localStorage.setItem("lists", JSON.stringify(lists));
}

function openList(list) {
   currentId = list.id;
   homeScreen.hidden = true;
   listScreen.hidden = false;
   listTitle.value = list.title;
   taskList.innerHTML = "";
   checkedList.innerHTML = "";
   list.tasks.forEach((saved) => {
      addTask();
      const task = taskList.lastElementChild;
      task.querySelector(".task-text").value = saved.text;
      task.querySelector('input[type="checkbox"]').checked = saved.done;
      if (saved.done) checkedList.append(task);
   });

}

function showCards() {
   listCards.innerHTML = "";
   let untitled = 0;
   lists.forEach((list) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "list-card";
      card.textContent = list.title || `Untitled ${++untitled}`;
      card.addEventListener("click", () => openList(list));
      
      const bin = document.createElement("button");
      bin.type = "button";
      bin.className = "delete-list";
      bin.textContent = "\u{1F5D1}";
      bin.setAttribute("aria-label", `Delete ${card.textContent}`);
      bin.addEventListener("click", () => {
         if (!confirm(`Delete "${card.textContent}"?`)) return;
         lists = lists.filter((item) => item.id !== list.id);
         localStorage.setItem("lists", JSON.stringify(lists));
         showCards();
      });

      const row = document.createElement("div");
      row.className = "card-row";
      row.append(card, bin);
      listCards.append(row);
   });
   emptyState.hidden = lists.length > 0;
}

// Save on typing, ticking, deleting and dragging
listScreen.addEventListener("input", saveList);
listScreen.addEventListener("change", saveList);
const saveObserver = new MutationObserver(saveList);
saveObserver.observe(taskList, { childList: true });
saveObserver.observe(checkedList, { childList: true });
// Going back shows the cards
document.querySelector(".back-button").addEventListener("click", () => {
   currentId = null;
   taskList.innerHTML = "";
   checkedList.innerHTML = "";
   showCards();
});
showCards();



// THE SEARCH BAR FUNCTIONAALITY IS DONE HERE

const searchBar = document.querySelector(".search-bar");

function filterCards() {
   const term = searchBar.value.trim().toLowerCase();

   listCards.querySelectorAll(":scope  > div").forEach((row) => {
      const title = row.firstElementChild.textContent.toLowerCase();
      row.style.display = title.includes(term) ? "" : "none";
   });
}

searchBar.addEventListener("input", filterCards);

// to keep the filter after the cards are redrawn
new MutationObserver(filterCards).observe(listCards, { childList: true});