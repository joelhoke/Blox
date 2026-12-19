import {validate} from './painting.js'

export function projectBlob(doc) {
  return new Blob([JSON.stringify(doc)],{type:'application/json'})
}
export async function readProject(file) {
  const doc=JSON.parse(await file.text())
  if(!validate(doc))throw new Error('Invalid Blox document')
  return doc
}

// The live document is local to this browser. History is kept only for the session.
let db
export async function restore() {
  db = await new Promise((resolve,reject)=>{
    const req = indexedDB.open('blox-studio',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('studio')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
    req.onblocked=()=>reject(new Error('Storage blocked'))
  })
  return new Promise((resolve,reject)=>{
    const req=db.transaction('studio').objectStore('studio').get('document')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
export function persist(doc) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('studio','readwrite')
    tx.objectStore('studio').put(doc,'document')
    tx.oncomplete=()=>resolve()
    tx.onabort=tx.onerror=()=>reject(tx.error)
  })
}
export function download(blob,name) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
