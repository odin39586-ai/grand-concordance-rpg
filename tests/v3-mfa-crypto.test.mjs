import test from "node:test";
import assert from "node:assert/strict";
import {
 decodeBase32,encodeBase32,generateTotpCode,verifyTotpCode,
 encryptMfaSecret,decryptMfaSecret,generateTotpSecret,generateRecoveryCodes,hashRecoveryCode,verifyRecoveryCode
} from "../worker/src/v3-mfa-crypto.js";

test("Base32 encodes and decodes authenticator secrets",()=>{
 const source=new TextEncoder().encode("12345678901234567890");
 const encoded=encodeBase32(source);
 assert.equal(encoded,"GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
 assert.deepEqual(decodeBase32(encoded),source);
 assert.throws(()=>decodeBase32("INVALID0"));
 assert.throws(()=>decodeBase32("A"),"rejects impossible one-symbol Base32 payloads");
 assert.throws(()=>decodeBase32("ABC"),"rejects impossible three-symbol Base32 payloads");
 assert.throws(()=>decodeBase32("ABCDEF"),"rejects impossible six-symbol Base32 payloads");
});

test("TOTP matches RFC 6238 SHA-1 reference vector",async()=>{
 const secret=encodeBase32(new TextEncoder().encode("12345678901234567890"));
 assert.equal(await generateTotpCode(secret,59000,{digits:8}),"94287082");
 assert.equal(await generateTotpCode(secret,1111111109000,{digits:8}),"07081804");
});

test("TOTP verification accepts only the configured narrow window and rejects replayed steps",async()=>{
 const secret=encodeBase32(new TextEncoder().encode("12345678901234567890"));
 const now=300000;
 const code=await generateTotpCode(secret,now);
 assert.deepEqual(await verifyTotpCode(secret,code,now,-1),{ok:true,step:10});
 assert.deepEqual(await verifyTotpCode(secret,code,now,10),{ok:false,step:null});
 assert.deepEqual(await verifyTotpCode(secret,code,now+90000,-1),{ok:false,step:null});
 assert.deepEqual(await verifyTotpCode(secret,"12x456",now,-1),{ok:false,step:null});
});

test("MFA secret encryption binds ciphertext to account and purpose",async()=>{
 const keyBytes=crypto.getRandomValues(new Uint8Array(32));
 let binary="";for(const byte of keyBytes)binary+=String.fromCharCode(byte);
 const key=btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
 const encrypted=await encryptMfaSecret("JBSWY3DPEHPK3PXP",key,"user-a");
 assert.equal(await decryptMfaSecret(encrypted,key,"user-a"),"JBSWY3DPEHPK3PXP");
 await assert.rejects(()=>decryptMfaSecret(encrypted,key,"user-b"));
 await assert.rejects(()=>decryptMfaSecret(encrypted,key,"user-a","pending-secret"));
 const wrongBytes=crypto.getRandomValues(new Uint8Array(32));
 let wrongBinary="";for(const byte of wrongBytes)wrongBinary+=String.fromCharCode(byte);
 const wrongKey=btoa(wrongBinary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
 await assert.rejects(()=>decryptMfaSecret(encrypted,wrongKey,"user-a"));
 const other=await encryptMfaSecret("second",key,"user-a");
 assert.notEqual(encrypted.iv,other.iv);
  const tampered={...encrypted,ciphertext:(encrypted.ciphertext[0]==="A"?"B":"A")+encrypted.ciphertext.slice(1)};
  await assert.rejects(()=>decryptMfaSecret(tampered,key,"user-a"));
});

test("TOTP secret generation uses 160 bits of random material",()=>{
 const secret=generateTotpSecret(size=>new Uint8Array(size).fill(7));
 assert.equal(decodeBase32(secret).length,20);
});

test("recovery codes are high-entropy, readable once and stored only as salted hashes",async()=>{
 const codes=generateRecoveryCodes(10);
 assert.equal(codes.length,10);
 assert.equal(new Set(codes).size,10);
 assert.match(codes[0],/^[A-F0-9]{8}(?:-[A-F0-9]{8}){3}$/);
 const record=await hashRecoveryCode(codes[0]);
 assert.notEqual(record.hash,codes[0]);
 assert.equal(await verifyRecoveryCode(codes[0],record),true);
 assert.equal(await verifyRecoveryCode(codes[0].toLowerCase().replace(/-/g," "),record),true);
 assert.equal(await verifyRecoveryCode(codes[1],record),false);
 assert.equal(await verifyRecoveryCode("not-a-code",record),false);
});


test("TOTP rejects unsafe parameters and timestamps instead of generating misleading codes",async()=>{
 const secret=encodeBase32(new TextEncoder().encode("12345678901234567890"));
 await assert.rejects(()=>generateTotpCode(secret,-1));
 await assert.rejects(()=>generateTotpCode(secret,Number.NaN));
 await assert.rejects(()=>generateTotpCode(secret,30000,{digits:5}));
 await assert.rejects(()=>generateTotpCode(secret,30000,{digits:9}));
 await assert.rejects(()=>generateTotpCode(secret,30000,{stepSeconds:0}));
 assert.deepEqual(await verifyTotpCode(secret,"123456",Number.NaN,-1),{ok:false,step:null});
 assert.deepEqual(await verifyTotpCode(secret,"123456",30000,Number.NaN),{ok:false,step:null});
 assert.deepEqual(await verifyTotpCode(secret,"123456",30000,Number.POSITIVE_INFINITY),{ok:false,step:null});
 assert.deepEqual(await verifyTotpCode(secret,"123456",30000,-2),{ok:false,step:null});
});

test("MFA encryption rejects malformed keys, invalid account context and truncated ciphertext",async()=>{
 const bytes=crypto.getRandomValues(new Uint8Array(32));
 let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);
 const key=btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
 await assert.rejects(()=>encryptMfaSecret("secret",key,""));
 await assert.rejects(()=>encryptMfaSecret("secret",key,"user-a",""));
 await assert.rejects(()=>encryptMfaSecret("secret","short-key","user-a"));
 await assert.rejects(()=>encryptMfaSecret("secret","AB","user-a"),"rejects non-canonical base64url key data");
 await assert.rejects(()=>decryptMfaSecret({iv:"AA",ciphertext:"AA"},key,"user-a"));
 await assert.rejects(()=>decryptMfaSecret({iv:"!!!!!!!!!!!!",ciphertext:"AAAAAAAAAAAAAAAAAAAAAA"},key,"user-a"));
});

test("recovery-code generation enforces its bounded issuance count and malformed records fail closed",async()=>{
 assert.throws(()=>generateRecoveryCodes(0));
 assert.throws(()=>generateRecoveryCodes(21));
 assert.throws(()=>generateRecoveryCodes(1.5));
 assert.equal(await verifyRecoveryCode("A".repeat(32),null),false);
 assert.equal(await verifyRecoveryCode("A".repeat(32),{salt:"AA",hash:"AA"}),false);
});
