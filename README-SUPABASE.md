# EduLab – conectare Supabase

## Înainte de orice
1. Creează un proiect în Supabase (organizația poate fi de tip Personal).
2. În SQL Editor rulează integral `supabase/setup.sql`.
3. În Project Settings → API Keys copiază Project URL și cheia `publishable`.
4. Completează `js/supabase.js` cu aceste două valori. Nu introduce `secret` sau `service_role`.
5. Deschide Authentication → URL Configuration. Pentru test local adaugă la Redirect URLs adresa Live Server, de exemplu `http://127.0.0.1:5500/**`. Pentru publicare vei adăuga și URL-ul GitHub Pages.
6. Authentication → Providers → Email: păstrează Email activ. Confirmarea emailului poate rămâne activă; utilizatorul trebuie să confirme adresa înainte de login.
7. Pornește site-ul prin VS Code Live Server (nu deschide HTML prin file://).
8. În `pages/login.html` creează contul tău cu adresa proprie. Confirmă emailul dacă este solicitat.
9. În Supabase SQL Editor rulează separat, înlocuind emailul:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'EMAILUL_TAU'
);
```

10. Autentifică-te din nou. Contul tău va deschide `pages/admin.html`.

## Ce face această versiune
- Supabase Auth pentru înregistrare/autentificare.
- Rol `student` implicit pentru conturile noi.
- Rolul `admin` este acordat manual din SQL Editor.
- PostgreSQL păstrează lecțiile.
- Storage păstrează imaginile și documentele în bucket-ul public `lesson-files`.
- RLS permite citirea lecțiilor public, dar numai administratorilor autentificați să le modifice.
- Elevii pot căuta lecțiile în paginile disciplinelor.

## Atenție la fișiere
Bucket-ul `lesson-files` este public pentru ca materialele educaționale să poată fi afișate fără autentificare. Nu încărca documente personale, date private sau materiale care nu trebuie distribuite public. Upload/update/delete sunt protejate prin RLS pentru administrator.

## Limitări care rămân pentru următoarea versiune
- Nu există încă resetare parolă, profil detaliat, favorite, teste sau progres.
- Conținutul lecției este text simplu; editor rich-text și formule matematice pot fi adăugate ulterior.
- Fișierele vechi din IndexedDB/localStorage nu se transferă automat în Supabase. Păstrează arhiva veche până verifici că ai mutat materialele necesare.
- GitHub Pages publică doar fișiere statice; datele și autentificarea rămân în Supabase.
