// Optional deployment settings. Never put secrets in this file.
export const endpoint=''
export const reviewEnabled=false
export async function request(account,data){
 if(!endpoint)return
 if(!account||!endpoint.startsWith('https://'))throw Error('Connect the enrolled parent account first.')
 const res=await fetch(endpoint,{method:'POST',redirect:'error',cache:'no-store',
  headers:{Authorization:'Bearer '+await account.getIdToken(),'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!res.ok)throw Error('Parent service unavailable or PIN refused. Check your connection or try again later.')
 return res.json()
}
