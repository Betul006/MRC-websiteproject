# MRC Fair & Furniture

This is my project for the Web Design and Programming course. MRC is a company that makes fair stands and furniture. Their current website is only a showcase site, and they need a developer every time they want to add a product or a project. I tried to turn it into a site where customers can shop, make offers and book appointments, and the company can manage everything from its own panel.

## What can you do?

**Customer side**
- Add furniture to the cart and buy it from the shop (payment is a demo, no real money is taken).
- A fair stand isn't a ready product, so I didn't sell it directly. The customer describes the stand they want and offers a price, the company accepts it or gives a new price. If they agree, the customer pays.
- For custom furniture, the customer can book an appointment with the "Design your own" button and explain their design.
- Ask questions about products, the company's answer shows up on the product page.
- See their orders, appointments, offers and questions with dates on the My Account page.
- The AI assistant suggests products or projects based on what the customer writes, and the appointment page suggests free time slots.

**Company side (admin panel)**
- Add, edit and delete products, update stock
- Separate tabs for orders, messages (product questions), appointments, offers, jobs, projects and price ranges
- Photos can be uploaded from the panel

## What I used
- Frontend: React (Vite), Material UI, HTML and CSS
- Backend: Java, Spring Boot
- Database: PostgreSQL
- Login and roles: Firebase Authentication
- Groq's free API for the AI part

## Folders
```
SourceCode
├── frontend   -> React code, photos are in public/images
├── backend    -> Spring Boot code, photos uploaded from the panel go to uploads
└── database   -> mrcdb_backup.dump (database backup)
```

I split the backend into layers: `controller`, `service`, `repository`, `entity`, `dto`, `security`, `exception`. A request first goes through the Firebase token check (`FirebaseTokenFilter`), then controller -> service -> repository. Errors are caught in one place in `GlobalExceptionHandler`.

## How to run

**1. Database**

Create an empty database called `mrcdb` in PostgreSQL and restore the backup:
```
pg_restore -U postgres -h localhost -p 5432 -d mrcdb --no-owner database/mrcdb_backup.dump
```

**2. Backend**

Change the username in `application.properties` to your own PostgreSQL user. I didn't write the password in the code, it is read from an environment variable:
```
cd backend
$env:DB_PASSWORD="password"; $env:FIREBASE_CREDENTIALS="path to firebase-key.json"; $env:GROQ_API_KEY="key"; .\gradlew bootRun
```
It runs on `http://localhost:8080`.

**3. Frontend**
```
cd frontend
npm install
npm run dev
```
It runs on `http://localhost:5173`.

## Notes
- The Firebase service account file and the Groq key are secret, so they are not in the project. Login doesn't work without the Firebase key, so I run it on my own computer for the presentation.
- Without the Groq key the AI part doesn't stop working, it keeps giving suggestions with simple rules.
- I didn't put photos in the database, I only keep their paths. The files stay in folders so the database doesn't get too big.
- When a product that has orders or questions is deleted, it isn't fully deleted, it is only hidden. Otherwise the product info would disappear from old orders.
- Company account: `mrcfuar@mrc-demo.com`
