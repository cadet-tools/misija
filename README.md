# MISIJA · QR rogainings

[Spēles sākums](https://cadet-tools.github.io/misija/) · [Vadītāja panelis](https://cadet-tools.github.io/misija/vaditajs.html)

Izplāno maršrutu, atzīmējies kontrolpunktos un atgriezies finišā laikā. Dalībnieki var spēlēt individuāli vai komandā ar vienu telefonu. Spēle darbojas GitHub Pages bez kontiem un atsevišķa servera.

## Sagatavošana vadītājam

1. **Iestatījumi.** Izvēlies jaunu misiju vai paraugu un norādi ilgumu, punktu sodus un operatoru iespējas. Tālrunis nav obligāts. To redz visi, kam ir spēles kopija.
2. **Karte un KP.** Izvēlies OpenStreetMap, savu JPG, PNG vai WebP attēlu vai tikai QR bez kartes. Izvēlies GPS, QR vai abus režīmus. Kartes maiņa atjauno misijas kodus.
   - OpenStreetMap karti tuvini, pārvieto vai centrē ar “Mana atrašanās vieta”. Klikšķini kartē katram jaunam KP. Izvēlies marķieri un tad jaunu vietu, lai pārvietotu punktu. Atsāc pievienošanu ar “+ KP ar katru klikšķi”. Koordinātas aprēķina karte. Pirms starta dalībnieks sagaida bezsaistes kartes ielādi.
   - Savam attēlam izvēlies “+ Jauns KP” un klikšķini kartē. GPS režīmam atzīmē vismaz trīs savstarpēji attālus atskaites punktus, kuri nav uz vienas taisnes. Ievadi WGS84 platumu un garumu decimālgrādos. Pievieno ceturto punktu novirzes pārbaudei. Piesaiste ir lineāra un paredzēta lokālām kartēm.
   - Izvēlies KP, lai aizpildītu leģendu. Punktu vērtības un ziņas ir tabulā. Pirms pasākuma pārbaudi trasi dabā.
3. **Uzdevumi.** Vari izlaist šo soli. Pievieno līdz 100 jautājumiem un atlīdzības vai izvēlies paraugus. Vari pievienot stāstu un atklājamās ziņas.
4. **Starts.** Pārskati misiju. Izdrukā un izvieto KP, ja izmanto QR. Spied “Saglabāt un rādīt QR →”.
   - Maza konfigurācija glabājas pašā QR saitē un darbojas arī pēc vadītāja paneļa aizvēršanas.
   - Lielai kartei vai apjomīgai konfigurācijai spied “Kopīgot ar vienu QR”. Turi starta cilni atvērtu un ekrānu nomodā, kamēr dalībnieki skenē vienu un to pašu kodu. Abām pusēm vajag internetu. Dati šifrēti ar AES-GCM, un tos pārsūta ppng.io. Ikviens ar saiti var saņemt spēli kopīgošanas laikā. Kopīgošanu aptur, aizverot cilni vai spiežot “Apturēt”. Publiskā pakalpojuma pieejamība nav garantēta. Rezerves iespējas ir QR secība un JSON fails.

## Spēle un rezultāti

- Dalībnieks atver spēli ar internetu, noskenē starta QR, izvēlas segvārdu un sagaida bezsaistes gatavību. GPS režīmā tuvuma signāls pēc izvēles brīdina par neapmeklētu KP. Tas neapstiprina punktu automātiski.
- Notikumu cilnē vari izveidot kodu papildlaikam, operatora īpašības lietojumiem, bonusa punktiem vai dubultiem punktiem par nākamo KP. Kods darbojas bez interneta vienreiz vienā spēles gaitā.
- Finišā vadītājs skenē rezultātu QR vai ielīmē rezultāta kodu. Eksportē tabulu CSV failā. Vienā vadītāja pārlūkā ir viena aktīvā konfigurācija. Pēc starta nemaini iestatījumus, izmanto notikumu kodus.
- Progress un rezultāti paliek ierīcēs. Pārlūka datu dzēšana tos izdzēsīs. Saite un spēles fails ietver konfigurāciju. Izmanto segvārdus, augšupielādē tikai kartes, kuras drīksti izplatīt, un atver failus no uzticama vadītāja. Kontrolsummas palīdz atpazīt kļūdas. Publisks klienta kods negarantē aizsardzību pret tīšu rezultātu maiņu.

## Distances un kartes
- Pavēles distancē jāapmeklē visi KP secībā, rogainingā secību izvēlas dalībnieks. S un F rāda starta un finiša vietu. Laiku sāk un aptur ar pogu. Mainot KP secību vai numerāciju, atjauno kodus un izdrukas.
- Savas kartes režīmā izvēlies “Savietot ar OpenStreetMap”. Atrodi apvidu, ar caurspīdīgumu un A, B, C stūriem savieto orientierus. Saglabā piesaisti un pārbaudi vēl citu vietu dabā. Karte ir velkama ar peli, tuvināma ar ritenīti.
- “Manas distances” glabā katru distanci lokālajā IndexedDB. Pirms kartes nomaiņas, jaunas misijas un parauga iepriekšējā distance tiek saglabāta. Izveido kopiju, ja vēlies vēl vienu variantu uz tās pašas kartes. Lejupielādē JSON drošai saglabāšanai.
- OpenStreetMap bezsaistes apgabals ietver punktus ar aptuveni 350 m rezervi un noapaļojumu. Līdz 18 km diagonālei. Pārlūks vienkāršoti uzzīmē Overpass datus, kuros var nebūt visu objektu. Atvērtā standarta karšu servera attēli netiek lejupielādēti masveidā. Sagatavošana var neizdoties lielā apgabalā vai pie API pārslodzes. Sagaidi apstiprinājumu un izmēģini lidmašīnas režīmā. © [OpenStreetMap līdzautori, ODbL](https://www.openstreetmap.org/copyright).
- Lielai kartei iespējama arī šifrēta .bin faila publicēšana savā krātuvē, piemēram, Cloudflare R2. Publicē failu lasīšanai, atļauj GET no https://cadet-tools.github.io ar CORS un norādi tiešu adresi bez pāradresācijas. QR satur atslēgu. Pēc izmaiņām sagatavo jaunu failu un QR. Dzēs novecojušos failus krātuvē pats.

## Tehniski

Kamerai un GPS vajadzīgs HTTPS vai localhost. Lokāli lieto `python3 -m http.server 8000`. Mainot failus, atjaunini bezsaistes versiju failā assets.js. Paraugkartes “Vējiņu kauss 2026” autors ir kartē norādītais Gustavs Švalbe. Saglabā kartē redzamās avotu norādes.

Izstrādātājs · CADET.LV · cadet.lv@gmail.com · [Par rīku un privātuma politika](par.html)

PeerJS 1.5.5 · [MIT licence](peer-license.txt)

Karte © [OpenStreetMap līdzautori](https://www.openstreetmap.org/copyright). [Leaflet 1.9.4 licence](leaflet-license.txt)
