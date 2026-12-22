// ---- Wedding day schedule ----
let editingScheduleId = null;

function sortBySchedule(list){
  return [...list].sort((a,b) => (a.time||'').localeCompare(b.time||''));
}

function renderSchedule(){
  const list = document.getElementById('scheduleList');
  list.innerHTML = '';
  document.getElementById('scheduleEmpty').style.display = state.schedule.length ? 'none' : 'block';
  const sorted = sortBySchedule(state.schedule);
  sorted.forEach(item=>{
    const row = document.createElement('div');
    row.className = 'schedule-item';
    row.innerHTML = `
      <div class="schedule-time">${escapeHtml(item.time || '—')}</div>
      <div class="task-body">
        <span class="task-text">${escapeHtml(item.title)}</span>
        ${item.notes ? `<div class="task-meta">${escapeHtml(item.notes)}</div>` : ''}
      </div>
      <div style="white-space:nowrap;">
        <button class="btn secondary" data-edit-schedule="${item.id}" style="color:var(--gold-deep);border-color:var(--gold-deep);margin-left:6px;">עריכה</button>
        <button class="btn secondary" data-del-schedule="${item.id}">מחיקה</button>
      </div>
    `;
    list.appendChild(row);
  });
  list.querySelectorAll('[data-del-schedule]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      const item = state.schedule.find(x=>x.id === btn.dataset.delSchedule);
      const ok = await confirmAction(`למחוק את "${item ? item.title : 'הפריט'}" מלוח הזמנים?`);
      if(!ok) return;
      await Repository.schedule.remove(btn.dataset.delSchedule);
      if(editingScheduleId === btn.dataset.delSchedule) cancelScheduleEdit();
      state.schedule = await Repository.schedule.list();
      renderSchedule();
      showToast('הפריט נמחק', 'success');
    });
  });
  list.querySelectorAll('[data-edit-schedule]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const item = state.schedule.find(x=>x.id === btn.dataset.editSchedule);
      if(!item) return;
      editingScheduleId = item.id;
      document.getElementById('sch-time').value = item.time || '';
      document.getElementById('sch-title').value = item.title;
      document.getElementById('sch-notes').value = item.notes || '';
      document.getElementById('scheduleFormTitle').textContent = 'עריכת פריט בלוח הזמנים';
      document.getElementById('addScheduleBtn').textContent = 'עדכון פריט';
      document.getElementById('cancelScheduleEditBtn').style.display = 'inline-block';
      document.getElementById('sch-title').scrollIntoView({ behavior:'smooth', block:'center' });
      document.getElementById('sch-title').focus();
    });
  });
}

function cancelScheduleEdit(){
  editingScheduleId = null;
  document.getElementById('sch-time').value = '';
  document.getElementById('sch-title').value = '';
  document.getElementById('sch-notes').value = '';
  document.getElementById('scheduleFormTitle').textContent = 'הוספת פריט ללוח הזמנים';
  document.getElementById('addScheduleBtn').textContent = 'הוספה ללוח הזמנים';
  document.getElementById('cancelScheduleEditBtn').style.display = 'none';
}

document.getElementById('cancelScheduleEditBtn').addEventListener('click', cancelScheduleEdit);

document.getElementById('add-schedule-form').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const title = document.getElementById('sch-title').value.trim();
  if(!title){ showToast('נא להזין שם אירוע', 'warning'); return; }

  const data = {
    time: document.getElementById('sch-time').value,
    title,
    notes: document.getElementById('sch-notes').value.trim()
  };

  const wasEditing = !!editingScheduleId;
  if(wasEditing){
    await Repository.schedule.update(editingScheduleId, data);
  }else{
    await Repository.schedule.add(data);
  }
  state.schedule = await Repository.schedule.list();
  cancelScheduleEdit();
  renderSchedule();
  showToast(wasEditing ? 'הפריט עודכן בהצלחה' : 'הפריט נוסף בהצלחה', 'success');
});
