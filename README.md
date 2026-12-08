# EduLab

Portal educațional pentru Fizică, Informatică și Matematică. Front-end static HTML/CSS/JavaScript; Supabase oferă autentificarea, baza de date și stocarea fișierelor.

## Pornire locală
1. Deschide folderul `EduLab` în VS Code.
2. Completează `js/supabase.js` cu Project URL și Publishable key din Supabase. URL-ul trebuie să fie doar `https://PROJECT_REF.supabase.co` (fără `/rest/v1`).
3. Pornește `index.html` cu extensia Live Server.

## Configurare Supabase
Dacă ai rulat deja `supabase/setup.sql`, nu-l rula din nou. În Authentication → URL Configuration adaugă origin-ul Live Server și URL-ul public al GitHub Pages la Site URL / Redirect URLs. În Authentication → Providers verifică faptul că Email este activ. Creează contul din `pages/login.html`, confirmă emailul dacă este cerut, apoi acordă rolul de admin contului tău din SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAILUL_TAU');
```

Înlocuiește `EMAILUL_TAU` cu adresa folosită la înregistrare. Nu trimite parola nimănui.

## Publicare GitHub Pages
1. Creează un repository GitHub nou, de exemplu `edulab`, și încarcă toate fișierele și folderele din acest proiect (inclusiv `.github/workflows/pages.yml`).
2. În repository deschide Settings → Pages și selectează `GitHub Actions` ca Build and deployment source.
3. Deschide Actions și așteaptă finalizarea workflow-ului `Deploy EduLab to GitHub Pages`.
4. URL-ul public va apărea în Settings → Pages.
5. Adaugă URL-ul public la Supabase → Authentication → URL Configuration. Pentru proiect cu numele `edulab`, adresa este de regulă `https://USERNAME.github.io/edulab/`; verifică URL-ul exact afișat de GitHub.

## Securitate
- În browser se folosește numai cheia `publishable` (sau vechea `anon`), niciodată `secret` / `service_role`.
- Politicile RLS din Supabase controlează cine poate modifica lecțiile. Rolul `admin` se acordă numai din SQL Editor.
- Bucket-ul `lesson-files` este public pentru ca elevii să poată vedea materialele. Nu încărca date personale sau documente private.

## Funcționalități incluse
- Înregistrare și autentificare prin Supabase Auth.
- Rol implicit de elev și panou protejat pentru administrator.
- Creare, editare și ștergere lecții.
- Încărcare imagini și documente.
- Listare și căutare lecții pe discipline.
