# MISIJA · QR rogainings

[Spēles sākums](https://cadet-tools.github.io/misija/) · [Vadītāja panelis](https://cadet-tools.github.io/misija/vaditajs.html)

Izplāno maršrutu, atzīmējies kontrolpunktos un atgriezies finišā laikā. Dalībnieki var spēlēt individuāli vai komandā ar vienu telefonu. Spēle darbojas GitHub Pages bez kontiem un atsevišķa servera.

## Sagatavošana vadītājam

1. **Iestatījumi.** Sāc tukšā OpenStreetMap kartē vai pats izvēlies paraugu un norādi ilgumu, punktu sodus un operatoru iespējas. Tālrunis nav obligāts. To redz visi, kam ir spēles kopija.
2. **Karte un KP.** Izvēlies “OpenStreetMap”, “No saites” vai “Bez kartes”. Ar karti vari izmantot GPS, QR vai abus. Bez kartes kontrolpunktus apstiprina ar QR.
   - Atzīmē startu. Katrs nākamais klikšķis pievieno KP. Velc punktu, lai to pārvietotu. Izvēlies “+ KP”, lai atsāktu pievienošanu, un “Finišs”, lai norādītu distances beigas.
   - Poga “Kā pievienot savu karti?” atver atsevišķu Google Drive pamācību. Tā nemaina izvēlēto karti.
   - GPS režīmam savieto saites attēlu ar OpenStreetMap. Iepriekš saglabātām distancēm vari piesaistīt tā paša attēla saiti, saglabājot KP un kalibrējumu. Pirms apstiprināšanas pārliecinies, ka attēla izmēri, robežas un orientācija sakrīt.
   - Ar “No saites” pievieno publiski pieejamu JPG, PNG, GIF vai WebP attēlu ar HTTPS saiti. Ja CORS ļauj nolasīt failu, pārbauda SHA-256 kontrolsummu un pieņem līdz 20 MB. Ja avots ļauj tikai parādīt attēlu, kā LOF, pārbauda izmērus, spēles failā saglabā saiti un bezsaistes kopijai izmanto pārlūka Cache API. Dalībnieks apstiprina ielādi. Pirms starta sagaidi bezsaistes gatavību un pārbaudi karti.
   - Pogu “Vilkt abas kartes” izmanto skata pārvietošanai. “Vilkt tikai manu karti” ļauj mainīt attēla novietojumu un tā stūrus. Atskaišu redzamību var pārslēgt atsevišķi.
   - Izvēlies KP, lai zem kartes aizpildītu leģendu, punktu vērtību un ziņu. Uzdevumu tekstus var mainīt arī nākamajā solī.
3. **Uzdevumi.** Vari izlaist šo soli. Pievieno līdz 100 jautājumiem un atlīdzības vai izvēlies paraugus. Vari pievienot stāstu un atklājamās ziņas.
4. **Starts.** Pārskati misiju. Izdrukā un izvieto KP, ja izmanto QR. Spied “Saglabāt un rādīt QR →”.
   - Maza konfigurācija glabājas pašā QR saitē un darbojas arī pēc vadītāja paneļa aizvēršanas.
   - Grupai ievieto kartes attēlu savā Google Drive un piešķir skatīšanas un lejupielādes tiesības ikvienam ar saiti. Solī “Karte un KP” izvēlies “No saites”. Saglabā attēlu nemainīgu un pārbaudi QR otrā ierīcē. Ja distances dati neietilpst QR, saīsini tekstus vai kopīgo spēles failu.
   - Mazai grupai vari izvēlēties “Tiešā pārsūtīšana”. Turi starta cilni atvērtu un ekrānu nomodā, kamēr dalībnieki skenē vienu un to pašu kodu. Abām pusēm vajag internetu. Dati šifrēti ar AES-GCM, un tos pārsūta ppng.io. Ikviens ar saiti var saņemt spēli kopīgošanas laikā. Kopīgošanu aptur, aizverot cilni vai spiežot “Apturēt”. Publiskā pakalpojuma pieejamība nav garantēta. Rezerves iespējas ir QR secība un JSON fails.

## Spēle un rezultāti

- Dalībnieks atver spēli ar internetu, noskenē starta QR, izvēlas segvārdu un sagaida bezsaistes gatavību. GPS režīmā tuvuma signāls pēc izvēles brīdina par neapmeklētu KP. Tas neapstiprina punktu automātiski.
- Notikumu cilnē vari izveidot kodu papildlaikam, operatora īpašības lietojumiem, bonusa punktiem vai dubultiem punktiem par nākamo KP. Kods darbojas bez interneta vienreiz vienā spēles gaitā.
- Finišā vadītājs skenē rezultātu QR vai ielīmē rezultāta kodu. Eksportē tabulu CSV failā. Vienā vadītāja pārlūkā ir viena aktīvā konfigurācija. Pēc starta nemaini iestatījumus, izmanto notikumu kodus.
- Progress un rezultāti paliek ierīcēs. Pārlūka datu dzēšana tos izdzēsīs. Saite un spēles fails ietver konfigurāciju. Izmanto segvārdus, augšupielādē tikai kartes, kuras drīksti izplatīt, un atver failus no uzticama vadītāja. Kontrolsummas palīdz atpazīt kļūdas. Publisks klienta kods negarantē aizsardzību pret tīšu rezultātu maiņu.

## Distances un kartes

- “Jauna distance” sākas tukšā OpenStreetMap kartē. Mainot karti, iepriekšējā distance ar tās punktiem paliek sadaļā “Manas distances”.
- “Tukša distance uz šīs kartes” saglabā karti un piesaisti. Lai sadalītu jau sajauktu sarakstu, atver “Atlasīt KP jaunai distancei”. Izvēlētie punkti saglabā savus numurus un uzdevumus. Oriģināls paliek neskarts.
- “Atkārtot spēli” saglabā trasi un uzdevumus kopijā ar jaunu identifikatoru un atslēgu. Izmanto jauno starta QR un izdrukā jaunus KP kodus. Iepriekšējie rezultāti un notikumi paliek pie vecās spēles.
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
