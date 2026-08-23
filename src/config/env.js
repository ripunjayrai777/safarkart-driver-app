// Backend URLs - ek hi jagah se manage hote hain.
//
// IMPORTANT: Physical phone pe test karte waqt 'localhost' kaam NAHI karega
// (phone khud ko dhoondhega, tumhare laptop ko nahi). Options:
//   1. Deployed backend use karo (jaisa abhi hai - Render)
//   2. Local backend test karna ho to apne laptop ka LAN IP daalo,
//      jaise http://192.168.1.5:5000 (ipconfig / ifconfig se pata chalega)

export const API_BASE_URL = "https://safarkart-backend.onrender.com/api";
export const SOCKET_URL = "https://safarkart-backend.onrender.com";
