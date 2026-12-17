'use client';
import {useEffect,useRef,useState} from 'react';
// Keep the typed text independent of a slower route transition. Only the latest
// draft updates the address; later back/forward changes are reflected when idle.
export function useGovernmentQuery(query,commit){
 const [draft,setDraft]=useState(query),editing=useRef(false),latest=useRef(commit);latest.current=commit;
 useEffect(()=>{if(query===draft)editing.current=false;else if(!editing.current)setDraft(query);},[query,draft]);
 useEffect(()=>{if(draft===query||!editing.current)return;const timer=setTimeout(()=>latest.current(draft),250);return()=>clearTimeout(timer);},[draft,query]);
 return [draft,value=>{editing.current=true;setDraft(value);}];
}
