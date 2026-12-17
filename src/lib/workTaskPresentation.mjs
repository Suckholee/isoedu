export function mentorTaskNotes(value){
 try{const d=JSON.parse(value);return d?.kind==='main-mentor-plan'&&typeof d.requestId==='string'&&typeof d.text==='string'&&Array.isArray(d.cards)?{...d,userNote:typeof d.userNote==='string'?d.userNote:''}:null;}catch{return null;}
}
export function updateTaskMemo(previous,memo){const plan=mentorTaskNotes(previous);return plan?JSON.stringify({...plan,userNote:String(memo).slice(0,10000)}):String(memo).slice(0,10000);}
export function taskNotesForStorage(value){const notes=String(value||'');if(notes.length>500000)throw Error('업무 메모가 너무 큽니다. 내용을 나누어 저장해 주세요.');if(mentorTaskNotes(notes))return notes;if(notes.length>10000)throw Error('업무 메모를 10,000자 이내로 입력해 주세요.');return notes;}
