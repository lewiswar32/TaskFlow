if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

const taskTitle=document.getElementById('taskTitle'),
      taskDesc=document.getElementById('taskDesc'),
      taskDue=document.getElementById('taskDue'),
      taskPriority=document.getElementById('taskPriority'),
      addTaskBtn=document.getElementById('addTaskBtn'),
      taskList=document.getElementById('taskList'),
      searchTask=document.getElementById('searchTask'),
      filterStatus=document.getElementById('filterStatus'),
      toggleTheme=document.getElementById('toggleTheme'),
      progressBar=document.getElementById('progressBar');

let tasks=JSON.parse(localStorage.getItem('tasks'))||[];

function saveTasks(){localStorage.setItem('tasks',JSON.stringify(tasks));renderTasks();updateProgress();}

function updateProgress(){
  const done=tasks.filter(t=>t.done).length;
  const total=tasks.length||1;
  progressBar.style.width=(done/total*100)+'%';
}

addTaskBtn.addEventListener('click',()=>{
  if(!taskTitle.value)return alert('Title required');
  const task={id:Date.now(),title:taskTitle.value,desc:taskDesc.value,due:taskDue.value,priority:taskPriority.value,done:false,notified:false};
  tasks.push(task);saveTasks();taskTitle.value=taskDesc.value='';taskDue.value='';taskPriority.value='2';
  burstParticles(window.innerWidth/2, window.innerHeight/2);
});

function renderTasks(){
  taskList.innerHTML='';
  const search=searchTask.value.toLowerCase(), filter=filterStatus.value;
  tasks.filter(task=>filter==='done'?task.done:filter==='pending'?!task.done:true)
       .filter(task=>task.title.toLowerCase().includes(search)||task.desc.toLowerCase().includes(search))
       .forEach(task=>{
        const li=document.createElement('li');
        li.className=task.priority==='1'?'high':task.priority==='2'?'medium':'low';
        li.setAttribute('draggable','true');li.dataset.id=task.id;
        li.innerHTML=`<div class="task-info">
                        <input type="checkbox" ${task.done?'checked':''} />
                        <strong>${task.title}</strong> - ${task.desc} <small>${task.due}</small>
                      </div>
                      <div class="task-actions">
                        <button class="edit">✏️</button>
                        <button class="delete">🗑️</button>
                      </div>`;
        li.querySelector('input[type="checkbox"]').addEventListener('change',e=>{task.done=e.target.checked;saveTasks();});
        li.querySelector('.edit').addEventListener('click',()=>{
          const newTitle=prompt('Edit title',task.title);
          const newDesc=prompt('Edit description',task.desc);
          const newDue=prompt('Edit due date',task.due);
          if(newTitle)task.title=newTitle;if(newDesc)task.desc=newDesc;if(newDue)task.due=newDue;
          saveTasks();
        });
        li.querySelector('.delete').addEventListener('click',()=>{tasks=tasks.filter(t=>t.id!==task.id);saveTasks();});
        li.addEventListener('dragstart',e=>{li.classList.add('dragging');e.dataTransfer.setData('text/plain',task.id);});
        li.addEventListener('dragend',()=>li.classList.remove('dragging'));
        li.addEventListener('dragover',e=>e.preventDefault());
        li.addEventListener('drop',e=>{
          e.preventDefault();
          const draggedId=parseInt(e.dataTransfer.getData('text/plain'));
          const draggedIndex=tasks.findIndex(t=>t.id===draggedId);
          const targetIndex=tasks.findIndex(t=>t.id===task.id);
          tasks.splice(targetIndex,0,tasks.splice(draggedIndex,1)[0]);
          saveTasks();
        });
        taskList.appendChild(li);
       });
}

searchTask.addEventListener('input',renderTasks);
filterStatus.addEventListener('change',renderTasks);
toggleTheme.addEventListener('click',()=>{document.body.classList.toggle('dark');toggleTheme.textContent=document.body.classList.contains('dark')?'☀️':'🌙';});

if('Notification' in window)Notification.requestPermission();
setInterval(()=>{
  const now=new Date();
  tasks.forEach(task=>{
    if(!task.notified&&task.due){
      const dueDate=new Date(task.due);
      if(dueDate<=now&&!task.done&&Notification.permission==='granted'){
        new Notification('Task Due!',{body:`${task.title} is due now!`,icon:'icon-192.png'});
        task.notified=true;
      }
    }
  });
},60000);

renderTasks();
updateProgress();
