const homeScreen = document.querySelector("#home-screen");
const listScreen = document.querySelector("#list-screen");
const listTitle = document.querySelector(".list-title");
const taskList = document.querySelector(".task-list");
const taskTemplate = document.querySelector("#task-template");
const toggle = document.querySelector(".section-toggle");
const sectionBody = document.querySelector(".section-body");

// create a task line, after another line or at the end

function addTask(after){
   const task = taskTemplate.content.firstElementChild.cloneNode(true);
   const text = task.querySelector(".task-text");
   const remove = task.querySelector(".delete-task");

   text.addEventListener("keydown", (event) => {
      if(event.key === "Enter"){
         event.preventDefault();
         addTask(task);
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