# DriveEase

Car rental app built with MongoDB, Express, React and Node.

## Run it

Needs Node 20.19 or newer and MongoDB (a free Atlas cluster works).

```bash
# terminal 1
cd backend
cp .env.example .env      # set MONGODB_URI and JWT_SECRET
npm install
npm start                 # loads the 24 starter cars on first run

# terminal 2
cd client
npm install
npm run dev               # http://localhost:5173
```

Make yourself an admin (sign up first, then sign out and in again):

```bash
cd backend
npm run make-admin -- you@example.com
```

## Free keys

Only `MONGODB_URI` and `JWT_SECRET` are required. Add the rest to `backend/.env`
and restart the backend. Free-tier limits change, so check them when you sign up.
Never commit `.env`.

| Feature | Variables | Where to get it | Without it |
|---|---|---|---|
| Database | `MONGODB_URI` | mongodb.com/atlas, free M0 cluster | required |
| Google sign-in | `GOOGLE_CLIENT_ID` | console.cloud.google.com → APIs & Services → Credentials → OAuth client ID (Web). Add `http://localhost:5173` as an authorised JavaScript origin | button is hidden |
| AI chatbot | `GEMINI_API_KEY` | aistudio.google.com/apikey | simple keyword answers |
| Email | `SMTP_USER`, `SMTP_PASS` | Your Gmail address and an App Password (needs 2-Step Verification) | email is printed in the terminal |
| Image storage | `CLOUDINARY_*` | cloudinary.com dashboard | saved in `backend/uploads` |
| SMS code | `TWILIO_*` | twilio.com trial: texts only numbers you verify there, and delivery to Indian numbers may be restricted | code is printed in the terminal |

Real SMS to any number is not free. For a demo, use the terminal code.
Google may use free-tier Gemini chats to improve its products, so do not type personal data into the chatbot.

## How double booking is prevented

A booking first inserts one `BookingDay` document per day into a collection with a
**unique index on `(carId, day)`**. If any day is taken, the database rejects the
insert, the days already claimed are released and the API returns 409.

Why not "search for an overlap, then insert"? Two requests can both pass the search
before either one inserts. The unique index is enforced by the database itself,
and it works without transactions.

The return day is not locked, so the next renter can pick up that day.
A limit to mention if asked: if the server crashes between locking the days and
saving the booking, those days stay locked. A transaction (Atlas supports them)
or a cleanup job would close that gap.

## Before deploying

- Set `NODE_ENV=production`, `CLIENT_URL` (backend) and `VITE_API_URL` (frontend). Both must use HTTPS.
  If they are on different domains, some browsers block the login cookie; serve both from one domain to avoid that.
- Store uploads in Cloudinary; most free hosts wipe local files.
- Behind a proxy, set Express `trust proxy` so the rate limit sees real client addresses.
- Emails are now saved in lower case. An old account saved with capital letters needs its email lowercased in the database.
- Star ratings, review text and testimonials are sample data.
