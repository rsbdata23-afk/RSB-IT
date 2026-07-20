# AssetDesk — Apni website pe live karne ka poora tareeka

Yeh app pehle Claude ke artifact mein chal raha tha (jisme data `window.storage`
naam ki Claude-specific cheez mein save hota tha). Ab woh part **Firebase**
(free cloud database) se replace kar diya gaya hai, taaki app kahin bhi
(Vercel/Netlify/apna server) chal sake — Claude ki zaroorat nahi rahegi.

Neeche 3 hisse hain: (1) Firebase setup, (2) apne computer pe test karna,
(3) internet pe live karna.

---

## Part 1 — Firebase project banana (ek baar ka kaam, 5 minute)

1. https://console.firebase.google.com par jaake **Google account se login**
   kariye (agar Gmail hai to wahi kaam karega).
2. **"Add project"** (ya "Create a project") pe click kariye.
3. Koi bhi naam de dijiye (jaise `assetdesk` ya `rsb-assetdesk`) → **Continue**.
4. Google Analytics ka option aayega — **disable/skip** kar sakte ho (zaroori nahi).
5. Project ban jaane ke baad, left sidebar mein **"Build" → "Firestore Database"**
   pe click kariye.
6. **"Create database"** → **"Start in production mode"** choose kariye →
   apne region ke paas wala location choose kar lo (jaise `asia-south1` — Mumbai) → **Enable**.
7. Ab **Firestore Database → Rules** tab mein jaake yeh rules paste kar dijiye
   (yeh sirf yeh app ko padhne-likhne deta hai, aur kuch nahi):

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /assetdesk/{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

   ⚠️ **Important**: yeh rule sabko is database mein read/write allow karta hai
   (koi real security nahi hai — bilkul waisi hi jaisi limitation Claude ke
   artifact mein bhi thi). Agar aage jaake asli security chahiye (jaise sirf
   authenticated users hi likh sakein), Firebase Authentication add karna
   padega — abhi ke liye yeh app ke ID/password wale login se hi kaam chal jaega.

8. Ab left sidebar mein **project ka gear icon (⚙️) → "Project settings"**
   pe click kariye.
9. Sabse neeche **"Your apps"** section mein **`</>` (Web) icon** pe click
   kariye, koi bhi nickname de dijiye, **"Register app"**.
10. Ek code block dikhega jisme `apiKey`, `authDomain`, `projectId` waghera
    honge — **yeh poora object copy kar lijiye**.
11. Is project ke `src/firebaseConfig.js` file kholiye, aur jo copy kiya
    tha usse `firebaseConfig` object ke andar paste kar dijiye (placeholder
    values replace kar dena).

---

## Part 2 — Apne computer pe test karna (optional, par recommended)

Agar aapke computer mein **Node.js** install hai (nahi hai to
https://nodejs.org se free download kar lijiye):

```bash
cd assetdesk       # jahan yeh files extract ki hain
npm install
npm run dev
```

Terminal mein ek link dikhega (jaise `http://localhost:5173`) — browser mein
khol ke check kar lijiye sab sahi chal raha hai (login screen, tickets, sab).

---

## Part 3 — Internet pe live karna (Vercel se, free)

**Vercel** sabse aasan hai (free plan available, custom domain bhi laga sakte ho).

### Option A — GitHub ke through (recommended)
1. https://github.com pe ek free account banao (agar nahi hai).
2. Is poori folder ko ek naye GitHub repository mein upload kar dijiye
   (GitHub Desktop app use kar sakte ho, ya "Add file → Upload files" seedha
   browser se).
3. https://vercel.com pe jaake **GitHub se sign up** kariye.
4. **"Add New" → "Project"** → apna GitHub repo select kariye → **"Deploy"**.
5. 1-2 minute mein aapko ek live link mil jaega, jaise:
   `https://assetdesk-xyz.vercel.app`
6. Agar apna khud ka domain lagana hai (jaise `assets.rsbinfra.com`), Vercel
   ke **Project → Settings → Domains** mein jaake add kar sakte ho (DNS
   settings apne domain provider mein karni hongi, Vercel exact steps dikha
   dega).

### Option B — Seedha Vercel CLI se (agar GitHub nahi karna)
```bash
npm install -g vercel
cd assetdesk
vercel
```
Poochhe gaye sawalon ka default jawab de dete jao, aakhir mein live link mil
jaega.

---

## Login details (yeh already app mein set hain)

| Role | ID | Password |
|---|---|---|
| Super Admin | `superadmin` | `tushar@1313` |
| Har site | (site ka naam, jaise `centralpark`) | `Rsb@123` |

Yeh sabko wahi ek live link de dijiye — jo bhi apni ID/password se login
karega, usko uske hisaab se sahi screen dikhegi.

---

## Zaroori baatein

- **Yeh real/bank-grade security nahi hai** — password client-side code mein
  hi check hota hai. Internal company use ke liye theek hai, par bahut
  sensitive/confidential data ke liye nahi.
- Firebase ka **free tier** kaafi generous hai (roz 50,000 reads, 20,000
  writes free) — itne se app ke normal use mein bill nahi aana chahiye.
- Agar future mein data structure badalna ho (naye fields, naya section), mujhe
  bata dena — main App.jsx update kar dunga, aap sirf naya code deploy
  (Vercel apne aap re-deploy kar dega GitHub se push karte hi).
