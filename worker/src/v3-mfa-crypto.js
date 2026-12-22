const BASE32_ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const encoder=new TextEncoder();
const decoder=new TextDecoder();

function bytesToBase64Url(bytes){
 let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);
 return btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}
function base64UrlToBytes(value){
 const text=String(value||"");
 if(!/^[A-Za-z0-9_-]+$/.test(text))throw new Error("Invalid base64url value.");
 const padded=text.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-text.length%4)%4);
 const binary=atob(padded);
 const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));
 if(bytesToBase64Url(bytes)!==text)throw new Error("Non-canonical base64url value.");
 return bytes;
}
export function encodeBase32(input){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input||[]);
 let output="",buffer=0,bits=0;
 for(const byte of bytes){buffer=(buffer<<8)|byte;bits+=8;while(bits>=5){bits-=5;output+=BASE32_ALPHABET[(buffer>>bits)&31];}}
 if(bits)output+=BASE32_ALPHABET[(buffer<<(5-bits))&31];
 return output;
}
export function decodeBase32(value){
 const text=String(value||"").toUpperCase().replace(/[\s=-]/g,"");
 if(!text||!/^[A-Z2-7]+$/.test(text)||![0,2,4,5,7].includes(text.length%8))throw new Error("Invalid Base32 secret.");
 const output=[];let buffer=0,bits=0;
 for(const char of text){buffer=(buffer<<5)|BASE32_ALPHABET.indexOf(char);bits+=5;if(bits>=8){bits-=8;output.push((buffer>>bits)&255);}}
 if(bits&&((buffer&((1<<bits)-1))!==0))throw new Error("Invalid Base32 padding bits.");
 return new Uint8Array(output);
}
export function generateTotpSecret(random=crypto.getRandomValues.bind(crypto)){
 return encodeBase32(random(new Uint8Array(20)));
}
export async function generateTotpCode(secret,timestampMs=Date.now(),options={}){
 const digits=Number(options.digits??6),stepSeconds=Number(options.stepSeconds??30);
 if(!Number.isInteger(digits)||digits<6||digits>8||!Number.isFinite(stepSeconds)||stepSeconds<1)throw new Error("Invalid TOTP parameters.");
 const counter=Math.floor(Number(timestampMs)/(stepSeconds*1000));
 if(!Number.isSafeInteger(counter)||counter<0)throw new Error("Invalid TOTP timestamp.");
 const key=await crypto.subtle.importKey("raw",secret instanceof Uint8Array?secret:decodeBase32(secret),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
 const message=new Uint8Array(8);let value=BigInt(counter);
 for(let i=7;i>=0;i--){message[i]=Number(value&255n);value>>=8n;}
 const digest=new Uint8Array(await crypto.subtle.sign("HMAC",key,message));
 const offset=digest[digest.length-1]&15;
 const binary=((digest[offset]&127)<<24)|(digest[offset+1]<<16)|(digest[offset+2]<<8)|digest[offset+3];
 return String(binary%(10**digits)).padStart(digits,"0");
}
export async function verifyTotpCode(secret,submitted,timestampMs=Date.now(),lastAcceptedStep=-1,options={}){
 const code=String(submitted||"");
 if(!/^\d{6}$/.test(code))return {ok:false,step:null};
 const stepSeconds=Number(options.stepSeconds??30),window=Number(options.window??1);
 const acceptedStep=Number(lastAcceptedStep);
 if(!Number.isInteger(window)||window<0||window>1||!Number.isFinite(stepSeconds)||stepSeconds<1||!Number.isSafeInteger(acceptedStep)||acceptedStep< -1)return {ok:false,step:null};
 const current=Math.floor(Number(timestampMs)/(stepSeconds*1000));
 if(!Number.isSafeInteger(current)||current<0)return {ok:false,step:null};
 for(let step=current-window;step<=current+window;step++){
  if(step<0||step<=acceptedStep)continue;
  const expected=await generateTotpCode(secret,step*stepSeconds*1000,{digits:6,stepSeconds});
  let difference=0;for(let i=0;i<6;i++)difference|=expected.charCodeAt(i)^code.charCodeAt(i);
  if(difference===0)return {ok:true,step};
 }
 return {ok:false,step:null};
}
function encryptionKeyBytes(secret){
 const bytes=base64UrlToBytes(secret);
 if(bytes.length!==32)throw new Error("MFA encryption key must decode to exactly 32 bytes.");
 return bytes;
}
async function importAesKey(secret,usage){
 return crypto.subtle.importKey("raw",encryptionKeyBytes(secret),{name:"AES-GCM"},false,[usage]);
}
function additionalData(userId,purpose){
 const user=String(userId||""),label=String(purpose||"");
 if(!user||user.length>128||!label||label.length>64)throw new Error("A valid account and encryption purpose are required.");
 return encoder.encode("grand-concordance:mfa:"+user+":"+label);
}
export async function encryptMfaSecret(plaintext,encryptionKey,userId,purpose="totp-secret"){
 const iv=crypto.getRandomValues(new Uint8Array(12)),key=await importAesKey(encryptionKey,"encrypt");
 const data=typeof plaintext==="string"?encoder.encode(plaintext):new Uint8Array(plaintext);
 const ciphertext=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:additionalData(userId,purpose),tagLength:128},key,data);
 return {ciphertext:bytesToBase64Url(new Uint8Array(ciphertext)),iv:bytesToBase64Url(iv)};
}
export async function decryptMfaSecret(encrypted,encryptionKey,userId,purpose="totp-secret"){
 if(!encrypted||typeof encrypted!=="object")throw new Error("Encrypted MFA data is required.");
 const iv=base64UrlToBytes(encrypted.iv),ciphertext=base64UrlToBytes(encrypted.ciphertext);
 if(iv.length!==12||ciphertext.length<16)throw new Error("Invalid encrypted MFA data.");
 const key=await importAesKey(encryptionKey,"decrypt");
 const plaintext=await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:additionalData(userId,purpose),tagLength:128},key,ciphertext);
 return decoder.decode(plaintext);
}

export function generateRecoveryCodes(count=10,random=crypto.getRandomValues.bind(crypto)){
 const amount=Number(count);
 if(!Number.isInteger(amount)||amount<1||amount>20)throw new Error("Recovery code count must be between 1 and 20.");
 return Array.from({length:amount},()=>{
  const bytes=random(new Uint8Array(16));
  const hex=Array.from(bytes,byte=>byte.toString(16).padStart(2,"0")).join("").toUpperCase();
  return hex.match(/.{8}/g).join("-");
 });
}
function normalizeRecoveryCode(value){
 const normalized=String(value||"").replace(/[\s-]/g,"").toUpperCase();
 if(!/^[A-F0-9]{32}$/.test(normalized))throw new Error("Invalid recovery code.");
 return normalized;
}
async function deriveRecoveryCodeHash(code,salt){
 const material=await crypto.subtle.importKey("raw",encoder.encode(normalizeRecoveryCode(code)),"PBKDF2",false,["deriveBits"]);
 const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},material,256);
 return new Uint8Array(bits);
}
export async function hashRecoveryCode(code,random=crypto.getRandomValues.bind(crypto)){
 const salt=random(new Uint8Array(16));
 const hash=await deriveRecoveryCodeHash(code,salt);
 return {salt:bytesToBase64Url(salt),hash:bytesToBase64Url(hash)};
}
export async function verifyRecoveryCode(code,record){
 try{
  const salt=base64UrlToBytes(record?.salt),expected=base64UrlToBytes(record?.hash);
  if(salt.length!==16||expected.length!==32)return false;
  const actual=await deriveRecoveryCodeHash(code,salt);
  let difference=0;for(let i=0;i<expected.length;i++)difference|=expected[i]^actual[i];
  return difference===0;
 }catch{return false;}
}
